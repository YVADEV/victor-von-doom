import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react'
import gsap from 'gsap'
import { birthday, eggLayout } from '../config/birthday'
import { useExperience } from '../runtime/experience'
import { pointer } from '../runtime/pointer'
import { DriftConfetti, PopLayer } from './Confetti'

const ease = [0.16, 1, 0.3, 1] as const

export function Overlay() {
  const experience = useExperience()
  const fine = useFinePointer()
  const drift = !experience.reduced && (experience.stage === 'intro' || experience.stage === 'reveal')
  return (
    <div className={`layer-ui ${fine ? 'has-cursor' : ''}`}>
      <DriftConfetti active={drift} />
      <Controls />
      {experience.stage !== 'loading' && <AgeBadge age={experience.age} />}
      <AnimatePresence mode="wait">
        {experience.stage === 'loading' && <Loader key="loading" />}
        {experience.stage === 'intro' && <Intro key="intro" />}
        {experience.stage === 'mission' && <Briefing key="mission" />}
        {experience.stage === 'hunt' && <Hunt key="hunt" />}
        {(experience.stage === 'reward' || experience.stage === 'opening') && <Reward key="reward" />}
        {experience.stage === 'reveal' && <Reveal key="reveal" />}
      </AnimatePresence>
      <PopLayer />
      <p className="sr-only" aria-live="polite">{liveText(experience.stage, experience.collected.length, experience.name)}</p>
    </div>
  )
}

function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const apply = () => setFine(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  return fine
}

function liveText(stage: string, found: number, name: string) {
  if (stage === 'loading') return `Se încarcă operațiunea lui ${name}.`
  if (stage === 'intro') return `La mulți ani, ${name}. Nivelul 12 este deblocat.`
  if (stage === 'mission') return 'Operațiunea: oole pierdute. Regulile sunt pe ecran.'
  if (stage === 'hunt') return `Oo adunate: ${found} din 3.`
  if (stage === 'reward' || stage === 'opening') return 'Misiune completă. Șefu suprem al oo-lor.'
  return `La mulți ani, ${name}. Ai primit gift carduri de Fortnite.`
}

function Controls() {
  const { soundOn, toggleSound } = useExperience()
  const [full, setFull] = useState(false)
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  return (
    <div className="hud-controls">
      <button
        type="button"
        className="icon-btn"
        data-ui
        aria-pressed={soundOn}
        aria-label={soundOn ? 'Oprește sunetul' : 'Pornește sunetul'}
        onClick={toggleSound}
      >
        {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>
      <button
        type="button"
        className="icon-btn"
        data-ui
        aria-label={full ? 'Ieși din ecranul complet' : 'Ecran complet'}
        onClick={() => {
          const root = document.documentElement
          if (!document.fullscreenElement) void root.requestFullscreen?.().catch(() => undefined)
          else void document.exitFullscreen?.().catch(() => undefined)
        }}
      >
        {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
    </div>
  )
}

function AgeBadge({ age }: { age: number }) {
  return (
    <div className="age-badge" aria-label={`Vârsta ${age}`}>
      <span className="age-ring spin-slow" aria-hidden="true" />
      <span className="age-num">{age}</span>
    </div>
  )
}

function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const { reduced, worldReady } = useExperience()
  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from('.load-letter', {
        y: 64,
        opacity: 0,
        stagger: 0.07,
        duration: reduced ? 0.01 : 0.55,
        ease: 'back.out(1.6)',
      })
      gsap.from('.load-kicker', { opacity: 0, y: -14, duration: reduced ? 0.01 : 0.4 })
      if (bar.current) {
        gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: reduced ? 0.15 : 1.85, ease: 'power1.inOut', delay: 0.12 })
      }
    }, root)
    return () => context.revert()
  }, [reduced])
  return (
    <motion.div
      ref={root}
      className="loader"
      role="status"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.01 : 0.55 } }}
    >
      <p className="load-kicker">OPERAȚIUNEA OOLE</p>
      <h1 className="load-title" aria-label="Victor">
        {'VICTOR'.split('').map((letter) => (
          <span key={letter} className="load-letter">{letter}</span>
        ))}
      </h1>
      <div className="load-track" aria-hidden="true"><div ref={bar} className="load-bar" /></div>
      <p className="load-note">{worldReady ? 'Insula este gata' : 'Dinozaurii își ocupă locurile'}</p>
    </motion.div>
  )
}

