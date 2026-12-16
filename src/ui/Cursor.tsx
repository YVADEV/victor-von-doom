import { useEffect, useRef, useState } from 'react'
import { pointer } from '../runtime/pointer'

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const apply = () => {
      pointer.fine = media.matches
      setFine(media.matches)
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  useEffect(() => {
    if (!fine) return
    let x = pointer.x
    let y = pointer.y
    let frame = 0
    const tick = () => {
      x += (pointer.x - x) * 0.28
      y += (pointer.y - y) * 0.28
      if (dot.current) dot.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`
      if (ring.current) {
        const scale = pointer.hover ? 1.5 : 1
        ring.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [fine])
  if (!fine) return null
  return (
    <>
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </>
  )
}
