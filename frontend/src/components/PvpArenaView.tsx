import confetti from 'canvas-confetti'
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Dices,
  Download,
  Eraser,
  Flame,
  GraduationCap,
  Headphones,
  History,
  KeyRound,
  Layers,
  Lightbulb,
  Link2,
  Music,
  PenTool,
  Play,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wand2,
  XCircle,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { tText } from '../data/i18n'
import { FALLBACK_KAHOOT_QUESTIONS } from '../data/pvpDecksData'
import type {
  AuthUser,
  Language,
  LearnedScope,
  PvpMatchView,
  PvpMode,
  PvpQuestionType,
  PvpQuestionView,
  PvpRoundCount,
  PvpRoundState,
  PvpSkill,
} from '../types'
import {
  apiCreatePvpMatch,
  apiForgePvpQuestions,
  apiGetPvpHistory,
  apiGetPvpMatch,
  apiJoinPvpByPin,
  apiStartPvpBot,
  apiSubmitPvpAnswer,
} from '../utils/api'
import {
  BATTLE_TRACKS,
  type BattleTrackId,
  type BattleTrackPref,
  battleMusic,
  loadMusicPrefs,
  pickBattleTrack,
  saveMusicPrefs,
} from '../utils/battleMusic'
import {
  type DailyBlitzRecord,
  type IncomingChallengePayload,
  buildBlitzEmojiGrid,
  buildChallengeLink,
  buildViralShareText,
  computeReflexBandBadge,
  downloadNeonScoreCardPng,
  getTodayBlitzSeed,
  loadTodayBlitzRecord,
  saveTodayBlitzRecord,
} from '../utils/shareCard'
import { speakText } from '../utils/speech'
import { AvatarBadge } from './BrandIcons'

interface PvpArenaViewProps {
  lang: Language
  accentVoice: 'en-US' | 'en-GB'
  authUser: AuthUser | null
  guestName?: string
  learnedScope?: LearnedScope
  initialBandFilter?: string | null
  initialStageOrder?: number | null
  autoStartDailyBlitz?: boolean
  incomingChallenge?: IncomingChallengePayload | null
  onClearDailyBlitz?: () => void
  onClearChallenge?: () => void
  onClearInitialFilter?: () => void
  onRequireAuth: () => void
  onRefreshUser: () => void
}

type BotTier = 'BAND_45' | 'BAND_65' | 'BAND_75' | 'BAND_90'
type ForgeScopeChoice = 'LEARNED' | 1 | 2 | 3 | 4 | 5 | 6 | 7

const SEED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateRandomSeed(): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += SEED_CHARS[Math.floor(Math.random() * SEED_CHARS.length)]
  }
  return `LX-${code}`
}

function sanitizeSeedInput(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16)
}

function isValidSeedCode(s: string): boolean {
  return /^[A-Z0-9-]{4,16}$/.test(s)
}

const KAHOOT_TILES = [
  {
    shape: '▲',
    keyHint: '1',
    bg: 'bg-rose-600 hover:bg-rose-500 border-rose-800 text-white shadow-rose-600/20',
    dim: 'bg-rose-500/15 border-rose-400/30 text-rose-800 dark:text-rose-200',
  },
  {
    shape: '◆',
    keyHint: '2',
    bg: 'bg-sky-600 hover:bg-sky-500 border-sky-800 text-white shadow-sky-600/20',
    dim: 'bg-sky-500/15 border-sky-400/30 text-sky-800 dark:text-sky-200',
  },
  {
    shape: '●',
    keyHint: '3',
    bg: 'bg-amber-600 hover:bg-amber-500 border-amber-800 text-white shadow-amber-600/20',
    dim: 'bg-amber-500/15 border-amber-400/30 text-amber-900 dark:text-amber-200',
  },
  {
    shape: '■',
    keyHint: '4',
    bg: 'bg-emerald-600 hover:bg-emerald-500 border-emerald-800 text-white shadow-emerald-600/20',
    dim: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-900 dark:text-emerald-200',
  },
]

const TRUE_FALSE_TILES = [
  {
    shape: '◆',
    keyHint: '1',
    bg: 'bg-sky-600 hover:bg-sky-500 border-sky-800 text-white shadow-sky-600/20',
    dim: 'bg-sky-500/15 border-sky-400/30 text-sky-800 dark:text-sky-200',
  },
  {
    shape: '▲',
    keyHint: '2',
    bg: 'bg-rose-600 hover:bg-rose-500 border-rose-800 text-white shadow-rose-600/20',
    dim: 'bg-rose-500/15 border-rose-400/30 text-rose-800 dark:text-rose-200',
  },
]

const STAGE_META: {
  stageOrder: number
  band: string
  cefr: string
  shortVi: string
  shortEn: string
  badgeCls: string
  accentBar: string
}[] = [
  {
    stageOrder: 1,
    band: '0-3.5',
    cefr: 'A1',
    shortVi: 'Chặng 1 (0–3.5)',
    shortEn: 'Stage 1 (0–3.5)',
    badgeCls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    accentBar: 'from-emerald-500 to-teal-500',
  },
  {
    stageOrder: 2,
    band: '3.5-4.5',
    cefr: 'A2',
    shortVi: 'Chặng 2 (3.5–4.5)',
    shortEn: 'Stage 2 (3.5–4.5)',
    badgeCls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
    accentBar: 'from-sky-500 to-cyan-500',
  },
  {
    stageOrder: 3,
    band: '4.5-5.5',
    cefr: 'B1',
    shortVi: 'Chặng 3 (4.5–5.5)',
    shortEn: 'Stage 3 (4.5–5.5)',
    badgeCls: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
    accentBar: 'from-amber-500 to-orange-500',
  },
  {
    stageOrder: 4,
    band: '6.0-6.5',
    cefr: 'B2',
    shortVi: 'Chặng 4 (6.0–6.5)',
    shortEn: 'Stage 4 (6.0–6.5)',
    badgeCls: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-teal-300',
    accentBar: 'from-teal-500 to-emerald-600',
  },
  {
    stageOrder: 5,
    band: '7.0-7.5',
    cefr: 'C1',
    shortVi: 'Chặng 5 (7.0–7.5)',
    shortEn: 'Stage 5 (7.0–7.5)',
    badgeCls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
    accentBar: 'from-indigo-500 to-violet-600',
  },
  {
    stageOrder: 6,
    band: '8.0-8.5',
    cefr: 'C1+',
    shortVi: 'Chặng 6 (8.0–8.5)',
    shortEn: 'Stage 6 (8.0–8.5)',
    badgeCls: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
    accentBar: 'from-fuchsia-500 to-purple-600',
  },
  {
    stageOrder: 7,
    band: '9.0+',
    cefr: 'C2',
    shortVi: 'Chặng 7 (9.0+)',
    shortEn: 'Stage 7 (9.0+)',
    badgeCls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
    accentBar: 'from-rose-500 to-pink-600',
  },
]

function bandToStageOrder(band?: string | null): number | null {
  if (!band || band === 'ALL') return null
  const found = STAGE_META.find((s) => s.band === band)
  if (found) return found.stageOrder
  if (band.includes('9.0')) return 7
  if (band.includes('8.0')) return 6
  if (band.includes('7.0')) return 5
  if (band.includes('6.0')) return 4
  if (band.includes('4.5')) return 3
  if (band.includes('3.5') && !band.startsWith('0')) return 2
  if (band.startsWith('0')) return 1
  return null
}

function getSkillBadgeMeta(skill: PvpSkill, lang: Language) {
  switch (skill) {
    case 'VOCABULARY':
      return {
        label: tText(lang, 'Từ vựng', 'Vocabulary'),
        icon: BookOpen,
        cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
      }
    case 'GRAMMAR':
      return {
        label: tText(lang, 'Ngữ pháp', 'Grammar'),
        icon: GraduationCap,
        cls: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
      }
    case 'LISTENING':
      return {
        label: 'Listening',
        icon: Headphones,
        cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
      }
    case 'WRITING':
      return {
        label: 'Writing',
        icon: PenTool,
        cls: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300',
      }
  }
}

function getQuestionTypeMeta(qType: PvpQuestionType, lang: Language) {
  switch (qType) {
    case 'MCQ':
      return {
        label: tText(lang, 'Trắc nghiệm 4 ô', '4-Tile MCQ'),
        short: tText(lang, 'Trắc nghiệm', 'MCQ'),
        icon: Layers,
      }
    case 'TRUE_FALSE':
      return {
        label: tText(lang, 'Đúng / Sai tốc độ', 'Speed True / False'),
        short: tText(lang, 'Đúng/Sai', 'True/False'),
        icon: Zap,
      }
    case 'FILL_BLANK':
      return {
        label: tText(lang, 'Điền từ vào ô trống', 'Gap-Fill Typing'),
        short: tText(lang, 'Điền từ', 'Fill-Blank'),
        icon: PenTool,
      }
    case 'SENTENCE_ORDER':
      return {
        label: tText(lang, 'Ghép từ thành câu hoàn chỉnh', 'Sentence Word Builder'),
        short: tText(lang, 'Ghép câu', 'Word Order'),
        icon: Puzzle,
      }
    case 'WORD_UPGRADE':
      return {
        label: tText(lang, 'Sửa lỗi & Nâng cấp từ [ ... ]', 'Error Fix & Band Upgrade'),
        short: tText(lang, 'Nâng Band', 'Word Upgrade'),
        icon: Wand2,
      }
  }
}

function normalizeAnswer(s: string | null | undefined): string {
  return (s || '')
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/-/g, ' ')
    .replace(/[^a-z0-9\s']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function checkLocalAnswer(q: PvpQuestionView, ans: string): boolean {
  if (!ans || !ans.trim() || ans === '__TIMEOUT__' || ans === '__BOT_MISS__') return false
  if (q.questionType === 'MCQ' || q.questionType === 'TRUE_FALSE') {
    const n = Number(ans.trim())
    return !Number.isNaN(n) && n === Number(q.correctOptionIndex)
  }
  const norm = normalizeAnswer(ans)
  const normNoApos = norm.replace(/'/g, '')
  if (!q.acceptedAnswers) return false
  return q.acceptedAnswers.split('|').some((c) => {
    const cand = normalizeAnswer(c)
    return cand === norm || cand.replace(/'/g, '') === normNoApos
  })
}

function calcLocalPoints(
  basePoints: number,
  limitSec: number,
  elapsedMs: number,
  streakBefore: number,
): number {
  const limitMs = Math.max(5000, (limitSec || 20) * 1000)
  const ratio = Math.min(1, Math.max(0, elapsedMs / limitMs))
  const speedPts = Math.round((basePoints || 1000) * (1 - ratio * 0.45))
  const bonus = streakBefore >= 3 ? 200 : streakBefore >= 1 ? 100 : 0
  return speedPts + bonus
}

function getLocalBotMeta(tier: BotTier, lang: Language) {
  switch (tier) {
    case 'BAND_45':
      return {
        name: tText(lang, 'Mochi Khởi Động (Band 4.5)', 'Mochi Starter (Band 4.5)'),
        avatar: 'SPROUT',
        elo: 980,
        acc: 0.48,
      }
    case 'BAND_65':
      return {
        name: tText(lang, 'Mochi Challenger (Band 6.5)', 'Mochi Challenger (Band 6.5)'),
        avatar: 'FOX',
        elo: 1180,
        acc: 0.62,
      }
    case 'BAND_90':
      return {
        name: tText(lang, 'Đại Kiện Tướng LexiArena (Band 9.0)', 'LexiArena Grandmaster (Band 9.0)'),
        avatar: 'EAGLE',
        elo: 1760,
        acc: 0.87,
      }
    default:
      return {
        name: tText(lang, 'Học giả Học thuật (Band 7.5)', 'Academic Scholar (Band 7.5)'),
        avatar: 'OWL',
        elo: 1460,
        acc: 0.75,
      }
  }
}

function computeRankTierLabel(elo: number): string {
  if (elo >= 1700) return 'Challenger 9.0'
  if (elo >= 1500) return 'Grandmaster'
  if (elo >= 1350) return 'Diamond'
  if (elo >= 1180) return 'Gold'
  if (elo >= 1020) return 'Silver'
  return 'Bronze'
}

// Lightweight Web Audio API synthesized game chime (zero external assets)
function playArenaSfx(kind: 'correct' | 'wrong' | 'click', enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    const now = ctx.currentTime
    if (kind === 'correct') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523.25, now)
      osc.frequency.setValueAtTime(659.25, now + 0.08)
      osc.frequency.setValueAtTime(783.99, now + 0.16)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
      osc.start(now)
      osc.stop(now + 0.35)
    } else if (kind === 'wrong') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(240, now)
      osc.frequency.setValueAtTime(185, now + 0.12)
      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.start(now)
      osc.stop(now + 0.3)
    } else {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(580, now)
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
      osc.start(now)
      osc.stop(now + 0.08)
    }
  } catch {
    // ignore if browser blocks autoplay audio context
  }
}

function playListeningAudio(script: string, accent: 'en-US' | 'en-GB', rate = 0.94) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  battleMusic.duck(true)
  const safetyTimer = window.setTimeout(
    () => battleMusic.duck(false),
    Math.min(12000, Math.max(2500, script.length * 75)),
  )
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(script)
    u.lang = accent
    u.rate = rate
    const voices = window.speechSynthesis.getVoices()
    const exact =
      voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en'))
    if (exact) u.voice = exact
    const restore = () => {
      window.clearTimeout(safetyTimer)
      battleMusic.duck(false)
    }
    u.onend = restore
    u.onerror = restore
    window.speechSynthesis.speak(u)
  } catch {
    speakText(script, accent)
  }
}

