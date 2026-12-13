import { useRef, useState } from 'react'

function normalizeRotation(rotation) {
  return ((rotation % 360) + 360) % 360
}

export function useWheelSpin(prizes, duration = 4.6, onWinner) {
  const [idleRotation, setIdleRotation] = useState(0)
  const [spinRotation, setSpinRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [winner, setWinner] = useState(null)
  const wheelRotatorRef = useRef(null)
  const pendingPrize = useRef(null)

  function spin() {
    if (pendingPrize.current || prizes.length === 0) return false

    const winnerIndex = Math.floor(Math.random() * prizes.length)
    const desiredRotation = normalizeRotation(-winnerIndex * (360 / prizes.length))
    const fullTurns = 6 + Math.floor(Math.random() * 3)
    const wheelRotator = wheelRotatorRef.current
    const transform = wheelRotator ? window.getComputedStyle(wheelRotator).transform : 'none'
    const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform)
    const currentRotation = normalizeRotation(Math.atan2(matrix.b, matrix.a) * 180 / Math.PI)
    const adjustment = normalizeRotation(desiredRotation - currentRotation - spinRotation)

    pendingPrize.current = prizes[winnerIndex]
    setWinner(null)
    setIdleRotation(currentRotation)
    setSpinRotation(spinRotation + fullTurns * 360 + adjustment)
    setIsSpinning(true)
    return true
  }

  function onSpinComplete(animation) {
    if (!pendingPrize.current || animation.rotate !== spinRotation) return

    const prize = pendingPrize.current
    pendingPrize.current = null
    setWinner(prize)
    setIsSpinning(false)
    onWinner?.(prize)
  }

  return {
    spin,
    winner,
    isSpinning,
    wheelProps: {
      duration,
      hasWinner: Boolean(winner),
      idleRotation,
      isSpinning,
      spinRotation,
      wheelRotatorRef,
      onSpinComplete,
    },
  }
}
