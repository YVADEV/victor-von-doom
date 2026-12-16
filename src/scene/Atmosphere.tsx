import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { Stage } from '../config/birthday'
import { fx } from '../runtime/fx'

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const skyFrag = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 top = vec3(0.07, 0.03, 0.14);
    vec3 mid = vec3(0.16, 0.32, 0.78);
    vec3 horizon = vec3(0.55, 0.86, 1.0);
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.42, h));
    col = mix(col, top, smoothstep(0.42, 1.0, h));
    vec3 sunDir = normalize(vec3(0.48, 0.72, 0.32));
    float sun = pow(max(dot(dir, sunDir), 0.0), 90.0);
    float glow = pow(max(dot(dir, sunDir), 0.0), 6.0);
    col += vec3(1.0, 0.82, 0.42) * sun * 1.5;
    col += vec3(1.0, 0.72, 0.35) * glow * 0.28;
    float stars = step(0.998, fract(sin(dot(dir.xy * 140.0, vec2(12.9, 78.2))) * 43758.5));
    stars *= smoothstep(0.45, 0.8, dir.y);
    col += stars * 0.7;
    gl_FragColor = vec4(col, 1.0);
  }
`
const waterVert = /* glsl */ `
  uniform float uTime;
  varying float vWave;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w = sin(p.x * 0.16 + uTime * 1.15) * 0.1 + cos(p.y * 0.14 + uTime * 0.75) * 0.08;
    p.z += w;
    vWave = w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const waterFrag = /* glsl */ `
  uniform float uTime;
  varying float vWave;
  varying vec2 vUv;
  void main() {
    vec3 deep = vec3(0.02, 0.15, 0.36);
    vec3 shallow = vec3(0.0, 0.7, 1.0);
    float crest = smoothstep(0.07, 0.15, vWave);
    vec3 col = mix(deep, shallow, 0.42 + vWave * 1.6);
    col = mix(col, vec3(0.85, 0.97, 1.0), crest * 0.55);
    float spark = step(0.993, fract(sin(dot(vUv * 80.0 + uTime * 0.04, vec2(12.9, 78.2))) * 43758.5));
    col += spark * 0.35;
    gl_FragColor = vec4(col, 0.95);
  }
`

const palette = ['#9333EA', '#00C2FF', '#B5FF45', '#FFC83D', '#FFFFFF']

type Bit = {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  rot: number
  spin: number
  life: number
  ambient: boolean
}

export function Atmosphere({ fancy, reduced, stage }: { fancy: boolean; reduced: boolean; stage: Stage }) {
  const skyUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const waterUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const rays = useRef<THREE.Group>(null)
  useFrame(({ clock }, delta) => {
    waterUniforms.uTime.value = clock.elapsedTime
    skyUniforms.uTime.value = clock.elapsedTime
    if (rays.current && !reduced) rays.current.rotation.y += delta * 0.04
  })
  return (
    <group>
      <mesh frustumCulled={false}>
        <sphereGeometry args={[70, 32, 24]} />
        <shaderMaterial side={THREE.BackSide} vertexShader={skyVert} fragmentShader={skyFrag} uniforms={skyUniforms} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.28, 0]}>
        <planeGeometry args={[80, 80, fancy ? 48 : 16, fancy ? 48 : 16]} />
        <shaderMaterial transparent uniforms={waterUniforms} vertexShader={waterVert} fragmentShader={waterFrag} />
      </mesh>
      <group ref={rays} position={[9, 10, -4]}>
        {[0, 1, 2, 3].map((index) => (
          <mesh key={index} rotation={[0.15, (index * Math.PI) / 4, 0]}>
            <planeGeometry args={[1.1, 9]} />
            <meshBasicMaterial color="#ffe7a8" transparent opacity={0.07} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      {!reduced && <ConfettiField fancy={fancy} stage={stage} />}
      {fancy && <Motes />}
    </group>
  )
}

function Motes() {
  const positions = useMemo(() => {
    const array = new Float32Array(70 * 3)
    for (let i = 0; i < 70; i++) {
      array[i * 3] = (Math.random() - 0.5) * 16
      array[i * 3 + 1] = Math.random() * 6
      array[i * 3 + 2] = (Math.random() - 0.5) * 12
    }
    return array
  }, [])
  const ref = useRef<THREE.Points>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.015
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#fff1c4" size={0.045} transparent opacity={0.75} depthWrite={false} sizeAttenuation />
    </points>
  )
}

