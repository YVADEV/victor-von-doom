import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { eggLayout, type Stage } from '../config/birthday'
import { useExperience } from '../runtime/experience'
import { burst3D, burstAt } from '../runtime/fx'
import { pointer } from '../runtime/pointer'

export function Eggs({ fancy, reduced }: { fancy: boolean; reduced: boolean }) {
  const { stage, collected, collect } = useExperience()
  return (
    <group>
      {eggLayout.map((egg, index) => (
        <Egg
          key={egg.id}
          index={index}
          color={egg.color}
          position={egg.position}
          stage={stage}
          collected={collected.includes(egg.id)}
          fancy={fancy}
          reduced={reduced}
          onCollect={(x, y) => {
            collect(egg.id)
            burstAt(x, y, egg.color, 16)
            burst3D(egg.position[0], egg.position[1] + 0.2, egg.position[2], 0.7)
          }}
        />
      ))}
    </group>
  )
}

function Egg({
  index,
  color,
  position,
  stage,
  collected,
  fancy,
  reduced,
  onCollect,
}: {
  index: number
  color: string
  position: [number, number, number]
  stage: Stage
  collected: boolean
  fancy: boolean
  reduced: boolean
  onCollect: (x: number, y: number) => void
}) {
  const group = useRef<THREE.Group>(null)
  const bob = useRef<THREE.Group>(null)
  const shell = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const hovered = useRef(false)
  const show = stage === 'hunt' || stage === 'reward' || stage === 'opening' || stage === 'reveal'

  useEffect(() => {
    const root = group.current
    if (!root) return
    if (show) {
      root.visible = true
      const tween = gsap.to(root.position, {
        y: position[1],
        duration: reduced ? 0.05 : 0.6,
        ease: 'power1.out',
      })
      return () => {
        tween.kill()
      }
    }
    const tween = gsap.to(root.position, {
      y: position[1] - 2.3,
      duration: reduced ? 0.05 : 0.35,
      onComplete: () => {
        root.visible = false
      },
    })
    return () => {
      tween.kill()
    }
  }, [show, position, index, reduced])

  useEffect(() => {
    const shellGroup = shell.current
    const ringMesh = ring.current
    if (!shellGroup || !ringMesh) return
    if (!collected) {
      gsap.killTweensOf([shellGroup.position, shellGroup.scale, ringMesh.scale, ringMesh.material])
      shellGroup.position.set(0, 0, 0)
      shellGroup.rotation.set(0, 0, 0)
      shellGroup.scale.set(1, 1, 1)
      ringMesh.scale.set(0.2, 0.2, 0.2)
      const resetMaterial = ringMesh.material as THREE.MeshBasicMaterial
      resetMaterial.opacity = 0
      return
    }
    const timeline = gsap.timeline()
    timeline.to(shellGroup.position, { y: 1.85, duration: 0.85, ease: 'power2.in' }, 0)
    timeline.to(shellGroup.scale, { x: 0.42, y: 0.42, z: 0.42, duration: 0.85, ease: 'power2.in' }, 0)
    timeline.to(shellGroup.rotation, { y: 1.4, duration: 0.85 }, 0)
    timeline.to(ringMesh.scale, { x: 1.8, y: 1.8, z: 1.8, duration: 0.45, ease: 'power2.out' }, 0)
    const material = ringMesh.material as THREE.MeshBasicMaterial
    timeline.to(material, { opacity: 0, duration: 0.5 }, 0.15)
    return () => {
      timeline.kill()
    }
  }, [collected])

  useFrame(({ clock }, delta) => {
    const inner = bob.current
    if (!inner) return
    const t = clock.elapsedTime + index
    inner.position.y = collected ? 0 : Math.sin(t * 1.1) * 0.012
    inner.rotation.y = collected ? inner.rotation.y : 0.4 + index
    const target = hovered.current && !collected ? 1.1 : 1
    const next = THREE.MathUtils.damp(inner.scale.x, target, 8, delta)
    inner.scale.setScalar(next)
  })

  return (
    <group ref={group} position={[position[0], position[1] - 0.35, position[2]]} visible={false}>
      <group position={[0, 0.02, 0]}>
        {[[-0.16, 0.02, 0.4], [0.14, -0.04, -0.2], [0.02, 0.1, 1.1]].map((tilt, blade) => (
          <mesh key={blade} position={[Math.cos(blade * 2.1) * 0.16, 0.05, Math.sin(blade * 2.1) * 0.14]} rotation={tilt as [number, number, number]}>
            <coneGeometry args={[0.045, 0.32, 4]} />
            <meshStandardMaterial color={blade === 1 ? '#6d8a45' : '#3e6a34'} roughness={0.9} />
          </mesh>
        ))}
      </group>
      <group ref={bob}>
        <group ref={shell}>
          <mesh scale={[0.46, 0.6, 0.46]} castShadow={fancy}>
            <sphereGeometry args={[0.42, 24, 18]} />
            <meshStandardMaterial color="#c6b48a" roughness={0.78} metalness={0} />
          </mesh>
          <mesh scale={[0.2, 0.16, 0.16]} position={[0.02, 0.06, 0.16]}>
            <sphereGeometry args={[0.42, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.6} emissive={color} emissiveIntensity={0.08} />
          </mesh>
        </group>
        <mesh ref={ring} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.2, 0.26, 20]} />
          <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh
          visible={false}
          onPointerOver={(event) => {
            event.stopPropagation()
            if (stage !== 'hunt' || collected) return
            hovered.current = true
            pointer.hover = true
          }}
          onPointerOut={() => {
            hovered.current = false
            pointer.hover = false
          }}
          onPointerDown={(event) => {
            event.stopPropagation()
            pointer.suppressRoar = true
          }}
          onClick={(event) => {
            event.stopPropagation()
            if (stage !== 'hunt' || collected) return
            onCollect(event.nativeEvent.clientX, event.nativeEvent.clientY)
          }}
        >
          <sphereGeometry args={[0.32, 10, 10]} />
        </mesh>
      </group>
    </group>
  )
}
