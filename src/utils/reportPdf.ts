import type { CropRecord } from "../data/mockData"

export async function createCropReportPdf(
  records: CropRecord[],
  defaultCropName: string,
): Promise<Blob> {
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
    pdf.setTextColor(...color)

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
    `Exported ${new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date())}`,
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