function ConfettiField({ fancy, stage }: { fancy: boolean; stage: Stage }) {
  const count = fancy ? 110 : 60
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const bits = useMemo<Bit[]>(() => {
    return Array.from({ length: count }, (_, index) => {
      const ambient = index < (fancy ? 26 : 12)
      return {
        x: (Math.random() - 0.5) * 8,
        y: ambient ? 2 + Math.random() * 5 : -20,
        z: ambient ? -3 + Math.random() * 3 : (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.35 - Math.random() * 0.4,
        vz: (Math.random() - 0.5) * 0.3,
        rot: Math.random() * Math.PI,
        spin: Math.random() * 2,
        life: ambient ? 10 : 0,
        ambient,
      }
    })
  }, [count, fancy])
  const seen = useRef(0)
  const prevStage = useRef(stage)

  useFrame((_, delta) => {
    const instanced = mesh.current
    if (!instanced) return
    if (seen.current !== fx.burst) {
      seen.current = fx.burst
      spawn(fx.x, fx.y, fx.z, fx.power)
    }
    if (prevStage.current !== stage) {
      if (stage === 'opening') spawn(0, 1.6, 0.2, 1.8)
      prevStage.current = stage
    }
    bits.forEach((bit, index) => {
      if (bit.ambient) {
        bit.y += bit.vy * delta
        bit.x += Math.sin(bit.rot + bit.y) * delta * 0.15
        bit.rot += delta * bit.spin
        if (bit.y < -0.5) {
          bit.y = 6 + Math.random() * 2
          bit.x = (Math.random() - 0.5) * 8
          bit.z = -3 + Math.random() * 3
        }
      } else if (bit.life > 0) {
        bit.vy -= 3.4 * delta
        bit.x += bit.vx * delta
        bit.y += bit.vy * delta
        bit.z += bit.vz * delta
        bit.rot += delta * bit.spin
        bit.life -= delta
      }
      const alive = bit.ambient || bit.life > 0
      dummy.position.set(bit.x, alive ? bit.y : -30, bit.z)
      dummy.rotation.set(bit.rot, bit.rot * 0.6, 0)
      dummy.scale.setScalar(alive ? 1 : 0)
      dummy.updateMatrix()
      instanced.setMatrixAt(index, dummy.matrix)
    })
    instanced.instanceMatrix.needsUpdate = true
  })

  function spawn(x: number, y: number, z: number, power: number) {
    const instanced = mesh.current
    let spawned = 0
    bits.forEach((bit, index) => {
      if (bit.ambient || bit.life > 0 || spawned > 48) return
      const angle = Math.random() * Math.PI * 2
      const speed = (1.2 + Math.random() * 3.2) * power
      bit.x = x
      bit.y = y
      bit.z = z
      bit.vx = Math.cos(angle) * speed
      bit.vz = Math.sin(angle) * speed
      bit.vy = 1.5 + Math.random() * 3.5 * power
      bit.life = 1.4 + Math.random() * 0.6
      bit.spin = 2 + Math.random() * 6
      const color = new THREE.Color(palette[(index + spawned) % palette.length])
      instanced?.setColorAt(index, color)
      spawned += 1
    })
    if (instanced?.instanceColor) instanced.instanceColor.needsUpdate = true
  }

  const geometry = useMemo(() => new THREE.BoxGeometry(0.09, 0.15, 0.025), [])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  useEffectColors(mesh, count)

  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />
}

function useEffectColors(mesh: RefObject<THREE.InstancedMesh | null>, count: number) {
  const ready = useRef(false)
  useFrame(() => {
    const instanced = mesh.current
    if (!instanced || ready.current) return
    for (let index = 0; index < count; index++) instanced.setColorAt(index, new THREE.Color(palette[index % palette.length]))
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
    ready.current = true
  })
}
