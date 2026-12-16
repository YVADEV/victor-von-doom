import { Component, useEffect, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { FallbackWorld } from './scene/FallbackWorld'
import { World } from './scene/World'
import { CustomCursor } from './ui/Cursor'
import { Overlay } from './ui/Overlay'
import { sound } from './runtime/audio'
import { dino } from './runtime/dino'
import { ExperienceProvider, useExperience } from './runtime/experience'
import { detectWebGL } from './runtime/hooks'
import { pointer } from './runtime/pointer'

const forceFallback = new URLSearchParams(window.location.search).get('fallback') === '1'
const webgl = detectWebGL()

type BoundaryProps = { children: ReactNode; fallback: ReactNode }
type BoundaryState = { failed: boolean }

class WebGLBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false }
  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }
  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

function usePointerInput(reduced: boolean) {
  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const move = (event: PointerEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.nx = (event.clientX / window.innerWidth) * 2 - 1
      pointer.ny = (event.clientY / window.innerHeight) * 2 - 1
      const speed = event.movementX * event.movementX + event.movementY * event.movementY
      if (!reduced && speed > 150) dino.triggerNotice()
    }
    const down = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('[data-ui]')) return
      if (pointer.suppressRoar) {
        pointer.suppressRoar = false
        return
      }
      if (dino.triggerRoar()) sound.play('roar')
    }
    const over = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('[data-ui]')) pointer.hover = true
    }
    const out = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element) || !target.closest('[data-ui]')) return
      const next = event.relatedTarget
      if (!(next instanceof Element) || !next.closest('[data-ui]')) pointer.hover = false
    }
    const keys = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'PageDown' || event.key === 'PageUp') {
        event.preventDefault()
      }
    }
    const tick = () => {
      root.style.setProperty('--px', reduced ? '0' : pointer.nx.toFixed(3))
      root.style.setProperty('--py', reduced ? '0' : pointer.ny.toFixed(3))
      frame = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerout', out)
    window.addEventListener('keydown', keys)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerout', out)
      window.removeEventListener('keydown', keys)
    }
  }, [reduced])
}

function Shell() {
  const { reduced } = useExperience()
  usePointerInput(reduced)
  const plain = forceFallback || !webgl
  return (
    <div className="app-root" onContextMenu={(event) => event.preventDefault()}>
      {plain ? (
        <FallbackWorld />
      ) : (
        <WebGLBoundary fallback={<FallbackWorld />}>
          <World />
        </WebGLBoundary>
      )}
      <Overlay />
      <CustomCursor />
    </div>
  )
}

export default function App() {
  return (
    <ExperienceProvider>
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </ExperienceProvider>
  )
}
