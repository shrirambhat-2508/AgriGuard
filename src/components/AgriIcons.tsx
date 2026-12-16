import type { ReactNode, SVGProps } from "react"

export function BrandMark({
  size = 24,

  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 54 54"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M27 48V27"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M27 27C27 27 14 23 11 9C11 9 24 7 31 16C35.5 22 33 27 27 27Z"
        fill="currentColor"
      />
      <path
        d="M27 33C27 33 38 28 43 16C43 16 31 13 25 22C22 27 24 33 27 33Z"
        fill="currentColor"
        opacity="0.55"
      />
    </svg>
  )
}

export function ThemeIcon({ darkMode }: { darkMode: boolean }) {
  return darkMode ? (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.5V4M12 20V21.5M4.93 4.93L6 6M18 18L19.07 19.07M2.5 12H4M20 12H21.5M4.93 19.07L6 18M18 6L19.07 4.93"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.4 8.4 0 1 0 20.2 15.1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export type NavIconName = "home" | "insights" | "history" | "settings" | "check"

export type UiIconName =
  | "alert"
  | "arrow"
  | "bell"
  | "camera"
  | "chart"
  | "check"
  | "cloud"
  | "droplet"
  | "history"
  | "flower"
  | "grain"
  | "humidity"
  | "info"
  | "leaf"
  | "lock"
  | "moon"
  | "package"
  | "plus"
  | "search"
  | "sensor"
  | "sprout"
  | "sun"
  | "thermometer"
  | "tree"
  | "trash"
  | "upload"

export function UiIcon({
  name,
  size = 20,
  className,
}: {
  name: UiIconName
  size?: number
  className?: string
}) {
  let shape: ReactNode
  switch (name) {
    case "alert":
      shape = <><path d="M12 3 2.8 19h18.4L12 3Z" /><path d="M12 9v4m0 3h.01" /></>
      break
    case "arrow":
      shape = <path d="M5 12h14m-6-6 6 6-6 6" />
      break
    case "bell":
      shape = <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>
      break
    case "camera":
      shape = <><path d="M4 7h3l1.5-2h7L17 7h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 7Z" /><circle cx="12" cy="13" r="3" /></>
      break
    case "chart":
      shape = <><path d="M3 19V5m0 14h18" /><path d="m6 15 4-4 3 2 6-7" /></>
      break
    case "check":
      shape = <path d="m5 12 4 4L19 6" />
      break
    case "cloud":
      shape = <path d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z" />
      break
    case "droplet":
      shape = <path d="M12 3s7 7.1 7 12a7 7 0 0 1-14 0c0-4.9 7-12 7-12Z" />
      break
    case "history":
      shape = <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5m4-1v5l3 2" /></>
      break
    case "flower":
      shape = <><path d="M12 12v9m0-9c-1-3-5-3-5-6a3 3 0 0 1 5-2 3 3 0 0 1 5 2c0 3-4 3-5 6Zm0 0c-3-1-3-5-6-5a3 3 0 0 0-2 5 3 3 0 0 0 2 5c3 0 3-4 6-5Zm0 0c3-1 3-5 6-5a3 3 0 0 1 2 5 3 3 0 0 1-2 5c-3 0-3-4-6-5Z" /></>
      break
    case "grain":
      shape = <><path d="M12 21V4m0 7c-4 0-6-2-6-5 4 0 6 2 6 5Zm0-3c4 0 6-2 6-5-4 0-6 2-6 5Zm0 9c-4 0-6-2-6-5 4 0 6 2 6 5Zm0-3c4 0 6-2 6-5-4 0-6 2-6 5Z" /></>
      break
    case "humidity":
      shape = <><path d="M8 3v9m0 0a3 3 0 1 0 3 3c0-1.7-3-6-3-6Z" /><path d="M16 5c1.7 2 3 3.8 3 5a3 3 0 0 1-6 0c0-1.1 1.3-3 3-5Z" /></>
      break
    case "info":
      shape = <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>
      break
    case "leaf":
      shape = <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z" /><path d="M4 21c3-5 7-8 12-11" /></>
      break
    case "lock":
      shape = <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>
      break
    case "moon":
      shape = <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />
      break
    case "package":
      shape = <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8m-9 5v9m-4-17 9 5" /></>
      break
    case "plus":
      shape = <path d="M12 5v14m-7-7h14" />
      break
    case "search":
      shape = <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>
      break
    case "sensor":
      shape = <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4" /></>
      break
    case "sprout":
      shape = <><path d="M12 21v-9m0 4c-5 0-8-3-8-8 5 0 8 3 8 8Zm0-3c0-5 3-8 8-8 0 5-3 8-8 8Z" /></>
      break
    case "sun":
      shape = <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>
      break
    case "thermometer":
      shape = <><path d="M14 14.8V5a3 3 0 0 0-6 0v9.8a5 5 0 1 0 6 0Z" /><path d="M11 11v6" /></>
      break
    case "tree":
      shape = <><path d="M12 21v-5m0-13 7 9h-4l4 4H5l4-4H5l7-9Z" /></>
      break
    case "trash":
      shape = <><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>
      break
    case "upload":
      shape = <><path d="M12 16V4m0 0L8 8m4-4 4 4" /><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" /></>
      break
    default:
      shape = <path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z" />
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {shape}
    </svg>
  )
}

export function FieldScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 440 250"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="440" height="250" fill="#dbe7cf" />
      <circle cx="352" cy="54" r="25" fill="#e7c77f" />
      <path d="M0 130c72-40 141-30 207-7s143-12 233-9v136H0V130Z" fill="#a8bf8c" />
      <path d="M0 164c76-23 147-6 224 6 82 13 146-24 216-17v97H0v-86Z" fill="#66865a" />
      <path d="M0 200c86-28 158 3 242 1 82-2 137-33 198-26v75H0v-50Z" fill="#445f3b" />
      <path d="M0 221c99-20 174 8 265 4 70-3 118-23 175-22" stroke="#ad8b59" strokeWidth="4" />
      <path d="M64 193v-55m103 58v-67m103 71v-52m91 50v-62" stroke="#355a35" strokeWidth="4" strokeLinecap="round" />
      <path d="M64 155c-17-2-24-11-25-23 15 0 25 8 25 23Zm0-9c10-15 21-19 34-15-6 13-16 20-34 15Zm103 10c-18-2-26-12-27-25 16 0 26 9 27 25Zm0-10c11-16 23-19 36-15-6 13-18 20-36 15Zm103 16c-17-2-24-11-25-23 15 0 25 8 25 23Zm0-9c10-15 21-18 34-14-6 12-16 19-34 14Zm91-13c-16-2-23-11-24-23 15 0 24 8 24 23Zm0-9c10-14 20-17 32-13-6 12-15 18-32 13Z" fill="#355a35" />
      <path d="M18 239c73-18 130 9 197 1 68-8 125-27 204-16" stroke="#c6a16c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function NavIcon({
  id,

  active = false,
}: {
  id: NavIconName

  active?: boolean
}) {
  if (id === "home") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 9.5L11 3L19 9.5V18C19 18.55 18.55 19 18 19H14V14H8V19H4C3.45 19 3 18.55 3 18V9.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={active ? "currentColor" : "none"}
          fillOpacity={active ? 0.12 : 0}
        />
      </svg>
    )
  }

  if (id === "insights") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 16L8 10L12 13L19 6M3 19H19"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (id === "history") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M11 7V11L13.5 13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (id === "settings") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="11"
          cy="11"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M11 3V5M11 17V19M3 11H5M17 11H19M5.05 5.05L6.46 6.46M15.54 15.54L16.95 16.95M5.05 16.95L6.46 15.54M15.54 6.46L16.95 5.05"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M7.5 11L9.8 13.5L14.5 8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
