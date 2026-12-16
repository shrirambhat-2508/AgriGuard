/**
 * Core data types for the AgriGuard analysis engine.
 * Platform-independent — no React, no ONNX, no BLE here.
 */

export type SensorReadings = {
  soilMoisturePercent: number // 0-100
  temperatureCelsius: number
  humidityPercent: number // 0-100
  recordedAt: string // ISO timestamp
}

export type DiseasePrediction = {
  disease: string // e.g. "early_blight", "healthy"
  confidence: number // 0.0 - 1.0
  modelVersion: string
}

export type RiskLevel = "low" | "medium" | "high"

export type AnalysisResult = {
  cropId: string
  cropName?: string
  risk: RiskLevel
  prediction: DiseasePrediction
  recommendations: string[]
  whatItMeans: string
  readings: SensorReadings
  createdAt: string
}

// Contracts that real adapters (ONNX, BLE, SQLite) will implement later.
// Fake adapters implement the exact same shape.
export type DiseaseAnalyzer = {
  predictDisease(photoUri: string): Promise<DiseasePrediction>
}

export type SensorReader = {
  readLatest(): Promise<SensorReadings>
}

export type AnalysisRepository = {
  save(result: AnalysisResult): Promise<void>
}
