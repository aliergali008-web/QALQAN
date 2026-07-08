import { useEffect, useRef } from 'react'
import { useT } from '../lib/i18n'

export interface CallMessage {
  speaker: 'caller' | 'agent'
  text: string
}

interface CallTranscriptProps {
  messages: CallMessage[]
}

/**
 * Chat-bubble transcript for the F3 simulated call. Caller bubbles align
 * left (neutral), agent («Қалқан») bubbles align right (navy). Auto-scrolls
 * to the newest message; `messages` only ever grows (never reorders), so an
 * index key is safe here.
 */
export default function CallTranscript({ messages }: CallTranscriptProps) {
  const t = useT()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])

  return (
    <div
      ref={scrollRef}
      data-testid="call-transcript"
      className="hide-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1 py-2"
    >
      {messages.map((message, index) => {
        const isAgent = message.speaker === 'agent'
        return (
          <div
            key={index}
            className={['flex flex-col', isAgent ? 'items-end' : 'items-start'].join(' ')}
          >
            <span className="mb-1 px-1 text-xs font-bold text-white/42">
              {t(isAgent ? 'call_speaker_agent' : 'call_speaker_caller')}
            </span>
            <div
              className={[
                'max-w-[85%] rounded-2xl px-4 py-3 text-[15px] font-semibold leading-snug text-shadow-soft',
                isAgent
                  ? 'bg-white/20 text-white shadow-[0_0_20px_rgba(173,198,255,0.14)]'
                  : 'glass-panel-soft text-white/82',
              ].join(' ')}
            >
              {message.text}
            </div>
          </div>
        )
      })}
    </div>
  )
}
