import type { Language, PvpMode, PvpRoundState } from '../types'

export interface IncomingChallengePayload {
  seed: string
  targetScore: number
  challengerName: string
  count: 7 | 10 | 15 | 30 | 50
  mode: PvpMode
  stage: number | null
  isBlitz?: boolean
}

export interface DailyBlitzRecord {
  dateKey: string
  seed: string
  bestScore: number
  correctCount: number
  totalRounds: number
  secondsLeft: number
  emojiGrid: string
  reflexBadge: string
  attempts: number
}

const BLITZ_STORAGE_KEY = 'lexiarena_daily_blitz_v5'
const VALID_MODES = new Set<PvpMode>(['MIXED', 'VOCABULARY', 'GRAMMAR', 'LISTENING', 'WRITING'])
const VALID_COUNTS = new Set([7, 10, 15, 30, 50])

export function getTodayBlitzSeed(date: Date = new Date()): { dateKey: string; seed: string } {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return {
    dateKey: `${y}-${m}-${d}`,
    seed: `BLITZ-${y}${m}${d}`,
  }
}

export function loadTodayBlitzRecord(dateKey: string): DailyBlitzRecord | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(BLITZ_STORAGE_KEY)
    if (!raw) return null
    const map = JSON.parse(raw) as Record<string, DailyBlitzRecord>
    return map[dateKey] ?? null
  } catch {
    return null
  }
}

export function saveTodayBlitzRecord(record: DailyBlitzRecord): DailyBlitzRecord {
  if (typeof window === 'undefined') return record
  try {
    const raw = window.localStorage.getItem(BLITZ_STORAGE_KEY)
    const map: Record<string, DailyBlitzRecord> = raw ? (JSON.parse(raw) as Record<string, DailyBlitzRecord>) : {}
    const prev = map[record.dateKey]
    const merged: DailyBlitzRecord = prev
      ? {
          ...record,
          bestScore: Math.max(prev.bestScore, record.bestScore),
          correctCount: record.bestScore >= prev.bestScore ? record.correctCount : prev.correctCount,
          secondsLeft: record.bestScore >= prev.bestScore ? record.secondsLeft : prev.secondsLeft,
          emojiGrid: record.bestScore >= prev.bestScore ? record.emojiGrid : prev.emojiGrid,
          reflexBadge: record.bestScore >= prev.bestScore ? record.reflexBadge : prev.reflexBadge,
          attempts: (prev.attempts || 1) + 1,
        }
      : { ...record, attempts: 1 }
    map[record.dateKey] = merged
    window.localStorage.setItem(BLITZ_STORAGE_KEY, JSON.stringify(map))
    return merged
  } catch {
    return record
  }
}

