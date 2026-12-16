import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import type { Stage } from '../config/birthday'
import { addShake } from '../runtime/camera'
import { sound } from '../runtime/audio'
import { burst3D, burstAt } from '../runtime/fx'
import { getRune } from './textures'

export function Crate({ stage, fancy, reduced }: { stage: Stage; fancy: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const ringMat = useRef<THREE.MeshBasicMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const shock = useRef(0)
  const rune = useMemo(() => getRune(), [])
  const early = stage === 'loading' || stage === 'intro' || stage === 'mission' || stage === 'hunt'

  useEffect(() => {
    const group = root.current
    const lidGroup = lid.current
    if (!group || !lidGroup) return
    const timeline = gsap.timeline()
    if (stage === 'reward') {
      timeline.to(group.position, {
        x: 0,
        y: 1.02,
        z: 0.2,
        duration: reduced ? 0.15 : 1.25,
        ease: 'bounce.out',
      })
      timeline.add(() => {
        if (stage !== 'reward') return
        shock.current = 1
        addShake(0.95, reduced)
        sound.play('land')
      })
    } else if (stage === 'opening' || stage === 'reveal') {
      group.position.set(0, 1.02, 0.2)
      timeline.to(lidGroup.rotation, { x: -2.15, duration: reduced ? 0.08 : 0.85, ease: 'power3.out' })
      if (stage === 'opening') {
        timeline.add(() => {
          shock.current = 1
          burst3D(0, 1.5, 0.2, 1.6)
          burstAt(window.innerWidth / 2, window.innerHeight * 0.42, '#FFC83D', 28)
        })
      }
    } else {
      timeline.to(group.position, { x: 1.7, y: 6.8, z: -5.2, duration: reduced ? 0.05 : 0.7, ease: 'power2.inOut' })
      timeline.to(lidGroup.rotation, { x: 0, duration: reduced ? 0.05 : 0.3 }, 0)
    }
    return () => {
      timeline.kill()
    }
  }, [stage, reduced])

  useFrame(({ clock }, delta) => {
    const group = root.current
    const glow = light.current
    if (group) {
      if (early) group.rotation.y += delta * (reduced ? 0 : 0.4)
      else group.rotation.y = THREE.MathUtils.damp(group.rotation.y, 0.5, 3, delta)
    }
    if (glow) {
      const open = stage === 'opening' || stage === 'reveal'
      const base = open ? 8 : 1.6
      glow.intensity = base + Math.sin(clock.elapsedTime * 3) * (open ? 1.2 : 0.45)
      glow.color.set(open ? '#FFC83D' : '#9333EA')
    }
    const ringMesh = ring.current
    const material = ringMat.current
    if (!ringMesh || !material || shock.current <= 0) return
    shock.current = Math.max(0, shock.current - delta * 0.55)
    const progress = 1 - shock.current
    ringMesh.scale.setScalar(0.3 + progress * 8)
    material.opacity = shock.current * 0.75
  })

  const gold = { color: '#FFC83D', metalness: 0.86, roughness: 0.22, emissive: '#8a5a00', emissiveIntensity: 0.3 }
  const open = stage === 'opening' || stage === 'reveal'

  return (
    <group>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.12, 0.2]}>
        <ringGeometry args={[0.55, 0.78, 48]} />
        <meshBasicMaterial ref={ringMat} color="#FFC83D" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <group ref={root} position={[1.7, 6.8, -5.2]}>
        <mesh castShadow={fancy}>
          <boxGeometry args={[1.42, 0.9, 1.06]} />
          <meshStandardMaterial color="#141028" metalness={0.78} roughness={0.34} />
        </mesh>
        {([
          [-0.66, 0, 0.48],
          [0.66, 0, 0.48],
          [-0.66, 0, -0.48],
          [0.66, 0, -0.48],
        ] as [number, number, number][]).map((position) => (
          <mesh key={position.join(',')} position={position}>
            <boxGeometry args={[0.08, 1.02, 0.08]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        ))}
        {([
          [0, 0.42, 0.48],
          [0, -0.42, 0.48],
          [0, 0.42, -0.48],
          [0, -0.42, -0.48],
        ] as [number, number, number][]).map((position) => (
          <mesh key={`bar-${position.join(',')}`} position={position}>
            <boxGeometry args={[1.46, 0.07, 0.07]} />
            <meshStandardMaterial {...gold} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.54]}>
          <planeGeometry args={[0.62, 0.62]} />
          <meshStandardMaterial map={rune} emissive="#c084fc" emissiveMap={rune} emissiveIntensity={1.8} color="#0c0618" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0.72, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshStandardMaterial color="#1a1030" emissive="#00C2FF" emissiveIntensity={0.8} />
        </mesh>
        <group ref={lid} position={[0, 0.45, -0.53]}>
          <mesh position={[0, 0.08, 0.53]} castShadow={fancy}>
            <boxGeometry args={[1.42, 0.16, 1.06]} />
            <meshStandardMaterial color="#1c1436" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.17, 0.53]}>
            <boxGeometry args={[1.5, 0.05, 1.12]} />
            <meshStandardMaterial {...gold} />
          </mesh>
          <mesh position={[0, 0.22, 0.2]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial color="#d8b4fe" emissive="#9333EA" emissiveIntensity={1.5} />
          </mesh>
        </group>
        <pointLight ref={light} position={[0, 0.2, 0.3]} color="#9333EA" intensity={1.6} distance={6} />
        {open && (
          <mesh position={[0, 1.8, 0]}>
            <coneGeometry args={[1.15, 4.2, 18, 1, true]} />
            <meshBasicMaterial color="#FFC83D" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        )}
      </group>
    </group>
  )
}
