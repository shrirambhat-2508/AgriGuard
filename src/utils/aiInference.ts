import * as ort from "onnxruntime-web"

let sessionPromise: Promise<ort.InferenceSession> | null = null
let labelPromise: Promise<string[]> | null = null
let diseaseConfigPromise: Promise<DiseaseHeadConfig> | null = null

interface DiseaseHeadConfig {
  input_name?: string
  output_name?: string
  input_size?: number
  resize_shortest_edge?: number
  center_crop?: number
  mean?: number[]
  std?: number[]
  labels?: string[]
}

interface ModelConfig {
  id2label?: Record<string, string>
  disease_head?: DiseaseHeadConfig
}

export class LeafImageValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "LeafImageValidationError"
  }
}

export class LowConfidencePredictionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "LowConfidencePredictionError"
  }
}

export interface LeafPrediction {
  label: string
  confidence: number
}

async function loadDiseaseConfig(): Promise<DiseaseHeadConfig> {
  if (!diseaseConfigPromise) {
    diseaseConfigPromise = fetch("/models/config.json")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the AI label config")
        return response.json() as Promise<ModelConfig>
      })
      .then((config) => {
        if (!config.disease_head?.labels?.length) {
          throw new Error("The AI config has no disease class labels")
        }
        return config.disease_head
      })
  }
  return diseaseConfigPromise
}

async function loadLabels(): Promise<string[]> {
  if (!labelPromise) {
    labelPromise = loadDiseaseConfig().then((config) => {
      if (config.labels?.length) return config.labels
      return []
    })
  }
  return labelPromise
}

async function loadSession(): Promise<ort.InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(
      "/models/disease_mobilenetv2_fp32.onnx",
      { executionProviders: ["wasm"] },
    ).catch((error: unknown) => {
      sessionPromise = null
      throw error
    })
  }
  return sessionPromise
}

function softmax(logits: Float32Array): Float32Array {
  const maximum = Math.max(...logits)
  const values = new Float32Array(logits.length)
  let sum = 0
  for (let i = 0; i < logits.length; i++) {
    values[i] = Math.exp(logits[i] - maximum)
    sum += values[i]
  }
  for (let i = 0; i < values.length; i++) values[i] /= sum
  return values
}

function formatLabel(label: string): string {
  return label
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function drawModelInput(
  image: HTMLImageElement,
  inputSize: number,
  resizeShortestEdge: number,
): ImageData {
  const scale = resizeShortestEdge / Math.min(image.naturalWidth, image.naturalHeight)
  const sourceCropSize = inputSize / scale
  const sourceX = (image.naturalWidth - sourceCropSize) / 2
  const sourceY = (image.naturalHeight - sourceCropSize) / 2
  const canvas = document.createElement("canvas")
  canvas.width = inputSize
  canvas.height = inputSize
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("Could not create the image processing canvas")
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceCropSize,
    sourceCropSize,
    0,
    0,
    inputSize,
    inputSize,
  )
  return context.getImageData(0, 0, inputSize, inputSize)
}

export async function validateLeafImage(
  imageDataUrl: string,
): Promise<void> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image()
    element.onload = () => resolve(element)
    element.onerror = () => reject(new LeafImageValidationError(
      "The selected image could not be read.",
    ))
    element.src = imageDataUrl
  })

  const sampleSize = 224
  const canvas = document.createElement("canvas")
  canvas.width = sampleSize
  canvas.height = sampleSize
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) {
    throw new LeafImageValidationError("The image could not be validated.")
  }

  context.drawImage(image, 0, 0, sampleSize, sampleSize)
  const pixels = context.getImageData(0, 0, sampleSize, sampleSize).data
  let sum = 0
  let squaredSum = 0
  let colorVariation = 0
  const histogram = new Set<string>()
  let usablePixels = 0

  for (let i = 0; i < pixels.length; i += 16) {
    const r = pixels[i]
    const g = pixels[i + 1]
    const b = pixels[i + 2]
    const luminance = (r * 299 + g * 587 + b * 114) / 1000
    sum += luminance
    squaredSum += luminance * luminance
    colorVariation += Math.max(r, g, b) - Math.min(r, g, b)
    histogram.add(`${Math.round(r / 16)}-${Math.round(g / 16)}-${Math.round(b / 16)}`)
    if (r + g + b > 24) usablePixels++
  }

  const sampleCount = pixels.length / 16
  const mean = sum / sampleCount
  const variance = squaredSum / sampleCount - mean * mean
  const standardDeviation = Math.sqrt(Math.max(0, variance))
  const averageColorVariation = colorVariation / sampleCount

  if (
    usablePixels / sampleCount < 0.08 ||
    standardDeviation < 6 ||
    (histogram.size < 12 && averageColorVariation < 18)
  ) {
    throw new LeafImageValidationError(
      "This photo appears blank or too uniform. Retake it with a clear view of the leaf.",
    )
  }
}

export async function analyzeLeafImage(
  imageDataUrl: string,
): Promise<{ label: string; confidence: number; alternatives: LeafPrediction[] }> {
  await validateLeafImage(imageDataUrl)
  const [session, config, labels] = await Promise.all([
    loadSession(),
    loadDiseaseConfig(),
    loadLabels(),
  ])
  const inputSize = config.input_size ?? 224
  const resizeShortestEdge = config.resize_shortest_edge ?? 256
  const cropSize = config.center_crop ?? inputSize
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image()
    element.onload = () => resolve(element)
    element.onerror = () => reject(new Error("Could not open the leaf image"))
    element.src = imageDataUrl
  })

  const imageData = drawModelInput(image, cropSize, resizeShortestEdge)
  const pixels = imageData.data
  const tensorData = new Float32Array(3 * cropSize * cropSize)
  const planeSize = cropSize * cropSize
  const means = config.mean ?? [0.5, 0.5, 0.5]
  const stds = config.std ?? [0.5, 0.5, 0.5]

  for (let index = 0; index < planeSize; index++) {
    const pixelOffset = index * 4
    tensorData[index] =
      (pixels[pixelOffset] / 255 - means[0]) / stds[0]
    tensorData[planeSize + index] =
      (pixels[pixelOffset + 1] / 255 - means[1]) / stds[1]
    tensorData[2 * planeSize + index] =
      (pixels[pixelOffset + 2] / 255 - means[2]) / stds[2]
  }

  const inputName = config.input_name ?? session.inputNames[0] ?? "pixel_values"
  const input = new ort.Tensor("float32", tensorData, [
    1,
    3,
    cropSize,
    cropSize,
  ])
  const output = await session.run({ [inputName]: input })
  const outputName = config.output_name ?? session.outputNames[0] ?? "logits"
  const outputTensor = output[outputName]
  if (!outputTensor || !(outputTensor.data instanceof Float32Array)) {
    throw new Error("The model returned an unsupported output tensor")
  }
  const logits = outputTensor.data
  const probabilities = softmax(logits)

  const topIndices = Array.from(probabilities.keys())
    .sort((a, b) => probabilities[b] - probabilities[a])
    .slice(0, 3)
  const topIndex = topIndices[0]

  const confidence = Math.round(probabilities[topIndex] * 100)
  if (confidence < 60) {
    throw new LowConfidencePredictionError(
      `The model is uncertain (top match ${confidence}%). No report was created. Retake a close, clear leaf photo.`,
    )
  }

  return {
    label: formatLabel(labels[topIndex] ?? "Unknown"),
    confidence,
    alternatives: topIndices.map((index) => ({
      label: formatLabel(labels[index] ?? "Unknown"),
      confidence: Math.round(probabilities[index] * 100),
    })),
  }
}
