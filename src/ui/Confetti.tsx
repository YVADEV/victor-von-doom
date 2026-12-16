import { useEffect, useState } from 'react'
import type { Pop } from '../runtime/fx'
import { subscribePops } from '../runtime/fx'

const palette = ['#9333EA', '#00C2FF', '#B5FF45', '#FFC83D', '#FFFFFF']

export function DriftConfetti({ active }: { active: boolean }) {
  const [pieces] = useState(() =>
    Array.from({ length: 24 }, (_, index) => ({
      id: index,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 7 + Math.random() * 6,
      color: palette[index % palette.length]!,
      size: 7 + (index % 5) * 2,
    })),
  )
  if (!active) return null
  return (
    <div className="drift" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="drift-bit"
          style={{
            left: `${piece.left}%`,
            background: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            width: piece.size,
            height: piece.size * 1.5,
          }}
        />
      ))}
    </div>
  )
}

export function PopLayer() {
  const [pops, setPops] = useState<Pop[]>([])
  useEffect(() => subscribePops((created) => {
    setPops((current) => [...current, ...created].slice(-70))
  }), [])
  useEffect(() => {
    if (pops.length === 0) return
    const timer = window.setTimeout(() => setPops((current) => current.slice(8)), 1100)
    return () => window.clearTimeout(timer)
  }, [pops])
  return (
    <div className="pops" aria-hidden="true">
      {pops.map((pop) => (
        <span
          key={pop.id}
          className="pop-bit"
          style={{
            left: pop.x,
            top: pop.y,
            width: pop.w,
            height: pop.h,
            background: pop.color,
            ['--dx' as string]: `${pop.dx}px`,
            ['--dy' as string]: `${pop.dy}px`,
            ['--rot' as string]: `${pop.rot}deg`,
          }}
        />
      ))}
    </div>
  )
}
