export const dino = {
  roarUntil: 0,
  noticeUntil: 0,
  roarLock: 0,
  triggerRoar() {
    const now = performance.now()
    if (now < this.roarLock) return false
    this.roarLock = now + 680
    this.roarUntil = now + 720
    document.documentElement.classList.add('dino-roar')
    window.setTimeout(() => document.documentElement.classList.remove('dino-roar'), 700)
    return true
  },
  triggerNotice() {
    this.noticeUntil = performance.now() + 460
  },
}
