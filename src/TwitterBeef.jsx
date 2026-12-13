import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import PrizeWheel from './PrizeWheel.jsx'
import { useWheelSpin } from './useWheelSpin.js'
import sendaiMp4 from './assets/sendai-domain.mp4'
import sendaiWebm from './assets/sendai-domain.webm'
import sendaiSubtitles from './assets/sendai-domain.es.vtt?url&no-inline'

const PARTICIPANTS = [
  ['miquel', 'dandefensor', 'becario de urza'],
  ['noemarser', 'musguito', 'lycan'],
  ['retahater', 'playwithbeezz', 'Claudia'],
].flatMap((names, group) => names.map((label) => ({ label, group, kind: 'text' })))

function BeefSpin({ attacker, participants, onAttackerSelected, reducedMotion }) {
  const { spin, winner, isSpinning, wheelProps } = useWheelSpin(
    participants,
    reducedMotion ? 0 : 2.8,
    attacker ? undefined : onAttackerSelected,
  )
  const buttonRef = useRef(null)

  useEffect(() => {
    if (attacker) buttonRef.current?.focus({ preventScroll: true })
  }, [attacker])

  return (
    <div className="beef-round">
      <div className="beef-round-copy">
        <h3>{attacker ? '¿A quién?' : '¿Quién tira el cuchillo?'}</h3>
        <p className="beef-result" id="beef-result" role="status" aria-atomic="true">
          {attacker && (
            <>
              <strong>{attacker.label}</strong> ha tirado un cuchillo a{' '}
              <strong>{winner ? winner.label : '…'}</strong>
            </>
          )}
        </p>
        <div className="beef-round-actions">
          {attacker && winner ? (
            <button
              className="secondary-button"
              type="button"
              onClick={() => onAttackerSelected(null)}
            >
              <RotateCcw size={18} aria-hidden="true" />
              Nuevo beef
            </button>
          ) : (
            <button
              ref={buttonRef}
              className="primary-button"
              type="button"
              disabled={isSpinning}
              aria-describedby={attacker ? 'beef-result' : undefined}
              onClick={spin}
            >
              <Sparkles size={18} aria-hidden="true" />
              {isSpinning ? 'Girando…' : attacker ? 'Sortear a quién' : 'Sortear quién empieza'}
            </button>
          )}
          <a className="beef-back" href="#ruleta-principal">Volver a la ruleta principal</a>
        </div>
      </div>
      <PrizeWheel
        {...wheelProps}
        prizes={participants}
        accessibleLabel={attacker ? 'Ruleta de la segunda persona' : 'Ruleta de la primera persona'}
      />
    </div>
  )
}

export default function TwitterBeef({ title }) {
  const [attacker, setAttacker] = useState(null)
  const [playbackIssue, setPlaybackIssue] = useState(null)
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const participants = attacker
    ? PARTICIPANTS.filter((participant) => participant.group !== attacker.group)
    : PARTICIPANTS

  useEffect(() => {
    const section = sectionRef.current
    section.focus({ preventScroll: true })
    section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return

    let active = true
    videoRef.current.play().catch((error) => {
      if (active && error.name !== 'AbortError') {
        setPlaybackIssue(error.name === 'NotAllowedError' ? 'blocked' : 'unavailable')
      }
    })

    return () => { active = false }
  }, [reducedMotion])

  function playWithSound() {
    const video = videoRef.current
    video.muted = false
    if (playbackIssue === 'unavailable') video.load()
    void video.play().catch((error) => {
      if (error.name !== 'AbortError') {
        setPlaybackIssue(error.name === 'NotAllowedError' ? 'blocked' : 'unavailable')
      }
    })
  }

  return (
    <section className="twitter-beef" ref={sectionRef} tabIndex={-1} aria-labelledby="beef-title">
      <div className="beef-intro">
        <video
          ref={videoRef}
          className="beef-video"
          playsInline
          controls
          preload="metadata"
          onPlaying={() => setPlaybackIssue(null)}
          onError={() => setPlaybackIssue('unavailable')}
          aria-label="Escena de la triple expansión de dominio de Jujutsu Kaisen"
        >
          <source src={sendaiWebm} type='video/webm; codecs="vp9, opus"' />
          <source
            src={sendaiMp4}
            type="video/mp4"
            onError={() => setPlaybackIssue('unavailable')}
          />
          <track kind="subtitles" label="Español" srcLang="es" src={sendaiSubtitles} default />
        </video>
        {playbackIssue && (
          <div className="beef-play">
            {playbackIssue === 'unavailable' && <p role="status">No se ha podido cargar el vídeo.</p>}
            <button className="primary-button" type="button" onClick={playWithSound}>
              <Volume2 size={18} aria-hidden="true" />
              {playbackIssue === 'blocked' ? 'Reproducir con sonido' : 'Reintentar vídeo'}
            </button>
            {playbackIssue === 'unavailable' && (
              <a href="https://www.youtube.com/watch?v=3ownaMctvAo&t=18s" target="_blank" rel="noreferrer">
                Ver en YouTube
              </a>
            )}
          </div>
        )}
        <div className="beef-title-wrap">
          <h2 id="beef-title">{title}</h2>
        </div>
      </div>
      <BeefSpin
        key={attacker ? 'second-person' : 'first-person'}
        attacker={attacker}
        participants={participants}
        onAttackerSelected={setAttacker}
        reducedMotion={reducedMotion}
      />
    </section>
  )
}
