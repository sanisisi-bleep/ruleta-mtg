import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Mic2, Sparkles, Trophy, Volume2 } from 'lucide-react'

export const PRIZES = [
  { label: 'Mari commander', kind: 'text' },
  { label: 'Scalpers', kind: 'text' },
  { label: 'Universes Beyond', kind: 'text' },
  { label: 'Brackets', kind: 'text' },
  { label: 'Proxys', kind: 'text' },
  { label: 'IA', kind: 'text' },
  { label: 'Magic Mujeres', kind: 'text' },
  { label: 'El arte antiguo de MTG es Mejor', kind: 'text' },
  { label: 'Calvos de modern', kind: 'text' },
    {
    label: 'Es el mercado bro',
    kind: 'image',
    imageUrl: 'https://i.redd.it/wmy25sjsrt1h1.jpeg',
    href: 'https://www.reddit.com/media?url=https%3A%2F%2Fi.redd.it%2Fwmy25sjsrt1h1.jpeg',
  },
]

export const WHEEL_COLORS = [
  '#ff4d6d',
  '#ff9f1c',
  '#ffe45e',
  '#2ec4b6',
  '#00bbf9',
  '#4361ee',
  '#c77dff',
  '#277dff',
  '#ffaaaf',
  '#ff006e',
  '#fb5607',
  '#ffbe0b',
  '#8ac926',
  '#1982c4',
  '#6a4c93',
  '#ff595e',
  '#00f5d4',
  '#b8f2e6',
  '#f72585',
  '#7209b7',
  '#3a0ca3',
  '#4895ef',
  '#4cc9f0',
  '#f9c74f',
]

export const PRESENTER_LINE =
  'Y AHORA EL TEMA POL\u00c9MICO DE ESTA SEMANA EN MAGIC EEEEEESSS...'

export const PRESENTER_GIF_URL =
  'https://media1.tenor.com/m/D51BFhXSYvIAAAAd/game-show-host.gif'

const SPIN_SECONDS = 4.6
const SLICE_DEGREES = 360 / PRIZES.length
const TOP_SLICE_INDEX = 0
const IDLE_SPIN_SECONDS = 18
const SVG_RADIUS = 190

function normalizeRotation(rotation) {
  return ((rotation % 360) + 360) % 360
}

function getRotationFromTransform(transform) {
  if (!transform || transform === 'none') {
    return 0
  }

  const values = transform.match(/matrix\(([^)]+)\)/)
  if (!values) {
    return 0
  }

  const [a, b] = values[1].split(',').map(Number)
  return normalizeRotation(Math.atan2(b, a) * (180 / Math.PI))
}

function pointOnWheel(angle, radius) {
  const radians = (angle * Math.PI) / 180

  return {
    x: Math.sin(radians) * radius,
    y: -Math.cos(radians) * radius,
  }
}

function createSlicePath(startAngle, endAngle) {
  const start = pointOnWheel(startAngle, SVG_RADIUS)
  const end = pointOnWheel(endAngle, SVG_RADIUS)
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0

  return [
    'M 0 0',
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${SVG_RADIUS} ${SVG_RADIUS} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    'Z',
  ].join(' ')
}

function wrapPrizeLabel(label) {
  const words = label.split(/\s+/)
  const lines = []

  words.forEach((word) => {
    const current = lines.at(-1)
    const next = current ? `${current} ${word}` : word

    if (!current) {
      lines.push(word)
      return
    }

    if (next.length <= 12) {
      lines[lines.length - 1] = next
      return
    }

    lines.push(word)
  })

  return lines.slice(0, 3)
}

function getLabelPosition(center, radius = 32) {
  const radians = (center * Math.PI) / 180

  return {
    left: `${50 + Math.sin(radians) * radius}%`,
    top: `${50 - Math.cos(radians) * radius}%`,
  }
}

function speakPresenterLine() {
  if (!('speechSynthesis' in window)) {
    return
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(PRESENTER_LINE)
  utterance.lang = 'es-ES'
  utterance.rate = 0.92
  utterance.pitch = 1.08
  utterance.volume = 1
  window.speechSynthesis.speak(utterance)
}

function PresenterCard({ visible }) {
  const [gifFailed, setGifFailed] = useState(false)

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          className="presenter-card"
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.35 }}
          aria-live="polite"
        >
          <div className="presenter-media">
            {!gifFailed ? (
              <img
                src={PRESENTER_GIF_URL}
                alt="Presentador de concurso"
                onError={() => setGifFailed(true)}
              />
            ) : (
              <div className="presenter-fallback">
                <Mic2 size={42} aria-hidden="true" />
                <span>Presentador</span>
              </div>
            )}
          </div>
          <div>
            <p className="eyebrow">
              En directo desde la cama y con el movil cayendo en la cara
            </p>
            <h2>{PRESENTER_LINE}</h2>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