// Highlight ______ blank or [word] bracketed upgrade target inside question stem
function renderHighlightedStem(text: string, qType: PvpQuestionType) {
  if (qType === 'WORD_UPGRADE' && /\[[^\]]+\]/.test(text)) {
    const parts = text.split(/(\[[^\]]+\])/g)
    return parts.map((part, i) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        const inner = part.slice(1, -1)
        return (
          <span
            key={i}
            className="mx-1 inline-flex items-center gap-1 rounded-xl border border-amber-400/70 bg-amber-100/90 px-2.5 py-0.5 font-mono text-amber-950 underline decoration-rose-500 decoration-wavy underline-offset-4 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-200"
          >
            {inner}
          </span>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  if (text.includes('______')) {
    const parts = text.split(/(______)/g)
    return parts.map((part, i) =>
      part === '______' ? (
        <span
          key={i}
          className="mx-1 inline-block min-w-[84px] rounded-xl border-b-3 border-emerald-500 bg-emerald-500/12 px-3 py-0.5 text-center font-mono text-emerald-700 dark:text-emerald-300"
        >
          ?
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )
  }

  return text
}

export function PvpArenaView({
  lang,
  accentVoice,
  authUser,
  guestName,
  learnedScope,
  initialBandFilter,
  initialStageOrder,
  autoStartDailyBlitz,
  incomingChallenge,
  onClearDailyBlitz,
  onClearChallenge,
  onClearInitialFilter,
  onRequireAuth,
  onRefreshUser,
}: PvpArenaViewProps) {
  const learnedMaxStage = Math.max(1, Math.min(7, learnedScope?.maxStage ?? 1))
  const learnedFocusWords = learnedScope?.focusWords ?? []
  const todayBlitzMeta = useMemo(() => getTodayBlitzSeed(), [])
  const [todayBlitzRecord, setTodayBlitzRecord] = useState<DailyBlitzRecord | null>(() =>
    loadTodayBlitzRecord(getTodayBlitzSeed().dateKey),
  )
  const [blitzTimeLeft, setBlitzTimeLeft] = useState<number>(90)
  const blitzStartRef = useRef<number>(Date.now())
  const savedBlitzMatchRef = useRef<number | null>(null)
  const [copiedViralLink, setCopiedViralLink] = useState<boolean>(false)
  const [copiedViralText, setCopiedViralText] = useState<boolean>(false)

  // Infinite Forge Configuration
  const [scopeChoice, setScopeChoice] = useState<ForgeScopeChoice>(() => {
    if (initialStageOrder && initialStageOrder >= 1 && initialStageOrder <= 7) {
      return initialStageOrder as ForgeScopeChoice
    }
    const fromBand = bandToStageOrder(initialBandFilter)
    if (fromBand && fromBand >= 1 && fromBand <= 7) {
      return fromBand as ForgeScopeChoice
    }
    return 'LEARNED'
  })
  const [skillMode, setSkillMode] = useState<PvpMode>('MIXED')
  const [roundCount, setRoundCount] = useState<PvpRoundCount>(10)
  const [mechanicFilter, setMechanicFilter] = useState<'ALL' | PvpQuestionType>('ALL')
  const [showAdvancedMechanic, setShowAdvancedMechanic] = useState<boolean>(false)
  const [seedCode, setSeedCode] = useState<string>(() => generateRandomSeed())
  const [copiedSeed, setCopiedSeed] = useState<boolean>(false)
  const [botTier, setBotTier] = useState<BotTier>('BAND_75')
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true)

  // Battle Music Engine State
  const [musicTrackPref, setMusicTrackPref] = useState<BattleTrackPref>(() => loadMusicPrefs().track)
  const [activeTrack, setActiveTrack] = useState<BattleTrackId>(() =>
    pickBattleTrack(loadMusicPrefs().track),
  )
  const [musicVolume, setMusicVolume] = useState<number>(() => loadMusicPrefs().volume)
  const [musicMuted, setMusicMuted] = useState<boolean>(() => loadMusicPrefs().muted)
  const [musicSuspended, setMusicSuspended] = useState<boolean>(false)
  const [hubPreviewTrack, setHubPreviewTrack] = useState<BattleTrackId | null>(null)

  // PIN Lobby & Active Match State
  const [pinInput, setPinInput] = useState('')
  const [copiedPin, setCopiedPin] = useState(false)
  const [activeMatch, setActiveMatch] = useState<PvpMatchView | null>(null)
  const [lastPlayedSeed, setLastPlayedSeed] = useState<string | null>(null)
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0)
  const [fillInput, setFillInput] = useState('')
  const [pickedChipIndices, setPickedChipIndices] = useState<number[]>([])
  const [timeLeft, setTimeLeft] = useState(20)
  const [submitting, setSubmitting] = useState(false)
  const [startingMatch, setStartingMatch] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [history, setHistory] = useState<Awaited<ReturnType<typeof apiGetPvpHistory>>>([])

  const roundStartRef = useRef<number>(Date.now())
  const celebratedMatchRef = useRef<number | null>(null)
  const pollInFlightRef = useRef<boolean>(false)
  const musicTrackPrefRef = useRef<BattleTrackPref>(musicTrackPref)

  useEffect(() => {
    musicTrackPrefRef.current = musicTrackPref
    saveMusicPrefs({ track: musicTrackPref, volume: musicVolume, muted: musicMuted })
    battleMusic.setVolume(musicVolume)
    battleMusic.setMuted(musicMuted)
  }, [musicTrackPref, musicVolume, musicMuted])

  // Start / Stop Synthesized Battle Music strictly when IN_PROGRESS
  useEffect(() => {
    if (activeMatch && activeMatch.status === 'IN_PROGRESS') {
      setHubPreviewTrack(null)
      const chosen = pickBattleTrack(musicTrackPrefRef.current)
      setActiveTrack(chosen)
      const running = battleMusic.start(chosen)
      setMusicSuspended(!running)
    } else if (!hubPreviewTrack) {
      battleMusic.stop()
      setMusicSuspended(false)
    }
  }, [activeMatch?.id, activeMatch?.status])

  // Ensure music always stops on component unmount
  useEffect(() => {
    return () => {
      battleMusic.stop()
    }
  }, [])

  // Sync deep-link from RoadmapView ("Đấu Đề Vô Hạn · Chặng N")
  useEffect(() => {
    if (initialStageOrder && initialStageOrder >= 1 && initialStageOrder <= 7) {
      setScopeChoice(initialStageOrder as ForgeScopeChoice)
      onClearInitialFilter?.()
    } else if (initialBandFilter) {
      const st = bandToStageOrder(initialBandFilter)
      if (st && st >= 1 && st <= 7) {
        setScopeChoice(st as ForgeScopeChoice)
      }
      onClearInitialFilter?.()
    }
  }, [initialBandFilter, initialStageOrder, onClearInitialFilter])

  const loadHistory = useCallback(async () => {
    if (!authUser) return
    try {
      const h = await apiGetPvpHistory()
      setHistory(h)
    } catch {
      // ignore
    }
  }, [authUser])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  // Visibility-aware polling ONLY for 2-human online matches (0 polling requests for AI Rival)
  useEffect(() => {
    if (!activeMatch || activeMatch.isLocalGuestMatch) return
    if (activeMatch.status === 'FINISHED' || activeMatch.status === 'CANCELLED') return

    const shouldPoll =
      activeMatch.status === 'WAITING' || (!activeMatch.vsBot && activeMatch.status === 'IN_PROGRESS')
    if (!shouldPoll) return

    const intervalMs = activeMatch.status === 'WAITING' ? 2800 : 2100

    const pollOnce = async () => {
      if (pollInFlightRef.current) return
      if (typeof document !== 'undefined' && document.hidden) return
      pollInFlightRef.current = true
      try {
        const updated = await apiGetPvpMatch(activeMatch.id)
        setActiveMatch(updated)
        if (updated.status === 'FINISHED') {
          onRefreshUser()
          void loadHistory()
        }
      } catch {
        // ignore transient error
      } finally {
        pollInFlightRef.current = false
      }
    }

    const timer = window.setInterval(pollOnce, intervalMs)
    const onVis = () => {
      if (!document.hidden) void pollOnce()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [activeMatch, onRefreshUser, loadHistory])

  const currentQuestion: PvpQuestionView | undefined = activeMatch?.questions[currentRoundIdx]
  const currentRoundState = activeMatch?.rounds[currentRoundIdx]

  const isP1 = activeMatch?.viewerRole === 'P1'
  const myAnswer = currentRoundState ? (isP1 ? currentRoundState.p1Answer : currentRoundState.p2Answer) : null
  const myCorrect = currentRoundState ? (isP1 ? currentRoundState.p1Correct : currentRoundState.p2Correct) : null
  const myPoints = currentRoundState ? (isP1 ? currentRoundState.p1Points : currentRoundState.p2Points) : 0
  const oppAnswer = currentRoundState ? (isP1 ? currentRoundState.p2Answer : currentRoundState.p1Answer) : null
  const oppPoints = currentRoundState ? (isP1 ? currentRoundState.p2Points : currentRoundState.p1Points) : 0

  // Compute live consecutive streak up to current round
  const liveStreak = useMemo(() => {
    if (!activeMatch) return 0
    let st = 0
    const upto = myAnswer !== null ? currentRoundIdx : currentRoundIdx - 1
    for (let i = upto; i >= 0; i--) {
      const r = activeMatch.rounds[i]
      const ok = isP1 ? r?.p1Correct : r?.p2Correct
      if (ok) st++
      else break
    }
    return st
  }, [activeMatch, currentRoundIdx, isP1, myAnswer])

  const parsedOptions: string[] = useMemo(() => {
    if (!currentQuestion?.optionsJson) return []
    try {
      return JSON.parse(currentQuestion.optionsJson) as string[]
    } catch {
      return []
    }
  }, [currentQuestion?.optionsJson])

  const assembledSentence = useMemo(() => {
    if (currentQuestion?.questionType !== 'SENTENCE_ORDER') return ''
    return pickedChipIndices
      .map((i) => parsedOptions[i])
      .filter(Boolean)
      .join(' ')
  }, [currentQuestion?.questionType, pickedChipIndices, parsedOptions])

  const handleLockAnswer = useCallback(
    async (answerValue: string) => {
      if (!activeMatch || !currentQuestion || submitting || myAnswer !== null) return
      setSubmitting(true)
      try {
        const elapsedMs = Date.now() - roundStartRef.current

        // Local Guest AI Rival execution (zero login required, zero latency)
        if (activeMatch.isLocalGuestMatch) {
          const roundsCopy: PvpRoundState[] = activeMatch.rounds.map((r) => ({ ...r }))
          const rs = roundsCopy[currentRoundIdx]
          const ok = checkLocalAnswer(currentQuestion, answerValue)
          playArenaSfx(ok ? 'correct' : 'wrong', sfxEnabled)

          let p1Streak = 0
          for (let i = currentRoundIdx - 1; i >= 0; i--) {
            if (roundsCopy[i].p1Correct) p1Streak++
            else break
          }
          rs.p1Answer = answerValue
          rs.p1Correct = ok
          rs.p1TimeMs = elapsedMs
          rs.p1Points = ok
            ? calcLocalPoints(currentQuestion.basePoints, currentQuestion.timeLimitSec, elapsedMs, p1Streak)
            : 0

          const botMeta = getLocalBotMeta(botTier, lang)
          const botOk = Math.random() < botMeta.acc
          const botMs = Math.round(3800 + Math.random() * 8200)
          let botStreak = 0
          for (let i = currentRoundIdx - 1; i >= 0; i--) {
            if (roundsCopy[i].p2Correct) botStreak++
            else break
          }
          rs.p2Answer = botOk ? 'RIGHT' : '__BOT_MISS__'
          rs.p2Correct = botOk
          rs.p2TimeMs = botMs
          rs.p2Points = botOk
            ? calcLocalPoints(currentQuestion.basePoints, currentQuestion.timeLimitSec, botMs, botStreak)
            : 0

          let p1S = roundsCopy.reduce((a, r) => a + r.p1Points, 0)
          const p2S = activeMatch.challengeTarget
            ? Math.round(
                (activeMatch.challengeTarget.targetScore *
                  roundsCopy.filter((r) => r.p1Answer !== null).length) /
                  Math.max(1, activeMatch.totalRounds),
              )
            : roundsCopy.reduce((a, r) => a + r.p2Points, 0)
          const p1C = roundsCopy.filter((r) => r.p1Correct).length
          const p2C = roundsCopy.filter((r) => r.p2Correct).length
          const allDone = roundsCopy.every((r) => r.p1Answer !== null && r.p2Answer !== null)

          if (allDone && activeMatch.isDailyBlitz) {
            const remainSec = Math.max(
              0,
              90 - Math.floor((Date.now() - blitzStartRef.current) / 1000),
            )
            p1S += remainSec * 35
          }

          setActiveMatch({
            ...activeMatch,
            status: allDone ? 'FINISHED' : 'IN_PROGRESS',
            player1Score: p1S,
            player2Score: p2S,
            player1Correct: p1C,
            player2Correct: p2C,
            player1EloDelta: p1S > p2S ? 20 : p1S === p2S ? 4 : -10,
            winnerUserId: allDone ? (p1S > p2S ? 1 : p2S > p1S ? 0 : null) : null,
            rounds: roundsCopy,
          })

          if (!allDone && activeMatch.isDailyBlitz) {
            window.setTimeout(() => {
              setCurrentRoundIdx((prev) =>
                prev === currentRoundIdx ? Math.min(activeMatch.totalRounds - 1, prev + 1) : prev,
              )
            }, 680)
          }
          return
        }

        const updated = await apiSubmitPvpAnswer(activeMatch.id, {
          roundIndex: currentRoundIdx,
          answer: answerValue,
          elapsedMs,
        })
        const updatedRound = updated.rounds[currentRoundIdx]
        const wasRight = updated.viewerRole === 'P1' ? updatedRound?.p1Correct : updatedRound?.p2Correct
        playArenaSfx(wasRight ? 'correct' : 'wrong', sfxEnabled)
        setActiveMatch(updated)
        if (updated.status === 'FINISHED') {
          onRefreshUser()
          void loadHistory()
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : tText(lang, 'Lỗi gửi đáp án', 'Failed to submit answer'),
        )
      } finally {
        setSubmitting(false)
      }
    },
    [
      activeMatch,
      botTier,
      currentQuestion,
      currentRoundIdx,
      lang,
      loadHistory,
      myAnswer,
      onRefreshUser,
      sfxEnabled,
      submitting,
    ],
  )

  // Reset round timer, inputs, word chips & auto-play Listening audio
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !currentQuestion) return
    if (myAnswer !== null) return

    roundStartRef.current = Date.now()
    setTimeLeft(currentQuestion.timeLimitSec || 22)
    setFillInput('')
    setPickedChipIndices([])

    if (currentQuestion.skill === 'LISTENING' && currentQuestion.audioScript) {
      playListeningAudio(currentQuestion.audioScript, accentVoice, 0.94)
    }
  }, [activeMatch?.id, activeMatch?.status, currentRoundIdx, currentQuestion?.id, myAnswer, accentVoice])

  // Keyboard Shortcuts for Lightning Kahoot Play (1-4 for MCQ/True-False, 1-9/Backspace/Enter for Sentence Builder)
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !currentQuestion) return
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (myAnswer !== null) {
        if (
          e.key === 'Enter' &&
          oppAnswer !== null &&
          currentRoundIdx + 1 < activeMatch.totalRounds
        ) {
          e.preventDefault()
          setCurrentRoundIdx((i) => i + 1)
        }
        return
      }

      if (currentQuestion.questionType === 'MCQ') {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1
          if (idx < parsedOptions.length) {
            e.preventDefault()
            void handleLockAnswer(String(idx))
          }
        }
      } else if (currentQuestion.questionType === 'TRUE_FALSE') {
        if (e.key === '1' || e.key === '2') {
          e.preventDefault()
          void handleLockAnswer(String(Number(e.key) - 1))
        }
      } else if (currentQuestion.questionType === 'SENTENCE_ORDER') {
        if (e.key === 'Backspace') {
          e.preventDefault()
          setPickedChipIndices((prev) => prev.slice(0, -1))
        } else if (e.key === 'Enter' && pickedChipIndices.length === parsedOptions.length) {
          e.preventDefault()
          const sentence = pickedChipIndices.map((i) => parsedOptions[i]).join(' ')
          void handleLockAnswer(sentence)
        } else if (/^[1-9]$/.test(e.key)) {
          const idx = Number(e.key) - 1
          if (idx < parsedOptions.length && !pickedChipIndices.includes(idx)) {
            e.preventDefault()
            playArenaSfx('click', sfxEnabled)
            setPickedChipIndices((prev) => [...prev, idx])
          }
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    activeMatch,
    currentQuestion,
    currentRoundIdx,
    handleLockAnswer,
    myAnswer,
    oppAnswer,
    parsedOptions,
    pickedChipIndices,
    sfxEnabled,
  ])

  // Countdown tick per round
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !currentQuestion) return
    if (myAnswer !== null) return

    const iv = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - roundStartRef.current) / 1000)
      const remain = Math.max(0, (currentQuestion.timeLimitSec || 22) - elapsedSec)
      setTimeLeft(remain)
      if (remain <= 0) {
        window.clearInterval(iv)
        void handleLockAnswer('__TIMEOUT__')
      }
    }, 250)

    return () => window.clearInterval(iv)
  }, [activeMatch, currentQuestion, myAnswer, handleLockAnswer])

  // Victory Confetti & Daily Blitz Record Persistence on Match Finish
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'FINISHED') return
    if (activeMatch.isDailyBlitz && savedBlitzMatchRef.current !== activeMatch.id) {
      savedBlitzMatchRef.current = activeMatch.id
      const myFinal = isP1 ? activeMatch.player1Score : activeMatch.player2Score
      const myCorr = isP1 ? activeMatch.player1Correct : activeMatch.player2Correct
      const acc = Math.round((myCorr / Math.max(1, activeMatch.totalRounds)) * 100)
      const avgMs =
        activeMatch.rounds.reduce((a, r) => a + (isP1 ? r.p1TimeMs : r.p2TimeMs), 0) /
        Math.max(1, activeMatch.totalRounds)
      const saved = saveTodayBlitzRecord({
        dateKey: todayBlitzMeta.dateKey,
        seed: todayBlitzMeta.seed,
        bestScore: myFinal,
        correctCount: myCorr,
        totalRounds: activeMatch.totalRounds,
        secondsLeft: blitzTimeLeft,
        emojiGrid: buildBlitzEmojiGrid(activeMatch.rounds, Boolean(isP1)),
        reflexBadge: computeReflexBandBadge(acc, avgMs),
        attempts: 1,
      })
      setTodayBlitzRecord(saved)
    }

    if (celebratedMatchRef.current === activeMatch.id) return
    celebratedMatchRef.current = activeMatch.id
    const myFinal = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppFinal = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    if (myFinal > oppFinal) {
      void confetti({ particleCount: 95, spread: 78, origin: { y: 0.6 } })
    }
  }, [activeMatch, blitzTimeLeft, isP1, todayBlitzMeta.dateKey, todayBlitzMeta.seed])

  // Global 90-Second Master Clock for Daily Cyber Blitz
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !activeMatch.isDailyBlitz) return
    const iv = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - blitzStartRef.current) / 1000)
      const remain = Math.max(0, 90 - elapsedSec)
      setBlitzTimeLeft(remain)
      if (remain <= 0) {
        window.clearInterval(iv)
        setActiveMatch((prev) => {
          if (!prev || prev.status !== 'IN_PROGRESS') return prev
          const completedRounds = prev.rounds.map((r) =>
            r.p1Answer !== null
              ? r
              : {
                  ...r,
                  p1Answer: '__TIMEOUT__',
                  p1Correct: false,
                  p1Points: 0,
                  p1TimeMs: 15000,
                  p2Answer: '__BOT_MISS__',
                  p2Correct: false,
                  p2Points: 0,
                  p2TimeMs: 15000,
                },
          )
          return {
            ...prev,
            status: 'FINISHED',
            rounds: completedRounds,
          }
        })
      }
    }, 250)
    return () => window.clearInterval(iv)
  }, [activeMatch?.id, activeMatch?.status, activeMatch?.isDailyBlitz])

  // Escalate Battle Music intensity during final 5 seconds of a live round
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS') {
      battleMusic.setIntensity(0)
      return
    }
    battleMusic.setIntensity(myAnswer === null && timeLeft <= 5 ? 1 : 0)
  }, [activeMatch?.status, myAnswer, timeLeft])

  // =========================================================================
  // START / JOIN INFINITE FORGE ACTIONS (10 / 15 / 30 / 50 ROUNDS)
  // =========================================================================
  const buildOfflineFallbackQuestions = (targetCount: number, targetSeed: string): PvpQuestionView[] => {
    let base = [...FALLBACK_KAHOOT_QUESTIONS]
    if (scopeChoice !== 'LEARNED') {
      const byStage = base.filter((q) => q.stageOrder === scopeChoice)
      if (byStage.length > 0) base = byStage
    } else {
      const byMax = base.filter((q) => (q.stageOrder ?? 1) <= learnedMaxStage)
      if (byMax.length > 0) base = byMax
    }
    if (skillMode !== 'MIXED') {
      const bySkill = base.filter((q) => q.skill === skillMode)
      if (bySkill.length > 0) base = bySkill
    }
    if (mechanicFilter !== 'ALL') {
      const byMech = base.filter((q) => q.questionType === mechanicFilter)
      if (byMech.length > 0) base = byMech
    }

    const picked: PvpQuestionView[] = []
    while (picked.length < targetCount && base.length > 0) {
      const batch = [...base].sort(() => Math.random() - 0.5)
      for (const q of batch) {
        if (picked.length >= targetCount) break
        const idx = picked.length
        picked.push({
          index: idx,
          id: (q.id ?? idx + 1) + idx * 1000,
          stageOrder: q.stageOrder ?? 1,
          deckCode: targetSeed,
          deckTitleVi: `Đề ${targetSeed}`,
          deckTitleEn: `Deck ${targetSeed}`,
          skill: q.skill,
          questionType: q.questionType,
          bandLevel: q.bandLevel,
          promptVi: q.promptVi,
          questionText: q.questionText,
          audioScript: q.audioScript ?? null,
          optionsJson: q.optionsJson ?? null,
          hintVi: q.hintVi ?? null,
          timeLimitSec: q.timeLimitSec || 22,
          basePoints: q.basePoints || 1000,
          correctOptionIndex: q.correctOptionIndex,
          acceptedAnswers: q.acceptedAnswers ?? null,
          explanationVi: q.explanationVi,
        })
      }
    }
    return picked
  }

  const startGuestAiMatch = async (overrideSeed?: string) => {
    setStartingMatch(true)
    setErrorMsg(null)
    const activeSeed =
      overrideSeed && isValidSeedCode(overrideSeed)
        ? overrideSeed
        : isValidSeedCode(seedCode)
          ? seedCode
          : generateRandomSeed()
    const scopeStage = scopeChoice === 'LEARNED' ? null : scopeChoice
    const scopeLabel =
      scopeChoice === 'LEARNED'
        ? learnedMaxStage === 1
          ? tText(lang, 'Chặng 1', 'Stage 1')
          : tText(lang, `Chặng 1–${learnedMaxStage}`, `Stages 1–${learnedMaxStage}`)
        : tText(lang, `Chặng ${scopeChoice}`, `Stage ${scopeChoice}`)

    try {
      let resolvedSeed = activeSeed
      let questions: PvpQuestionView[] = []
      try {
        const forged = await apiForgePvpQuestions({
          seed: activeSeed,
          count: roundCount,
          scopeStage,
          maxStage: learnedMaxStage,
          mode: skillMode,
          questionTypeFilter: mechanicFilter,
          focusWords: scopeChoice === 'LEARNED' ? learnedFocusWords : [],
        })
        resolvedSeed = forged.seed || activeSeed
        questions = (forged.questions || []).map((q, idx) => ({
          ...q,
          index: idx,
        }))
      } catch {
        questions = buildOfflineFallbackQuestions(roundCount, activeSeed)
      }

      if (questions.length === 0) {
        questions = buildOfflineFallbackQuestions(roundCount, activeSeed)
      }

      const botMeta = getLocalBotMeta(botTier, lang)
      const rounds: PvpRoundState[] = questions.map((_, idx) => ({
        roundIndex: idx,
        p1Answer: null,
        p1Correct: null,
        p1Points: 0,
        p1TimeMs: 0,
        p2Answer: null,
        p2Correct: null,
        p2Points: 0,
        p2TimeMs: 0,
      }))

      setLastPlayedSeed(resolvedSeed)
      setSeedCode(generateRandomSeed())
      setCurrentRoundIdx(0)
      setActiveMatch({
        id: Date.now(),
        roomPin: 'PRACTICE',
        status: 'IN_PROGRESS',
        mode: skillMode,
        bandFilter: scopeStage ? `STAGE_${scopeStage}` : `UP_TO_${learnedMaxStage}`,
        deckCode: resolvedSeed,
        deckTitle: `${tText(lang, 'Đề', 'Seed')} ${resolvedSeed} · ${scopeLabel} · ${questions.length} ${tText(lang, 'câu', 'Qs')}`,
        totalRounds: questions.length,
        vsBot: true,
        isLocalGuestMatch: true,
        viewerRole: 'P1',
        player1Id: 1,
        player1Name: guestName || tText(lang, 'Khách trải nghiệm', 'Guest Challenger'),
        player1Avatar: 'OWL',
        player1EloBefore: 1000,
        player1Score: 0,
        player1Correct: 0,
        player1EloDelta: 0,
        player2Id: 0,
        player2Name: botMeta.name,
        player2Avatar: botMeta.avatar,
        player2EloBefore: botMeta.elo,
        player2Score: 0,
        player2Correct: 0,
        player2EloDelta: 0,
        winnerUserId: null,
        questions,
        rounds,
      })
    } finally {
      setStartingMatch(false)
    }
  }

  const launchForgeMatch = async (opts: {
    vsBot: boolean
    quickMatchmaking?: boolean
    overrideSeed?: string
  }) => {
    if (!authUser) {
      if (opts.vsBot) {
        await startGuestAiMatch(opts.overrideSeed)
        return
      }
      onRequireAuth()
      return
    }

    setStartingMatch(true)
    setErrorMsg(null)
    const activeSeed =
      opts.overrideSeed && isValidSeedCode(opts.overrideSeed)
        ? opts.overrideSeed
        : isValidSeedCode(seedCode)
          ? seedCode
          : generateRandomSeed()
    const scopeStage = scopeChoice === 'LEARNED' ? null : scopeChoice

    try {
      const created = await apiCreatePvpMatch({
        mode: skillMode,
        seed: activeSeed,
        scopeStage,
        maxStage: learnedMaxStage,
        focusWords: scopeChoice === 'LEARNED' ? learnedFocusWords : [],
        questionTypeFilter: mechanicFilter,
        totalRounds: roundCount,
        vsBot: opts.vsBot,
        botTier,
        quickMatchmaking: opts.quickMatchmaking,
      })
      setLastPlayedSeed(created.deckCode ?? activeSeed)
      setSeedCode(generateRandomSeed())
      setCurrentRoundIdx(0)
      setActiveMatch(created)
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : tText(lang, 'Không thể khởi tạo trận đấu', 'Could not create match'),
      )
    } finally {
      setStartingMatch(false)
    }
  }

  const handleJoinPin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authUser) {
      onRequireAuth()
      return
    }
    if (!pinInput.trim()) return
    setErrorMsg(null)
    try {
      const joined = await apiJoinPvpByPin(pinInput.trim())
      setCurrentRoundIdx(0)
      setActiveMatch(joined)
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : tText(lang, 'Không thể vào phòng PIN', 'Could not join PIN room'),
      )
    }
  }

  const handleSwitchInMatchTrack = (trackId: BattleTrackId) => {
    setMusicTrackPref(trackId)
    setActiveTrack(trackId)
    const running = battleMusic.start(trackId)
    setMusicSuspended(!running)
  }

  const launchDailyBlitz = useCallback(async () => {
    setStartingMatch(true)
    setErrorMsg(null)
    const blitzSeed = todayBlitzMeta.seed
    try {
      let questions: PvpQuestionView[] = []
      try {
        const forged = await apiForgePvpQuestions({
          seed: blitzSeed,
          count: 7,
          scopeStage: null,
          maxStage: 6,
          mode: 'MIXED',
          questionTypeFilter: 'ALL',
          focusWords: learnedFocusWords,
        })
        questions = (forged.questions || []).slice(0, 7).map((q, idx) => ({
          ...q,
          index: idx,
        }))
      } catch {
        questions = buildOfflineFallbackQuestions(7, blitzSeed)
      }
      if (questions.length === 0) {
        questions = buildOfflineFallbackQuestions(7, blitzSeed)
      }

      const rounds: PvpRoundState[] = questions.map((_, idx) => ({
        roundIndex: idx,
        p1Answer: null,
        p1Correct: null,
        p1Points: 0,
        p1TimeMs: 0,
        p2Answer: null,
        p2Correct: null,
        p2Points: 0,
        p2TimeMs: 0,
      }))

      setMusicTrackPref('OVERDRIVE')
      setActiveTrack('OVERDRIVE')
      blitzStartRef.current = Date.now()
      setBlitzTimeLeft(90)
      setLastPlayedSeed(blitzSeed)
      setCurrentRoundIdx(0)
      setActiveMatch({
        id: Date.now(),
        roomPin: 'BLITZ90',
        status: 'IN_PROGRESS',
        mode: 'MIXED',
        bandFilter: 'DAILY_BLITZ',
        deckCode: blitzSeed,
        deckTitle: `⚡ DAILY CYBER BLITZ 90s · ${todayBlitzMeta.dateKey} · 7 ${tText(lang, 'câu', 'Qs')}`,
        totalRounds: questions.length,
        vsBot: true,
        isLocalGuestMatch: true,
        isDailyBlitz: true,
        viewerRole: 'P1',
        player1Id: authUser?.id ?? 1,
        player1Name:
          authUser?.fullName || guestName || tText(lang, 'Chiến binh Cyber', 'Cyber Challenger'),
        player1Avatar: authUser?.avatarEmoji || 'OWL',
        player1EloBefore: authUser?.eloRating ?? 1000,
        player1Score: 0,
        player1Correct: 0,
        player1EloDelta: 0,
        player2Id: 0,
        player2Name: tText(lang, 'Chuẩn Phản Xạ Band 8.0', 'Band 8.0 Reflex Benchmark'),
        player2Avatar: 'EAGLE',
        player2EloBefore: 1520,
        player2Score: 0,
        player2Correct: 0,
        player2EloDelta: 0,
        winnerUserId: null,
        questions,
        rounds,
      })
    } finally {
      setStartingMatch(false)
    }
  }, [authUser, guestName, lang, learnedFocusWords, todayBlitzMeta.dateKey, todayBlitzMeta.seed])

  const acceptIncomingChallenge = async (ch: IncomingChallengePayload) => {
    setStartingMatch(true)
    setErrorMsg(null)
    try {
      let questions: PvpQuestionView[] = []
      try {
        const forged = await apiForgePvpQuestions({
          seed: ch.seed,
          count: ch.count,
          scopeStage: ch.stage,
          maxStage: ch.stage ?? 7,
          mode: ch.mode,
          questionTypeFilter: 'ALL',
          focusWords: [],
        })
        questions = (forged.questions || []).map((q, idx) => ({
          ...q,
          index: idx,
        }))
      } catch {
        questions = buildOfflineFallbackQuestions(ch.count, ch.seed)
      }
      if (questions.length === 0) {
        questions = buildOfflineFallbackQuestions(ch.count, ch.seed)
      }

      const rounds: PvpRoundState[] = questions.map((_, idx) => ({
        roundIndex: idx,
        p1Answer: null,
        p1Correct: null,
        p1Points: 0,
        p1TimeMs: 0,
        p2Answer: null,
        p2Correct: null,
        p2Points: 0,
        p2TimeMs: 0,
      }))

      if (ch.isBlitz) {
        blitzStartRef.current = Date.now()
        setBlitzTimeLeft(90)
      }
      setLastPlayedSeed(ch.seed)
      setCurrentRoundIdx(0)
      onClearChallenge?.()
      setActiveMatch({
        id: Date.now(),
        roomPin: 'DUEL',
        status: 'IN_PROGRESS',
        mode: ch.mode,
        bandFilter: ch.stage ? `STAGE_${ch.stage}` : 'CHALLENGE',
        deckCode: ch.seed,
        deckTitle: `⚔️ ${tText(lang, 'Thách đấu từ', 'Challenge by')} ${ch.challengerName} · ${ch.seed}`,
        totalRounds: questions.length,
        vsBot: true,
        isLocalGuestMatch: true,
        isDailyBlitz: Boolean(ch.isBlitz),
        challengeTarget: {
          challengerName: ch.challengerName,
          targetScore: ch.targetScore,
        },
        viewerRole: 'P1',
        player1Id: authUser?.id ?? 1,
        player1Name:
          authUser?.fullName || guestName || tText(lang, 'Người thách đấu', 'Challenger'),
        player1Avatar: authUser?.avatarEmoji || 'FOX',
        player1EloBefore: authUser?.eloRating ?? 1000,
        player1Score: 0,
        player1Correct: 0,
        player1EloDelta: 0,
        player2Id: 0,
        player2Name: `${ch.challengerName} (Ghost)`,
        player2Avatar: 'EAGLE',
        player2EloBefore: 1500,
        player2Score: 0,
        player2Correct: 0,
        player2EloDelta: 0,
        winnerUserId: null,
        questions,
        rounds,
      })
    } finally {
      setStartingMatch(false)
    }
  }

  useEffect(() => {
    if (autoStartDailyBlitz) {
      onClearDailyBlitz?.()
      void launchDailyBlitz()
    }
  }, [autoStartDailyBlitz, launchDailyBlitz, onClearDailyBlitz])

  const handleToggleHubPreview = (trackId: BattleTrackId) => {
    if (hubPreviewTrack === trackId) {
      battleMusic.stop()
      setHubPreviewTrack(null)
    } else {
      setMusicTrackPref(trackId)
      setActiveTrack(trackId)
      battleMusic.start(trackId)
      setHubPreviewTrack(trackId)
    }
  }

  // =========================================================================
  // RENDER 1: WAITING ROOM (KAHOOT PIN STADIUM LOBBY)
  // =========================================================================
  if (activeMatch && activeMatch.status === 'WAITING') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="arena-stadium-mesh rounded-3xl border border-indigo-400/30 p-8 text-center text-white shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-extrabold tracking-wider uppercase backdrop-blur-xs">
            <Users className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>{tText(lang, 'Sảnh Chờ Kahoot 1 vs 1 Trực Tuyến', 'Live 1v1 Kahoot PIN Lobby')}</span>
          </div>

          {activeMatch.deckTitle && (
            <div className="mt-3 text-base font-extrabold text-amber-300">
              {activeMatch.deckTitle}
            </div>
          )}

          <p className="mt-2 text-sm text-indigo-100">
            {tText(
              lang,
              'Gửi mã PIN 6 chữ số bên dưới cho bạn học để bắt đầu so tài tốc độ thời gian thực:',
              'Share this 6-digit Room PIN with your challenger to start the live duel:',
            )}
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-3xl bg-white px-7 py-4 text-slate-900 shadow-xl">
            <span className="font-mono-ipa text-4xl font-black tracking-[0.22em] tabular-nums text-indigo-700 sm:text-5xl">
              {activeMatch.roomPin}
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(activeMatch.roomPin)
                setCopiedPin(true)
                setTimeout(() => setCopiedPin(false), 2000)
              }}
              className="btn-tactile rounded-2xl bg-indigo-50 p-3 text-indigo-700 hover:bg-indigo-100"
              aria-label={tText(lang, 'Sao chép mã PIN', 'Copy Room PIN')}
            >
              <Copy className="h-5 w-5" />
            </button>
          </div>
          {copiedPin && (
            <div className="mt-2 text-xs font-bold text-emerald-300">
              {tText(lang, 'Đã sao chép mã PIN vào bộ nhớ tạm!', 'PIN copied to clipboard!')}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5">
              <AvatarBadge avatar={activeMatch.player1Avatar} size="sm" />
              <span>
                {activeMatch.player1Name} ({activeMatch.player1EloBefore} ELO)
              </span>
            </div>
            <span className="text-lg font-black text-amber-300">VS</span>
            <div className="flex items-center gap-2 rounded-2xl border border-dashed border-white/40 bg-white/10 px-4 py-2.5 text-indigo-100">
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{tText(lang, 'Đang chờ Người chơi 2...', 'Waiting for Player 2...')}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={async () => {
                const started = await apiStartPvpBot(activeMatch.id, botTier)
                setActiveMatch(started)
              }}
              className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>{tText(lang, 'Không muốn chờ? Đấu ngay với AI Rival!', 'Start Immediately vs AI Rival!')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMatch(null)}
              className="btn-tactile min-h-[46px] rounded-2xl bg-white/15 px-4 py-3 text-xs font-bold text-white hover:bg-white/25"
            >
              {tText(lang, 'Rời phòng chờ', 'Leave Lobby')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // RENDER 2: FINISHED MATCH PODIUM & 4-SKILL MASTERY BREAKDOWN
  // =========================================================================
  if (activeMatch && activeMatch.status === 'FINISHED') {
    const myFinalScore = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppFinalScore = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    const myEloDelta = isP1 ? activeMatch.player1EloDelta : activeMatch.player2EloDelta
    const myCorrectCount = isP1 ? activeMatch.player1Correct : activeMatch.player2Correct
    const oppName = (isP1 ? activeMatch.player2Name : activeMatch.player1Name) ?? tText(lang, 'Đối thủ', 'Opponent')
    const oppAvatar = (isP1 ? activeMatch.player2Avatar : activeMatch.player1Avatar) ?? 'BOT'
    const isWin = myFinalScore > oppFinalScore
    const isDraw = myFinalScore === oppFinalScore
    const accuracyPct = Math.round((myCorrectCount / Math.max(1, activeMatch.totalRounds)) * 100)

    // Compute peak combo & per-skill breakdown
    let peakCombo = 0
    let curCombo = 0
    const skillStats: Record<string, { ok: number; total: number }> = {}
    activeMatch.questions.forEach((q, idx) => {
      const r = activeMatch.rounds[idx]
      const ok = Boolean(isP1 ? r?.p1Correct : r?.p2Correct)
      if (ok) {
        curCombo++
        if (curCombo > peakCombo) peakCombo = curCombo
      } else {
        curCombo = 0
      }
      if (!skillStats[q.skill]) skillStats[q.skill] = { ok: 0, total: 0 }
      skillStats[q.skill].total++
      if (ok) skillStats[q.skill].ok++
    })

    const replaySameSeed = activeMatch.deckCode || lastPlayedSeed

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div
          className={`hud-corners rounded-3xl border p-7 text-center text-white shadow-xl ${
            isWin
              ? 'border-emerald-300 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700'
              : isDraw
                ? 'border-amber-300 bg-gradient-to-br from-amber-500 to-orange-600'
                : 'arena-stadium-mesh border-cyan-400/30'
          }`}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/20 shadow-inner">
            {isWin ? (
              <Trophy className="h-8 w-8 text-amber-300" aria-hidden="true" />
            ) : isDraw ? (
              <Award className="h-8 w-8 text-white" aria-hidden="true" />
            ) : (
              <Swords className="h-8 w-8 text-cyan-200" aria-hidden="true" />
            )}
          </div>

          {activeMatch.deckTitle && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3.5 py-1 text-xs font-extrabold text-amber-200">
              <span>{activeMatch.deckTitle}</span>
            </div>
          )}

          <h2 className="mt-2 text-2xl font-black sm:text-3xl">
            {isWin
              ? tText(lang, 'CHIẾN THẮNG ĐẤU TRƯỜNG KAHOOT!', 'VICTORY IN THE KAHOOT ARENA!')
              : isDraw
                ? tText(lang, 'TRẬN ĐẤU HÒA KỊCH TÍNH!', 'INTENSE DRAW!')
                : tText(lang, 'TRẬN ĐẤU ĐẦY NỖ LỰC!', 'WELL FOUGHT DUEL!')}
          </h2>

          {activeMatch.isLocalGuestMatch ? (
            <p className="mt-1 text-xs text-white/90">
              {tText(
                lang,
                'Chế độ Đấu thử Khách — Đăng nhập để lưu điểm ELO lên Bảng xếp hạng trực tuyến!',
                'Guest Practice Match — Sign in to record official ELO points on the live Leaderboard!',
              )}
            </p>
          ) : (
            <p className="mt-1 text-sm opacity-95">
              {tText(lang, 'Biến động xếp hạng trực tuyến:', 'Ranked ELO Rating Change:')}{' '}
              <span className="font-hud rounded-lg bg-white/20 px-2.5 py-0.5 font-extrabold tabular-nums">
                {myEloDelta >= 0 ? `+${myEloDelta}` : myEloDelta} ELO
              </span>
            </p>
          )}

          {/* Podium Score Cards */}
          <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-4">
            <div className="flex flex-col items-center rounded-2xl bg-white/15 p-4 backdrop-blur-xs">
              <AvatarBadge
                avatar={isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar}
                size="md"
              />
              <div className="mt-2 text-sm font-extrabold">
                {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
              </div>
              <div className="font-hud mt-1 text-3xl font-black tabular-nums text-amber-300">
                {myFinalScore.toLocaleString()}
              </div>
              <div className="text-xs tabular-nums opacity-90">
                {myCorrectCount}/{activeMatch.totalRounds} {tText(lang, 'câu đúng', 'correct')} ({accuracyPct}%)
              </div>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <AvatarBadge avatar={oppAvatar} size="md" />
              <div className="mt-2 text-sm font-extrabold">{oppName}</div>
              <div className="font-hud mt-1 text-3xl font-black tabular-nums">
                {oppFinalScore.toLocaleString()}
              </div>
              <div className="text-xs tabular-nums opacity-85">
                {isP1 ? activeMatch.player2Correct : activeMatch.player1Correct}/{activeMatch.totalRounds}{' '}
                {tText(lang, 'câu đúng', 'correct')}
              </div>
            </div>
          </div>

          {/* Per-Skill & Combo Analytics Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1 rounded-xl bg-black/25 px-3 py-1.5 tabular-nums">
              <Flame className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>
                {tText(lang, 'Chuỗi Combo cao nhất:', 'Peak Combo:')} x{peakCombo}
              </span>
            </span>
            {Object.entries(skillStats).map(([sk, st]) => {
              const meta = getSkillBadgeMeta(sk as PvpSkill, lang)
              const Icon = meta.icon
              return (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 tabular-nums"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {meta.label}: {st.ok}/{st.total}
                  </span>
                </span>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {activeMatch.isDailyBlitz ? (
              <button
                type="button"
                disabled={startingMatch}
                onClick={() => void launchDailyBlitz()}
                className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300 disabled:opacity-60"
              >
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{tText(lang, 'Đua lại Daily Blitz 90s (Phá kỷ lục cá nhân)', 'Replay Daily Blitz 90s')}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={startingMatch}
                onClick={() => void launchForgeMatch({ vsBot: true, overrideSeed: generateRandomSeed() })}
                className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300 disabled:opacity-60"
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
                <span>{tText(lang, 'Đấu Đề Mới Cùng Cấu Hình', 'New Seed • Same Setup')}</span>
              </button>
            )}
            {replaySameSeed && !activeMatch.isDailyBlitz && (
              <button
                type="button"
                disabled={startingMatch}
                onClick={() => void launchForgeMatch({ vsBot: true, overrideSeed: replaySameSeed })}
                className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-white/35 bg-white/15 px-5 py-3 text-xs font-black text-white hover:bg-white/25 disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>
                  {tText(lang, `Đấu lại đúng đề này (${replaySameSeed})`, `Replay Exact Seed (${replaySameSeed})`)}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveMatch(null)
                setCurrentRoundIdx(0)
              }}
              className="btn-tactile min-h-[46px] rounded-2xl bg-white px-6 py-3 text-xs font-black text-slate-900 shadow-md hover:bg-slate-100"
            >
              {tText(lang, 'Về Lò Rèn Đề Vô Hạn ∞', 'Back to Infinite Forge ∞')}
            </button>
            {activeMatch.isLocalGuestMatch && !authUser && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="btn-tactile min-h-[46px] rounded-2xl border border-white/40 bg-white/15 px-5 py-3 text-xs font-black text-white hover:bg-white/25"
              >
                {tText(lang, 'Đăng nhập lưu điểm ELO', 'Sign In for Ranked ELO')}
              </button>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* VIRAL 1-CLICK CHALLENGE LINK & SHAREABLE NEON SCORECARD DOCK      */}
        {/* ================================================================= */}
        {(() => {
          const shareSeed = activeMatch.deckCode || replaySameSeed || todayBlitzMeta.seed
          const myDisplayName =
            (isP1 ? activeMatch.player1Name : activeMatch.player2Name) || 'Cyber Scholar'
          const avgMs =
            activeMatch.rounds.reduce((a, r) => a + (isP1 ? r.p1TimeMs : r.p2TimeMs), 0) /
            Math.max(1, activeMatch.totalRounds)
          const reflexBadge = computeReflexBandBadge(accuracyPct, avgMs)
          const emojiGrid = buildBlitzEmojiGrid(activeMatch.rounds, Boolean(isP1))
          const validCount = ([7, 10, 15, 30, 50].includes(activeMatch.totalRounds)
            ? activeMatch.totalRounds
            : 10) as 7 | 10 | 15 | 30 | 50
          const challengeUrl = buildChallengeLink({
            seed: shareSeed,
            targetScore: myFinalScore,
            challengerName: myDisplayName,
            count: validCount,
            mode: activeMatch.mode,
            stage: scopeChoice === 'LEARNED' ? null : scopeChoice,
            isBlitz: activeMatch.isDailyBlitz,
          })
          const viralText = buildViralShareText({
            lang,
            playerName: myDisplayName,
            seed: shareSeed,
            score: myFinalScore,
            correctCount: myCorrectCount,
            totalRounds: activeMatch.totalRounds,
            peakCombo,
            emojiGrid,
            reflexBadge,
            challengeUrl,
            isBlitz: activeMatch.isDailyBlitz,
          })

          return (
            <div className="arena-stadium-mesh hud-corners rounded-3xl border border-cyan-400/30 p-6 text-white shadow-xl">
              {activeMatch.challengeTarget && (
                <div
                  className={`mb-4 rounded-2xl border px-4 py-3 text-xs font-extrabold ${
                    myFinalScore > activeMatch.challengeTarget.targetScore
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {myFinalScore > activeMatch.challengeTarget.targetScore
                    ? tText(
                        lang,
                        `🔥 PHÁ KỶ LỤC THÀNH CÔNG! Bạn vượt qua mốc ${activeMatch.challengeTarget.targetScore.toLocaleString()} PTS của ${activeMatch.challengeTarget.challengerName}!`,
                        `🔥 RECORD SHATTERED! You beat ${activeMatch.challengeTarget.challengerName}'s ${activeMatch.challengeTarget.targetScore.toLocaleString()} PTS!`,
                      )
                    : tText(
                        lang,
                        `⚡ Kỷ lục của ${activeMatch.challengeTarget.challengerName} là ${activeMatch.challengeTarget.targetScore.toLocaleString()} PTS — Bấm đấu lại đề trên để phục thù!`,
                        `⚡ ${activeMatch.challengeTarget.challengerName}'s target was ${activeMatch.challengeTarget.targetScore.toLocaleString()} PTS — Rematch to beat it!`,
                      )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-0.5 font-hud text-[10px] font-extrabold text-cyan-200 uppercase">
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{reflexBadge}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold sm:text-lg">
                    {tText(
                      lang,
                      'Thách Đấu Bạn Bè Vượt Điểm Đề Này (Link 1-Click Không Cần Đăng Ký)',
                      'Challenge Friends to Beat Your Score (1-Click Zero-Signup Link)',
                    )}
                  </h3>
                  <div className="mt-1.5 font-mono text-sm tracking-widest">{emojiGrid}</div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(challengeUrl)
                      setCopiedViralLink(true)
                      window.setTimeout(() => setCopiedViralLink(false), 2400)
                    }}
                    className="btn-neon inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black"
                  >
                    <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {copiedViralLink
                        ? tText(lang, 'Đã chép Link Thách Đấu!', 'Challenge Link Copied!')
                        : tText(lang, 'Chép Link Thách Đấu 1-Click', 'Copy 1-Click Duel Link')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(viralText)
                      setCopiedViralText(true)
                      window.setTimeout(() => setCopiedViralText(false), 2400)
                    }}
                    className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-cyan-400/35 bg-white/10 px-4 py-2.5 text-xs font-extrabold text-cyan-100 hover:bg-white/20"
                  >
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {copiedViralText
                        ? tText(lang, 'Đã chép Bài Khoe Điểm!', 'Copied Share Card!')
                        : tText(lang, 'Chép Bài Khoe Điểm (Zalo/TikTok)', 'Copy Emoji Share Card')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadNeonScoreCardPng({
                        playerName: myDisplayName,
                        seed: shareSeed,
                        score: myFinalScore,
                        correctCount: myCorrectCount,
                        totalRounds: activeMatch.totalRounds,
                        accuracyPct,
                        peakCombo,
                        reflexBadge,
                        rounds: activeMatch.rounds,
                        isP1: Boolean(isP1),
                        isBlitz: activeMatch.isDailyBlitz,
                      })
                    }
                    className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tText(lang, 'Tải Thẻ Neon (.png)', 'Download Neon Card (.png)')}</span>
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

        {/* Detailed Question-by-Question Pedagogical Review */}
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {tText(
              lang,
              'Phân tích Học thuật Chi tiết Từng Câu Hỏi',
              'Detailed Post-Match Academic Breakdown',
            )}
          </h3>
          <div className="mt-4 space-y-4">
            {activeMatch.questions.map((q, idx) => {
              const r = activeMatch.rounds[idx]
              const ok = isP1 ? r?.p1Correct : r?.p2Correct
              const userRawAns = isP1 ? r?.p1Answer : r?.p2Answer
              const opts = q.optionsJson ? (JSON.parse(q.optionsJson) as string[]) : []
              const isChoice = q.questionType === 'MCQ' || q.questionType === 'TRUE_FALSE'
              const rightLabel =
                isChoice && q.correctOptionIndex !== undefined && q.correctOptionIndex >= 0
                  ? opts[q.correctOptionIndex]
                  : q.acceptedAnswers?.split('|').join(' / ')

              const userDisplayAns =
                !userRawAns || userRawAns === '__TIMEOUT__'
                  ? tText(lang, '(Hết giờ)', '(Timed out)')
                  : isChoice
                    ? opts[Number(userRawAns)] ?? userRawAns
                    : userRawAns

              const skMeta = getSkillBadgeMeta(q.skill, lang)
              const SkIcon = skMeta.icon
              const typeMeta = getQuestionTypeMeta(q.questionType, lang)

              return (
                <div
                  key={`${q.id}-${idx}`}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                      <span className="rounded-lg bg-slate-200/80 px-2 py-0.5 font-mono-ipa tabular-nums text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        #{idx + 1}
                      </span>
                      <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 ${skMeta.cls}`}>
                        <SkIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {skMeta.label} • Band {q.bandLevel}
                        </span>
                      </span>
                      <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        {typeMeta.short}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                        ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      <span>
                        {ok ? tText(lang, 'Chính xác', 'Correct') : tText(lang, 'Cần ôn lại', 'Review needed')}
                      </span>
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{q.promptVi}</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {renderHighlightedStem(q.questionText, q.questionType)}
                  </p>

                  {q.audioScript && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-sky-700 dark:text-sky-300">
                      <button
                        type="button"
                        onClick={() => playListeningAudio(q.audioScript!, accentVoice)}
                        className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2.5 py-1 font-bold hover:bg-sky-200 dark:bg-sky-500/20"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tText(lang, 'Nghe lại', 'Replay')}</span>
                      </button>
                      <span className="italic">“{q.audioScript}”</span>
                    </div>
                  )}

                  {!ok && (
                    <div className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {tText(lang, 'Câu trả lời của bạn:', 'Your answer:')} {userDisplayAns}
                    </div>
                  )}

                  <div className="mt-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    {tText(lang, 'Đáp án chuẩn:', 'Correct Answer:')} {rightLabel}
                  </div>

                  {q.explanationVi && (
                    <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                      <span>{q.explanationVi}</span>
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // RENDER 3: LIVE IN-PROGRESS MULTI-MECHANIC KAHOOT BATTLE STAGE
  // =========================================================================
  if (activeMatch && activeMatch.status === 'IN_PROGRESS' && currentQuestion) {
    const myLiveScore = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppLiveScore = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    const oppName = (isP1 ? activeMatch.player2Name : activeMatch.player1Name) ?? tText(lang, 'Đối thủ', 'Opponent')
    const oppAvatar = (isP1 ? activeMatch.player2Avatar : activeMatch.player1Avatar) ?? 'BOT'
    const bothAnsweredThisRound = myAnswer !== null && oppAnswer !== null
    const timePct = Math.round((timeLeft / Math.max(1, currentQuestion.timeLimitSec)) * 100)

    const skMeta = getSkillBadgeMeta(currentQuestion.skill, lang)
    const SkIcon = skMeta.icon
    const typeMeta = getQuestionTypeMeta(currentQuestion.questionType, lang)
    const TypeIcon = typeMeta.icon

    return (
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Top Stadium HUD Scoreboard + Parallel Battle Music Console */}
        <div className="card-elevated hud-corners rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-xs font-extrabold dark:border-slate-800">
            <span className="truncate text-emerald-700 dark:text-emerald-300">
              {activeMatch.deckTitle || `Đề ${activeMatch.deckCode || 'INFINITY'}`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {activeMatch.isDailyBlitz && (
                <span
                  className={`font-hud inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black tabular-nums ${
                    blitzTimeLeft <= 15
                      ? 'animate-pulse bg-rose-500 text-white'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>BLITZ {blitzTimeLeft}s</span>
                </span>
              )}
              {activeMatch.challengeTarget && (
                <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">
                  🎯 {activeMatch.challengeTarget.challengerName}:{' '}
                  {activeMatch.challengeTarget.targetScore.toLocaleString()} PTS
                </span>
              )}
              {liveStreak >= 2 && (
                <span
                  key={liveStreak}
                  className="animate-combo-pop inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                >
                  <Flame className="h-3.5 w-3.5 fill-current text-amber-500" aria-hidden="true" />
                  <span>Combo x{liveStreak}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => setSfxEnabled((v) => !v)}
                className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label={tText(lang, 'Bật/Tắt âm thanh hiệu ứng', 'Toggle sound effects')}
                title={tText(lang, 'Âm thanh hiệu ứng Kahoot', 'Kahoot Sound Effects')}
              >
                {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>SFX</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-5 flex items-center gap-3">
              <AvatarBadge avatar={isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar} size="md" />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
                </div>
                <div className="font-hud text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  {myLiveScore.toLocaleString()} <span className="text-xs font-bold">PTS</span>
                </div>
              </div>
            </div>

            <div className="col-span-2 text-center">
              <div className="inline-flex flex-col items-center rounded-2xl border border-cyan-500/20 bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                <span className="text-[10px] font-extrabold uppercase text-slate-400">
                  {tText(lang, 'Câu', 'Round')}
                </span>
                <span className="font-hud text-sm font-black tabular-nums text-slate-900 dark:text-white">
                  {currentRoundIdx + 1}/{activeMatch.totalRounds}
                </span>
              </div>
            </div>

            <div className="col-span-5 flex items-center justify-end gap-3 text-right">
              <div className="min-w-0">
                <div className="flex items-center justify-end gap-1.5 truncate text-xs font-bold text-slate-500 dark:text-slate-400">
                  {oppAnswer !== null && (
                    <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                      {tText(lang, 'Đã chốt', 'Locked')}
                    </span>
                  )}
                  <span className="truncate">{oppName}</span>
                </div>
                <div className="font-hud text-xl font-black tabular-nums text-indigo-600 dark:text-indigo-400">
                  {oppLiveScore.toLocaleString()} <span className="text-xs font-bold">PTS</span>
                </div>
              </div>
              <AvatarBadge avatar={oppAvatar} size="md" />
            </div>
          </div>

          {/* Live Battle Music Synthesizer Bar (3 Tracks + Mute + Volume + 3-Bar EQ) */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-cyan-400/20 bg-slate-950/90 px-3.5 py-2.5 text-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                aria-hidden="true"
                className="mr-1 flex h-6 items-end gap-0.5 rounded-lg bg-cyan-500/15 px-2 py-1"
              >
                <span
                  className={`h-full w-1 rounded-full bg-cyan-400 ${
                    !musicMuted && !musicSuspended ? 'animate-eq-pulse-1' : 'scale-y-35'
                  }`}
                />
                <span
                  className={`h-full w-1 rounded-full bg-blue-400 ${
                    !musicMuted && !musicSuspended ? 'animate-eq-pulse-2' : 'scale-y-35'
                  }`}
                />
                <span
                  className={`h-full w-1 rounded-full bg-purple-400 ${
                    !musicMuted && !musicSuspended ? 'animate-eq-pulse-3' : 'scale-y-35'
                  }`}
                />
              </div>

              {musicSuspended && (
                <button
                  type="button"
                  onClick={() => {
                    const ok = battleMusic.start(activeTrack)
                    setMusicSuspended(!ok)
                  }}
                  className="btn-neon inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{tText(lang, 'Bật nhạc chiến đấu', 'Enable Battle Music')}</span>
                </button>
              )}

              {BATTLE_TRACKS.map((tr) => {
                const TrackIcon =
                  tr.id === 'CYBER_CLASH' ? Zap : tr.id === 'NEON_SIEGE' ? Shield : Flame
                const isCurr = activeTrack === tr.id
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleSwitchInMatchTrack(tr.id)}
                    aria-label={`${tText(lang, 'Nhạc nền chiến đấu:', 'Battle music track:')} ${tr.name}`}
                    aria-pressed={isCurr}
                    className={`btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      isCurr
                        ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-cyan-200 ring-1 ring-cyan-400/60 shadow-[0_0_14px_-4px_rgba(34,211,238,0.65)]'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <TrackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tr.name}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMusicMuted((m) => !m)}
                aria-label={
                  musicMuted
                    ? tText(lang, 'Bật lại nhạc nền', 'Unmute battle music')
                    : tText(lang, 'Tắt tiếng nhạc nền', 'Mute battle music')
                }
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-cyan-400/20 bg-slate-900 text-cyan-300 hover:border-cyan-400/50 hover:bg-slate-800"
              >
                {musicMuted ? (
                  <VolumeX className="h-4 w-4 text-rose-400" aria-hidden="true" />
                ) : (
                  <Music className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => {
                  const v = Number(e.target.value) / 100
                  setMusicVolume(v)
                  if (v > 0 && musicMuted) setMusicMuted(false)
                }}
                aria-label={tText(lang, 'Âm lượng nhạc nền chiến đấu', 'Battle music volume')}
                className="lexi-range w-24 sm:w-28"
              />
            </div>
          </div>
        </div>

        {/* Main Question Arena Card */}
        <div className="card-elevated hud-corners overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {/* Dynamic Neon Progress Timer Bar */}
          <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                timeLeft <= 5
                  ? 'bg-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.85)]'
                  : timeLeft <= 10
                    ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]'
                    : 'bg-gradient-to-r from-cyan-400 via-emerald-400 to-blue-500 shadow-[0_0_14px_rgba(34,211,238,0.75)]'
              }`}
              style={{ width: `${myAnswer !== null ? 100 : timePct}%` }}
            />
          </div>

          <div className="p-6 sm:p-8">
            {/* Skill, Band, Mechanic Badges + Countdown */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold ${skMeta.cls}`}>
                  <SkIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {skMeta.label} • Band {currentQuestion.bandLevel}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <TypeIcon className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                  <span>{typeMeta.label}</span>
                </span>
              </div>

              {myAnswer === null && (
                <div
                  className={`font-hud inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-sm font-black tabular-nums ${
                    timeLeft <= 5
                      ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-cyan-300'
                  }`}
                >
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  <span>{timeLeft}s</span>
                </div>
              )}
            </div>

            {/* Pedagogical Prompt */}
            <p className="mt-4 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {currentQuestion.promptVi}
            </p>

            {/* Equalizer Audio Player for LISTENING */}
            {currentQuestion.skill === 'LISTENING' && currentQuestion.audioScript && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/85 p-4 dark:border-sky-500/30 dark:bg-sky-500/10">
                <div className="flex h-8 items-end gap-1 rounded-xl bg-sky-600/15 px-2.5 py-1.5" aria-hidden="true">
                  <span className="animate-audio-bar-1 h-full w-1 rounded-full bg-sky-600 dark:bg-sky-400" />
                  <span className="animate-audio-bar-2 h-full w-1 rounded-full bg-sky-500 dark:bg-sky-300" />
                  <span className="animate-audio-bar-3 h-full w-1 rounded-full bg-sky-600 dark:bg-sky-400" />
                </div>

                <button
                  type="button"
                  onClick={() => playListeningAudio(currentQuestion.audioScript!, accentVoice, 0.94)}
                  className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-sky-500"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{tText(lang, 'Phát lại băng (1.0x)', 'Replay Audio (1.0x)')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => playListeningAudio(currentQuestion.audioScript!, accentVoice, 0.76)}
                  className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-slate-900 dark:text-sky-200"
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tText(lang, 'Nghe chậm rõ âm (0.8x)', 'Slow Clear (0.8x)')}</span>
                </button>
              </div>
            )}

            {/* Main Question Stem */}
            <div className="mt-5 rounded-2xl border border-slate-200/70 bg-slate-50/90 p-5 text-base font-extrabold leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-white sm:text-lg">
              {renderHighlightedStem(currentQuestion.questionText, currentQuestion.questionType)}
            </div>

            {/* =============================================================== */}
            {/* MECHANIC 1: 4-TILE GEOMETRIC KAHOOT MCQ                         */}
            {/* =============================================================== */}
            {currentQuestion.questionType === 'MCQ' && (
              <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {parsedOptions.map((opt, idx) => {
                  const tile = KAHOOT_TILES[idx % 4]
                  const isChosen = myAnswer === String(idx)
                  const isRight = myAnswer !== null && currentQuestion.correctOptionIndex === idx

                  let btnClass = tile.bg
                  if (myAnswer !== null) {
                    if (isRight) {
                      btnClass = 'bg-emerald-600 border-emerald-800 text-white ring-4 ring-emerald-500/35'
                    } else if (isChosen) {
                      btnClass = 'bg-rose-600 border-rose-800 text-white opacity-95'
                    } else {
                      btnClass = tile.dim + ' opacity-55'
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={myAnswer !== null || submitting}
                      onClick={() => void handleLockAnswer(String(idx))}
                      className={`kahoot-tile-3d flex min-h-[82px] items-center justify-between gap-3.5 rounded-2xl border-b-4 px-5 py-4 text-left text-sm font-extrabold shadow-md ${btnClass}`}
                    >
                      <span className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/20 text-base font-black">
                          {tile.shape}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </span>
                      <span className="hidden rounded-lg bg-black/15 px-2 py-0.5 font-mono-ipa text-[11px] font-bold opacity-80 sm:inline-block">
                        {tile.keyHint}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* =============================================================== */}
            {/* MECHANIC 2: 2-TILE SPEED TRUE / FALSE                           */}
            {/* =============================================================== */}
            {currentQuestion.questionType === 'TRUE_FALSE' && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {parsedOptions.map((opt, idx) => {
                  const tile = TRUE_FALSE_TILES[idx % 2]
                  const isChosen = myAnswer === String(idx)
                  const isRight = myAnswer !== null && currentQuestion.correctOptionIndex === idx

                  let btnClass = tile.bg
                  if (myAnswer !== null) {
                    if (isRight) {
                      btnClass = 'bg-emerald-600 border-emerald-800 text-white ring-4 ring-emerald-500/35'
                    } else if (isChosen) {
                      btnClass = 'bg-rose-600 border-rose-800 text-white opacity-95'
                    } else {
                      btnClass = tile.dim + ' opacity-55'
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={myAnswer !== null || submitting}
                      onClick={() => void handleLockAnswer(String(idx))}
                      className={`kahoot-tile-3d flex min-h-[96px] items-center justify-between gap-4 rounded-2xl border-b-4 px-6 py-5 text-left text-base font-black shadow-md ${btnClass}`}
                    >
                      <span className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/20 text-lg font-black">
                          {tile.shape}
                        </span>
                        <span>{opt}</span>
                      </span>
                      <span className="hidden rounded-lg bg-black/15 px-2.5 py-1 font-mono-ipa text-xs font-bold opacity-85 sm:inline-block">
                        {tile.keyHint}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* =============================================================== */}
            {/* MECHANIC 3: INTERACTIVE SENTENCE WORD-BUILDER (SENTENCE_ORDER)  */}
            {/* =============================================================== */}
            {currentQuestion.questionType === 'SENTENCE_ORDER' && (
              <div className="mt-6 space-y-4">
                {/* Assembled Sentence Construction Dropzone */}
                <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/45 p-4 dark:border-indigo-500/40 dark:bg-indigo-950/25">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-indigo-700 dark:text-indigo-300">
                      {tText(
                        lang,
                        `Câu hoàn chỉnh của bạn (${pickedChipIndices.length}/${parsedOptions.length} cụm từ):`,
                        `Your Assembled Sentence (${pickedChipIndices.length}/${parsedOptions.length} chunks):`,
                      )}
                    </span>

                    {myAnswer === null && pickedChipIndices.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPickedChipIndices((prev) => prev.slice(0, -1))}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-2xs hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Eraser className="h-3 w-3" aria-hidden="true" />
                          <span>{tText(lang, 'Lùi 1 từ', 'Undo')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPickedChipIndices([])}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-600 shadow-2xs hover:bg-rose-50 dark:bg-slate-800 dark:text-rose-300"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>{tText(lang, 'Xếp lại', 'Reset')}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex min-h-[58px] flex-wrap items-center gap-2">
                    {myAnswer !== null && myAnswer !== '__TIMEOUT__' ? (
                      <p className="text-base font-extrabold text-slate-900 dark:text-white">{myAnswer}</p>
                    ) : pickedChipIndices.length === 0 ? (
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {tText(
                          lang,
                          'Chạm vào các mảnh từ bên dưới (hoặc bấm phím 1–9) theo đúng thứ tự ngữ pháp để ghép thành câu...',
                          'Tap the word chunks below (or press keys 1–9) in grammatical order to build the sentence...',
                        )}
                      </span>
                    ) : (
                      pickedChipIndices.map((chipIdx, orderPos) => (
                        <button
                          key={`placed-${chipIdx}`}
                          type="button"
                          disabled={myAnswer !== null || submitting}
                          onClick={() => {
                            playArenaSfx('click', sfxEnabled)
                            setPickedChipIndices((prev) => prev.filter((_, idx) => idx !== orderPos))
                          }}
                          className="word-chip-tactile animate-combo-pop inline-flex items-center gap-1.5 rounded-xl border-b-2 border-indigo-700 bg-indigo-600 px-3.5 py-2 text-sm font-extrabold text-white shadow-xs hover:bg-indigo-500"
                          title={tText(lang, 'Bấm để bỏ mảnh từ này ra', 'Click to remove chunk')}
                        >
                          <span>{parsedOptions[chipIdx]}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Scrambled Word Chips Bank */}
                {myAnswer === null && (
                  <>
                    <div className="flex flex-wrap gap-2.5">
                      {parsedOptions.map((chunk, idx) => {
                        const used = pickedChipIndices.includes(idx)
                        return (
                          <button
                            key={`bank-${idx}`}
                            type="button"
                            disabled={used || submitting}
                            onClick={() => {
                              playArenaSfx('click', sfxEnabled)
                              setPickedChipIndices((prev) => [...prev, idx])
                            }}
                            className={`word-chip-tactile inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 px-4 py-2.5 text-sm font-extrabold ${
                              used
                                ? 'cursor-default border-slate-200 bg-slate-100 text-transparent opacity-40 dark:border-slate-800 dark:bg-slate-800/40'
                                : 'border-slate-300 bg-white text-slate-900 shadow-xs hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-indigo-500'
                            }`}
                          >
                            <span
                              className={`rounded-md px-1.5 py-0.5 font-mono-ipa text-[10px] font-bold ${
                                used
                                  ? 'opacity-0'
                                  : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span>{chunk}</span>
                          </button>
                        )
                      })}
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={pickedChipIndices.length < parsedOptions.length || submitting}
                        onClick={() => void handleLockAnswer(assembledSentence)}
                        className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-black text-white shadow-md hover:bg-emerald-500 disabled:opacity-45 sm:w-auto"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {pickedChipIndices.length < parsedOptions.length
                            ? tText(
                                lang,
                                `Chọn thêm ${parsedOptions.length - pickedChipIndices.length} mảnh từ để chốt`,
                                `Pick ${parsedOptions.length - pickedChipIndices.length} more chunk(s) to lock in`,
                              )
                            : tText(lang, 'Chốt Câu Hoàn Chỉnh (Enter)', 'Lock In Complete Sentence (Enter)')}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* MECHANICS 4 & 5: FILL_BLANK & WORD_UPGRADE TYPING               */}
            {/* =============================================================== */}
            {(currentQuestion.questionType === 'FILL_BLANK' ||
              currentQuestion.questionType === 'WORD_UPGRADE') && (
              <div className="mt-6 space-y-3">
                {currentQuestion.hintVi && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {tText(lang, 'Gợi ý:', 'Hint:')} {currentQuestion.hintVi}
                    </span>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (fillInput.trim()) void handleLockAnswer(fillInput.trim())
                  }}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="text"
                    autoFocus
                    disabled={myAnswer !== null || submitting}
                    value={myAnswer !== null && myAnswer !== '__TIMEOUT__' ? myAnswer : fillInput}
                    onChange={(e) => setFillInput(e.target.value)}
                    placeholder={
                      currentQuestion.questionType === 'WORD_UPGRADE'
                        ? tText(
                            lang,
                            'Gõ từ tiếng Anh chuẩn xác thay thế cho phần trong ngoặc [...] rồi nhấn Enter...',
                            'Type the exact replacement/upgraded English word for [...] and press Enter...',
                          )
                        : tText(
                            lang,
                            'Gõ chính xác từ tiếng Anh còn thiếu rồi nhấn Enter...',
                            'Type the exact missing English word and press Enter...',
                          )
                    }
                    className="min-h-[52px] flex-1 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3.5 text-base font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  {myAnswer === null && (
                    <button
                      type="submit"
                      disabled={!fillInput.trim() || submitting}
                      className="btn-tactile inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{tText(lang, 'Chốt đáp án', 'Lock In')}</span>
                    </button>
                  )}
                </form>
              </div>
            )}

            {/* === POST-ROUND FEEDBACK & NEXT ROUND BUTTON === */}
            {myAnswer !== null && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {myCorrect ? (
                      <span className="animate-combo-pop inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3.5 py-1.5 text-xs font-black tabular-nums text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {tText(lang, `CHÍNH XÁC! +${myPoints} pts`, `CORRECT! +${myPoints} pts`)}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-1.5 text-xs font-black text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {myAnswer === '__TIMEOUT__'
                            ? tText(lang, 'HẾT GIỜ (+0 pts)', 'TIME UP (+0 pts)')
                            : tText(lang, 'CHƯA CHÍNH XÁC (+0 pts)', 'INCORRECT (+0 pts)')}
                        </span>
                      </span>
                    )}

                    {bothAnsweredThisRound ? (
                      <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                        {tText(
                          lang,
                          `Đối thủ vòng này: +${oppPoints} pts`,
                          `Opponent this round: +${oppPoints} pts`,
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>
                          {tText(lang, 'Đang chờ đối thủ hoàn thành...', 'Waiting for opponent...')}
                        </span>
                      </span>
                    )}
                  </div>

                  {currentRoundIdx + 1 < activeMatch.totalRounds && bothAnsweredThisRound && (
                    <button
                      type="button"
                      onClick={() => setCurrentRoundIdx((i) => i + 1)}
                      className="btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-500"
                    >
                      <span>{tText(lang, 'Sang câu tiếp theo', 'Next Round')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {currentQuestion.acceptedAnswers && (
                  <div className="mt-3 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    {tText(lang, 'Đáp án chuẩn:', 'Accepted Answer:')}{' '}
                    {currentQuestion.acceptedAnswers.split('|').join(' / ')}
                  </div>
                )}
                {currentQuestion.audioScript && (
                  <div className="mt-1.5 text-xs italic text-sky-700 dark:text-sky-300">
                    Transcript: “{currentQuestion.audioScript}”
                  </div>
                )}
                {currentQuestion.explanationVi && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {currentQuestion.explanationVi}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // RENDER 4: CYBER KAHOOT STADIUM HUB — INFINITE SEEDED QUESTION FORGE ∞
  // =========================================================================
  const learnedRangeLabel =
    learnedMaxStage === 1
      ? tText(lang, 'Chặng 1', 'Stage 1')
      : tText(lang, `Chặng 1→${learnedMaxStage}`, `Stages 1→${learnedMaxStage}`)

  return (
    <div className="space-y-6">
      {/* Cyber Stadium Hero Banner */}
      <div className="arena-stadium-mesh hud-corners scanline-overlay relative overflow-hidden rounded-3xl border border-cyan-400/25 p-6 text-white shadow-2xl sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-1 text-xs font-extrabold tracking-wide text-cyan-200 uppercase backdrop-blur-xs">
              <Cpu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>LEXIARENA CYBER STADIUM • INFINITE FORGE</span>
              <span className="neon-text font-hud text-base leading-none font-black">∞</span>
            </div>

            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              {tText(
                lang,
                'Lò Rèn Đề Kahoot 1v1 Vô Hạn: Từ Vựng • Ngữ Pháp • Nghe • Viết',
                'Infinite 4-Skill 1v1 Kahoot Forge: Vocabulary • Grammar • Listening • Writing',
              )}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200/90">
              {tText(
                lang,
                'Kho đề vô hạn ∞ sinh tự động trực tiếp từ những chặng lộ trình & từ vựng bạn đã học, kết hợp 3 bản nhạc nền chiến đấu căng thẳng và các mức đấu 10, 15, 30, 50 câu!',
                'Endless procedural exam sets synthesized directly from your studied stages & vocabulary, paired with 3 live combat soundtracks and 10, 15, 30, or 50-round duels!',
              )}
            </p>

            {/* 5 Question Mechanics Showcase Pills */}
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-extrabold">
              {(
                [
                  { icon: Layers, vi: 'Trắc nghiệm 4 ô', en: '4-Tile MCQ' },
                  { icon: Zap, vi: 'Đúng / Sai tốc độ', en: 'Speed True/False' },
                  { icon: Puzzle, vi: 'Ghép từ thành câu', en: 'Sentence Builder' },
                  { icon: PenTool, vi: 'Điền từ ô trống', en: 'Precision Gap-Fill' },
                  { icon: Wand2, vi: 'Sửa lỗi & Nâng Band', en: 'Error Fix & Upgrade' },
                ] as const
              ).map((m) => {
                const MIcon = m.icon
                return (
                  <span
                    key={m.en}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/20 bg-white/10 px-3 py-1.5 text-white/95 backdrop-blur-xs"
                  >
                    <MIcon className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>{tText(lang, m.vi, m.en)}</span>
                  </span>
                )
              })}
            </div>
          </div>

          {/* Right: Live Ranked ELO & Infinite Badge Card */}
          <div className="rounded-3xl border border-cyan-400/25 bg-[#070c1d]/75 p-5 backdrop-blur-md lg:col-span-4">
            {authUser ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <AvatarBadge avatar={authUser.avatarEmoji} size="md" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold">{authUser.fullName}</div>
                      <div className="text-[11px] text-cyan-200/80">@{authUser.username}</div>
                    </div>
                  </div>
                  <span className="rounded-xl border border-amber-400/30 bg-amber-400/15 px-2.5 py-1 text-[10px] font-black tracking-wide text-amber-300 uppercase">
                    {computeRankTierLabel(authUser.eloRating)}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-cyan-400/15 pt-3">
                  <div>
                    <div className="text-[10px] font-bold tracking-wider text-cyan-200/75 uppercase">
                      ELO Rating
                    </div>
                    <div className="font-hud text-3xl font-black tabular-nums text-amber-300">
                      {authUser.eloRating}
                    </div>
                  </div>
                  <div className="text-right text-xs font-bold tabular-nums">
                    <div className="text-emerald-300">
                      {authUser.pvpWins} {tText(lang, 'Thắng', 'Wins')}
                    </div>
                    <div className="text-slate-300">
                      {authUser.pvpLosses} {tText(lang, 'Thua', 'Losses')}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3 text-center">
                <div className="neon-text font-hud text-3xl leading-none font-black">∞</div>
                <div className="text-xs font-bold leading-relaxed text-slate-200">
                  {tText(
                    lang,
                    'Đấu thử ngay Kho đề vô hạn ∞ với AI Rival không cần đăng nhập, hoặc đăng nhập để mở phòng PIN 2 người & đua Top ELO!',
                    'Battle AI Rivals across the Infinite Question Forge ∞ with zero login, or sign in for 2-player PIN rooms & Ranked ELO!',
                  )}
                </div>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="btn-neon min-h-[44px] w-full rounded-2xl py-2.5 text-xs font-black"
                >
                  {tText(lang, 'Đăng nhập / Đăng ký Đua Hạng ELO', 'Sign In / Register for Ranked ELO')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* INCOMING 1-CLICK VIRAL CHALLENGE BANNER (ZERO LOGIN FRICTION)         */}
      {/* ===================================================================== */}
      {incomingChallenge && (
        <div className="hud-corners neon-ring flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-400/45 bg-gradient-to-r from-[#0b132b] via-[#151136] to-[#0a182e] p-6 text-white shadow-2xl">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 font-hud text-[10px] font-black text-amber-300 uppercase">
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              <span>INCOMING CYBER DUEL CHALLENGE</span>
            </div>
            <h2 className="text-lg font-black sm:text-xl">
              {tText(
                lang,
                `⚡ ${incomingChallenge.challengerName} thách đấu bạn vượt mốc ${incomingChallenge.targetScore.toLocaleString()} PTS!`,
                `⚡ ${incomingChallenge.challengerName} challenged you to beat ${incomingChallenge.targetScore.toLocaleString()} PTS!`,
              )}
            </h2>
            <p className="font-mono text-xs text-cyan-200">
              SEED: <strong>{incomingChallenge.seed}</strong> • {incomingChallenge.count}{' '}
              {tText(lang, 'câu', 'Qs')} • {incomingChallenge.mode} •{' '}
              {tText(
                lang,
                'Vào thi ngay lập tức không cần đăng ký tài khoản!',
                'Instant play — zero registration required!',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void acceptIncomingChallenge(incomingChallenge)}
              className="btn-neon inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-3 text-xs font-black"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{tText(lang, 'Chấp Nhận Thách Đấu Ngay', 'Accept Duel Immediately')}</span>
            </button>
            <button
              type="button"
              onClick={() => onClearChallenge?.()}
              className="min-h-[48px] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-white/20"
            >
              {tText(lang, 'Bỏ qua', 'Dismiss')}
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DAILY CYBER BLITZ 90s — WORDLE-STYLE GLOBAL REFLEX CHALLENGE          */}
      {/* ===================================================================== */}
      <div className="card-elevated hud-corners flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-400/35 bg-gradient-to-r from-amber-50/90 via-white to-cyan-50/80 p-5 dark:border-amber-400/30 dark:from-[#12162f] dark:via-[#0b1328] dark:to-[#0f1c36]">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-500 dark:text-amber-300">
            <Timer className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-hud text-xs font-black tracking-wider text-amber-600 uppercase dark:text-amber-300">
                DAILY CYBER BLITZ 90s
              </span>
              <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                {todayBlitzMeta.seed}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {tText(
                lang,
                'Mỗi ngày 1 đề 7 câu đồng nhất toàn server trong tổng 90 giây (thưởng +35 PTS cho mỗi giây còn dư). Xuất thẻ Neon khoe điểm kiểu Wordle!',
                'One global 7-question daily seed in 90 total seconds (+35 PTS Overclock bonus per second left). Export your spoiler-free Neon Scorecard!',
              )}
            </p>
            {todayBlitzRecord && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="font-hud rounded-lg bg-emerald-500/15 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300">
                  Kỷ lục hôm nay: {todayBlitzRecord.bestScore.toLocaleString()} PTS (
                  {todayBlitzRecord.correctCount}/{todayBlitzRecord.totalRounds})
                </span>
                <span>{todayBlitzRecord.emojiGrid}</span>
                <span className="text-cyan-600 dark:text-cyan-300">
                  • {todayBlitzRecord.reflexBadge}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={startingMatch}
          onClick={() => void launchDailyBlitz()}
          className="btn-neon inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl px-5 py-3 text-xs font-black"
        >
          <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>
            {todayBlitzRecord
              ? tText(lang, 'Phá Kỷ Lục Blitz Hôm Nay', 'Beat Today’s Blitz Record')
              : tText(lang, 'Vào Đua Daily Blitz 90s', 'Start Daily Blitz 90s')}
          </span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* MAIN INFINITE FORGE CONSOLE + PIN ROOM JOIN                           */}
      {/* ===================================================================== */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT 8 COLS: Lò Rèn Đề Vô Hạn (Infinite Question Forge) */}
        <div className="card-elevated hud-corners space-y-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/10">
                <span className="neon-text font-hud text-2xl font-black">∞</span>
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {tText(lang, 'Lò Rèn Đề Vô Hạn (Infinite Forge)', 'Infinite Question Forge')}
                </h2>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {scopeChoice === 'LEARNED'
                    ? tText(
                        lang,
                        `Đề được trộn từ kiến thức ${learnedRangeLabel} bạn đã học + ${learnedFocusWords.length} từ bạn đã ôn`,
                        `Synthesized from your studied ${learnedRangeLabel} + ${learnedFocusWords.length} reviewed words`,
                      )
                    : tText(
                        lang,
                        `Đề chuyên sâu kiến thức Chặng ${scopeChoice} (Band ${STAGE_META[scopeChoice - 1]?.band}) · Kho đề vô hạn ∞`,
                        `Focused on Stage ${scopeChoice} (Band ${STAGE_META[scopeChoice - 1]?.band}) · Infinite Forge ∞`,
                      )}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tText(lang, 'Kho đề vô hạn ∞', 'Unlimited Sets ∞')}</span>
            </span>
          </div>

          {/* (A) Knowledge Scope Chips: Learned Knowledge (Stage 1->N) + Stages 1..7 */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-300">
              {tText(lang, '1. Nguồn Kiến Thức Đưa Vào Đề Đấu', '1. Knowledge Scope')}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setScopeChoice('LEARNED')}
                className={`btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
                  scopeChoice === 'LEARNED'
                    ? 'btn-neon'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {tText(
                    lang,
                    `Kiến thức đã học · ${learnedRangeLabel}`,
                    `Learned Knowledge · ${learnedRangeLabel}`,
                  )}
                </span>
              </button>

              {STAGE_META.map((st) => {
                const active = scopeChoice === st.stageOrder
                return (
                  <button
                    key={st.stageOrder}
                    type="button"
                    onClick={() => setScopeChoice(st.stageOrder as ForgeScopeChoice)}
                    className={`btn-tactile min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                      active
                        ? 'btn-neon'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
                    }`}
                  >
                    {tText(lang, st.shortVi, st.shortEn)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* (B) Skill Segmented Selector */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-300">
              {tText(lang, '2. Kỹ Năng Thi Đấu', '2. Target Skill')}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(
                [
                  { id: 'MIXED' as const, vi: 'Tổng hợp', en: 'All Mixed', icon: Swords },
                  { id: 'VOCABULARY' as const, vi: 'Từ vựng', en: 'Vocabulary', icon: BookOpen },
                  { id: 'GRAMMAR' as const, vi: 'Ngữ pháp', en: 'Grammar', icon: GraduationCap },
                  { id: 'LISTENING' as const, vi: 'Nghe', en: 'Listening', icon: Headphones },
                  { id: 'WRITING' as const, vi: 'Viết', en: 'Writing', icon: PenTool },
                ] as const
              ).map((sk) => {
                const Icon = sk.icon
                const active = skillMode === sk.id
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setSkillMode(sk.id)}
                    className={`btn-tactile flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-extrabold ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-700 ring-2 ring-emerald-500/25 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tText(lang, sk.vi, sk.en)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* (C) Match Length Segmented: 10 / 15 / 30 / 50 Questions */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-300">
              {tText(lang, '3. Mức Số Lượng Câu Hỏi Mỗi Đề', '3. Questions per Exam Set')}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  { count: 10 as const, tagVi: 'Tốc chiến', tagEn: 'Sprint' },
                  { count: 15 as const, tagVi: 'Tiêu chuẩn', tagEn: 'Standard' },
                  { count: 30 as const, tagVi: 'Chuyên sâu', tagEn: 'Intensive' },
                  { count: 50 as const, tagVi: 'Đại chiến', tagEn: 'Endurance' },
                ] as const
              ).map((opt) => {
                const active = roundCount === opt.count
                return (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => setRoundCount(opt.count)}
                    className={`btn-tactile flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-3 py-2 ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-800 ring-2 ring-cyan-400/35 dark:text-cyan-200'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-hud text-base font-black tabular-nums">
                      {opt.count}{' '}
                      <span className="font-sans text-xs font-extrabold">
                        {tText(lang, 'câu', 'Qs')}
                      </span>
                    </span>
                    <span className="text-[11px] font-semibold opacity-80">
                      {tText(lang, opt.tagVi, opt.tagEn)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* (D) Seed Code ("Mã đề") + Collapsible Mechanic Filter */}
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label
                htmlFor="forge-seed-input"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-300"
              >
                {tText(lang, '4. Mã Đề (Chia sẻ để thi cùng một đề)', '4. Exam Seed Code (Shareable)')}
              </label>
              <div className="flex gap-2">
                <input
                  id="forge-seed-input"
                  type="text"
                  value={seedCode}
                  onChange={(e) => setSeedCode(sanitizeSeedInput(e.target.value))}
                  placeholder="LX-7F3K9Q"
                  className="min-h-[46px] w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm font-black tracking-wider text-slate-900 uppercase focus:border-cyan-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-200"
                />
                <button
                  type="button"
                  onClick={() => setSeedCode(generateRandomSeed())}
                  className="btn-tactile inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  aria-label={tText(lang, 'Đổi mã đề ngẫu nhiên mới', 'Roll new random seed')}
                >
                  <Dices className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                  <span>{tText(lang, 'Đổi đề', 'Roll')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(seedCode)
                    setCopiedSeed(true)
                    window.setTimeout(() => setCopiedSeed(false), 1800)
                  }}
                  className="btn-tactile flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  aria-label={tText(lang, 'Sao chép mã đề', 'Copy seed code')}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {copiedSeed && (
                <p className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {tText(lang, 'Đã sao chép mã đề!', 'Seed code copied!')}
                </p>
              )}
            </div>

            <div className="flex flex-col justify-end sm:col-span-5">
              <button
                type="button"
                onClick={() => setShowAdvancedMechanic((v) => !v)}
                aria-expanded={showAdvancedMechanic}
                className="btn-tactile flex min-h-[46px] w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-purple-500" aria-hidden="true" />
                  <span>
                    {mechanicFilter === 'ALL'
                      ? tText(lang, 'Dạng câu: Trộn đủ 5 cơ chế', 'Mechanics: All 5 Mixed')
                      : getQuestionTypeMeta(mechanicFilter, lang).short}
                  </span>
                </span>
                {showAdvancedMechanic ? (
                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {showAdvancedMechanic && (
            <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
              {(
                [
                  { id: 'ALL' as const, vi: 'Trộn cả 5 dạng câu Kahoot', en: 'All 5 Mechanics' },
                  { id: 'SENTENCE_ORDER' as const, vi: 'Ghép từ thành câu', en: 'Sentence Builder' },
                  { id: 'FILL_BLANK' as const, vi: 'Điền từ ô trống', en: 'Gap-Fill Typing' },
                  { id: 'WORD_UPGRADE' as const, vi: 'Nâng cấp từ [...]', en: 'Word Upgrade' },
                  { id: 'MCQ' as const, vi: 'Trắc nghiệm 4 ô', en: '4-Tile MCQ' },
                  { id: 'TRUE_FALSE' as const, vi: 'Đúng / Sai tốc độ', en: 'Speed True/False' },
                ] as const
              ).map((mc) => {
                const active = mechanicFilter === mc.id
                return (
                  <button
                    key={mc.id}
                    type="button"
                    onClick={() => setMechanicFilter(mc.id)}
                    className={`btn-tactile min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      active
                        ? 'bg-purple-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {tText(lang, mc.vi, mc.en)}
                  </button>
                )
              })}
            </div>
          )}

          {/* (E) Launch Actions */}
          <div className="grid gap-3 pt-1 sm:grid-cols-12">
            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchForgeMatch({ vsBot: true })}
              className="btn-neon flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-black disabled:opacity-60 sm:col-span-6"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {authUser
                  ? tText(lang, `Đấu AI Ngay (${roundCount} câu · Tính ELO)`, `Battle AI Now (${roundCount} Qs · ELO)`)
                  : tText(lang, `Đấu AI Ngay (${roundCount} câu · Chơi thử)`, `Battle AI Now (${roundCount} Qs · Practice)`)}
              </span>
            </button>

            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchForgeMatch({ vsBot: false, quickMatchmaking: false })}
              className="btn-tactile flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3.5 text-xs font-black text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 sm:col-span-3"
            >
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tText(lang, 'Tạo Phòng PIN', 'Create PIN Room')}</span>
            </button>

            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchForgeMatch({ vsBot: false, quickMatchmaking: true })}
              className="btn-tactile flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-cyan-400/35 bg-cyan-500/10 px-4 py-3.5 text-xs font-black text-cyan-800 hover:bg-cyan-500/20 disabled:opacity-60 dark:text-cyan-200 sm:col-span-3"
            >
              <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tText(lang, 'Ghép Trận Nhanh', 'Quick Match')}</span>
            </button>
          </div>
        </div>

        {/* RIGHT 4 COLS: AI Rival Tier + 3 Battle Soundtrack Selector + Join PIN */}
        <div className="space-y-5 lg:col-span-4">
          {/* 3 Battle Music Soundtracks Card */}
          <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Music className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                <span>{tText(lang, '3 Nhạc Nền Chiến Đấu 1v1', '3 Combat Soundtracks')}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setMusicTrackPref('RANDOM')
                  if (hubPreviewTrack) {
                    battleMusic.stop()
                    setHubPreviewTrack(null)
                  }
                }}
                className={`min-h-[36px] rounded-xl px-2.5 py-1 text-[11px] font-extrabold ${
                  musicTrackPref === 'RANDOM'
                    ? 'bg-cyan-500/20 text-cyan-700 ring-1 ring-cyan-400/50 dark:text-cyan-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {tText(lang, 'Ngẫu nhiên', 'Random')}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Chạy song song suốt trận đấu, tự động dồn nhịp khi còn ≤ 5 giây cuối!',
                'Plays continuously during duels and intensifies in the final 5 seconds!',
              )}
            </p>

            <div className="mt-3 space-y-2">
              {BATTLE_TRACKS.map((tr) => {
                const selected = musicTrackPref === tr.id
                const previewing = hubPreviewTrack === tr.id
                const Icon = tr.id === 'CYBER_CLASH' ? Zap : tr.id === 'NEON_SIEGE' ? Shield : Flame
                return (
                  <div
                    key={tr.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 transition ${
                      selected
                        ? 'border-cyan-400/50 bg-cyan-500/10'
                        : 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setMusicTrackPref(tr.id)}
                      className="flex min-h-[40px] flex-1 items-center gap-2.5 text-left"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-cyan-500" aria-hidden="true" />
                      <div>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {tr.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tText(lang, tr.tagVi, tr.tagEn)}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleHubPreview(tr.id)}
                      aria-label={`${tText(lang, 'Nghe thử nhạc nền', 'Preview soundtrack')} ${tr.name}`}
                      className={`btn-tactile inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-extrabold ${
                        previewing
                          ? 'bg-amber-400 text-slate-950'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{previewing ? tText(lang, 'Dừng', 'Stop') : tText(lang, 'Nghe thử', 'Test')}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* AI Rival Difficulty Card */}
          <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Cấp Độ Đối Thủ AI Rival', '1v1 AI Rival Difficulty')}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'BAND_45' as const, label: 'Mochi 4.5' },
                  { id: 'BAND_65' as const, label: 'Challenger 6.5' },
                  { id: 'BAND_75' as const, label: 'Scholar 7.5' },
                  { id: 'BAND_90' as const, label: 'Grandmaster 9.0' },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setBotTier(tier.id)}
                  className={`btn-tactile min-h-[44px] rounded-xl px-3 py-2 text-xs font-extrabold ${
                    botTier === tier.id
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          {/* Join Friend's PIN Room Card */}
          <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Vào Phòng Bạn Bè Bằng Mã PIN', 'Join Friend’s 1v1 PIN Room')}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Nhập mã PIN 6 chữ số do chủ phòng chia sẻ để vào đấu trực tiếp',
                'Enter the 6-digit Room PIN shared by the host',
              )}
            </p>
            <form onSubmit={handleJoinPin} className="mt-3 flex gap-2">
              <input
                type="text"
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={tText(lang, 'PIN 6 số...', '6-digit PIN')}
                aria-label={tText(lang, 'Mã PIN phòng đấu', 'Room PIN')}
                className="min-h-[46px] w-full flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-center font-hud text-base font-black tracking-[0.18em] tabular-nums text-slate-900 focus:border-cyan-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="btn-neon min-h-[46px] shrink-0 rounded-2xl px-4 text-xs font-black"
              >
                {tText(lang, 'Vào →', 'Join →')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Scoring Formula Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-5 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
          <Shield className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>{tText(lang, 'Cơ chế tính điểm Kahoot + ELO:', 'Kahoot Speed Scoring & ELO:')}</span>
        </div>
        <span>
          {tText(
            lang,
            'Trả lời đúng càng nhanh nhận tối đa 1.100 pts/câu + thưởng Combo liên tiếp tới +200 pts. Phím tắt máy tính: phím 1–4 để chọn đáp án / mảnh từ, Enter để chốt!',
            'Fast accurate answers earn up to 1,100 pts/round + up to +200 pts Streak Combo bonus. Desktop shortcuts: keys 1–4 to pick options/chunks, Enter to submit!',
          )}
        </span>
      </div>

      {/* Recent PvP Match History */}
      {authUser && history.length > 0 && (
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-cyan-500" aria-hidden="true" />
            <span>{tText(lang, 'Lịch sử Đấu Trường Kahoot 1v1 Gần Đây', 'Recent 1v1 Kahoot Match History')}</span>
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((m) => {
              const amP1 = m.player1Id === authUser.id
              const myS = amP1 ? m.player1Score : m.player2Score
              const opS = amP1 ? m.player2Score : m.player1Score
              const opN = (amP1 ? m.player2Name : m.player1Name) ?? tText(lang, 'Chờ đối thủ', 'Waiting')
              const delta = amP1 ? m.player1EloDelta : m.player2EloDelta
              const won = m.status === 'FINISHED' && myS > opS

              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          won
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m.status !== 'FINISHED'
                          ? m.status
                          : won
                            ? tText(lang, 'THẮNG', 'WIN')
                            : myS === opS
                              ? tText(lang, 'HÒA', 'DRAW')
                              : tText(lang, 'THUA', 'LOSS')}
                      </span>
                      <span className="truncate text-slate-500">• {m.deckTitle || m.mode}</span>
                    </div>
                    <div className="mt-1 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                      vs {opN}
                    </div>
                    <div className="font-mono-ipa text-[11px] tabular-nums text-slate-400">PIN: {m.roomPin}</div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-hud text-sm font-black text-slate-900 dark:text-white">
                      {myS} – {opS}
                    </div>
                    {m.status === 'FINISHED' && (
                      <div
                        className={`text-xs font-extrabold ${
                          delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                        }`}
                      >
                        {delta >= 0 ? `+${delta}` : delta} ELO
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