export function parseChallengeFromUrl(search: string): IncomingChallengePayload | null {
  if (!search) return null
  try {
    const params = new URLSearchParams(search)
    const rawSeed = (params.get('challenge') || params.get('duel') || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
    if (!/^[A-Z0-9-]{4,16}$/.test(rawSeed)) return null

    const rawScore = Number(params.get('score') || 0)
    const targetScore = Number.isFinite(rawScore) && rawScore > 0 ? Math.round(rawScore) : 5500
    const challengerName = (params.get('by') || 'Cao thủ LexiArena').trim().slice(0, 36) || 'Cao thủ LexiArena'

    const rawCount = Number(params.get('count') || (rawSeed.startsWith('BLITZ-') ? 7 : 10))
    const count = (VALID_COUNTS.has(rawCount) ? rawCount : 10) as 7 | 10 | 15 | 30 | 50

    const rawMode = (params.get('mode') || 'MIXED').toUpperCase() as PvpMode
    const mode = VALID_MODES.has(rawMode) ? rawMode : 'MIXED'

    const rawStage = Number(params.get('stage') || 0)
    const stage = Number.isFinite(rawStage) && rawStage >= 1 && rawStage <= 7 ? Math.round(rawStage) : null

    return {
      seed: rawSeed,
      targetScore,
      challengerName,
      count,
      mode,
      stage,
      isBlitz: rawSeed.startsWith('BLITZ-') || params.get('blitz') === '1',
    }
  } catch {
    return null
  }
}

export function buildChallengeLink(payload: IncomingChallengePayload): string {
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname.replace(/\/admin.*$/i, '/')}`
      : 'https://lexiarena.vercel.app/'
  const qs = new URLSearchParams()
  qs.set('challenge', payload.seed)
  qs.set('score', String(Math.max(0, Math.round(payload.targetScore))))
  qs.set('by', payload.challengerName.slice(0, 32))
  qs.set('count', String(payload.count))
  qs.set('mode', payload.mode)
  if (payload.stage) qs.set('stage', String(payload.stage))
  if (payload.isBlitz) qs.set('blitz', '1')
  return `${base.replace(/\/$/, '')}/?${qs.toString()}`
}

export function buildBlitzEmojiGrid(rounds: PvpRoundState[], isP1: boolean): string {
  return rounds
    .map((r) => {
      const ok = isP1 ? r.p1Correct : r.p2Correct
      const ms = isP1 ? r.p1TimeMs : r.p2TimeMs
      if (!ok) return '🟥'
      if (ms > 0 && ms <= 6500) return '🟩'
      return '🟦'
    })
    .join('')
}

export function computeReflexBandBadge(accuracyPct: number, avgTimeMs: number): string {
  if (accuracyPct >= 92 && avgTimeMs <= 7200) return 'Band 9.0 Cyber Reflex • Top 1%'
  if (accuracyPct >= 84 && avgTimeMs <= 9500) return 'Band 8.5 Reflex • Top 5%'
  if (accuracyPct >= 72) return 'Band 7.5 Reflex • Top 15%'
  if (accuracyPct >= 56) return 'Band 6.5 Tactical Reflex'
  return 'Band 5.5 Rising Challenger'
}

export function buildViralShareText(opts: {
  lang: Language
  playerName: string
  seed: string
  score: number
  correctCount: number
  totalRounds: number
  peakCombo: number
  emojiGrid: string
  reflexBadge: string
  challengeUrl: string
  isBlitz?: boolean
}): string {
  const header = opts.isBlitz
    ? `⚡ LEXIARENA DAILY CYBER BLITZ 90s (${opts.seed})`
    : `⚔️ LEXIARENA 1v1 CYBER DUEL (${opts.seed})`
  if (opts.lang === 'en') {
    return [
      header,
      `👤 ${opts.playerName} • ${opts.reflexBadge}`,
      `🏆 ${opts.score.toLocaleString()} PTS | 🎯 ${opts.correctCount}/${opts.totalRounds} | 🔥 Combo x${opts.peakCombo}`,
      opts.emojiGrid,
      `👉 Think you can beat my score? 1-Click Instant Duel (no sign-up needed):`,
      opts.challengeUrl,
    ].join('\n')
  }
  return [
    header,
    `👤 ${opts.playerName} • ${opts.reflexBadge}`,
    `🏆 ${opts.score.toLocaleString()} PTS | 🎯 ${opts.correctCount}/${opts.totalRounds} câu | 🔥 Combo x${opts.peakCombo}`,
    opts.emojiGrid,
    `👉 Đố bạn vượt qua điểm số của mình ở đề IELTS này (Bấm vào đấu ngay không cần đăng ký):`,
    opts.challengeUrl,
  ].join('\n')
}

export function downloadNeonScoreCardPng(opts: {
  playerName: string
  seed: string
  score: number
  correctCount: number
  totalRounds: number
  accuracyPct: number
  peakCombo: number
  reflexBadge: string
  rounds: PvpRoundState[]
  isP1: boolean
  isBlitz?: boolean
  hostLabel?: string
}): void {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 620
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Deep Cyber Navy Gradient Background
  const bg = ctx.createLinearGradient(0, 0, 1080, 620)
  bg.addColorStop(0, '#050a18')
  bg.addColorStop(0.55, '#0b1636')
  bg.addColorStop(1, '#1a0b36')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1080, 620)

  // 2. Cyber Grid Lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)'
  ctx.lineWidth = 1
  for (let x = 0; x <= 1080; x += 44) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 620)
    ctx.stroke()
  }
  for (let y = 0; y <= 620; y += 44) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1080, y)
    ctx.stroke()
  }

  // 3. Radial Neon Glows
  const glow1 = ctx.createRadialGradient(160, 90, 10, 160, 90, 320)
  glow1.addColorStop(0, 'rgba(34, 211, 238, 0.25)')
  glow1.addColorStop(1, 'rgba(34, 211, 238, 0)')
  ctx.fillStyle = glow1
  ctx.fillRect(0, 0, 1080, 620)

  const glow2 = ctx.createRadialGradient(920, 520, 10, 920, 520, 340)
  glow2.addColorStop(0, 'rgba(168, 85, 247, 0.28)')
  glow2.addColorStop(1, 'rgba(168, 85, 247, 0)')
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, 1080, 620)

  // 4. Outer HUD Frame & Corner Brackets
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(32, 32, 1016, 556)

  ctx.strokeStyle = '#22d3ee'
  ctx.lineWidth = 4
  // Top-left bracket
  ctx.beginPath()
  ctx.moveTo(32, 66)
  ctx.lineTo(32, 32)
  ctx.lineTo(66, 32)
  ctx.stroke()
  // Bottom-right bracket
  ctx.strokeStyle = '#a855f7'
  ctx.beginPath()
  ctx.moveTo(1048, 554)
  ctx.lineTo(1048, 588)
  ctx.lineTo(1014, 588)
  ctx.stroke()

  // 5. Top Brand Header
  ctx.fillStyle = '#22d3ee'
  ctx.font = '800 22px Orbitron, "Space Grotesk", sans-serif'
  ctx.fillText(
    opts.isBlitz ? 'LEXIARENA // DAILY CYBER BLITZ 90s' : 'LEXIARENA // 1V1 CYBER ARENA',
    72,
    88,
  )

  ctx.fillStyle = '#fbbf24'
  ctx.font = '700 20px "JetBrains Mono", monospace'
  ctx.textAlign = 'right'
  ctx.fillText(`SEED :: ${opts.seed}`, 1008, 88)
  ctx.textAlign = 'left'

  // 6. Player Name & Reflex Badge
  ctx.fillStyle = '#f8fafc'
  ctx.font = '800 42px "Be Vietnam Pro", "Space Grotesk", sans-serif'
  ctx.fillText(opts.playerName.slice(0, 26), 72, 158)

  ctx.fillStyle = '#1de9c6'
  ctx.font = '700 22px "Space Grotesk", "Be Vietnam Pro", sans-serif'
  ctx.fillText(opts.reflexBadge, 72, 196)

  // 7. Massive Score Highlight Box
  ctx.fillStyle = 'rgba(7, 12, 29, 0.78)'
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)'
  ctx.lineWidth = 2
  ctx.fillRect(72, 232, 936, 156)
  ctx.strokeRect(72, 232, 936, 156)

  ctx.fillStyle = '#fbbf24'
  ctx.font = '900 76px Orbitron, "Space Grotesk", sans-serif'
  ctx.fillText(`${opts.score.toLocaleString()} PTS`, 104, 334)

  // Stats column on right side of score box
  ctx.textAlign = 'right'
  ctx.fillStyle = '#e2e8f0'
  ctx.font = '800 28px "Space Grotesk", "Be Vietnam Pro", sans-serif'
  ctx.fillText(
    `ACCURACY: ${opts.correctCount}/${opts.totalRounds} (${opts.accuracyPct}%)`,
    972,
    296,
  )
  ctx.fillStyle = '#38bdf8'
  ctx.fillText(`PEAK COMBO: x${opts.peakCombo}`, 972, 344)
  ctx.textAlign = 'left'

  // 8. Visual Round-by-Round Reflex Matrix Blocks (up to 25 per row)
  const maxBlocks = Math.min(50, opts.rounds.length)
  const perRow = Math.min(25, Math.max(10, maxBlocks))
  const blockW = Math.min(34, Math.floor((936 - (perRow - 1) * 8) / perRow))
  for (let i = 0; i < maxBlocks; i++) {
    const r = opts.rounds[i]
    const ok = opts.isP1 ? r?.p1Correct : r?.p2Correct
    const ms = opts.isP1 ? r?.p1TimeMs : r?.p2TimeMs
    const row = Math.floor(i / 25)
    const col = i % 25
    const bx = 72 + col * (blockW + 8)
    const by = 418 + row * 38
    ctx.fillStyle = !ok ? '#f43f5e' : ms && ms <= 6500 ? '#1de9c6' : '#38bdf8'
    ctx.fillRect(bx, by, blockW, 28)
  }

  // 9. Footer Call to Action
  ctx.fillStyle = '#94a3b8'
  ctx.font = '600 20px "Be Vietnam Pro", sans-serif'
  const host = opts.hostLabel || (typeof window !== 'undefined' ? window.location.host : 'lexiarena.vercel.app')
  ctx.fillText(`Thách đấu vượt kỷ lục đề ${opts.seed} tại ${host}`, 72, 552)

  const link = document.createElement('a')
  link.download = `lexiarena-${opts.seed.toLowerCase()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
