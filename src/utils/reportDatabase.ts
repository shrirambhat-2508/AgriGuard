import type { CropRecord } from "../data/mockData"

export interface StoredCropReport {
  id: string
  record: CropRecord
  pdf: Blob
  createdAt: string
  fileName: string
}

const DATABASE_NAME = "agriguard-reports"
const DATABASE_VERSION = 1
const STORE_NAME = "pdf-reports"

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("Could not open report database"))
  })
}

export async function saveCropReportPdf(
  report: CropRecord,
  pdf: Blob,
): Promise<StoredCropReport> {
  const database = await openDatabase()
  const stored: StoredCropReport = {
    id: report.id,
    record: report,
    pdf,
    createdAt: new Date().toISOString(),
    fileName: `agriguard-${report.id.slice(0, 8)}-${report.date}.pdf`,
  }

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite")
    transaction.objectStore(STORE_NAME).put(stored)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not store the PDF report"))
  })
  database.close()
  return stored
}

export async function getStoredCropReport(
  reportId: string,
): Promise<StoredCropReport | undefined> {
  const database = await openDatabase()
  const stored = await new Promise<StoredCropReport | undefined>(
    (resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly")
      const request = transaction.objectStore(STORE_NAME).get(reportId)
      request.onsuccess = () => resolve(request.result as StoredCropReport | undefined)
      request.onerror = () =>
        reject(request.error ?? new Error("Could not read the PDF report"))
    },
  )
  database.close()
  return stored
}
