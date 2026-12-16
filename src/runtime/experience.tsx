import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { birthday, eggToasts, type EggId, type Stage } from '../config/birthday'
import { sound } from './audio'
import { addShake, tweenShot } from './camera'
import { dino } from './dino'
import { useMobile, usePrefersReducedMotion } from './hooks'

type ExperienceValue = {
  stage: Stage
  collected: EggId[]
  toast: string
  soundOn: boolean
  reduced: boolean
  worldReady: boolean
  age: number
  name: string
  start: () => void
  beginHunt: () => void
  collect: (id: EggId) => void
  openGift: () => void
  restart: () => void
  toggleSound: () => void
  markWorldReady: () => void
}

const ExperienceContext = createContext<ExperienceValue | null>(null)

function ShotSync({ stage, reduced }: { stage: Stage; reduced: boolean }) {
  const mobile = useMobile()
  useEffect(() => {
    const tween = tweenShot(stage, reduced, mobile)
    return () => {
      tween.kill()
    }
  }, [stage, reduced, mobile])
  return null
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const [stage, setStage] = useState<Stage>('loading')
  const [collected, setCollected] = useState<EggId[]>([])
  const [toast, setToast] = useState('')
  const [soundOn, setSoundOn] = useState(false)
  const [worldReady, setWorldReady] = useState(false)
  const collectedRef = useRef<EggId[]>([])
  const stageRef = useRef<Stage>('loading')
  const reducedRef = useRef(reduced)
  const ready = useRef({ world: false, time: false })
  const token = useRef(0)

  stageRef.current = stage
  reducedRef.current = reduced

  const later = useCallback((ms: number, fn: () => void) => {
    const id = ++token.current
    window.setTimeout(() => {
      if (token.current === id) fn()
    }, ms)
  }, [])

  const enterIntro = useCallback(() => {
    if (ready.current.time && ready.current.world) {
      setStage((current) => (current === 'loading' ? 'intro' : current))
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-reduced', reduced)
    const wait = window.setTimeout(() => {
      ready.current.time = true
      enterIntro()
    }, reduced ? 280 : 2300)
    const cap = window.setTimeout(() => {
      ready.current.world = true
      ready.current.time = true
      setWorldReady(true)
      setStage((current) => (current === 'loading' ? 'intro' : current))
    }, reduced ? 800 : 8000)
    return () => {
      window.clearTimeout(wait)
      window.clearTimeout(cap)
    }
  }, [reduced, enterIntro])

  const markWorldReady = useCallback(() => {
    if (ready.current.world) return
    ready.current.world = true
    setWorldReady(true)
    enterIntro()
  }, [enterIntro])

  const start = useCallback(() => {
    if (stageRef.current !== 'intro') return
    sound.play('whoosh')
    dino.triggerRoar()
    setStage('mission')
  }, [])

  const beginHunt = useCallback(() => {
    if (stageRef.current !== 'mission') return
    sound.play('whoosh')
    setStage('hunt')
  }, [])

  const collect = useCallback((id: EggId) => {
    if (stageRef.current !== 'hunt') return
    if (collectedRef.current.includes(id)) return
    collectedRef.current = [...collectedRef.current, id]
    setCollected(collectedRef.current)
    setToast(eggToasts[collectedRef.current.length - 1] ?? '')
    const pitch = id === 'purple' ? 1 : id === 'blue' ? 1.22 : 1.48
    sound.play('egg', pitch)
    if (collectedRef.current.length === 3) {
      sound.play('success')
      addShake(0.35, reducedRef.current)
      later(reducedRef.current ? 400 : 2400, () => setStage('reward'))
    }
  }, [later])

  const openGift = useCallback(() => {
    if (stageRef.current !== 'reward') return
    sound.play('open')
    addShake(0.85, reducedRef.current)
    setStage('opening')
    later(reducedRef.current ? 220 : 1750, () => {
      sound.play('fanfare')
      setStage('reveal')
    })
  }, [later])

  const restart = useCallback(() => {
    token.current += 1
    collectedRef.current = []
    setCollected([])
    setToast('')
    sound.play('whoosh')
    setStage('intro')
  }, [])

  const toggleSound = useCallback(() => {
    const next = !sound.enabled
    void sound.setEnabled(next).then(() => setSoundOn(sound.enabled))
  }, [])

  const value = useMemo<ExperienceValue>(() => ({
    stage,
    collected,
    toast,
    soundOn,
    reduced,
    worldReady,
    age: birthday.age,
    name: birthday.name,
    start,
    beginHunt,
    collect,
    openGift,
    restart,
    toggleSound,
    markWorldReady,
  }), [stage, collected, toast, soundOn, reduced, worldReady, start, beginHunt, collect, openGift, restart, toggleSound, markWorldReady])

  return (
    <ExperienceContext.Provider value={value}>
      <ShotSync stage={stage} reduced={reduced} />
      {children}
    </ExperienceContext.Provider>
  )
}

export function useExperience() {
  const value = useContext(ExperienceContext)
  if (!value) throw new Error('useExperience must be used inside ExperienceProvider')
  return value
}
