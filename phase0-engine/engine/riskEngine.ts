import type { DiseasePrediction, RiskLevel, SensorReadings } from "../types/analysis"
import rules from "./agriRules.json"

/**
 * PLACEHOLDER LOGIC — thresholds come from agriRules.json which is
 * explicitly marked as unvalidated. Do not ship this as-is.
 */
export function calculateRisk(
  prediction: DiseasePrediction,
  readings: SensorReadings,
): RiskLevel {
  const { soilMoisture, temperature, humidity } = rules.default

  const strongDiseaseSignal =
    prediction.disease !== "healthy" && prediction.confidence >= 0.8

  const drySoil = readings.soilMoisturePercent < soilMoisture.min
  const highTemp = readings.temperatureCelsius > temperature.max
  const highHumidity = readings.humidityPercent > humidity.max

  if (strongDiseaseSignal || (drySoil && highTemp)) {
    return "high"
  }

  if (prediction.disease !== "healthy" || drySoil || highHumidity) {
    return "medium"
  }

  return "low"
}

/**
 * Maps engine RiskLevel to the ResultType your existing UI already uses
 * (see src/data/mockData.ts). Keeps the engine independent of UI naming.
 */
export function riskToResultType(risk: RiskLevel): "healthy" | "attention" | "warning" {
  if (risk === "high") return "warning"
  if (risk === "medium") return "attention"
  return "healthy"
}
