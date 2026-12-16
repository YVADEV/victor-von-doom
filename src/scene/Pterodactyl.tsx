import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { pointer } from '../runtime/pointer'
import { ToonMaterial } from './materials'

const wingShape = new THREE.Shape()
wingShape.moveTo(0, 0)
wingShape.quadraticCurveTo(0.55, 0.48, 1.55, 0.18)
wingShape.lineTo(1.25, -0.02)
wingShape.quadraticCurveTo(0.6, -0.16, 0, -0.18)
wingShape.closePath()

export function Pterodactyls({ fancy, reduced }: { fancy: boolean; reduced: boolean }) {
  const flyers = fancy
    ? [
        { radius: 8.2, height: 4.35, speed: 0.28, phase: 0.8, color: '#7adfff', crest: '#FFC83D', scale: 0.62 },
        { radius: 9.4, height: 5.15, speed: 0.2, phase: 2.6, color: '#B5FF45', crest: '#9333EA', scale: 0.48 },
        { radius: 7.6, height: 3.85, speed: 0.34, phase: 4.4, color: '#FFC83D', crest: '#00C2FF', scale: 0.42 },
      ]
    : [
        { radius: 7.4, height: 5.3, speed: 0.28, phase: 0.4, color: '#00C2FF', crest: '#9333EA', scale: 0.7 },
        { radius: 8.2, height: 6.1, speed: 0.22, phase: 2.4, color: '#FFC83D', crest: '#B5FF45', scale: 0.55 },
      ]
  return (
    <group>
      {flyers.map((flyer) => (
        <Pterodactyl key={flyer.phase} {...flyer} reduced={reduced} />
      ))}
    </group>
  )
}

function Pterodactyl({
  radius,
  height,
  speed,
  phase,
  color,
  crest,
  scale,
  reduced,
}: {
  radius: number
  height: number
  speed: number
  phase: number
  color: string
  crest: string
  scale: number
  reduced: boolean
}) {
  const ref = useRef<THREE.Group>(null)
  const wingL = useRef<THREE.Group>(null)
  const wingR = useRef<THREE.Group>(null)
  const wing = useMemo(() => new THREE.ShapeGeometry(wingShape), [])
  useFrame(({ clock }) => {
    const group = ref.current
    if (!group || !wingL.current || !wingR.current) return
    const rate = reduced ? 0.08 : speed
    const t = clock.elapsedTime * rate + phase
    const x = Math.cos(t) * radius
    const z = Math.sin(t) * radius * 0.28 - 2.6
    const y = height + Math.sin(t * 2) * (reduced ? 0.05 : 0.35)
    group.position.set(x, y, z)
    const dx = -Math.sin(t) * radius
    const dz = Math.cos(t) * radius * 0.48
    group.rotation.y = Math.atan2(dx, dz)
    group.rotation.z = Math.cos(t) * 0.25 + pointer.nx * 0.08
    const flap = Math.sin(clock.elapsedTime * (reduced ? 1.2 : 8) + phase)
    wingL.current.rotation.z = 0.25 + flap * 0.6
    wingR.current.rotation.z = -0.25 - flap * 0.6
  })
  return (
    <group ref={ref} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.28, 12, 10]} />
        <ToonMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.05, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.1, 0.48, 6]} />
        <ToonMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.22, -0.02]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.08, 0.32, 4]} />
        <ToonMaterial color={crest} emissive={crest} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.1, 0.08, 0.12]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.12, 0.08, 0.15]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshBasicMaterial color="#1a1020" />
      </mesh>
      <group ref={wingL} position={[-0.08, 0.05, 0]} scale={[-1, 1, 1]}>
        <mesh geometry={wing}>
          <ToonMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <group ref={wingR} position={[0.08, 0.05, 0]}>
        <mesh geometry={wing}>
          <ToonMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}
