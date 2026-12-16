import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { eggLayout } from '../config/birthday'
import { ToonMaterial } from './materials'
import { getFern } from './textures'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function scatter(seed: number, count: number, minR: number, maxR: number) {
  const rand = mulberry32(seed)
  const spots: { p: [number, number, number]; s: number; n: number }[] = []
  let guard = 0
  while (spots.length < count && guard < 300) {
    guard += 1
    const angle = rand() * Math.PI * 2
    const dist = minR + rand() * (maxR - minR)
    const x = Math.cos(angle) * dist
    const z = Math.sin(angle) * dist
    const blocked = Math.hypot(x, z - 0.2) < 1.55
      || eggLayout.some((egg) => Math.hypot(x - egg.position[0], z - egg.position[2]) < 0.38)
    if (blocked) continue
    spots.push({ p: [x, 0.18, z], s: 0.55 + rand() * 0.7, n: rand() })
  }
  return spots
}

function Palm({ position, scale, rotation }: { position: [number, number, number]; scale: number; rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {[0, 1, 2, 3].map((part) => (
        <mesh key={part} position={[Math.sin(part) * 0.08, 0.45 + part * 0.42, 0]} rotation={[0, 0, part * 0.04]} castShadow>
          <cylinderGeometry args={[0.09 - part * 0.012, 0.13 - part * 0.01, 0.48, 6]} />
          <ToonMaterial color="#8a5a32" />
        </mesh>
      ))}
      <group position={[0.1, 2.15, 0]}>
        {Array.from({ length: 7 }).map((_, index) => (
          <mesh key={index} position={[0, 0, 0]} rotation={[0.5, (index / 7) * Math.PI * 2, 0.9]} castShadow>
            <coneGeometry args={[0.18, 1.25, 4]} />
            <ToonMaterial color={index % 2 ? '#2f5a32' : '#4d7a3c'} />
          </mesh>
        ))}
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.16, 8, 8]} />
            <ToonMaterial color="#6d8f45" />
        </mesh>
      </group>
    </group>
  )
}

function Mountain({ position, height, radius, color, snow = false }: { position: [number, number, number]; height: number; radius: number; color: string; snow?: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, height * 0.42, 0]} castShadow>
        <coneGeometry args={[radius, height, 7]} />
        <ToonMaterial color={color} />
      </mesh>
      {snow && (
        <mesh position={[0, height * 0.78, 0]}>
          <coneGeometry args={[radius * 0.28, height * 0.26, 6]} />
          <ToonMaterial color="#f4fbff" />
        </mesh>
      )}
    </group>
  )
}

function Volcano({ fancy }: { fancy: boolean }) {
  const embers = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const group = embers.current
    if (!group) return
    group.children.forEach((child, index) => {
      const mesh = child as THREE.Mesh
      const material = mesh.material as THREE.MeshBasicMaterial
      const t = (clock.elapsedTime * 0.28 + index * 0.31) % 1
      mesh.position.y = 3.6 + t * 2.2
      mesh.position.x = Math.sin(index * 2 + t * 6) * 0.18
      material.opacity = (1 - t) * 0.9
    })
  })
  return (
    <group position={[-9.2, -0.6, -2.8]}>
      <mesh position={[0, 2.05, 0]} castShadow>
        <coneGeometry args={[2.55, 4.3, 8]} />
        <ToonMaterial color="#5a3b58" />
      </mesh>
      <mesh position={[0, 3.85, 0]}>
        <sphereGeometry args={[0.46, 12, 10]} />
        <meshBasicMaterial color="#ffb15a" />
      </mesh>
      {fancy && <pointLight position={[0, 4, 0.2]} color="#ff7a2a" intensity={2.4} distance={9} />}
      <group ref={embers}>
        {Array.from({ length: 5 }).map((_, index) => (
          <mesh key={index}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshBasicMaterial color={index % 2 ? '#FFC83D' : '#ff5d2a'} transparent />
          </mesh>
        ))}
      </group>
    </group>
  )
}

const fallVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fallFrag = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float streak = 0.65 + 0.35 * sin(vUv.x * 48.0);
    float flow = fract(vUv.y * 1.6 - uTime * 0.85);
    float band = smoothstep(0.0, 0.08, flow) * smoothstep(0.55, 0.15, flow);
    float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    vec3 col = mix(vec3(0.65, 0.95, 1.0), vec3(1.0), band);
    gl_FragColor = vec4(col, (0.25 + band * 0.7) * streak * edge);
  }