function Intro() {
  const { start, age, reduced } = useExperience()
  const jump = reduced ? { duration: 0.01 } : { duration: 0.55, ease }
  return (
    <motion.section className="stage stage-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={jump}>
      <div className="intro-copy">
        <motion.p className="level" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.05 }}>
          LEVEL {age} UNLOCKED
        </motion.p>
        <motion.h1 className="hero-name long" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.12 }}>
          LA MULȚEAN, VICTORE!
        </motion.h1>
        <motion.p className="quote" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.18 }}>
          Gata, ai făcut 12 ani. Acuma ești băiat mare, aproape veteran pe Fortnite.
        </motion.p>
        <motion.p className="quote" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.24 }}>
          Da înainte să-ți primești cadou', avem o mică problemă...
        </motion.p>
        <motion.p className="quote" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.3 }}>
          Un dinozaur o făcut o prostie și o pierdut 3 oo pe insulă.
        </motion.p>
        <motion.p className="quote" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.36 }}>
          Și ghici cine trebe să le găsească?
        </motion.p>
        <motion.p className="you" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...jump, delay: 0.42 }}>
          TU. 😂
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...jump, delay: 0.48 }}>
          <GameButton long onClick={start}>HAI SĂ VEDEM CE-O FĂCUT ĂSTA</GameButton>
        </motion.div>
      </div>
    </motion.section>
  )
}

function Briefing() {
  const { beginHunt, collected } = useExperience()
  return (
    <motion.section className="stage stage-mission" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="mission-banner">
        <h2>OPERAȚIUNEA: OOLE PIERDUTE</h2>
        <p>Dinozauru' nu mai știe pă unde și-o lăsat oo-le.</p>
        <p>Tu trebe să le aduni pe toate 3 ca să deblochezi cadou' legendar.</p>
        <p className="rules-title">⚠️ Reguli importante:</p>
        <ul className="rules">
          <li>Nu sparge oo-le.</li>
          <li>Nu fă omletă.</li>
          <li>Nu le pune pe OLX.</li>
          <li>Nu întreba dinozauru' unde îs, că nici el nu știe.</li>
        </ul>
        <p className="count-line">OO ADUNATE: {collected.length}/3</p>
        <GameButton onClick={beginHunt}>HAI DUPĂ OO!</GameButton>
      </div>
    </motion.section>
  )
}

function Hunt() {
  const { collected, toast } = useExperience()
  return (
    <motion.section className="stage stage-hunt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {toast ? <p className="toast-banner" role="status">{toast}</p> : <p className="toast-banner">Uită-te prin iarbă și pe lângă palmieri. Nu le sparge.</p>}
      <div className="progress-dock">
        <p>OO ADUNATE: {collected.length}/3</p>
        <div className="pip-row" aria-hidden="true">
          {eggLayout.map((egg) => (
            <span
              key={egg.id}
              className="egg-pip egg-mark"
              data-found={collected.includes(egg.id)}
              style={{ ['--egg' as string]: egg.color }}
            />
          ))}
        </div>
      </div>
    </motion.section>
  )
}

