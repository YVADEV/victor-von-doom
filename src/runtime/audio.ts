type Tone = 'sine' | 'triangle' | 'square' | 'sawtooth'

export class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicGain: GainNode | null = null
  private timer: number | null = null
  private step = 0
  private noise: AudioBuffer | null = null
  enabled = false
  private watching = false

  private ensure() {
    if (this.ctx) return this.ctx
    const ctx = new AudioContext()
    const master = ctx.createGain()
    master.gain.value = 0.75
    master.connect(ctx.destination)
    const musicGain = ctx.createGain()
    musicGain.gain.value = 0
    musicGain.connect(master)
    const length = ctx.sampleRate * 1
    const noise = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    this.ctx = ctx
    this.master = master
    this.musicGain = musicGain
    this.noise = noise
    if (!this.watching) {
      this.watching = true
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.enabled) return
        if (document.hidden) void this.ctx.suspend()
        else void this.ctx.resume()
      })
    }
    return ctx
  }

  async setEnabled(on: boolean) {
    const ctx = this.ensure()
    if (on) {
      await ctx.resume()
      this.enabled = true
      this.tone({ freq: 660, dur: 0.07, type: 'square', gain: 0.08 })
      this.fadeMusic(0.075)
      this.startLoop()
      return
    }
    this.tone({ freq: 320, dur: 0.06, type: 'sine', gain: 0.05 })
    this.enabled = false
    this.fadeMusic(0)
    this.stopLoop()
    window.setTimeout(() => {
      if (!this.enabled) void ctx.suspend()
    }, 80)
  }

  play(name: 'whoosh' | 'egg' | 'roar' | 'land' | 'open' | 'fanfare' | 'success', pitch = 1) {
    if (!this.enabled || !this.ctx || !this.master) return
    if (name === 'whoosh') this.whoosh()
    if (name === 'egg') {
      this.tone({ freq: 520 * pitch, dur: 0.16, type: 'sine', gain: 0.12, to: 780 * pitch })
      this.tone({ freq: 780 * pitch, dur: 0.2, type: 'triangle', gain: 0.05, delay: 0.05 })
    }
    if (name === 'roar') this.roar()
    if (name === 'land') this.land()
    if (name === 'open') this.open()
    if (name === 'success') this.arpeggio([523, 659, 784], 0.09, 0.1)
    if (name === 'fanfare') this.arpeggio([392, 523, 659, 784, 1046], 0.12, 0.11)
  }

  private tone(opts: { freq: number; dur: number; type: Tone; gain: number; to?: number; delay?: number }) {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    const t = ctx.currentTime + (opts.delay ?? 0)
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = opts.type
    osc.frequency.setValueAtTime(opts.freq, t)
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), t + opts.dur)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(opts.gain, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur)
    osc.connect(gain)
    gain.connect(master)
    osc.start(t)
    osc.stop(t + opts.dur + 0.02)
  }

  private noiseBurst(freq: number, q: number, dur: number, volume: number) {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master || !this.noise) return
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = q
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filter)
    filter.connect(gain)
    gain.connect(master)
    src.start(t)
    src.stop(t + dur)
  }

  private whoosh() {
    this.noiseBurst(900, 0.6, 0.45, 0.12)
    this.tone({ freq: 240, dur: 0.35, type: 'sine', gain: 0.05, to: 90 })
  }

  private roar() {
    this.tone({ freq: 340, dur: 0.24, type: 'sawtooth', gain: 0.05, to: 120 })
    this.noiseBurst(480, 2.5, 0.22, 0.08)
  }

  private land() {
    this.tone({ freq: 110, dur: 0.28, type: 'sine', gain: 0.2, to: 42 })
    this.noiseBurst(180, 1.2, 0.2, 0.12)
  }

  private open() {
    this.arpeggio([523, 659, 784, 1046, 1318], 0.08, 0.08)
    this.noiseBurst(1800, 0.4, 0.5, 0.08)
  }

  private arpeggio(notes: number[], step: number, gain: number) {
    notes.forEach((freq, i) => {
      this.tone({ freq, dur: 0.22, type: 'triangle', gain, delay: i * step })
    })
  }

  private fadeMusic(value: number) {
    const ctx = this.ctx
    const music = this.musicGain
    if (!ctx || !music) return
    music.gain.cancelScheduledValues(ctx.currentTime)
    music.gain.linearRampToValueAtTime(value, ctx.currentTime + 0.4)
  }

  private startLoop() {
    if (this.timer !== null) return
    const scale = [220, 261.63, 293.66, 329.63, 392]
    const melody = [0, 2, 4, 2, 3, 4, 1, 2, 0, 4, 3, 2]
    this.timer = window.setInterval(() => {
      if (!this.enabled) return
      const note = scale[melody[this.step % melody.length]!]!
      this.tone({ freq: note * 2, dur: 0.22, type: 'triangle', gain: 0.045 })
      if (this.step % 4 === 0) this.tone({ freq: note / 2, dur: 0.38, type: 'sine', gain: 0.04 })
      if (this.step % 8 === 4) this.tone({ freq: note * 3, dur: 0.12, type: 'square', gain: 0.02 })
      this.step += 1
    }, 280)
  }

  private stopLoop() {
    if (this.timer === null) return
    window.clearInterval(this.timer)
    this.timer = null
  }
}

export const sound = new SoundEngine()
