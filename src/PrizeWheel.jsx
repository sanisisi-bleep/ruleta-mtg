import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

const WHEEL_COLORS = [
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

const IDLE_SPIN_SECONDS = 18
const SVG_RADIUS = 190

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

export default function PrizeWheel({
  prizes,
  accessibleLabel,
  duration,
  hasWinner,
  idleRotation,
  isSpinning,
  spinRotation,
  wheelRotatorRef,
  onSpinComplete,
}) {
  const wheelSlices = useMemo(() => {
    const sliceDegrees = 360 / prizes.length

    return prizes.map((prize, index) => {
      const color = WHEEL_COLORS[index % WHEEL_COLORS.length]
      const center = index * sliceDegrees
      const start = center - sliceDegrees / 2
      const end = center + sliceDegrees / 2

      return {
        color,
        center,
        labelLines: wrapPrizeLabel(prize.label),
        path: createSlicePath(start, end),
        prize,
      }
    })
  }, [prizes])

  return (
    <div
      className="wheel-stage"
      role="group"
      aria-label={accessibleLabel}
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
          onAnimationComplete={onSpinComplete}
          transition={
            isSpinning
              ? { duration, ease: [0.12, 0.82, 0.2, 1] }
              : { duration: 0 }
          }
        >
          <svg
            className="wheel-svg"
            viewBox="-210 -210 420 420"
            aria-hidden="true"
          >
            {wheelSlices.length === 1 ? (
              <circle className="wheel-slice" r={SVG_RADIUS} fill={wheelSlices[0].color} />
            ) : wheelSlices.map(({ color, path, prize }) => (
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