function Reward() {
  const { openGift, stage } = useExperience()
  return (
    <motion.section className="stage stage-reward" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="reward-copy">
        <p className="level">MISSION COMPLETE</p>
        <h2>ȘEFU' SUPREM AL OO-LOR</h2>
        <p>Ai găsit toate oo-le și ai salvat viitoru' dinozaurilor.</p>
        <p>Dinozauru' îți mulțumește, deși nu știe să vorbească, că-i dinozaur.</p>
        <p>Pentru efortu' tău extraordinar, ai deblocat o recompensă legendară.</p>
        <p>Și nu, nu-i încă un ou.</p>
      </div>
      {stage === 'reward' && <GameButton long tone="gold" onClick={openGift}>DĂ-MI CADOU' ODATĂ!</GameButton>}
    </motion.section>
  )
}

function Reveal() {
  const { restart, reduced } = useExperience()
  const cards = birthday.giftCards
  return (
    <motion.section className="stage stage-reveal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="reveal-scrim" />
      <div className="reveal-copy">
        <p className="cards-kicker">LEGENDARY LOOT UNLOCKED</p>
        <div className="loot-row" style={{ perspective: 1200 }}>
          {cards.map((card, index) => (
            <GiftCardView key={card.id} image={card.image} value={card.value} index={index} count={cards.length} reduced={reduced} />
          ))}
          <figure className="family-card">
            <img src={birthday.familyPhoto} alt="Victor, sora lui și un tip destul de mare" draggable={false} />
            <figcaption>
              <strong>HAPPY BIRTHDAY</strong>
              <span>{birthday.familyCaption}</span>
            </figcaption>
          </figure>
        </div>
        <h2 className="surprise">BĂĂĂ, VICTORE! AI PRIMIT GIFT CARDURI DE FORTNITE!</h2>
        <p className="wish">Acuma ai cu ce să-ți iei skin-uri și să faci figuri prin lobby.</p>
        <p className="wish">După atâta umblat după oo, meriți și tu niște V-Bucks.</p>
        <p className="wish">Să fii sănătos, fericit, să te distrezi, să ai parte de aventuri faine și să câștigi cât mai multe meciuri.</p>
        <p className="wish">Să nu uiți niciodată că ești un băiat extraordinar și că te iubim mult! ❤️</p>
        <p className="legend">LA MULȚI ANI, VICTOR!</p>
        <p className="cards-kicker">LEVEL 12 • LEGENDARY STATUS</p>
        <p className="ps">P.S. Dinozauru' și-o pierdut iar oo-le. Da' lasă-l, că-i problema lui acuma.</p>
        <GameButton long onClick={restart}>ÎNCĂ O DATĂ</GameButton>
      </div>
    </motion.section>
  )
}

function GiftCardView({
  image,
  value,
  index,
  count,
  reduced,
}: {
  image: string
  value: string
  index: number
  count: number
  reduced: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const spread = (index - (count - 1) / 2) * 14
  const label = value.trim() ? `Card cadou Fortnite, ${value.trim()}` : 'Card cadou Fortnite'
  useEffect(() => {
    if (reduced) return
    let frame = 0
    const loop = () => {
      const node = ref.current
      if (node) {
        const rx = (-pointer.ny * 7).toFixed(2)
        const ry = (pointer.nx * 10 + spread).toFixed(2)
        const bob = Math.sin(performance.now() / 720 + index) * 8
        node.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${bob.toFixed(1)}px)`
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [reduced, index, spread])
  return (
    <figure className="gift-card" ref={ref} style={reduced ? { transform: `rotateY(${spread}deg)` } : undefined}>
      <div className="gift-frame">
        <div className="gift-inner">
          {failed ? (
            <p className="gift-missing">Imaginea cardului nu s-a încărcat.</p>
          ) : (
            <img src={image} alt={label} draggable={false} onError={() => setFailed(true)} />
          )}
          <div className="holo" />
        </div>
      </div>
      {value.trim() ? <figcaption className="gift-value">{value.trim()}</figcaption> : null}
    </figure>
  )
}

function GameButton({ children, onClick, tone = 'green', long = false }: { children: string; onClick: () => void; tone?: 'green' | 'gold'; long?: boolean }) {
  return (
    <motion.button
      type="button"
      data-ui
      className={`game-btn game-btn-${tone}${long ? ' long' : ''}`}
      onClick={onClick}
      whileHover={{ y: -3, scale: 1.03 }}
      whileTap={{ scale: 0.97, y: 1 }}
    >
      <span>{children}</span>
    </motion.button>
  )
}
