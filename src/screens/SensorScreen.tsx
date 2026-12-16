import { useState, useEffect } from "react"
import Button from "../components/Button"
import MetricCard from "../components/MetricCard"
import ProgressStep from "../components/ProgressStep"
import TopBar from "../components/TopBar"
import type { SensorData } from "../utils/report"

interface SensorScreenProps {
  navigate: (screen: string) => void
  subState?: "connecting" | "connected" | "disconnected"
  onContinue?: () => void
  sensorData: SensorData
  onSensorChange: (sensor: SensorData) => void
}

type StepState = "done" | "active" | "pending"

const STEPS = [
  "Sensor connected",
  "Soil moisture received",
  "Temperature received",
  "Humidity received",
]

export default function SensorScreen({
  navigate,
  subState = "connecting",
  onContinue,
  sensorData,
  onSensorChange,
}: SensorScreenProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] =
    useState<"connecting" | "connected" | "disconnected">(subState)
  const [liveSimulation, setLiveSimulation] = useState(true)

  useEffect(() => {
    if (!liveSimulation || phase !== "connected") return
    const interval = window.setInterval(() => {
      onSensorChange({
        ...sensorData,
        soilMoisture: Math.round(
          Math.min(75, Math.max(20, sensorData.soilMoisture + (Math.random() * 4 - 2))) * 10,
        ) / 10,
        soilTemp: Math.round(
          (sensorData.soilTemp + (Math.random() * 0.8 - 0.4)) * 10,
        ) / 10,
        airTemp: Math.round(
          (sensorData.airTemp + (Math.random() * 1.2 - 0.6)) * 10,
        ) / 10,
        airHumidity: Math.round(
          Math.min(95, Math.max(35, sensorData.airHumidity + (Math.random() * 3 - 1.5))) * 10,
        ) / 10,
        batteryLevel: Math.max(1, sensorData.batteryLevel - (Math.random() > 0.9 ? 1 : 0)),
      })
    }, 2000)
    return () => window.clearInterval(interval)
  }, [liveSimulation, onSensorChange, phase, sensorData])

  useEffect(() => {
    if (phase !== "connecting") return
    const timers: ReturnType<typeof setTimeout>[] = []
    STEPS.forEach((_, i) => {
      timers.push(setTimeout(() => setStepIndex(i + 1), (i + 1) * 700))
    })
    timers.push(
      setTimeout(() => setPhase("connected"), STEPS.length * 700 + 400),
    )
    return () => timers.forEach(clearTimeout)
  }, [phase])

  const getStepState = (i: number): StepState => {
    if (i < stepIndex) return "done"
    if (i === stepIndex) return "active"
    return "pending"
  }

  if (phase === "disconnected") {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <TopBar title="Field Conditions" onBack={() => navigate("home")} />
        <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6 text-center pb-16">
          <div className="w-20 h-20 rounded-3xl bg-danger-pale flex items-center justify-center text-4xl">
            🔴
          </div>
          <div className="space-y-2">
            <h2 className="font-display font-bold text-[22px] text-charcoal">
              Sensor disconnected
            </h2>
            <p className="text-[15px] text-muted leading-relaxed">
              Make sure your field sensor is powered on and nearby, then try
              again.
            </p>
          </div>
          <div className="w-full space-y-3">
            <Button variant="primary" onClick={() => setPhase("connecting")}>
              Try Again
            </Button>
            <Button variant="outline" onClick={() => navigate("home")}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === "connected") {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <TopBar title="Field Conditions" onBack={() => navigate("home")} />
        <div className="camera-flow-scroll scroll-hidden flex flex-col gap-5 px-5">
          <div className="rounded-3xl bg-[#1E4A20] p-6 text-white shadow-lg">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl">
                ✓
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
                  Field sensor ready
                </p>
                <h2 className="mt-1 font-display text-[22px] font-bold leading-tight">
                  Readings received
                </h2>
                <p className="mt-1 text-[13px] text-white/75">
                  Your field conditions are ready for the crop check.
                </p>
              </div>
            </div>
          </div>

          <div className="card flex-1 p-5">
            <h2 className="mb-4 font-display text-[16px] font-bold text-charcoal">
              Current field readings
            </h2>
            <div className="flex gap-3">
              <MetricCard type="moisture" value={sensorData.soilMoisture} />
              <MetricCard type="temp" value={sensorData.airTemp} />
              <MetricCard type="humidity" value={sensorData.airHumidity} />
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-[16px] font-bold text-charcoal">
                  Live Simulation Mode
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Smoothly update field readings every 2 seconds
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLiveSimulation((enabled) => !enabled)}
                className={`relative h-7 w-12 rounded-full transition-colors ${
                  liveSimulation ? "bg-brand" : "bg-border"
                }`}
                aria-label="Toggle live simulation mode"
                aria-pressed={liveSimulation}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    liveSimulation ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <form
              className="grid grid-cols-2 gap-3"
              onSubmit={(event) => event.preventDefault()}
            >
              {[
                ["soilMoisture", "Soil moisture (%)", sensorData.soilMoisture],
                ["soilTemp", "Soil temp (°C)", sensorData.soilTemp],
                ["airTemp", "Air temp (°C)", sensorData.airTemp],
                ["airHumidity", "Air humidity (%)", sensorData.airHumidity],
              ].map(([key, label, value]) => (
                <label key={String(key)} className="text-xs font-semibold text-muted">
                  {String(label)}
                  <input
                    type="number"
                    step="0.1"
                    value={String(value)}
                    onChange={(event) => {
                      const number = Number(event.target.value)
                      if (!Number.isFinite(number)) return
                      onSensorChange({
                        ...sensorData,
                        [String(key)]: number,
                      })
                    }}
                    className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-charcoal"
                  />
                </label>
              ))}
            </form>
          </div>

          <button
            type="button"
            onClick={() =>
              onContinue ? onContinue() : navigate("crop-photo")
            }
            className="group flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-[#C4D9C5] bg-white px-3.5 py-3 text-left shadow-sm transition hover:border-brand hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-pale text-xl" aria-hidden="true">
              📷
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-charcoal">
                Continue to photo
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                Open camera to capture your crop
              </span>
            </span>
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand text-lg text-white transition-transform group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    )
  }

  // Connecting state
  return (
    <div className="flex-1 flex flex-col">
      <TopBar
        title="Checking field conditions"
        onBack={() => navigate("home")}
      />
      <div className="camera-flow-scroll scroll-hidden flex flex-col gap-5 px-5">
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-3xl bg-[#1E4A20] px-6 py-7 text-center text-white shadow-lg">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
            <div className="absolute inset-0 rounded-full border-2 border-white/25 border-t-white animate-spin-ring" />
            <span className="text-3xl" aria-hidden="true">📡</span>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
              Live field connection
            </p>
            <h2 className="mt-1 font-display text-[21px] font-bold">
              Reading your field
            </h2>
            <p className="mt-1 text-[13px] text-white/75">
              Keep your sensor powered on and nearby.
            </p>
          </div>
        </div>

        <div className="card flex-1 space-y-4 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            Connection progress
          </p>
          {STEPS.map((label, i) => (
            <ProgressStep key={i} label={label} state={getStepState(i)} />
          ))}
        </div>

        <button
          onClick={() => setPhase("disconnected")}
          className="mx-auto block py-2 text-xs text-muted underline underline-offset-2"
        >
          Having trouble connecting?
        </button>
      </div>
    </div>
  )
}
