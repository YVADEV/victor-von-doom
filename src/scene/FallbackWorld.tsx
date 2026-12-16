import { useEffect } from 'react'
import { eggLayout, type Stage } from '../config/birthday'
import { useExperience } from '../runtime/experience'
import { burst3D, burstAt } from '../runtime/fx'

export function FallbackWorld() {
  const { stage, collected, collect, markWorldReady } = useExperience()
  useEffect(() => { markWorldReady() }, [markWorldReady])
  const showEggs = stage === 'hunt' || stage === 'reward' || stage === 'opening' || stage === 'reveal'
  return (
    <div className={`fallback-world stage-${stage}`} aria-hidden={stage === 'loading'}>
      <div className="fb-sky" />
      <div className="fb-cloud" style={{ width: 120, top: '16%', left: '8%' }} />
      <div className="fb-cloud" style={{ width: 90, top: '24%', left: '48%', animationDelay: '-8s' }} />
      <svg className="fb-flyer" style={{ top: '14%', width: 90, height: 40 }} viewBox="0 0 90 40">
        <path d="M10 22 C30 4 60 4 82 18 L70 22 C50 12 30 12 10 22Z" fill="#00C2FF" />
        <circle cx="16" cy="22" r="6" fill="#B5FF45" />
      </svg>
      <svg className="fb-flyer" style={{ top: '22%', width: 70, height: 32, animationDelay: '-5s' }} viewBox="0 0 90 40">
        <path d="M10 22 C30 4 60 4 82 18 L70 22 C50 12 30 12 10 22Z" fill="#FFC83D" />
        <circle cx="16" cy="22" r="6" fill="#9333EA" />
      </svg>
      <svg className="fb-mid" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <path d="M0 520 L180 300 L300 470 L460 250 L620 480 L820 220 L1040 470 L1220 280 L1440 500 L1440 900 L0 900Z" fill="#243656" />
        <path d="M80 560 L210 390 L340 540 L80 560Z" fill="#5a3b58" />
        <circle cx="210" cy="400" r="18" fill="#ffb15a" />
        <path d="M900 560 C980 390 1120 390 1220 560" fill="none" stroke="#d9f6ff" strokeWidth="14" />
        <path d="M0 690 C240 640 420 760 720 700 C1040 640 1240 760 1440 690 L1440 900 L0 900Z" fill="#0d4e78" />
        <ellipse cx="720" cy="760" rx="430" ry="120" fill="#6ed044" />
        <ellipse cx="720" cy="790" rx="500" ry="90" fill="#efd2a0" />
        <path d="M180 760 C190 640 210 620 220 760" fill="#8a5a32" />
        <circle cx="200" cy="620" r="36" fill="#1f9a3a" />
        <path d="M1080 750 C1092 630 1110 610 1122 750" fill="#8a5a32" />
        <circle cx="1100" cy="610" r="40" fill="#67d43a" />
      </svg>
      <div className="fb-trex-slot">
        <svg className="fb-trex" viewBox="0 0 420 320">
          <ellipse cx="210" cy="286" rx="90" ry="16" fill="#163018" opacity="0.35" />
          <path d="M250 150 C300 150 340 190 250 210 C180 226 70 210 40 170 C70 200 150 190 250 150Z" fill="#67c432" />
          <path d="M168 196 C120 210 78 188 46 210" stroke="#ff8a3d" strokeWidth="8" fill="none" />
          <ellipse cx="214" cy="168" rx="78" ry="52" fill="#8adf40" />
          <ellipse cx="230" cy="178" rx="40" ry="28" fill="#e7f7b0" />
          <g className="fb-jaw">
            <ellipse cx="292" cy="168" rx="48" ry="28" fill="#8adf40" />
            <ellipse cx="300" cy="176" rx="28" ry="10" fill="#ff6d8a" />
          </g>
          <circle cx="286" cy="150" r="16" fill="#fffaf2" />
          <circle cx="290" cy="152" r="7" fill="#FFC83D" style={{ transform: 'translate(calc(var(--px) * 3px), calc(var(--py) * 2px))' }} />
          <path d="M150 150 l8 -22 l8 18 l10 -24 l8 20" stroke="#ff8a3d" strokeWidth="6" fill="none" />
          <path d="M188 214 l-10 48 l28 6 l-16 -40" fill="#5cbf30" />
          <path d="M250 214 l6 50 l30 4 l-18 -46" fill="#5cbf30" />
        </svg>
      </div>
      {showEggs && eggLayout.map((egg) => (
        <button
          key={egg.id}
          type="button"
          data-ui
          className="fb-egg"
          data-found={collected.includes(egg.id)}
          style={{
            ['--egg' as string]: egg.color,
            left: egg.id === 'purple' ? '11%' : egg.id === 'blue' ? '73%' : '48%',
            top: egg.id === 'purple' ? '71%' : egg.id === 'blue' ? '63%' : '42%',
          }}
          aria-label={collected.includes(egg.id) ? `${egg.label}, descoperit` : `Colectează ${egg.label.toLowerCase()}`}
          disabled={collected.includes(egg.id) || stage !== 'hunt'}
          onClick={(event) => {
            burstAt(event.clientX, event.clientY, egg.color, 14)
            burst3D(egg.position[0], egg.position[1], egg.position[2], 0.7)
            collect(egg.id)
          }}
        />
      ))}
      <div className="fb-crate" aria-hidden="true">
        <div className="fb-lid" />
        <div className="fb-box"><div className="fb-rune" /></div>
      </div>
      <StageEcho stage={stage} />
    </div>
  )
}

function StageEcho({ stage }: { stage: Stage }) {
  return <span className="sr-only">Scenă de rezervă, {stage}</span>
}
