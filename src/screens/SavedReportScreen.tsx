import Button from "../components/Button"
import MetricCard from "../components/MetricCard"
import StatusBadge from "../components/StatusBadge"
import TopBar from "../components/TopBar"
import { type CropRecord } from "../data/mockData"
import { getStoredCropReport } from "../utils/reportDatabase"

interface SavedReportScreenProps {
  navigate: (screen: string) => void
  record: CropRecord
}

export default function SavedReportScreen({
  navigate,
  record,
}: SavedReportScreenProps) {
  async function handleDownloadPdf() {
    const stored = await getStoredCropReport(record.id)
    if (!stored) return

    const objectUrl = URL.createObjectURL(stored.pdf)
    const link = document.createElement("a")
    link.href = objectUrl
    link.download = stored.fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <TopBar title="Crop Report" onBack={() => navigate("home")} />

      <div className="flex-1 min-h-0 overflow-y-auto scroll-hidden px-5 pb-28 space-y-5">
        {/* Saved confirmation */}
        <div className="flex items-center gap-2.5 bg-healthy-pale rounded-xl px-4 py-3 border border-[#BBF7D0]">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M3 8L6.5 11.5L13 4.5"
              stroke="#16A34A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-[13px] font-semibold text-[#15803D]">
            Added to crop history
          </p>
        </div>

        {/* Photo */}
        {record.photoData && (
          <img
            src={record.photoData}
            alt={`${record.cropName ?? "Crop"} photo`}
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
        )}

        {/* Date + crop */}
        <div className="card p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-1">
                Date
              </p>
              <p className="font-display font-semibold text-[16px] text-charcoal">
                {record.displayDate} · {record.displayTime}
              </p>
            </div>
            <StatusBadge status={record.result} size="sm" />
          </div>

          <div className="pt-3 border-t border-border">
            <p className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-1">
              AI Observation
            </p>
            <p className="font-display font-bold text-[18px] text-charcoal">
              {record.cropName
                ? `${record.cropName}: ${record.condition}`
                : record.condition}
            </p>
            <p className="text-sm text-muted mt-0.5">
              {record.confidence}% model confidence
            </p>
          </div>

          <div className="pt-3 border-t border-border">
            <p className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-3">
              Field Conditions
            </p>
            <div className="flex gap-3">
              <MetricCard type="moisture" value={record.moisture} />
              <MetricCard type="temp" value={record.temp} />
              <MetricCard type="humidity" value={record.humidity} />
            </div>
          </div>

          <div className="pt-3 border-t border-border">
            <p className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-2">
              Recommendation
            </p>
            <p className="text-[14px] text-charcoal leading-relaxed">
              {record.recommendation}
            </p>
          </div>
          {record.reportWarnings && record.reportWarnings.length > 0 && (
            <div className="pt-3 border-t border-border">
              <p className="text-[12px] font-semibold text-muted uppercase tracking-wider mb-2">
                Care Warnings
              </p>
              {record.reportWarnings.map((warning) => (
                <p
                  key={warning}
                  className="text-[14px] text-charcoal leading-relaxed"
                >
                  {warning}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* AI disclaimer */}
        <div className="bg-[#FFFBF0] rounded-xl px-4 py-3 border border-amber/20">
          <p className="text-[12px] text-[#92700B] leading-relaxed">
            AI results are indications only. Always inspect the crop in person
            and seek appropriate agricultural guidance when needed.
          </p>
        </div>

        <div className="space-y-3">
          <Button variant="primary" onClick={() => navigate("home")}>
            Back to Home
          </Button>
          <Button variant="secondary" onClick={() => void handleDownloadPdf()}>
            Download PDF Report
          </Button>
          <Button variant="outline" onClick={() => navigate("history")}>
            View Crop History
          </Button>
        </div>
      </div>
    </div>
  )
}
