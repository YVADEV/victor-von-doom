import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { Stage } from '../config/birthday'
import { dino } from '../runtime/dino'
import { pointer } from '../runtime/pointer'
import { ToonMaterial } from './materials'

function damp(current: number, target: number, lambda: number, delta: number) {
  return THREE.MathUtils.damp(current, target, lambda, delta)
}

export function TRex({ stage, fancy }: { stage: Stage; fancy: boolean }) {
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const jaw = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  const legL = useRef<THREE.Group>(null)
  const legR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)
  const pupils = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const base = useRef(new THREE.Vector3(2.15, 0, 1.15))

  useFrame(({ clock }, delta) => {
    const rig = root.current
    if (!rig || !body.current || !head.current || !jaw.current || !tail.current || !legL.current || !legR.current || !armL.current || !armR.current || !pupils.current || !eyes.current) return
    const t = clock.elapsedTime
    const home = stage === 'loading' || stage === 'intro' || stage === 'mission'
    const target = home ? { x: 2.15, z: 1.15, yaw: 0.95 } : { x: -4.35, z: 0.15, yaw: 1.05 }
    base.current.x = damp(base.current.x, target.x, 1.8, delta)
    base.current.z = damp(base.current.z, target.z, 1.8, delta)
    const now = performance.now()
    const roaring = now < dino.roarUntil
    const noticing = now < dino.noticeUntil
    const hop = noticing ? Math.abs(Math.sin(t * 16)) * 0.12 : Math.abs(Math.sin(t * 2.1)) * 0.03
    rig.position.set(base.current.x, hop, base.current.z)
    rig.rotation.y = damp(rig.rotation.y, target.yaw + pointer.nx * 0.22, 3, delta)
    rig.rotation.z = damp(rig.rotation.z, pointer.nx * -0.04, 3, delta)
    body.current.scale.y = 1 + Math.sin(t * 2.2) * 0.02
    head.current.rotation.y = damp(head.current.rotation.y, THREE.MathUtils.clamp(pointer.nx * 0.45, -0.45, 0.45), 4, delta)
    head.current.rotation.x = damp(head.current.rotation.x, THREE.MathUtils.clamp(-pointer.ny * 0.22, -0.2, 0.28), 4, delta)
    jaw.current.rotation.x = damp(jaw.current.rotation.x, roaring ? 0.7 : 0.22 + Math.sin(t * 1.7) * 0.03, roaring ? 12 : 4, delta)
    tail.current.rotation.y = Math.sin(t * 1.5) * 0.22 + (roaring ? Math.sin(t * 14) * 0.1 : 0)
    tail.current.rotation.z = Math.sin(t * 1.2) * 0.08
    legL.current.rotation.x = Math.sin(t * (noticing ? 8 : 1.7)) * (noticing ? 0.28 : 0.08)
    legR.current.rotation.x = Math.sin(t * (noticing ? 8 : 1.7) + Math.PI) * (noticing ? 0.28 : 0.08)
    const wave = Math.sin(t * (roaring ? 18 : 3)) * (roaring ? 0.4 : 0.08)
    armL.current.rotation.x = -0.6 + wave
    armR.current.rotation.x = -0.6 - wave
    pupils.current.position.x = damp(pupils.current.position.x, pointer.nx * 0.03, 6, delta)
    pupils.current.position.y = damp(pupils.current.position.y, -pointer.ny * 0.02, 6, delta)
    eyes.current.scale.y = t % 4.4 > 4.22 ? 0.12 : 1
  })

  return (
    <group ref={root} position={[2.15, 0, 1.15]} rotation={[0, 0.95, 0]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.85, 20]} />
        <meshBasicMaterial color="#163018" transparent opacity={0.28} />
      </mesh>
      <group ref={body}>
        <mesh position={[0, 1.02, 0.05]} scale={[0.72, 0.62, 1.15]} castShadow={fancy}>
          <sphereGeometry args={[0.62, 24, 18]} />
          <ToonMaterial color="#6a7d46" />
        </mesh>
        <mesh position={[0, 0.92, 0.28]} scale={[0.55, 0.42, 0.72]}>
          <sphereGeometry args={[0.5, 18, 14]} />
          <ToonMaterial color="#e6d3b4" />
        </mesh>
        <mesh position={[0, 1.28, 0.62]} scale={[0.42, 0.36, 0.48]}>
          <sphereGeometry args={[0.42, 16, 12]} />
          <ToonMaterial color="#7c8a55" />
        </mesh>
        {[-0.35, -0.05, 0.25, 0.52].map((z, index) => (
          <mesh key={z} position={[0, 1.48 - index * 0.06, z]} rotation={[-0.4, 0, 0]} castShadow>
            <coneGeometry args={[0.11, 0.32, 5]} />
            <ToonMaterial color="#c4622d" emissive="#ff6a1a" emissiveIntensity={0.15} />
          </mesh>
        ))}

        <group ref={head} position={[0, 1.48, 1.05]}>
          <mesh castShadow={fancy}>
            <sphereGeometry args={[0.4, 22, 16]} />
            <ToonMaterial color="#7c8a55" />
          </mesh>
          <mesh position={[0, -0.04, 0.42]} scale={[0.72, 0.48, 1]}>
            <sphereGeometry args={[0.34, 16, 12]} />
            <ToonMaterial color="#6a7d46" />
          </mesh>
          <mesh position={[0, 0.22, 0.08]} rotation={[0.15, 0, 0]} scale={[0.7, 0.22, 0.4]}>
            <sphereGeometry args={[0.32, 10, 8]} />
            <ToonMaterial color="#5cb82c" />
          </mesh>
          <mesh position={[0, 0.28, -0.02]} rotation={[-0.2, 0, 0]}>
            <coneGeometry args={[0.08, 0.22, 4]} />
            <ToonMaterial color="#c4622d" />
          </mesh>
          <mesh position={[-0.1, -0.02, 0.68]} scale={0.045}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#17320f" />
          </mesh>
          <mesh position={[0.1, -0.02, 0.68]} scale={0.045}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#17320f" />
          </mesh>
          <mesh position={[-0.22, -0.08, 0.36]} scale={[0.12, 0.07, 0.08]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#ff8fab" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0.22, -0.08, 0.36]} scale={[0.12, 0.07, 0.08]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#ff8fab" transparent opacity={0.9} />
          </mesh>
          {Array.from({ length: 5 }).map((_, index) => (
            <mesh key={`up-${index}`} position={[-0.14 + index * 0.07, -0.16, 0.48 + index * 0.03]} rotation={[0.5, 0, 0]}>
              <coneGeometry args={[0.028, 0.09, 4]} />
              <meshStandardMaterial color="#fff8ea" roughness={0.35} />
            </mesh>
          ))}
          <group ref={eyes}>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 0.08, 0.24]}>
                <sphereGeometry args={[0.11, 14, 12]} />
                <meshStandardMaterial color="#fffaf2" roughness={0.2} />
              </mesh>
            ))}
            <group ref={pupils}>
              {[-0.2, 0.2].map((x) => (
                <group key={x} position={[x, 0.08, 0.32]}>
                  <mesh>
                    <sphereGeometry args={[0.062, 12, 10]} />
                    <meshStandardMaterial color="#FFC83D" emissive="#ff9a1a" emissiveIntensity={0.3} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, 0, 0.04]}>
                    <sphereGeometry args={[0.032, 8, 8]} />
                    <meshBasicMaterial color="#1a1020" />
                  </mesh>
                  <mesh position={[0.015, 0.02, 0.055]}>
                    <sphereGeometry args={[0.014, 6, 6]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
          <group ref={jaw} position={[0, -0.16, 0.22]}>
            <mesh position={[0, -0.05, 0.28]} scale={[0.62, 0.32, 0.9]}>
              <sphereGeometry args={[0.32, 14, 10]} />
              <ToonMaterial color="#cbb892" />
            </mesh>
            <mesh position={[0, 0.02, 0.3]} scale={[0.28, 0.08, 0.42]}>
              <sphereGeometry args={[0.32, 10, 8]} />
              <meshBasicMaterial color="#ff6d8a" />
            </mesh>
            {Array.from({ length: 4 }).map((_, index) => (
              <mesh key={`low-${index}`} position={[-0.1 + index * 0.07, 0.04, 0.36]} rotation={[-0.8, 0, 0]}>
                <coneGeometry args={[0.024, 0.08, 4]} />
                <meshStandardMaterial color="#fff8ea" roughness={0.35} />
              </mesh>
            ))}
          </group>
        </group>

        <group ref={armL} position={[-0.42, 1.12, 0.48]}>
          <mesh rotation={[0.2, 0, 0.4]}>
            <capsuleGeometry args={[0.055, 0.16, 3, 6]} />
            <ToonMaterial color="#5f7340" />
          </mesh>
          <mesh position={[0.04, -0.18, 0.08]} rotation={[0.8, 0, 0]}>
            <coneGeometry args={[0.03, 0.1, 4]} />
            <ToonMaterial color="#FFC83D" />
          </mesh>
        </group>
        <group ref={armR} position={[0.42, 1.12, 0.48]}>
          <mesh rotation={[0.2, 0, -0.4]}>
            <capsuleGeometry args={[0.055, 0.16, 3, 6]} />
            <ToonMaterial color="#5f7340" />
          </mesh>
          <mesh position={[-0.04, -0.18, 0.08]} rotation={[0.8, 0, 0]}>
            <coneGeometry args={[0.03, 0.1, 4]} />
            <ToonMaterial color="#FFC83D" />
          </mesh>
        </group>

        <group ref={legL} position={[-0.28, 0.92, -0.08]}>
          <Leg />
        </group>
        <group ref={legR} position={[0.3, 0.92, 0.08]}>
          <Leg />
        </group>

        <group ref={tail} position={[0, 1.05, -0.62]}>
          <mesh rotation={[-1.7, 0, 0]} position={[0, -0.15, -0.55]} castShadow={fancy}>
            <capsuleGeometry args={[0.16, 0.5, 4, 8]} />
            <ToonMaterial color="#5f7340" />
          </mesh>
          <mesh rotation={[-1.85, 0, 0]} position={[0, -0.42, -1.05]}>
            <capsuleGeometry args={[0.08, 0.42, 4, 6]} />
            <ToonMaterial color="#54683a" />
          </mesh>
          {[ -0.2, -0.55, -0.9 ].map((z, index) => (
            <mesh key={z} position={[0, 0.28 - index * 0.08, z]} rotation={[-0.5, 0, 0]}>
              <coneGeometry args={[0.07, 0.2, 4]} />
              <ToonMaterial color="#c4622d" />
            </mesh>
          ))}
        </group>
      </group>
      <mesh
        visible={false}
        position={[0, 1.15, 0.35]}
        onPointerOver={() => { pointer.hover = true }}
        onPointerOut={() => { pointer.hover = false }}
      >
        <sphereGeometry args={[1.15, 8, 8]} />
      </mesh>
    </group>
  )
}

function Leg() {
  return (
    <>
      <mesh position={[0, -0.28, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.28, 4, 8]} />
        <ToonMaterial color="#5f7340" />
      </mesh>
      <mesh position={[0, -0.62, 0.06]} castShadow>
        <capsuleGeometry args={[0.11, 0.26, 4, 8]} />
        <ToonMaterial color="#6a7d46" />
      </mesh>
      <mesh position={[0, -0.84, 0.18]}>
        <boxGeometry args={[0.28, 0.1, 0.48]} />
        <ToonMaterial color="#4f6234" />
      </mesh>
      {[-0.08, 0, 0.08].map((x) => (
        <mesh key={x} position={[x, -0.82, 0.4]} rotation={[1.15, 0, 0]}>
          <coneGeometry args={[0.03, 0.11, 4]} />
          <ToonMaterial color="#FFC83D" />
        </mesh>
      ))}
    </>
  )
}
