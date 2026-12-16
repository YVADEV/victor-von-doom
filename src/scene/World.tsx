import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import type { Stage } from '../config/birthday'
import { shot } from '../runtime/camera'
import { useExperience } from '../runtime/experience'
import { useMobile } from '../runtime/hooks'
import { pointer } from '../runtime/pointer'
import { Atmosphere } from './Atmosphere'
import { Crate } from './Crate'
import { Eggs } from './Egg'
import { Island } from './Island'
import { Pterodactyls } from './Pterodactyl'
import { TRex } from './TRex'

function Rig({ mobile, reduced, stage }: { mobile: boolean; reduced: boolean; stage: Stage }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(shot.lx, shot.ly, shot.lz))
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    camera.fov = mobile ? 52 : 38
    camera.updateProjectionMatrix()
  }, [camera, mobile])
  useFrame((_, delta) => {
    const searching = stage === 'hunt'
    const amp = reduced ? 0 : pointer.fine ? (searching ? 1.15 : 0.58) : (searching ? 0.55 : 0.16)
    const px = pointer.nx * amp
    const py = -pointer.ny * amp * 0.48
    camera.position.x = THREE.MathUtils.damp(camera.position.x, shot.x + px, 2.4, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, shot.y + py, 2.4, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, shot.z, 2.4, delta)
    if (shot.shake > 0 && !reduced) {
      shot.shake = Math.max(0, shot.shake - delta * 1.3)
      camera.position.x += (Math.random() - 0.5) * shot.shake * 0.22
      camera.position.y += (Math.random() - 0.5) * shot.shake * 0.14
    }
    look.current.x = THREE.MathUtils.damp(look.current.x, shot.lx + px * 0.32, 2.5, delta)
    look.current.y = THREE.MathUtils.damp(look.current.y, shot.ly + py * 0.18, 2.5, delta)
    look.current.z = THREE.MathUtils.damp(look.current.z, shot.lz, 2.5, delta)
    camera.lookAt(look.current)
  })
  return null
}

function Ready({ onReady }: { onReady: () => void }) {
  const sent = useRef(false)
  useFrame(() => {
    if (sent.current) return
    sent.current = true
    onReady()
  })
  return null
}

function Scene({ stage, fancy, mobile, reduced, onReady }: { stage: Stage; fancy: boolean; mobile: boolean; reduced: boolean; onReady: () => void }) {
  return (
    <>
      <color attach="background" args={['#140824']} />
      <fog attach="fog" args={['#6e97c8', 18, 46]} />
      <hemisphereLight args={['#c5ecff', '#3c6a32', 0.72]} />
      <ambientLight intensity={0.28} color="#d5e6ff" />
      <directionalLight
        castShadow={fancy}
        position={[11, 16, 8]}
        intensity={2.35}
        color="#fff3d2"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={36}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-7, 4, -6]} intensity={0.7} color="#7ad8ff" />
      <Rig mobile={mobile} reduced={reduced} stage={stage} />
      <Atmosphere fancy={fancy} reduced={reduced} stage={stage} />
      <Island fancy={fancy} />
      <TRex stage={stage} fancy={fancy} />
      <Pterodactyls fancy={fancy} reduced={reduced} />
      <Eggs fancy={fancy} reduced={reduced} />
      <Crate stage={stage} fancy={fancy} reduced={reduced} />
      {fancy && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom luminanceThreshold={0.82} mipmapBlur intensity={0.48} radius={0.38} />
          <Vignette eskil={false} offset={0.16} darkness={0.62} />
        </EffectComposer>
      )}
      <Ready onReady={onReady} />
    </>
  )
}

export function World() {
  const mobile = useMobile()
  const { stage, reduced, markWorldReady } = useExperience()
  const fancy = !mobile && !reduced
  return (
    <div className="world-slot">
      <Canvas
        dpr={mobile ? [1, 1.2] : [1, 1.55]}
        shadows={fancy}
        camera={{ position: [shot.x, shot.y, shot.z], fov: mobile ? 52 : 38, near: 0.1, far: 130 }}
        gl={{ antialias: !mobile, alpha: false, powerPreference: 'high-performance', stencil: false }}
        onCreated={({ gl }) => {
          gl.setClearColor('#140824')
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <Scene stage={stage} fancy={fancy} mobile={mobile} reduced={reduced} onReady={markWorldReady} />
      </Canvas>
    </div>
  )
}
