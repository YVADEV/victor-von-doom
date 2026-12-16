export type Pop = {
  id: number
  x: number
  y: number
  dx: number
  dy: number
  color: string
  rot: number
  w: number
  h: number
}

const palette = ['#9333EA', '#00C2FF', '#B5FF45', '#FFC83D', '#FFFFFF']
const listeners = new Set<(pops: Pop[]) => void>()
let nextId = 1

export function subscribePops(listener: (pops: Pop[]) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function burstAt(x: number, y: number, color: string, count = 14) {
  const created: Pop[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
    const dist = 70 + Math.random() * 160
    created.push({
      id: nextId++,
      x,
      y,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 40,
      color: i % 3 === 0 ? color : palette[i % palette.length]!,
      rot: Math.random() * 360,
      w: 6 + Math.random() * 7,
      h: 10 + Math.random() * 10,
    })
  }
  listeners.forEach((listener) => listener(created))
}

export const fx = {
  burst: 0,
  x: 0,
  y: 1.2,
  z: 0,
  power: 1,
}

export function burst3D(x: number, y: number, z: number, power = 1) {
  fx.burst += 1
  fx.x = x
  fx.y = y
  fx.z = z
  fx.power = power
}
