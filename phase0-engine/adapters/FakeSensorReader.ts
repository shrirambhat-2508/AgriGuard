import type { SensorReader, SensorReadings } from "../types/analysis"

/**
 * Stands in for BleSensorReader until the Pico W hardware exists.
 * Same interface — swap this out later with zero changes to analysisService.
 */
export class FakeSensorReader implements SensorReader {
  async readLatest(): Promise<SensorReadings> {
    await new Promise((r) => setTimeout(r, 300))

    return {
      soilMoisturePercent: 41,
      temperatureCelsius: 28.7,
      humidityPercent: 64,
      recordedAt: new Date().toISOString(),
    }
  }
}
