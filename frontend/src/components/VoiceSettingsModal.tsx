import { useState } from 'react'
import {
  BoltIcon,
  CheckIcon,
  ChevronDownIcon,
  HeadphonesIcon,
  HeartIcon,
  MicIcon,
  ShieldIcon,
  SparklesIcon,
  UserIcon,
  XIcon,
} from './Icons'

interface VoiceSettingsModalProps {
  open: boolean
  onClose: () => void
}

type VoiceId = 'aura' | 'sol' | 'mira' | 'atlas'
type PersonalityId = 'calm' | 'bright' | 'focus' | 'warm'

const VOICES: Array<{
  id: VoiceId
  name: string
  tone: string
  initials: string
}> = [
  { id: 'aura', name: 'Aura', tone: 'Soft guide', initials: 'AU' },
  { id: 'sol', name: 'Sol', tone: 'Clear coach', initials: 'SO' },
  { id: 'mira', name: 'Mira', tone: 'Warm helper', initials: 'MI' },
  { id: 'atlas', name: 'Atlas', tone: 'Deep focus', initials: 'AT' },
]

const PERSONALITIES: Array<{
  id: PersonalityId
  label: string
  icon: typeof UserIcon
}> = [
  { id: 'calm', label: 'Calm', icon: UserIcon },
  { id: 'bright', label: 'Bright', icon: SparklesIcon },
  { id: 'focus', label: 'Focus', icon: BoltIcon },
  { id: 'warm', label: 'Warm', icon: HeartIcon },
]

function MiniCheck() {
  return (
    <span className="voice-checkmark">
      <CheckIcon className="h-3.5 w-3.5" />
    </span>
  )
}

interface SettingRowProps {
  icon: typeof MicIcon
  label: string
  value: string
  trailing?: 'chevron' | 'toggle'
  enabled?: boolean
  onToggle?: () => void
}

function SettingRow({ icon: Icon, label, value, trailing = 'chevron', enabled, onToggle }: SettingRowProps) {
  return (
    <button
      type="button"
      onClick={trailing === 'toggle' ? onToggle : undefined}
      className="voice-row group"
      aria-pressed={trailing === 'toggle' ? enabled : undefined}
    >
      <span className="voice-row-icon">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[13px] font-semibold text-white">{label}</span>
        <span className="block truncate text-[11px] font-medium text-white/44">{value}</span>
      </span>
      {trailing === 'toggle' ? (
        <span className={['voice-toggle', enabled ? 'voice-toggle-on' : ''].join(' ')}>
          <span />
        </span>
      ) : (
        <ChevronDownIcon className="h-4 w-4 text-white/36 transition group-hover:text-white/70" />
      )}
    </button>
  )
}

export default function VoiceSettingsModal({ open, onClose }: VoiceSettingsModalProps) {
  const [selectedVoice, setSelectedVoice] = useState<VoiceId>('aura')
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityId>('bright')
  const [speed, setSpeed] = useState(1.2)
  const [voiceMode, setVoiceMode] = useState(true)

  if (!open) return null

  return (
    <div className="voice-backdrop" role="presentation">
      <section
        aria-label="Voice Settings"
        aria-modal="true"
        className="voice-panel"
        role="dialog"
      >
        <header className="relative mb-6 flex min-h-12 items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            className="voice-close"
            aria-label="Close Voice Settings"
          >
            <XIcon className="h-5 w-5" />
          </button>
          <h2 className="text-[22px] font-extrabold text-white text-shadow-soft">
            Voice Settings
          </h2>
        </header>

        <div className="space-y-6">
          <div className="hide-scrollbar -mx-2 flex snap-x gap-3 overflow-x-auto px-2 pb-1">
            {VOICES.map((voice) => {
              const active = voice.id === selectedVoice
              return (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => setSelectedVoice(voice.id)}
                  className={['voice-card', active ? 'voice-card-selected' : ''].join(' ')}
                >
                  {active && <MiniCheck />}
                  <span className="voice-avatar">{voice.initials}</span>
                  <span className="mt-4 block text-[15px] font-bold text-white">{voice.name}</span>
                  <span className="mt-1 block text-[11px] font-semibold text-white/48">{voice.tone}</span>
                </button>
              )
            })}
          </div>

          <button type="button" className="voice-select-row group">
            <span>
              <span className="block text-[12px] font-semibold text-white/48">Voice Activation</span>
              <span className="mt-0.5 block text-[15px] font-bold text-white">Wake word + tap</span>
            </span>
            <ChevronDownIcon className="h-5 w-5 text-white/44 transition group-hover:text-white/80" />
          </button>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[13px] font-bold text-white/78">Personality</span>
              <span className="text-[11px] font-semibold text-white/38">Preset</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {PERSONALITIES.map((preset) => {
                const active = preset.id === selectedPersonality
                const Icon = preset.icon
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPersonality(preset.id)}
                    className={['voice-preset', active ? 'voice-preset-selected' : ''].join(' ')}
                  >
                    {active && <MiniCheck />}
                    <span className="voice-preset-icon">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="mt-2 text-[11px] font-bold text-white/78">{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="voice-section">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[13px] font-bold text-white/78">Speed</span>
              <span className="voice-speed-pill">{speed.toFixed(1)}x</span>
            </div>
            <input
              aria-label="Voice speed"
              className="voice-range"
              max="1.8"
              min="0.6"
              onChange={(event) => setSpeed(Number(event.target.value))}
              step="0.1"
              type="range"
              value={speed}
            />
          </div>

          <div className="space-y-3">
            <SettingRow icon={HeadphonesIcon} label="Audio Source" value="System voice channel" />
            <SettingRow icon={MicIcon} label="Microphone" value="Built-in microphone" />
            <SettingRow
              enabled={voiceMode}
              icon={ShieldIcon}
              label="Open App in Voice Mode"
              onToggle={() => setVoiceMode((value) => !value)}
              trailing="toggle"
              value={voiceMode ? 'Enabled on launch' : 'Disabled on launch'}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
