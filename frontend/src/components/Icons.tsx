import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function IconBase({ children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      {...props}
    >
      {children}
    </svg>
  )
}

export function ShieldIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M12 3.2 18.5 5.8v5.5c0 4.2-2.6 7.5-6.5 9.4-3.9-1.9-6.5-5.2-6.5-9.4V5.8L12 3.2Z" />
      <path strokeWidth="1.8" d="m9.2 12 1.9 1.9 3.9-4.4" />
    </IconBase>
  )
}

export function MicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect width="7" height="11" x="8.5" y="3" rx="3.5" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path strokeWidth="1.8" d="M12 17.5V21" />
      <path strokeWidth="1.8" d="M8.5 21h7" />
    </IconBase>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M6.6 4.5 9 4l2.1 4.8-1.4 1.3a10.7 10.7 0 0 0 4.2 4.2l1.3-1.4L20 15l-.5 2.4c-.2 1-1.1 1.7-2.1 1.7C10.5 19 5 13.5 4.9 6.6c0-1 .7-1.9 1.7-2.1Z" />
    </IconBase>
  )
}

export function PhoneOffIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="m4 4 16 16" />
      <path strokeWidth="1.8" d="M8.5 5.1 9 4l2.1 4.8-.7.7" />
      <path strokeWidth="1.8" d="M14 14.1 15.2 13 20 15l-.5 2.4c-.2 1-1.1 1.7-2.1 1.7-3.3 0-6.3-1.3-8.5-3.4" />
    </IconBase>
  )
}

export function BotIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect width="14" height="10" x="5" y="8" rx="4" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="M12 8V5" />
      <path strokeWidth="1.8" d="M9 12h.01M15 12h.01" />
      <path strokeWidth="1.8" d="M9.5 15h5" />
      <path strokeWidth="1.8" d="M4 13H2.5M21.5 13H20" />
    </IconBase>
  )
}

export function UsersIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M16 19c0-2-1.8-3.6-4-3.6S8 17 8 19" />
      <circle cx="12" cy="9" r="3" strokeWidth="1.8" />
      <path strokeWidth="1.6" d="M5.5 18.2c0-1.3 1-2.5 2.4-3" />
      <path strokeWidth="1.6" d="M16.1 15.2c1.4.5 2.4 1.7 2.4 3" />
      <path strokeWidth="1.6" d="M6.8 10.6a2.2 2.2 0 1 1 1.7-4" />
      <path strokeWidth="1.6" d="M15.5 6.6a2.2 2.2 0 1 1 1.7 4" />
    </IconBase>
  )
}

export function PasteIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M9 4.5h6l.8 2h1.7A1.5 1.5 0 0 1 19 8v10.5A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5V8a1.5 1.5 0 0 1 1.5-1.5h1.7l.8-2Z" />
      <path strokeWidth="1.8" d="M8.5 6.5h7" />
      <path strokeWidth="1.8" d="M8.5 11.5h7M8.5 15h5" />
    </IconBase>
  )
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" strokeWidth="1.8" />
      <path strokeWidth="2" d="m8.5 12.2 2.2 2.2 4.8-5" />
    </IconBase>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="8" r="3.5" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="M5.5 20c0-3.1 2.9-5.5 6.5-5.5s6.5 2.4 6.5 5.5" />
    </IconBase>
  )
}

export function XIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="2" d="m7 7 10 10M17 7 7 17" />
    </IconBase>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="2.2" d="m5.5 12.5 4 4 9-9.5" />
    </IconBase>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="2" d="m7 9 5 5 5-5" />
    </IconBase>
  )
}

export function SparklesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M12 3.5 13.6 8l4.4 1.6-4.4 1.6L12 15.7l-1.6-4.5L6 9.6 10.4 8 12 3.5Z" />
      <path strokeWidth="1.7" d="m18 14 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z" />
      <path strokeWidth="1.7" d="m5.5 15 .6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" />
    </IconBase>
  )
}

