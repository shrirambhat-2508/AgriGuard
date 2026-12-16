export type ResultType = "healthy" | "attention" | "warning"

export interface CropRecord {
  id: string
  date: string
  displayDate: string
  displayTime: string
  month: string
  result: ResultType
  condition: string
  confidence: number
  moisture: number
  temp: number
  humidity: number
  recommendation: string
  whatItMeans: string
  cropName?: string
  photoData?: string
  reportWarnings?: string[]
  reportDescription?: string
  reportCause?: string
  modelAlternatives?: { label: string; confidence: number }[]
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function groupByMonth(
  records: CropRecord[],
): Record<string, CropRecord[]> {
  return records.reduce<Record<string, CropRecord[]>>((acc, r) => {
    if (!acc[r.month]) acc[r.month] = []
    acc[r.month].push(r)
    return acc
  }, {})
}
