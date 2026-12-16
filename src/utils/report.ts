export interface SensorData {
  soilMoisture: number
  soilTemp: number
  airTemp: number
  airHumidity: number
  batteryLevel: number
}

export interface CropReport {
  description: string
  cause: string
  actions: string[]
  warnings: string[]
}

const diseaseLookup: Record<
  string,
  { description: string; cause: string; actions: string[] }
> = {
  "early blight": {
    description: "Dark, target-shaped spots may develop on older leaves.",
    cause: "Often linked to Alternaria fungal infection.",
    actions: [
      "Remove badly affected leaves.",
      "Avoid overhead watering and keep foliage dry.",
      "Monitor nearby plants for similar spots.",
    ],
  },
  "late blight": {
    description: "Water-soaked patches can quickly spread across leaves.",
    cause: "A fast-spreading oomycete disease favored by wet conditions.",
    actions: [
      "Remove infected plant material safely.",
      "Keep leaves dry and improve airflow.",
      "Check the crop again every day.",
    ],
  },
  "leaf mold": {
    description: "Yellow areas with mold-like growth may appear on leaves.",
    cause: "Humidity and poor air circulation encourage fungal growth.",
    actions: [
      "Increase spacing and airflow around plants.",
      "Avoid wetting leaves during watering.",
      "Remove leaves with heavy mold growth.",
    ],
  },
  healthy: {
    description: "No clear disease pattern was identified in the leaf image.",
    cause: "The crop appears to be within a healthy range.",
    actions: [
      "Continue regular watering and field checks.",
      "Keep leaves clean and monitor new growth.",
      "Repeat the photo check if symptoms appear.",
    ],
  },
}

function cleanDiseaseKey(label: string): string {
  const lower = label.toLowerCase()
  for (const key of Object.keys(diseaseLookup)) {
    if (lower.includes(key)) return key
  }
  if (lower.includes("healthy")) return "healthy"
  return "other"
}

const genericDisease = {
  description: "The model identified a disease or stress pattern.",
  cause: "The exact cause could not be matched to a built-in care guide.",
  actions: [
    "Inspect the affected leaves closely.",
    "Avoid watering the foliage directly.",
    "Compare the image with local agricultural guidance.",
  ],
}

export function generateCropReport(
  diseaseLabel: string,
  confidence: number,
  sensorData: SensorData,
): CropReport {
  const key = cleanDiseaseKey(diseaseLabel)
  const disease =
    key === "healthy"
      ? diseaseLookup.healthy
      : key === "other"
        ? genericDisease
        : diseaseLookup[key]
  const warnings: string[] = []

  if (confidence < 60) {
    warnings.push("Retake the leaf photo in clearer lighting.")
  }
  if (sensorData.soilMoisture < 30 && sensorData.airTemp > 35) {
    warnings.push("Possible Water Stress")
  }
  if (key !== "healthy" && sensorData.airHumidity > 75) {
    warnings.push("High humidity can accelerate fungal spread.")
  }

  return {
    description: disease.description,
    cause: disease.cause,
    actions: disease.actions,
    warnings,
  }
}
