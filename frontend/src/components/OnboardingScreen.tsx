import type { CSSProperties } from 'react'
import { CheckIcon, ShieldIcon } from './Icons'
import { useApp } from '../context/AppContext'

interface OnboardingScreenProps {
  onContinue: () => void
}

const onboardingCopy = {
  kk: {
    headline: 'Отбасыңызды\nбір сканмен қорғаңыз',
    subheading: 'Алаяқ қоңырауларды, хабарламаларды және жалған сілтемелерді алдын ала анықтаңыз.',
    button: 'Жалғастыру',
  },
  ru: {
    headline: 'Защитите семью\nодним сканированием',
    subheading: 'Распознавайте мошеннические звонки, сообщения и фальшивые ссылки заранее.',
    button: 'Продолжить',
  },
}

const beams = [
  { x: '13%', width: '18px', delay: '-1s', duration: '9s', color: 'rgba(124, 92, 255, 0.74)' },
  { x: '24%', width: '9px', delay: '-4s', duration: '12s', color: 'rgba(255, 255, 255, 0.62)' },
  { x: '39%', width: '24px', delay: '-6s', duration: '14s', color: 'rgba(47, 125, 255, 0.72)' },
  { x: '51%', width: '12px', delay: '-2s', duration: '10s', color: 'rgba(181, 111, 255, 0.64)' },
  { x: '64%', width: '19px', delay: '-8s', duration: '15s', color: 'rgba(59, 171, 255, 0.56)' },
  { x: '76%', width: '8px', delay: '-5s', duration: '11s', color: 'rgba(255, 255, 255, 0.44)' },
  { x: '86%', width: '26px', delay: '-10s', duration: '16s', color: 'rgba(99, 102, 241, 0.62)' },
]

type BeamStyle = CSSProperties & {
  '--beam-x': string
  '--beam-width': string
  '--beam-delay': string
  '--beam-duration': string
  '--beam-color': string
}

export function PhoneStatusBar() {
  return (
    <div className="premium-status-bar" aria-hidden="true">
      <span>9:41</span>
      <div className="premium-status-icons">
        <span className="signal-bars">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="wifi-mark" />
        <span className="battery-mark">
          <i />
        </span>
      </div>
    </div>
  )
}

export function ProgressIndicator() {
  return (
    <div className="premium-progress" aria-hidden="true">
      <span />
    </div>
  )
}

export function AnimatedLightBars() {
  return (
    <div className="shield-light-bars" aria-hidden="true">
      {beams.map((beam, index) => (
        <span
          key={`${beam.x}-${index}`}
          className="shield-light-beam"
          style={
            {
              '--beam-x': beam.x,
              '--beam-width': beam.width,
              '--beam-delay': beam.delay,
              '--beam-duration': beam.duration,
              '--beam-color': beam.color,
            } as BeamStyle
          }
        />
      ))}
    </div>
  )
}

export function QalqanShieldCard() {
  return (
    <div className="shield-card-stage">
      <article className="qalqan-shield-card" aria-label="Qalqan Shield Card">
        <AnimatedLightBars />
        <div className="shield-card-glass" />
        <div className="shield-card-copy">
          <span>Qalqan Shield</span>
          <strong>AI Guard</strong>
        </div>
        <div className="shield-card-orbit">
          <span />
          <span />
        </div>
        <div className="shield-card-logo">
          <ShieldIcon className="h-7 w-7" />
          <small>QALQAN</small>
        </div>
      </article>
    </div>
  )
}

export function PrimaryButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="premium-primary-button" onClick={onClick}>
      {children}
    </button>
  )
}

export default function OnboardingScreen({ onContinue }: OnboardingScreenProps) {
  const { lang, setLang } = useApp()
  const copy = onboardingCopy[lang]

  return (
    <section className="premium-onboarding" aria-label="Qalqan onboarding">
      <PhoneStatusBar />
      <ProgressIndicator />

      <div className="premium-language-switch" aria-label="Language">
        {(['kk', 'ru'] as const).map((option) => (
          <button
            key={option}
            type="button"
            className={lang === option ? 'active' : ''}
            onClick={() => setLang(option)}
          >
            {lang === option && <CheckIcon className="h-3 w-3" />}
            {option === 'kk' ? 'ҚАЗ' : 'РУС'}
          </button>
        ))}
      </div>

      <div className="premium-onboarding-main">
        <QalqanShieldCard />
        <div className="premium-onboarding-copy">
          <h1>{copy.headline}</h1>
          <p>{copy.subheading}</p>
        </div>
      </div>

      <div className="premium-onboarding-footer">
        <PrimaryButton onClick={onContinue}>{copy.button}</PrimaryButton>
      </div>
    </section>
  )
}
