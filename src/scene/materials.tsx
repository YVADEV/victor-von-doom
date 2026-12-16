import * as THREE from 'three'

export function ToonMaterial({
  color = '#ffffff',
  map,
  emissive = '#000000',
  emissiveIntensity = 0,
  side = THREE.FrontSide,
}: {
  color?: string
  map?: THREE.Texture
  emissive?: string
  emissiveIntensity?: number
  side?: THREE.Side
}) {
  return (
    <meshStandardMaterial
      color={color}
      map={map}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
      roughness={0.68}
      metalness={0.04}
      side={side}
    />
  )
}