export function BoltIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.9" d="M13.5 2.8 5.8 13h5.1l-.4 8.2 7.7-10.5h-5.1l.4-7.9Z" />
    </IconBase>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.9" d="M19.1 5.8a4.5 4.5 0 0 0-6.4 0l-.7.7-.7-.7a4.5 4.5 0 0 0-6.4 6.4l.7.7 6.4 6.4 6.4-6.4.7-.7a4.5 4.5 0 0 0 0-6.4Z" />
    </IconBase>
  )
}

export function HeadphonesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M4.5 13.2a7.5 7.5 0 0 1 15 0" />
      <path strokeWidth="1.8" d="M5 13h3v6H6.5A1.5 1.5 0 0 1 5 17.5V13Z" />
      <path strokeWidth="1.8" d="M19 13h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5V13Z" />
    </IconBase>
  )
}

export function BellIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M18 9a6 6 0 1 0-12 0c0 6-2.2 7.1-2.2 7.1h16.4S18 15 18 9Z" />
      <path strokeWidth="1.8" d="M9.8 19a2.4 2.4 0 0 0 4.4 0" />
    </IconBase>
  )
}

export function ChartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M4 19V5" />
      <path strokeWidth="1.8" d="M4 19h16" />
      <path strokeWidth="1.8" d="M8 15v-4" />
      <path strokeWidth="1.8" d="M12 15V7" />
      <path strokeWidth="1.8" d="M16 15v-6" />
    </IconBase>
  )
}

export function MapIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="m8 18-4 2V6l4-2 8 2 4-2v14l-4 2-8-2Z" />
      <path strokeWidth="1.8" d="M8 4v14M16 6v14" />
    </IconBase>
  )
}

export function BookIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M5 4.8A2.3 2.3 0 0 1 7.3 2.5H20v16H7.3A2.3 2.3 0 0 0 5 20.8V4.8Z" />
      <path strokeWidth="1.8" d="M5 18.5A2.5 2.5 0 0 0 7.5 21H20" />
      <path strokeWidth="1.8" d="M9 7h7M9 11h5" />
    </IconBase>
  )
}

export function BuildingIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect width="12" height="17" x="6" y="3" rx="2" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01" />
    </IconBase>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z" />
      <path strokeWidth="1.8" d="M18.7 13.2a7.6 7.6 0 0 0 0-2.4l2-1.5-2-3.4-2.4 1a8 8 0 0 0-2.1-1.2L14 3h-4l-.3 2.7a8 8 0 0 0-2.1 1.2l-2.4-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 2.4l-2 1.5 2 3.4 2.4-1a8 8 0 0 0 2.1 1.2L10 21h4l.3-2.7a8 8 0 0 0 2.1-1.2l2.4 1 2-3.4-2.1-1.5Z" />
    </IconBase>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="2.1" d="M12 5v14M5 12h14" />
    </IconBase>
  )
}

export function EditIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M4 20h4l10.5-10.5a2.5 2.5 0 0 0-4-4L4 16v4Z" />
      <path strokeWidth="1.8" d="m13.5 6.5 4 4" />
    </IconBase>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M4 7h16" />
      <path strokeWidth="1.8" d="M9 7V4h6v3" />
      <path strokeWidth="1.8" d="m18 7-.8 13H6.8L6 7" />
      <path strokeWidth="1.8" d="M10 11v5M14 11v5" />
    </IconBase>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="6.5" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="m16 16 4 4" />
    </IconBase>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="M12 7.5V12l3 2" />
    </IconBase>
  )
}

export function FileIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M7 3h7l4 4v14H7V3Z" />
      <path strokeWidth="1.8" d="M14 3v5h4" />
      <path strokeWidth="1.8" d="M9.5 12h5M9.5 16h5" />
    </IconBase>
  )
}

export function BookmarkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path strokeWidth="1.8" d="M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V21l-5-3-5 3V4.5Z" />
    </IconBase>
  )
}

export function ShareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="18" cy="5" r="2.5" strokeWidth="1.8" />
      <circle cx="6" cy="12" r="2.5" strokeWidth="1.8" />
      <circle cx="18" cy="19" r="2.5" strokeWidth="1.8" />
      <path strokeWidth="1.8" d="m8.3 10.8 7.4-4.6M8.3 13.2l7.4 4.6" />
    </IconBase>
  )
}