`

function Waterfall({ fancy }: { fancy: boolean }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <group position={[6.7, 0, -3.4]}>
      <mesh position={[0, 1.45, -0.15]} castShadow>
        <dodecahedronGeometry args={[1.45, 0]} />
        <ToonMaterial color="#70829a" />
      </mesh>
      <mesh position={[0.15, 2.15, 0.15]}>
        <dodecahedronGeometry args={[0.7, 0]} />
        <ToonMaterial color="#617088" />
      </mesh>
      <mesh position={[0.35, 1.15, 0.85]}>
        <planeGeometry args={[0.85, 2.35]} />
        <shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader={fallVert} fragmentShader={fallFrag} />
      </mesh>
      <mesh position={[0.35, 0.08, 1.15]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.72, 18]} />
        <meshStandardMaterial color="#9aefff" transparent opacity={0.72} roughness={0.08} metalness={0.05} />
      </mesh>
      {fancy && <pointLight position={[0.3, 0.7, 1]} color="#00C2FF" intensity={1.6} distance={6} />}
    </group>
  )
}

function Floater({ position, scale, phase }: { position: [number, number, number]; scale: number; phase: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const group = ref.current
    if (!group) return
    const t = clock.elapsedTime
    group.position.y = position[1] + Math.sin(t * 0.65 + phase) * 0.28
    group.rotation.y = phase + t * 0.12
  })
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh castShadow>
        <icosahedronGeometry args={[1, 0]} />
        <ToonMaterial color="#667896" />
      </mesh>
      <mesh position={[0.1, 0.62, 0.05]}>
        <sphereGeometry args={[0.48, 10, 8]} />
        <ToonMaterial color="#4d7a38" />
      </mesh>
    </group>
  )
}

function Cloud({ position, scale }: { position: [number, number, number]; scale: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const group = ref.current
    if (!group) return
    group.position.x = position[0] + Math.sin(clock.elapsedTime * 0.08 + position[2]) * 0.7
  })
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh><sphereGeometry args={[1, 14, 12]} /><ToonMaterial color="#f5fbff" /></mesh>
      <mesh position={[0.95, -0.12, 0.1]}><sphereGeometry args={[0.72, 12, 10]} /><ToonMaterial color="#ffffff" /></mesh>
      <mesh position={[-0.9, -0.08, 0]}><sphereGeometry args={[0.62, 12, 10]} /><ToonMaterial color="#e7f3ff" /></mesh>
      <mesh position={[0.15, 0.28, -0.25]}><sphereGeometry args={[0.66, 12, 10]} /><ToonMaterial color="#ffffff" /></mesh>
    </group>
  )
}

const palms = [
  { p: [-4.7, 0, 0.2] as [number, number, number], r: 0.3, s: 1.05 },
  { p: [-3.4, 0, -2.4] as [number, number, number], r: -0.4, s: 0.86 },
  { p: [4.15, 0, 1.9] as [number, number, number], r: 0.8, s: 0.92 },
  { p: [3.5, 0, -3.5] as [number, number, number], r: 0.2, s: 1 },
  { p: [-1.4, 0, 3.55] as [number, number, number], r: 2.1, s: 0.72 },
  { p: [1.5, 0, -4.15] as [number, number, number], r: -0.2, s: 0.95 },
  { p: [6.1, 0, 0.4] as [number, number, number], r: 1.2, s: 0.7 },
]

export function Island({ fancy }: { fancy: boolean }) {
  const fernMap = useMemo(() => getFern(), [])
  const bushes = useMemo(() => scatter(3, fancy ? 14 : 8, 2.3, 5.5), [fancy])
  const flowers = useMemo(() => scatter(9, fancy ? 16 : 8, 1.8, 5.2), [fancy])
  const ferns = useMemo(() => scatter(12, fancy ? 9 : 4, 2.6, 5.4), [fancy])
  const flowerColors = ['#FFC83D', '#9333EA', '#00C2FF', '#B5FF45']
  return (
    <group>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <sphereGeometry args={[6.55, 32, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <ToonMaterial color="#7a4e34" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[5.55, 48]} />
        <ToonMaterial color="#4f7a38" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]} receiveShadow>
        <ringGeometry args={[5.15, 6.45, 48]} />
        <ToonMaterial color="#f0d7a4" />
      </mesh>

      <group position={[0, 0.04, 0.2]}>
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[1.22, 32]} />
          <ToonMaterial color="#171426" />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
          <ringGeometry args={[1.02, 1.26, 40]} />
          <meshBasicMaterial color="#9333EA" />
        </mesh>
        <RuneSpin />
        <mesh position={[-1.15, 0.55, -0.35]} rotation={[0.1, 0, 0.25]} castShadow>
          <octahedronGeometry args={[0.38, 0]} />
          <ToonMaterial color="#d8b4fe" emissive="#9333EA" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[1.85, 0.42, -1.35]} rotation={[0.2, 0.4, -0.35]} castShadow>
          <octahedronGeometry args={[0.3, 0]} />
          <ToonMaterial color="#ffe08a" emissive="#FFC83D" emissiveIntensity={0.7} />
        </mesh>
      </group>

      <mesh position={[0.35, 0.48, -1.15]} castShadow>
        <dodecahedronGeometry args={[0.58, 0]} />
        <ToonMaterial color="#6d7c96" />
      </mesh>

      {palms.slice(0, fancy ? palms.length : 4).map((palm) => (
        <Palm key={palm.p.join(',')} position={palm.p} rotation={palm.r} scale={palm.s} />
      ))}

      {bushes.map((bush, index) => (
        <mesh key={`bush-${index}`} position={bush.p} scale={bush.s} castShadow>
          <icosahedronGeometry args={[0.42, 0]} />
          <ToonMaterial color={bush.n > 0.5 ? '#3aaa32' : '#8ee84a'} />
        </mesh>
      ))}

      {flowers.map((flower, index) => (
        <mesh key={`flower-${index}`} position={[flower.p[0], 0.16, flower.p[2]]} scale={0.7 + flower.n}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <ToonMaterial color={flowerColors[index % flowerColors.length]} emissive={flowerColors[index % flowerColors.length]} emissiveIntensity={0.35} />
        </mesh>
      ))}

      {ferns.map((spot, index) => (
        <group key={`fern-${index}`} position={[spot.p[0], 0.28, spot.p[2]]} rotation={[0, spot.n * 6, 0]} scale={0.8 + spot.s * 0.3}>
          <mesh>
            <planeGeometry args={[0.46, 0.72]} />
            <meshBasicMaterial map={fernMap} transparent alphaTest={0.55} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.46, 0.72]} />
            <meshBasicMaterial map={fernMap} transparent alphaTest={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      <Mountain position={[-7.4, -0.8, -8.2]} height={6.4} radius={3.1} color="#243656" snow />
      <Mountain position={[-2.2, -1, -10.2]} height={8.2} radius={3.6} color="#1d4d3a" />
      <Mountain position={[4.4, -0.9, -9.4]} height={5.8} radius={2.8} color="#4d3f78" snow />
      <Mountain position={[8.6, -1.1, -6.5]} height={4.4} radius={2.2} color="#245043" />
      <Volcano fancy={fancy} />
      <Waterfall fancy={fancy} />

      <Floater position={[-6.5, 3.6, -3.2]} scale={0.7} phase={0.4} />
      <Floater position={[3.4, 4.3, -4.6]} scale={0.85} phase={1.4} />
      <Floater position={[7.2, 3.1, 1.2]} scale={0.55} phase={2.2} />
      {fancy && <Floater position={[-2.8, 4.8, -5.5]} scale={0.48} phase={0.8} />}

      <Cloud position={[-6.2, 6.3, -2]} scale={0.85} />
      <Cloud position={[2.4, 6.8, -6]} scale={1.05} />
      <Cloud position={[7.5, 5.7, 0.5]} scale={0.7} />
      {fancy && <Cloud position={[-1.5, 7.2, 2.5]} scale={0.55} />}

      <mesh position={[12.5, -0.2, -6]} castShadow>
        <coneGeometry args={[1.5, 2.3, 6]} />
        <ToonMaterial color="#2f6a48" />
      </mesh>
    </group>
  )
}

function RuneSpin() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.35
  })
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position={[0, 0.045, 0]}>
      <ringGeometry args={[0.68, 0.78, 6]} />
      <meshBasicMaterial color="#00C2FF" />
    </mesh>
  )
}
