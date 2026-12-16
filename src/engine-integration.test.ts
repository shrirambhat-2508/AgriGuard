import { describe, expect, it } from "vitest"
import { analyzeCrop } from "../phase0-engine/services/analysisService"
import type { AnalysisDependencies } from "../phase0-engine/services/analysisService"

describe("analysis engine integration", () => {
  it("returns a risk result and recommendations from the engine bundle", async () => {
    const dependencies: AnalysisDependencies = {
      analyzer: {
        async predictDisease() {
          return {
            disease: "early_blight",
            confidence: 0.87,
            modelVersion: "fake-v0",
          }
        },
      },
      sensors: {
        async readLatest() {
          return {
            soilMoisturePercent: 41,
            temperatureCelsius: 28.7,
            humidityPercent: 64,
            recordedAt: new Date().toISOString(),
          }
        },
      },
      repository: {
        async save() {},
      },
    }

    const result = await analyzeCrop("tomato", "data:image/jpeg;base64,abc", dependencies, "Tomato")

    expect(result.risk).toBe("high")
    expect(result.recommendations.length).toBeGreaterThan(0)
    expect(result.whatItMeans).toContain("risk")
  })
})
