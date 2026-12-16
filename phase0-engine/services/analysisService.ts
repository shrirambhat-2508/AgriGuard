import { calculateRisk, riskToResultType } from "../engine/riskEngine"
import { getRecommendations, getWhatItMeans } from "../engine/recommendationEngine"
import type {
  AnalysisRepository,
  AnalysisResult,
  DiseaseAnalyzer,
  SensorReader,
} from "../types/analysis"

export type AnalysisDependencies = {
  analyzer: DiseaseAnalyzer
  sensors: SensorReader
  repository: AnalysisRepository
}

/**
 * Coordinates one full analysis: photo -> AI prediction, sensors -> readings,
 * combines both into risk + recommendations, saves the result.
 *
 * Does not know or care whether dependencies are fake or real
 * (ONNX/BLE/SQLite). That's the whole point of the interfaces.
 */
export async function analyzeCrop(
  cropId: string,
  photoUri: string,
  dependencies: AnalysisDependencies,
  cropName?: string,
): Promise<AnalysisResult> {
  const [prediction, readings] = await Promise.all([
    dependencies.analyzer.predictDisease(photoUri),
    dependencies.sensors.readLatest(),
  ])

  const risk = calculateRisk(prediction, readings)

  const result: AnalysisResult = {
    cropId,
    cropName,
    risk,
    prediction,
    recommendations: getRecommendations(risk, prediction, readings),
    whatItMeans: getWhatItMeans(risk, prediction),
    readings,
    createdAt: new Date().toISOString(),
  }

  await dependencies.repository.save(result)
  return result
}

// Convenience export so screens don't need to import riskEngine directly
export { riskToResultType }
