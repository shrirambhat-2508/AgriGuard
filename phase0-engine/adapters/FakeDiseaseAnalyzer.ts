import type { DiseaseAnalyzer, DiseasePrediction } from "../types/analysis"

/**
 * Stands in for OnnxDiseaseAnalyzer until the real Verdant ONNX model is wired in.
 * Same interface — swap this out later with zero changes to analysisService.
 */
export class FakeDiseaseAnalyzer implements DiseaseAnalyzer {
  async predictDisease(_photoUri: string): Promise<DiseasePrediction> {
    // Simulates model inference delay
    await new Promise((r) => setTimeout(r, 500))

    return {
      disease: "early_blight",
      confidence: 0.87,
      modelVersion: "fake-v0",
    }
  }
}
