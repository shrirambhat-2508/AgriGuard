import type { DiseasePrediction, RiskLevel, SensorReadings } from "../types/analysis"
import rules from "./agriRules.json"

/**
 * PLACEHOLDER LOGIC. Same caveat as riskEngine — not agriculturally validated.
 */
export function getRecommendations(
  risk: RiskLevel,
  prediction: DiseasePrediction,
  readings: SensorReadings,
): string[] {
  const { soilMoisture, humidity } = rules.default
  const recommendations: string[] = []

  if (readings.soilMoisturePercent < soilMoisture.min) {
    recommendations.push("Soil moisture is low. Water the crop soon.")
  }

  if (readings.humidityPercent > humidity.max) {
    recommendations.push("Humidity is high. Inspect leaves for early signs of fungal disease.")
  }

  if (prediction.disease !== "healthy" && prediction.confidence >= 0.8) {
    recommendations.push(
      `Possible ${prediction.disease.replace(/_/g, " ")} detected. Isolate affected plants if confirmed.`,
    )
  }

  if (risk === "high") {
    recommendations.push("Conditions indicate high risk — consider consulting a local agricultural expert.")
  }

  if (recommendations.length === 0) {
    recommendations.push("Conditions look stable. Continue regular monitoring.")
  }

  return recommendations
}

export function getWhatItMeans(risk: RiskLevel, prediction: DiseasePrediction): string {
  if (prediction.disease === "healthy") {
    return "Your crop shows no visible signs of disease and field conditions are within a normal range."
  }
  if (risk === "high") {
    return `The photo and field conditions together suggest a real risk of ${prediction.disease.replace(/_/g, " ")}. Acting soon reduces the chance of spread.`
  }
  if (risk === "medium") {
    return `There are some signs worth watching — either the photo or the field conditions (or both) are slightly outside the normal range.`
  }
  return "Conditions are within the normal range, but keep monitoring."
}
