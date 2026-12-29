// Web Audio API Synthesized Battle Music Engine — 3 Original Cyber Combat Loops
// Zero external audio files, zero licensing issues, dynamic intensity & TTS ducking.

export type BattleTrackId = 'CYBER_CLASH' | 'NEON_SIEGE' | 'OVERDRIVE'
export type BattleTrackPref = 'RANDOM' | BattleTrackId

export interface BattleMusicPrefs {
  track: BattleTrackPref
  volume: number
  muted: boolean
}

export interface BattleTrackMeta {
  id: BattleTrackId
  name: string
  bpm: number
  tagVi: string
  tagEn: string
}

export const BATTLE_TRACKS: BattleTrackMeta[] = [
  {
    id: 'CYBER_CLASH',
    name: 'Cyber Clash',
    bpm: 138,
    tagVi: 'Tốc chiến 138 BPM',
    tagEn: '138 BPM Pulse',
  },
  {
    id: 'NEON_SIEGE',
    name: 'Neon Siege',
    bpm: 96,
    tagVi: 'Căng não 96 BPM',
    tagEn: '96 BPM Tension',
  },
  {
    id: 'OVERDRIVE',
    name: 'Overdrive',
    bpm: 165,
    tagVi: 'Cao trào 165 BPM',
    tagEn: '165 BPM Surge',
  },
]

const STORAGE_KEY = 'lexiarena.music'
const TRACK_IDS: BattleTrackId[] = ['CYBER_CLASH', 'NEON_SIEGE', 'OVERDRIVE']

export function loadMusicPrefs(): BattleMusicPrefs {
  if (typeof window === 'undefined') {
    return { track: 'RANDOM', volume: 0.35, muted: false }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { track: 'RANDOM', volume: 0.35, muted: false }
    const parsed = JSON.parse(raw) as Partial<BattleMusicPrefs>
    const track: BattleTrackPref =
      parsed.track === 'RANDOM' ||
      parsed.track === 'CYBER_CLASH' ||
      parsed.track === 'NEON_SIEGE' ||
      parsed.track === 'OVERDRIVE'
        ? parsed.track
        : 'RANDOM'
    const volume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.max(0, Math.min(1, parsed.volume))
        : 0.35
    const muted = Boolean(parsed.muted)
    return { track, volume, muted }
  } catch {
    return { track: 'RANDOM', volume: 0.35, muted: false }
  }
}

export function saveMusicPrefs(prefs: BattleMusicPrefs): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage errors
  }
}

export function pickBattleTrack(pref: BattleTrackPref): BattleTrackId {
  if (pref !== 'RANDOM') return pref
  return TRACK_IDS[Math.floor(Math.random() * TRACK_IDS.length)]
}

class BattleMusicEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private noiseBuffer: AudioBuffer | null = null

  private timerId: number | null = null
  private playing = false
  private currentTrack: BattleTrackId = 'CYBER_CLASH'
  private step = 0
  private nextNoteTime = 0

  private volume = 0.35
  private muted = false
  private ducked = false
  private intensity: 0 | 1 = 0

  // Continuous drone nodes for NEON_SIEGE
  private droneOsc1: OscillatorNode | null = null
  private droneOsc2: OscillatorNode | null = null
  private droneLfo: OscillatorNode | null = null
  private droneFilter: BiquadFilterNode | null = null
  private droneGain: GainNode | null = null

  private visListenerAttached = false

  constructor() {
    const prefs = loadMusicPrefs()
    this.volume = prefs.volume
    this.muted = prefs.muted
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (this.ctx) return this.ctx
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    const ctx = new AudioCtx()
    const masterGain = ctx.createGain()
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -14
    compressor.knee.value = 18
    compressor.ratio.value = 4
    compressor.attack.value = 0.005
    compressor.release.value = 0.12

    const analyser = ctx.createAnalyser()
    analyser.fftSize = 64

    masterGain.gain.value = this.effectiveGain()
    masterGain.connect(compressor)
    compressor.connect(analyser)
    analyser.connect(ctx.destination)

    this.ctx = ctx
    this.masterGain = masterGain
    this.analyser = analyser
    this.noiseBuffer = this.createNoiseBuffer(ctx)

    if (!this.visListenerAttached && typeof document !== 'undefined') {
      this.visListenerAttached = true
      document.addEventListener('visibilitychange', this.handleVisibilityChange)
    }

    return ctx
  }

  private handleVisibilityChange = () => {
    if (!this.ctx || !this.playing) return
    if (document.hidden) {
      void this.ctx.suspend().catch(() => {})
    } else {
      this.nextNoteTime = this.ctx.currentTime + 0.06
      void this.ctx.resume().catch(() => {})
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.4)
    const buf = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1
    }
    return buf
  }

  private effectiveGain(): number {
    if (this.muted) return 0
    const base = Math.max(0, Math.min(1, this.volume)) * 0.65
    return this.ducked ? base * 0.25 : base
  }

  private rampMasterGain(durationSec = 0.12) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const target = this.effectiveGain()
    try {
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
      this.masterGain.gain.linearRampToValueAtTime(target, now + durationSec)
    } catch {
      this.masterGain.gain.value = target
    }
  }

  private stopDrone() {
    try {
      this.droneOsc1?.stop()
    } catch {
      // ignore
    }
    try {
      this.droneOsc2?.stop()
    } catch {
      // ignore
    }
    try {
      this.droneLfo?.stop()
    } catch {
      // ignore
    }
    this.droneOsc1?.disconnect()
    this.droneOsc2?.disconnect()
    this.droneLfo?.disconnect()
    this.droneFilter?.disconnect()
    this.droneGain?.disconnect()
    this.droneOsc1 = null
    this.droneOsc2 = null
    this.droneLfo = null
    this.droneFilter = null
    this.droneGain = null
  }

  private startNeonSiegeDrone() {
    if (!this.ctx || !this.masterGain) return
    this.stopDrone()
    const ctx = this.ctx
    const now = ctx.currentTime

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    osc1.type = 'sawtooth'
    osc2.type = 'sawtooth'
    osc1.frequency.setValueAtTime(73.42, now) // D2
    osc2.frequency.setValueAtTime(73.95, now) // slightly detuned

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(480 + this.intensity * 1200, now)
    filter.Q.setValueAtTime(4.2, now)

    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(0.28, now)
    lfoGain.gain.setValueAtTime(220, now)
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.16, now + 0.45)

    osc1.connect(filter)
    osc2.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    osc1.start(now)
    osc2.start(now)
    lfo.start(now)

    this.droneOsc1 = osc1
    this.droneOsc2 = osc2
    this.droneLfo = lfo
    this.droneFilter = filter
    this.droneGain = gain
  }

  public start(track: BattleTrackId): boolean {
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return false

    this.currentTrack = track
    this.playing = true
    this.step = 0

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }

    this.rampMasterGain(0.12)

    if (track === 'NEON_SIEGE') {
      this.startNeonSiegeDrone()
    } else {
      this.stopDrone()
    }

    if (this.timerId !== null) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }

    this.nextNoteTime = ctx.currentTime + 0.05
    this.timerId = window.setInterval(() => this.scheduler(), 25)
    return ctx.state === 'running'
  }

  public stop(): void {
    this.playing = false
    if (this.timerId !== null) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
    this.stopDrone()
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime
        this.masterGain.gain.cancelScheduledValues(now)
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.08)
      } catch {
        // ignore
      }
    }
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v))
    this.rampMasterGain(0.08)
  }

  public setMuted(m: boolean): void {
    this.muted = m
    this.rampMasterGain(0.08)
  }

  public setIntensity(level: 0 | 1): void {
    if (this.intensity === level) return
    this.intensity = level
    if (this.droneFilter && this.ctx) {
      this.droneFilter.frequency.setTargetAtTime(
        480 + level * 1200,
        this.ctx.currentTime,
        0.15,
      )
    }
  }

  public duck(on: boolean): void {
    if (this.ducked === on) return
    this.ducked = on
    this.rampMasterGain(0.15)
  }

  public isPlaying(): boolean {
    return this.playing
  }

  public isContextSuspended(): boolean {
    return Boolean(this.playing && this.ctx && this.ctx.state !== 'running')
  }

  public getCurrentTrack(): BattleTrackId {
    return this.currentTrack
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser
  }

  private getBpm(): number {
    if (this.currentTrack === 'NEON_SIEGE') return 96
    if (this.currentTrack === 'OVERDRIVE') return 165
    return 138
  }

  private scheduler(): void {
    if (!this.playing || !this.ctx || this.ctx.state !== 'running') return
    const scheduleAheadTime = 0.12
    const secondsPer16th = 60 / this.getBpm() / 4

    // Prevent runaway catchup after tab switch
    if (this.nextNoteTime < this.ctx.currentTime - 0.3) {
      this.nextNoteTime = this.ctx.currentTime + 0.04
    }

    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.scheduleStep(this.step, this.nextNoteTime, secondsPer16th)
      this.nextNoteTime += secondsPer16th
      this.step = (this.step + 1) % 64
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number): void {
    if (!this.ctx || !this.masterGain) return
    if (this.currentTrack === 'CYBER_CLASH') {
      this.scheduleCyberClash(step, time, stepDur)
    } else if (this.currentTrack === 'NEON_SIEGE') {
      this.scheduleNeonSiege(step, time, stepDur)
    } else {
      this.scheduleOverdrive(step, time, stepDur)
    }
  }

  // =========================================================================
  // TRACK 1: CYBER CLASH (138 BPM, A minor)
  // =========================================================================
  private scheduleCyberClash(step: number, time: number, stepDur: number): void {
    const bar = Math.floor(step / 16) // 0..3 -> Am, F, C, G
    const inBar = step % 16

    // Four-on-the-floor kick
    if (inBar % 4 === 0) {
      this.playKick(time, 0.52)
    }
    // Crisp snare on 2 & 4
    if (inBar === 4 || inBar === 12) {
      this.playSnare(time, 0.28)
    }
    // Offbeat hats (double to 16ths when intensity === 1)
    if (this.intensity === 1 || inBar % 4 === 2) {
      this.playHat(time, inBar % 4 === 2 ? 0.14 : 0.08)
    }

    // Sawtooth 8th bass following Am - F - C - G
    const bassRoots = [55.0, 43.65, 65.41, 49.0] // A1, F1, C2, G1
    if (inBar % 2 === 0) {
      const root = bassRoots[bar]
      const freq = inBar % 4 === 2 ? root * 2 : root
      this.playSynthNote(time, freq, stepDur * 1.6, 'sawtooth', 0.2, 680 + this.intensity * 1200)
    }

    // Square 16th arpeggio through lowpass
    const arpChords = [
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [261.63, 329.63, 392.0, 523.25], // C
      [196.0, 246.94, 293.66, 392.0], // G
    ]
    const arp = arpChords[bar]
    const arpFreq = arp[inBar % 4] * (inBar >= 8 && inBar % 2 === 1 ? 2 : 1)
    this.playSynthNote(time, arpFreq, stepDur * 0.78, 'square', 0.09, 1350 + this.intensity * 1200)
  }

  // =========================================================================
  // TRACK 2: NEON SIEGE (96 BPM, D minor tension + LFO drone)
  // =========================================================================
  private scheduleNeonSiege(step: number, time: number, stepDur: number): void {
    const bar = Math.floor(step / 16) // 0..3 -> Dm, Bb, Gm, A7
    const inBar = step % 16

    // Deep war toms on beat 1 (step 0) and beat 3+ (step 10), plus extra at intensity 1
    if (inBar === 0 || inBar === 10 || (this.intensity === 1 && inBar === 14)) {
      this.playTom(time, inBar === 0 ? 118 : 92, 0.46)
    }

    // High tense clock-tick every 8th (16ths at intensity 1)
    if (this.intensity === 1 || inBar % 2 === 0) {
      this.playClockTick(time, inBar % 4 === 0 ? 0.13 : 0.075)
    }

    // Pulsing string-like triangle stabs on tense rhythmic hits
    const stabChords = [
      [293.66, 349.23, 440.0], // Dm
      [233.08, 293.66, 349.23], // Bb
      [196.0, 233.08, 293.66], // Gm
      [220.0, 277.18, 329.63], // A
    ]
    if (inBar === 0 || inBar === 6 || inBar === 12) {
      const notes = stabChords[bar]
      for (const f of notes) {
        this.playSynthNote(time, f, stepDur * 2.4, 'triangle', 0.075, 1100 + this.intensity * 1200)
      }
    }
  }

  // =========================================================================
  // TRACK 3: OVERDRIVE (165 BPM, E Phrygian adrenaline surge)
  // =========================================================================
  private scheduleOverdrive(step: number, time: number, stepDur: number): void {
    const inBar = step % 16
    const inTwoBars = step % 32

    // Driving double-time kick + snare on 2 & 4
    if (inBar === 0 || inBar === 6 || inBar === 8 || inBar === 14) {
      this.playKick(time, 0.54)
    }
    if (inBar === 4 || inBar === 12) {
      this.playSnare(time, 0.34)
    }
    // Aggressive hats (8ths normally, relentless 16ths on intensity 1)
    if (this.intensity === 1 || inBar % 2 === 0) {
      this.playHat(time, inBar % 4 === 2 ? 0.15 : 0.085)
    }

    // Driving 16th saw bass alternating E1 - F1 (E Phrygian)
    const bassPattern = [
      41.2, 41.2, 43.65, 41.2,
      41.2, 49.0, 43.65, 41.2,
      41.2, 41.2, 43.65, 43.65,
      49.0, 43.65, 41.2, 61.74,
    ]
    const bassFreq = bassPattern[inBar]
    this.playSynthNote(time, bassFreq, stepDur * 0.88, 'sawtooth', 0.22, 850 + this.intensity * 1200)

    // Phrygian lead stabs every 2 bars
    const leadHits: Record<number, number> = {
      0: 329.63, // E4
      3: 349.23, // F4
      6: 392.0, // G4
      10: 493.88, // B4
      14: 349.23, // F4
      16: 329.63, // E4
      24: 523.25, // C5
      28: 493.88, // B4
    }
    const leadFreq = leadHits[inTwoBars]
    if (leadFreq) {
      this.playSynthNote(time, leadFreq, stepDur * 2.2, 'sawtooth', 0.11, 1800 + this.intensity * 1200)
    }
  }

  // =========================================================================
  // SYNTHESIS PRIMITIVES
  // =========================================================================
  private playKick(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, time)
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.11)
    g.gain.setValueAtTime(gainAmt, time)
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.13)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.14)
  }

  private playTom(time: number, startHz: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(startHz, time)
    osc.frequency.exponentialRampToValueAtTime(startHz * 0.48, time + 0.18)
    g.gain.setValueAtTime(gainAmt, time)
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.22)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.23)
  }

  private playSnare(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1850, time)
    filter.Q.setValueAtTime(1.1, time)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(gainAmt, time)
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.11)
    src.connect(filter)
    filter.connect(g)
    g.connect(this.masterGain)
    src.start(time)
    src.stop(time + 0.12)
  }

  private playHat(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return
    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(7000, time)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(gainAmt, time)
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.038)
    src.connect(filter)
    filter.connect(g)
    g.connect(this.masterGain)
    src.start(time)
    src.stop(time + 0.045)
  }

  private playClockTick(time: number, gainAmt: number): void {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(2800, time)
    osc.frequency.exponentialRampToValueAtTime(1400, time + 0.02)
    g.gain.setValueAtTime(gainAmt, time)
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.025)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + 0.03)
  }

  private playSynthNote(
    time: number,
    freq: number,
    duration: number,
    type: OscillatorType,
    gainAmt: number,
    cutoffHz: number,
  ): void {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const g = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, time)
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(12000, cutoffHz), time)
    filter.Q.setValueAtTime(1.8, time)

    g.gain.setValueAtTime(0.001, time)
    g.gain.linearRampToValueAtTime(gainAmt, time + 0.012)
    g.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.04, duration))

    osc.connect(filter)
    filter.connect(g)
    g.connect(this.masterGain)
    osc.start(time)
    osc.stop(time + Math.max(0.05, duration) + 0.02)
  }
}

export const battleMusic = new BattleMusicEngine()
