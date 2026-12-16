import type { AnalysisRepository, AnalysisResult } from "../types/analysis"

/**
 * For standalone engine testing only. When wired into the app,
 * use your existing localStorage save logic in App.tsx instead
 * (CROP_HISTORY_STORAGE_KEY) — no need for a separate repository there.
 */
export class FakeRepository implements AnalysisRepository {
  async save(result: AnalysisResult): Promise<void> {
    console.log("[FakeRepository] Saved analysis result:", result)
  }
}
