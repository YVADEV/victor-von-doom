import * as THREE from 'three'

function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D is unavailable')
  draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

let gradient: THREE.CanvasTexture | null = null
let skin: THREE.CanvasTexture | null = null
let rune: THREE.CanvasTexture | null = null
let fern: THREE.CanvasTexture | null = null

export function getToonGradient() {
  if (gradient) return gradient
  gradient = paint(4, 1, (ctx) => {
    ;['#2c2c2c', '#737373', '#cfcfcf', '#ffffff'].forEach((color, index) => {
      ctx.fillStyle = color
      ctx.fillRect(index, 0, 1, 1)
    })
  })
  gradient.colorSpace = THREE.NoColorSpace
  gradient.minFilter = THREE.NearestFilter
  gradient.magFilter = THREE.NearestFilter
  gradient.generateMipmaps = false
  return gradient
}

export function getSkin() {
  if (skin) return skin
  skin = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#8adf40'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = i % 4 === 0 ? '#d5ff78' : '#348f22'
      ctx.beginPath()
      ctx.ellipse(
        Math.random() * 256,
        Math.random() * 256,
        7 + Math.random() * 16,
        5 + Math.random() * 11,
        Math.random() * Math.PI,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.fillStyle = 'rgba(226, 247, 164, 0.72)'
    ctx.fillRect(0, 150, 256, 52)
  })
  skin.wrapS = THREE.RepeatWrapping
  skin.wrapT = THREE.RepeatWrapping
  return skin
}

export function getRune() {
  if (rune) return rune
  rune = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#140c28'
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = '#d8b4fe'
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(128, 128, 84, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(128, 62)
    ctx.lineTo(176, 162)
    ctx.lineTo(80, 162)
    ctx.closePath()
    ctx.stroke()
    ctx.fillStyle = '#00C2FF'
    ctx.beginPath()
    ctx.arc(128, 124, 16, 0, Math.PI * 2)
    ctx.fill()
  })
  return rune
}

export function getFern() {
  if (fern) return fern
  fern = paint(128, 160, (ctx) => {
    ctx.clearRect(0, 0, 128, 160)
    ctx.fillStyle = '#178a34'
    ctx.beginPath()
    ctx.moveTo(64, 152)
    ctx.quadraticCurveTo(12, 80, 64, 8)
    ctx.quadraticCurveTo(116, 80, 64, 152)
    ctx.fill()
    ctx.strokeStyle = '#B5FF45'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(64, 146)
    ctx.lineTo(64, 18)
    ctx.stroke()
  })
  fern.premultiplyAlpha = false
  return fern
}
