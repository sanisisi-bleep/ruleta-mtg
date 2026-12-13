import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Mic2, Sparkles, Trophy, Volume2 } from 'lucide-react'
import PrizeWheel from './PrizeWheel.jsx'
import TwitterBeef from './TwitterBeef.jsx'
import { useWheelSpin } from './useWheelSpin.js'

const BEEF_TOPIC = { label: 'Beef entre personas de Twitter', kind: 'beef' }

const PRIZES = [
  { label: 'Mari commander', kind: 'text' },
  { label: 'Scalpers', kind: 'text' },
  { label: 'Universes Beyond', kind: 'text' },
  { label: 'Brackets', kind: 'text' },
  { label: 'Proxys', kind: 'text' },
  { label: 'IA', kind: 'text' },
  { label: 'Magic Mujeres', kind: 'text' },
  { label: 'El arte antiguo de MTG es Mejor', kind: 'text' },
  { label: 'Calvos de modern', kind: 'text' },
  BEEF_TOPIC,
  {
    label: 'Es el mercado bro',
    kind: 'image',
    imageUrl: 'https://i.redd.it/wmy25sjsrt1h1.jpeg',
    href: 'https://www.reddit.com/media?url=https%3A%2F%2Fi.redd.it%2Fwmy25sjsrt1h1.jpeg',
  },
]

const PRESENTER_LINE =
  'Y AHORA EL TEMA POL\u00c9MICO DE ESTA SEMANA EN MAGIC EEEEEESSS...'

const PRESENTER_GIF_URL =
  'https://media1.tenor.com/m/D51BFhXSYvIAAAAd/game-show-host.gif'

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
  const { spin, winner, isSpinning, wheelProps } = useWheelSpin(PRIZES)

  function spinWheel() {
    if (spin()) speakPresenterLine()
  }

  return (
    <main className="app-shell">
      <div className="spotlight spotlight-one" />
      <div className="spotlight spotlight-two" />
      <section className="content-panel" id="ruleta-principal">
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
          <PresenterCard visible={isSpinning || Boolean(winner)} />
          <ResultCard winner={winner === BEEF_TOPIC ? null : winner} />
        </div>
        <PrizeWheel
          {...wheelProps}
          prizes={PRIZES}
          accessibleLabel="Ruleta de temas polémicos de MTG"
        />
      </section>
      {winner === BEEF_TOPIC && <TwitterBeef title={BEEF_TOPIC.label} />}
    </main>
  )
}
