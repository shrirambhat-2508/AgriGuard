import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import TopBar from "../components/TopBar"
import Button from "../components/Button"
import { type Crop } from "../data/crops"
import { type CropRecord } from "../data/mockData"

interface SettingsScreenProps {
  navigate: (screen: string) => void
  recordCount: number
  records: CropRecord[]
  clearHistory: () => void
  darkMode?: boolean
  onToggleDark?: () => void
  activeCrop?: Crop
  settingsScrollTop: number
  onSettingsScroll: (scrollTop: number) => void
}

function SettingsRow({
  label,
  value,
  onPress,
  toggle,
  toggled,
  onToggle,
  destructive,
  staticRow,
}: {
  label: string
  value?: string
  onPress?: () => void
  toggle?: boolean
  toggled?: boolean
  onToggle?: () => void
  destructive?: boolean
  staticRow?: boolean
}) {
  const showChevron = !toggle && !destructive && !staticRow
  return (
    <button
      onClick={toggle ? onToggle : onPress}
      disabled={staticRow}
      aria-pressed={toggle ? Boolean(toggled) : undefined}
      className="w-full flex items-center justify-between py-3 px-4 text-left transition-colors active:scale-[0.98]"
      style={{
        cursor: staticRow ? "default" : "pointer",
        background: "transparent",
      }}
    >
      <span
        className="text-[15px] font-medium flex items-center gap-2"
        style={{ color: destructive ? "#DC2626" : "var(--color-charcoal)" }}
      >
        {label}
      </span>
      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
        {value && (
          <span
            className="text-[13px] font-medium"
            style={{ color: "var(--color-muted)" }}
          >
            {value}
          </span>
        )}
        {toggle ? (
          <div
            className="w-11 h-6 rounded-full transition-all flex-shrink-0"
            style={{ background: toggled ? "#2C5F2E" : "var(--color-border)" }}
          >
            <div
              className="w-5 h-5 rounded-full bg-white mt-0.5 shadow-sm transition-transform"
              style={{
                transform: toggled ? "translateX(22px)" : "translateX(2px)",
              }}
            />
          </div>
        ) : showChevron ? (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M6 12L10 8L6 4"
              stroke="var(--color-muted)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
      </div>
    </button>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="tile-enter">
      <p
        className="text-xs font-medium px-1 mb-2"
        style={{ color: "var(--color-muted)" }}
      >
        {title}
      </p>
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--color-card)",
          border: "1px solid var(--color-border)",
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          transition: "background 0.25s ease, border-color 0.25s ease",
        }}
      >
        <div
          style={{ borderColor: "var(--color-border)" }}
          className="divide-y divide-border"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function Modal({
  title,
  children,
  onClose,
  isClosing,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
  isClosing: boolean
}) {
  return (
    <div
      className={`settings-modal absolute inset-0 z-50 flex flex-col justify-end${isClosing ? " is-closing" : ""}`}
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="settings-modal__panel rounded-t-3xl px-5 pt-6 pb-10 space-y-4"
        style={{ background: "var(--color-card)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-10 h-1 rounded-full mx-auto -mt-1 mb-2"
          style={{ background: "var(--color-border)" }}
        />
        <h3
          className="font-display font-bold text-[20px]"
          style={{ color: "var(--color-charcoal)" }}
        >
          {title}
        </h3>
        {children}
      </div>
    </div>
  )
}

type ModalType = "clear-history" | "export-data" | "privacy" | "disclaimer" | "ai-model" | null

async function createCropReportPdf(
  records: CropRecord[],
  defaultCropName: string,
) {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF()
  const margin = 18
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const contentWidth = pageWidth - margin * 2
  let cursorY = 22

  pdf.setFillColor(44, 95, 46)
  pdf.rect(0, 0, pageWidth, 7, "F")

  function writeText(
    text: string,
    fontSize = 10,
    bold = false,
    color: [number, number, number] = [28, 28, 30],
  ) {
    pdf.setFont("helvetica", bold ? "bold" : "normal")
    pdf.setFontSize(fontSize)
    pdf.setTextColor(color[0], color[1], color[2])

    const lines = pdf.splitTextToSize(text, contentWidth)
    const lineHeight = fontSize * 0.48
    for (const line of lines) {
      if (cursorY + lineHeight > pageHeight - margin) {
        pdf.addPage()
        cursorY = margin
      }
      pdf.text(line, margin, cursorY)
      cursorY += lineHeight
    }
  }

  writeText("AgriGuard Crop Health Report", 20, true, [44, 95, 46])
  writeText(
    `Exported ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date())}`,
    9,
    false,
    [107, 114, 128],
  )
  writeText(`${records.length} saved crop records`, 10, true)
  cursorY += 5

  if (records.length === 0) {
    writeText("No crop records have been saved yet.", 10)
  }

  records.forEach((record, index) => {
    cursorY += 3
    writeText(
      `${index + 1}. ${record.cropName ?? defaultCropName} - ${record.displayDate} at ${record.displayTime}`,
      13,
      true,
      [44, 95, 46],
    )
    writeText(`Finding: ${record.condition} (${record.result})`, 10, true)
    writeText(`Confidence: ${record.confidence}%`, 9)
    writeText(
      `Field readings: Soil moisture ${record.moisture}% | Temperature ${record.temp} C | Humidity ${record.humidity}%`,
      9,
    )
    writeText("What it means", 9, true)
    writeText(record.whatItMeans, 9)
    writeText("Recommendation", 9, true)
    writeText(record.recommendation, 9)
    if (record.reportWarnings?.length) {
      writeText("Care warnings", 9, true)
      record.reportWarnings.forEach((warning) => writeText(warning, 9))
    }
    cursorY += 4
  })

  const pageCount = pdf.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8)
    pdf.setTextColor(107, 114, 128)
    pdf.text(`${page} / ${pageCount}`, pageWidth - margin, pageHeight - 8, {
      align: "right",
    })
  }

  return pdf.output("blob")
}

export default function SettingsScreen({
  navigate,
  recordCount,
  records,
  clearHistory,
  darkMode,
  onToggleDark,
  activeCrop,
  settingsScrollTop,
  onSettingsScroll,
}: SettingsScreenProps) {
  const [modal, setModal] = useState<ModalType>(null)
  const [isModalClosing, setIsModalClosing] = useState(false)
  const [exported, setExported] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const modalCloseTimer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = settingsScrollTop
  }, [settingsScrollTop])

  useEffect(
    () => () => {
      if (modalCloseTimer.current !== undefined) {
        window.clearTimeout(modalCloseTimer.current)
      }
    },
    [],
  )

  function closeModal() {
    if (isModalClosing || modalCloseTimer.current !== undefined) return
    setIsModalClosing(true)
    modalCloseTimer.current = window.setTimeout(() => {
      setModal(null)
      setIsModalClosing(false)
      modalCloseTimer.current = undefined
    }, 200)
  }

  function handleClearConfirm() {
    clearHistory()
    closeModal()
  }

  async function handleExportConfirm() {
    const file = await createCropReportPdf(records, activeCrop?.name ?? "Crop")
    const objectUrl = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = objectUrl
    link.download = `agriguard-crop-report-${new Date().toISOString().slice(0, 10)}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)

    setExported(true)
    setTimeout(() => setExported(false), 3000)
    closeModal()
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col relative">
      <TopBar title="Settings" />

      <div
        ref={scrollRef}
        onScroll={(event) => onSettingsScroll(event.currentTarget.scrollTop)}
        className="settings-scroll flex-1 min-h-0 overflow-y-auto scroll-hidden px-5 pb-28 space-y-4"
      >
        {/* Export success toast */}
        {exported && (
          <div
            className="rounded-xl px-4 py-3 flex items-center gap-2"
            style={{
              background: "var(--color-healthy-pale)",
              border: "1px solid #BBF7D0",
            }}
          >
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
              PDF download started
            </p>
          </div>
        )}

        {/* ── Appearance ── */}
        <Section title="Appearance">
          <SettingsRow
            label="Dark Mode"
            value={darkMode ? "On" : "Off"}
            toggle
            toggled={darkMode}
            onToggle={onToggleDark}
          />
        </Section>

        <Section title="Crop">
          <SettingsRow
            label="Manage Crops"
            value={activeCrop?.name ?? "Tomato"}
            onPress={() => navigate("manage-crops")}
          />
        </Section>

        <Section title="Sensor input">
          <SettingsRow
            label="Input mode"
            value="Demo / manual"
            staticRow
          />
        </Section>

        <Section title="Crop reports">
          <SettingsRow
            label="Crop History"
            value={`${recordCount} record${recordCount !== 1 ? "s" : ""}`}
            onPress={() => navigate("history")}
          />
          <SettingsRow
            label="Export Data"
            onPress={() => setModal("export-data")}
          />
          <SettingsRow
            label="Clear History"
            destructive
            onPress={() => setModal("clear-history")}
          />
        </Section>

        <Section title="About">
          <SettingsRow
            label="About AgriGuard"
            onPress={() => navigate("about")}
          />
          <SettingsRow
            label="AI Model"
            value="Verdant · MobileNetV2"
            onPress={() => setModal("ai-model")}
          />
          <SettingsRow
            label="Privacy"
            onPress={() => setModal("privacy")}
          />
          <SettingsRow
            label="Disclaimer"
            onPress={() => setModal("disclaimer")}
          />
        </Section>

        <p
          className="text-center text-[11px] font-medium pb-2"
          style={{ color: "var(--color-muted)", opacity: 0.6 }}
        >
          Crop history and saved PDFs stay in this browser
        </p>
      </div>

      {/* ── Modals ── */}

      {modal === "clear-history" && (
        <Modal title="Clear crop history?" onClose={closeModal} isClosing={isModalClosing}>
          <p
            className="text-[15px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            This will permanently remove all {recordCount} saved crop records.
            This action cannot be undone.
          </p>
          <div className="space-y-2 pt-2">
            <Button variant="destructive" onClick={handleClearConfirm}>
              Clear All Records
            </Button>
            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
        </Modal>
      )}

      {modal === "export-data" && (
        <Modal title="Export crop data" onClose={closeModal} isClosing={isModalClosing}>
          <p
            className="text-[15px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            Your {recordCount} crop records will be exported as a PDF report and
            saved to your device.
          </p>
          <div className="space-y-2 pt-2">
            <Button variant="primary" onClick={handleExportConfirm}>
              Export to Device
            </Button>
            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
        </Modal>
      )}

      {modal === "ai-model" && (
        <Modal title="AI Model" onClose={closeModal} isClosing={isModalClosing}>
          <div className="space-y-2 text-[14px]">
            {[
              ["Model", "Verdant leaf-condition head"],
              ["Architecture", "MobileNetV2 · ONNX FP32"],
              ["Classes", "38 PlantVillage categories"],
              ["Runtime", "ONNX Runtime Web · browser"],
              ["Input", "224 × 224 RGB · center crop"],
              ["Report gate", "At least 60% model confidence"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span style={{ color: "var(--color-muted)" }}>{k}</span>
                <span
                  className="font-medium"
                  style={{ color: "var(--color-charcoal)" }}
                >
                  {v}
                </span>
              </div>
            ))}
          </div>
          <p
            className="text-[12px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            This classifier was trained on lab-style PlantVillage images. It
            always selects from its 38 known classes, so confidence is not a
            correctness score and field-photo accuracy is not established.
            Treat results as a demo indication, not a diagnosis. Inference runs
            in this browser; photos are not uploaded for analysis.
          </p>
          <Button variant="outline" onClick={closeModal}>
            Close
          </Button>
        </Modal>
      )}

      {modal === "privacy" && (
        <Modal title="Privacy" onClose={closeModal} isClosing={isModalClosing}>
          <p
            className="text-[15px] leading-relaxed"
            style={{ color: "var(--color-charcoal)" }}
          >
            AgriGuard stores all data locally on your device. No crop
            photos, sensor readings, or personal information are transmitted to
            any external server.
          </p>
          <p
            className="text-[14px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            The application works entirely offline and does not require an
            internet connection.
          </p>
          <Button variant="outline" onClick={closeModal}>
            Close
          </Button>
        </Modal>
      )}

      {modal === "disclaimer" && (
        <Modal title="Disclaimer" onClose={closeModal} isClosing={isModalClosing}>
          <p
            className="text-[15px] leading-relaxed"
            style={{ color: "var(--color-charcoal)" }}
          >
            AI results are indications and should not be treated as confirmed
            agricultural diagnosis.
          </p>
          <p
            className="text-[14px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            Always inspect the crop in person and use appropriate agricultural
            guidance. AgriGuard is an advisory tool, not a replacement
            for professional advice.
          </p>
          <Button variant="outline" onClick={closeModal}>
            Close
          </Button>
        </Modal>
      )}
    </div>
  )
}