function PrizeWheel({
  hasWinner,
  idleRotation,
  isSpinning,
  spinRotation,
  wheelRotatorRef,
}) {
  const wheelSlices = useMemo(() => {
    return PRIZES.map((prize, index) => {
      const color = WHEEL_COLORS[index % WHEEL_COLORS.length]
      const center = index * SLICE_DEGREES
      const start = center - SLICE_DEGREES / 2
      const end = center + SLICE_DEGREES / 2

      return {
        color,
        center,
        labelLines: wrapPrizeLabel(prize.label),
        path: createSlicePath(start, end),
        prize,
      }
    })
  }, [])

  return (
    <div
      className="wheel-stage"
      aria-label="Ruleta de temas polemicos MTG Espana"
    >
      <div className="pointer" aria-hidden="true" />
      <div
        ref={wheelRotatorRef}
        className={`wheel-rotator${!isSpinning && !hasWinner ? ' wheel-idle' : ''}`}
        style={{
          '--idle-start': `${idleRotation}deg`,
          animationDuration: `${IDLE_SPIN_SECONDS}s`,
          transform: `rotate(${idleRotation}deg)`,
        }}
      >
        <motion.div
          className="wheel"
          animate={{ rotate: spinRotation }}
          transition={
            isSpinning
              ? { duration: SPIN_SECONDS, ease: [0.12, 0.82, 0.2, 1] }
              : { duration: 0 }
          }
        >
          <svg
            className="wheel-svg"
            viewBox="-210 -210 420 420"
            aria-hidden="true"
          >
            {wheelSlices.map(({ color, path, prize }) => (
              <path
                className="wheel-slice"
                d={path}
                fill={color}
                key={prize.label}
              />
            ))}

            <circle className="wheel-inner-ring" r="158" />
          </svg>
          <div className="wheel-label-layer">
            {wheelSlices.map(({ center, labelLines, prize }) => {
              const isImagePrize = prize.kind === 'image'
              const longLabel = labelLines.length > 2 || prize.label.length > 18
              const radius = isImagePrize ? 33 : longLabel ? 30 : 33

              return (
                <div
                  className={`wheel-html-label${isImagePrize ? ' wheel-html-label-image' : ''}`}
                  key={`${prize.label}-html-label`}
                  style={getLabelPosition(center, radius)}
                >
                  {isImagePrize ? (
                    <img
                      className="wheel-html-image"
                      src={prize.imageUrl}
                      alt={prize.label}
                    />
                  ) : (
                    <span
                      className={`wheel-html-label-text${longLabel ? ' wheel-html-label-text-long' : ''}`}
                    >
                      {labelLines.map((line) => (
                        <span key={line}>{line.toUpperCase()}</span>
                      ))}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          <div className="wheel-rim" />
          <div className="wheel-center">
            <Sparkles size={32} aria-hidden="true" />
            <strong>MTG</strong>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function ResultCard({ winner }) {
  return (
    <AnimatePresence mode="wait">
      {winner && (
        <motion.section
          key={winner.label}
          className="result-card"
          initial={{ opacity: 0, y: 28, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        >
          <Trophy size={30} aria-hidden="true" />
          <p>El tema ganador es</p>
          <h2>{winner.label}</h2>
          {winner.kind === 'image' ? (
            <>
              <img className="result-image" src={winner.imageUrl} alt={winner.label} />
              {winner.href ? (
                <a
                  className="result-link"
                  href={winner.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={18} aria-hidden="true" />
                  Abrir imagen
                </a>
              ) : null}
            </>
          ) : null}
        </motion.section>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [idleRotation, setIdleRotation] = useState(0)
  const [spinRotation, setSpinRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [showPresenter, setShowPresenter] = useState(false)
  const [winner, setWinner] = useState(null)
  const wheelRotatorRef = useRef(null)

  function spinWheel() {
    if (isSpinning) {
      return
    }

    const winnerIndex = Math.floor(Math.random() * PRIZES.length)
    const fullTurns = 6 + Math.floor(Math.random() * 3)
    const currentRotation = getRotationFromTransform(
      wheelRotatorRef.current
        ? window.getComputedStyle(wheelRotatorRef.current).transform
        : 'none',
    )
    const desiredRotation =
      ((TOP_SLICE_INDEX - winnerIndex + PRIZES.length) % PRIZES.length) *
      SLICE_DEGREES
    const adjustment = (desiredRotation - currentRotation + 360) % 360
    const nextRotation = fullTurns * 360 + adjustment
    const finalRotation = normalizeRotation(currentRotation + nextRotation)

    setWinner(null)
    setShowPresenter(true)
    setIdleRotation(currentRotation)
    setSpinRotation(0)
    setIsSpinning(true)
    speakPresenterLine()

    window.requestAnimationFrame(() => {
      setSpinRotation(nextRotation)
    })

    window.setTimeout(() => {
      setIdleRotation(finalRotation)
      setSpinRotation(0)
      setWinner(PRIZES[winnerIndex])
      setIsSpinning(false)
    }, SPIN_SECONDS * 1000)
  }

  return (
    <main className="app-shell">
      <div className="spotlight spotlight-one" />
      <div className="spotlight spotlight-two" />
      <section className="content-panel">
        <div className="intro">
          <p className="show-label">Ruleta semanal de polemica</p>
          <h1>Magic: The Gathering</h1>
          <p className="lead">
            Pulsa el boton, o no, deja que twitter arda en por que el tonto de
            turno saque un tema.
          </p>
          <div className="actions">
            <button
              className="primary-button"
              type="button"
              onClick={spinWheel}
              disabled={isSpinning}
            >
              <Sparkles size={20} aria-hidden="true" />
              {isSpinning ? 'Girando...' : 'Girar la ruleta'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={speakPresenterLine}
            >
              <Volume2 size={20} aria-hidden="true" />
              Voz del presentador
            </button>
          </div>
          <PresenterCard visible={showPresenter} />
          <ResultCard winner={winner} />
        </div>
        <PrizeWheel
          hasWinner={Boolean(winner)}
          idleRotation={idleRotation}
          isSpinning={isSpinning}
          spinRotation={spinRotation}
          wheelRotatorRef={wheelRotatorRef}
        />
      </section>
    </main>
  )
}
