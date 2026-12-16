export const pointer = {
  x: typeof window === 'undefined' ? 0 : window.innerWidth / 2,
  y: typeof window === 'undefined' ? 0 : window.innerHeight / 2,
  nx: 0,
  ny: 0,
  hover: false,
  fine: false,
  suppressRoar: false,
}
