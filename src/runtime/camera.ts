import gsap from 'gsap'
import type { Stage } from '../config/birthday'

export type Shot = {
  x: number
  y: number
  z: number
  lx: number
  ly: number
  lz: number
}

const desktop: Record<Stage, Shot> = {
  loading: { x: -0.55, y: 1.85, z: 7.6, lx: 0.55, ly: 1.12, lz: 0.55 },
  intro: { x: -0.55, y: 1.85, z: 7.6, lx: 0.55, ly: 1.12, lz: 0.55 },
  mission: { x: 0.35, y: 1.95, z: 7.2, lx: 1.35, ly: 1.15, lz: 0.7 },
  hunt: { x: 0.1, y: 1.85, z: 6.6, lx: -0.15, ly: 0.45, lz: -1.1 },
  reward: { x: 0.1, y: 2.35, z: 6.35, lx: 0, ly: 1.12, lz: 0.2 },
  opening: { x: 0.05, y: 2.05, z: 5.9, lx: 0, ly: 1.02, lz: 0.2 },
  reveal: { x: 0.15, y: 1.72, z: 7.15, lx: 0, ly: 0.78, lz: 0.15 },
}

const mobile: Record<Stage, Shot> = {
  loading: { x: 0.35, y: 2.55, z: 10.4, lx: 0.7, ly: 1.05, lz: 0.7 },
  intro: { x: 0.35, y: 2.55, z: 10.4, lx: 0.7, ly: 1.05, lz: 0.7 },
  mission: { x: 0.4, y: 2.35, z: 9.2, lx: 0.85, ly: 1.05, lz: 0.55 },
  hunt: { x: 0.05, y: 2.55, z: 8.4, lx: 0, ly: 0.5, lz: -0.7 },
  reward: { x: 0, y: 2.85, z: 8.1, lx: 0, ly: 1.05, lz: 0.15 },
  opening: { x: 0, y: 2.55, z: 7.6, lx: 0, ly: 0.95, lz: 0.15 },
  reveal: { x: 0, y: 2.35, z: 8.8, lx: 0, ly: 0.7, lz: 0.1 },
}

export const shot: Shot & { shake: number } = { ...desktop.intro, shake: 0 }

export function tweenShot(stage: Stage, reduced: boolean, isMobile: boolean) {
  const next = (isMobile ? mobile : desktop)[stage]
  return gsap.to(shot, {
    x: next.x,
    y: next.y,
    z: next.z,
    lx: next.lx,
    ly: next.ly,
    lz: next.lz,
    duration: reduced ? 0.01 : stage === 'hunt' ? 2.5 : 1.65,
    ease: 'power3.inOut',
    overwrite: 'auto',
  })
}

export function addShake(amount: number, reduced: boolean) {
  if (reduced) return
  shot.shake = Math.min(1.35, shot.shake + amount)
}
