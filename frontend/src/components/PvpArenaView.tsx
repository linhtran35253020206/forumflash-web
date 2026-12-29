import confetti from 'canvas-confetti'
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Copy,
  Eraser,
  Flame,
  GraduationCap,
  Headphones,
  History,
  KeyRound,
  Layers,
  Lightbulb,
  PenTool,
  Play,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Send,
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
import { FALLBACK_KAHOOT_QUESTIONS, KAHOOT_EXAM_DECKS_CATALOG } from '../data/pvpDecksData'
import type {
  AuthUser,
  Language,
  PvpExamDeckSummary,
  PvpMatchView,
  PvpMode,
  PvpQuestionType,
  PvpQuestionView,
  PvpRoundState,
  PvpSkill,
} from '../types'
import {
  type AdminPvpQuestionRaw,
  apiCreatePvpMatch,
  apiGetPvpExamDecks,
  apiGetPvpHistory,
  apiGetPvpMatch,
  apiGetPvpPracticeQuestions,
  apiJoinPvpByPin,
  apiStartPvpBot,
  apiSubmitPvpAnswer,
} from '../utils/api'
import { speakText } from '../utils/speech'
import { AvatarBadge } from './BrandIcons'

interface PvpArenaViewProps {
  lang: Language
  accentVoice: 'en-US' | 'en-GB'
  authUser: AuthUser | null
  guestName?: string
  initialBandFilter?: string | null
  initialStageOrder?: number | null
  onClearInitialFilter?: () => void
  onRequireAuth: () => void
  onRefreshUser: () => void
}

type BotTier = 'BAND_45' | 'BAND_65' | 'BAND_75' | 'BAND_90'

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
  initialBandFilter,
  initialStageOrder,
  onClearInitialFilter,
  onRequireAuth,
  onRefreshUser,
}: PvpArenaViewProps) {
  // Hub Mode: 'DECK_PACKS' (21 Structured Kahoot Exam Sets 0->9+) vs 'CUSTOM_MIX' (Custom Skill/Mechanic Builder)
  const [hubTab, setHubTab] = useState<'DECK_PACKS' | 'CUSTOM_MIX'>('DECK_PACKS')
  const [examDecks, setExamDecks] = useState<PvpExamDeckSummary[]>(KAHOOT_EXAM_DECKS_CATALOG)
  const [selectedStageTab, setSelectedStageTab] = useState<number | 'ALL'>(() => {
    if (initialStageOrder && initialStageOrder >= 1 && initialStageOrder <= 7) return initialStageOrder
    return bandToStageOrder(initialBandFilter) ?? 'ALL'
  })
  const [deckSkillFilter, setDeckSkillFilter] = useState<'ALL' | PvpSkill>('ALL')

  // Custom Battle Config
  const [skillMode, setSkillMode] = useState<PvpMode>('MIXED')
  const [bandFilter, setBandFilter] = useState<string>(initialBandFilter || 'ALL')
  const [mechanicFilter, setMechanicFilter] = useState<'ALL' | PvpQuestionType>('ALL')
  const [totalRounds, setTotalRounds] = useState<number>(8)
  const [botTier, setBotTier] = useState<BotTier>('BAND_75')
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true)

  // PIN Lobby & Active Match State
  const [pinInput, setPinInput] = useState('')
  const [copiedPin, setCopiedPin] = useState(false)
  const [activeMatch, setActiveMatch] = useState<PvpMatchView | null>(null)
  const [lastPlayedDeckCode, setLastPlayedDeckCode] = useState<string | null>(null)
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

  // Sync deep-link from RoadmapView ("Đấu Kahoot Chặng này")
  useEffect(() => {
    if (initialStageOrder && initialStageOrder >= 1 && initialStageOrder <= 7) {
      setHubTab('DECK_PACKS')
      setSelectedStageTab(initialStageOrder)
      onClearInitialFilter?.()
    } else if (initialBandFilter) {
      const st = bandToStageOrder(initialBandFilter)
      if (st) {
        setHubTab('DECK_PACKS')
        setSelectedStageTab(st)
      }
      setBandFilter(initialBandFilter)
      onClearInitialFilter?.()
    }
  }, [initialBandFilter, initialStageOrder, onClearInitialFilter])

  // Load Live 21+ Exam Decks Catalog from Cloud API (falls back instantly to built-in 21 catalog)
  useEffect(() => {
    apiGetPvpExamDecks()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setExamDecks(list)
        }
      })
      .catch(() => {
        // Built-in 21-deck catalog already hydrated
      })
  }, [])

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

          const p1S = roundsCopy.reduce((a, r) => a + r.p1Points, 0)
          const p2S = roundsCopy.reduce((a, r) => a + r.p2Points, 0)
          const p1C = roundsCopy.filter((r) => r.p1Correct).length
          const p2C = roundsCopy.filter((r) => r.p2Correct).length
          const allDone = roundsCopy.every((r) => r.p1Answer !== null && r.p2Answer !== null)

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

  // Victory Confetti on Match Finish
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'FINISHED') return
    if (celebratedMatchRef.current === activeMatch.id) return
    celebratedMatchRef.current = activeMatch.id
    const myFinal = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppFinal = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    if (myFinal > oppFinal) {
      void confetti({ particleCount: 95, spread: 78, origin: { y: 0.6 } })
    }
  }, [activeMatch, isP1])

  // =========================================================================
  // START / JOIN ACTIONS (SUPPORTS SPECIFIC KAHOOT DECK OR CUSTOM MIX)
  // =========================================================================
  const startGuestAiMatch = async (opts: {
    deck?: PvpExamDeckSummary | null
    customMode?: PvpMode
    customBand?: string
    customMechanic?: 'ALL' | PvpQuestionType
    rounds?: number
  }) => {
    setStartingMatch(true)
    setErrorMsg(null)
    try {
      let rawPool: AdminPvpQuestionRaw[] = []
      try {
        rawPool = await apiGetPvpPracticeQuestions({
          deckCode: opts.deck?.deckCode ?? null,
        })
      } catch {
        rawPool = FALLBACK_KAHOOT_QUESTIONS
      }
      if (!rawPool || rawPool.length === 0) rawPool = FALLBACK_KAHOOT_QUESTIONS

      let pool = [...rawPool]
      if (opts.deck) {
        const byDeck = pool.filter((q) => q.deckCode === opts.deck?.deckCode)
        if (byDeck.length > 0) pool = byDeck
      } else {
        const targetBand = opts.customBand ?? bandFilter
        const targetMode = opts.customMode ?? skillMode
        const targetMech = opts.customMechanic ?? mechanicFilter

        if (targetBand !== 'ALL') {
          const byBand = pool.filter((q) => q.bandLevel === targetBand)
          if (byBand.length >= 4) pool = byBand
        }
        if (targetMode !== 'MIXED') {
          const bySkill = pool.filter((q) => q.skill === targetMode)
          if (bySkill.length >= 4) pool = bySkill
        }
        if (targetMech !== 'ALL') {
          const byMech = pool.filter((q) => q.questionType === targetMech)
          if (byMech.length >= 4) pool = byMech
        }
        pool.sort(() => Math.random() - 0.5)
      }

      const desiredCount = opts.deck ? pool.length : Math.min(opts.rounds ?? totalRounds, pool.length)
      const selected = pool.slice(0, desiredCount)
      const botMeta = getLocalBotMeta(botTier, lang)

      const questions: PvpQuestionView[] = selected.map((q, idx) => ({
        index: idx,
        id: q.id ?? idx + 1,
        stageOrder: q.stageOrder ?? 1,
        deckCode: q.deckCode ?? 'general',
        deckTitleVi: q.deckTitleVi ?? null,
        deckTitleEn: q.deckTitleEn ?? null,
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
      }))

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

      setLastPlayedDeckCode(opts.deck?.deckCode ?? null)
      setCurrentRoundIdx(0)
      setActiveMatch({
        id: Date.now(),
        roomPin: 'PRACTICE',
        status: 'IN_PROGRESS',
        mode: opts.customMode ?? skillMode,
        bandFilter: opts.deck?.bandLevel ?? opts.customBand ?? bandFilter,
        deckCode: opts.deck?.deckCode ?? null,
        deckTitle: opts.deck ? tText(lang, opts.deck.titleVi, opts.deck.titleEn) : null,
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

  const launchDeckBattle = async (deck: PvpExamDeckSummary, vsBot: boolean) => {
    if (!authUser) {
      if (vsBot) {
        await startGuestAiMatch({ deck })
        return
      }
      onRequireAuth()
      return
    }

    setStartingMatch(true)
    setErrorMsg(null)
    try {
      const created = await apiCreatePvpMatch({
        mode: 'MIXED',
        bandFilter: deck.bandLevel,
        deckCode: deck.deckCode,
        stageOrder: deck.stageOrder,
        totalRounds: deck.questionCount,
        vsBot,
        botTier,
        quickMatchmaking: false,
      })
      setLastPlayedDeckCode(deck.deckCode)
      setCurrentRoundIdx(0)
      setActiveMatch(created)
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : tText(lang, 'Không thể khởi tạo đề thi Kahoot', 'Could not launch Kahoot pack'),
      )
    } finally {
      setStartingMatch(false)
    }
  }

  const launchCustomMatch = async (opts: { vsBot: boolean; quickMatchmaking?: boolean }) => {
    if (!authUser) {
      if (opts.vsBot) {
        await startGuestAiMatch({
          customMode: skillMode,
          customBand: bandFilter,
          customMechanic: mechanicFilter,
          rounds: totalRounds,
        })
        return
      }
      onRequireAuth()
      return
    }

    setStartingMatch(true)
    setErrorMsg(null)
    try {
      const created = await apiCreatePvpMatch({
        mode: skillMode,
        bandFilter,
        questionTypeFilter: mechanicFilter,
        totalRounds,
        vsBot: opts.vsBot,
        botTier,
        quickMatchmaking: opts.quickMatchmaking,
      })
      setLastPlayedDeckCode(null)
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

  const filteredExamDecks = useMemo(() => {
    return examDecks.filter((d) => {
      if (selectedStageTab !== 'ALL' && d.stageOrder !== selectedStageTab) return false
      if (deckSkillFilter !== 'ALL' && !d.skills.includes(deckSkillFilter)) return false
      return true
    })
  }, [examDecks, selectedStageTab, deckSkillFilter])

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

    const replayDeck = lastPlayedDeckCode
      ? examDecks.find((d) => d.deckCode === lastPlayedDeckCode) ?? null
      : null

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div
          className={`rounded-3xl border p-7 text-center text-white shadow-xl ${
            isWin
              ? 'border-emerald-300 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700'
              : isDraw
                ? 'border-amber-300 bg-gradient-to-br from-amber-500 to-orange-600'
                : 'arena-stadium-mesh border-indigo-400/30'
          }`}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/20 shadow-inner">
            {isWin ? (
              <Trophy className="h-8 w-8 text-amber-300" aria-hidden="true" />
            ) : isDraw ? (
              <Award className="h-8 w-8 text-white" aria-hidden="true" />
            ) : (
              <Swords className="h-8 w-8 text-indigo-200" aria-hidden="true" />
            )}
          </div>

          {activeMatch.deckTitle && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3.5 py-1 text-xs font-extrabold text-amber-200">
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
              <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-extrabold tabular-nums">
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
              <div className="mt-1 font-mono-ipa text-3xl font-black tabular-nums text-amber-300">
                {myFinalScore.toLocaleString()}
              </div>
              <div className="text-xs tabular-nums opacity-90">
                {myCorrectCount}/{activeMatch.totalRounds} {tText(lang, 'câu đúng', 'correct')} ({accuracyPct}%)
              </div>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <AvatarBadge avatar={oppAvatar} size="md" />
              <div className="mt-2 text-sm font-extrabold">{oppName}</div>
              <div className="mt-1 font-mono-ipa text-3xl font-black tabular-nums">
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
            {replayDeck && (
              <button
                type="button"
                onClick={() => void launchDeckBattle(replayDeck, true)}
                className="btn-tactile inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{tText(lang, 'Phục thù / Đấu lại bộ đề này', 'Rematch This Exam Pack')}</span>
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
              {tText(lang, 'Chọn Bộ Đề Kahoot Khác (0 → 9.0+)', 'Browse All 21 Kahoot Exam Packs')}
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
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Top Stadium HUD Scoreboard */}
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          {activeMatch.deckTitle && (
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs font-extrabold dark:border-slate-800">
              <span className="truncate text-indigo-600 dark:text-indigo-400">
                {activeMatch.deckTitle}
              </span>
              <div className="flex items-center gap-2">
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
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  aria-label={tText(lang, 'Bật/Tắt âm thanh hiệu ứng', 'Toggle sound effects')}
                  title={tText(lang, 'Âm thanh hiệu ứng Kahoot', 'Kahoot Sound Effects')}
                >
                  {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-5 flex items-center gap-3">
              <AvatarBadge avatar={isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar} size="md" />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
                </div>
                <div className="font-mono-ipa text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  {myLiveScore.toLocaleString()} <span className="text-xs font-bold">pts</span>
                </div>
              </div>
            </div>

            <div className="col-span-2 text-center">
              <div className="inline-flex flex-col items-center rounded-2xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                <span className="text-[10px] font-extrabold uppercase text-slate-400">
                  {tText(lang, 'Câu', 'Round')}
                </span>
                <span className="font-mono-ipa text-sm font-black tabular-nums text-slate-900 dark:text-white">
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
                <div className="font-mono-ipa text-xl font-black tabular-nums text-indigo-600 dark:text-indigo-400">
                  {oppLiveScore.toLocaleString()} <span className="text-xs font-bold">pts</span>
                </div>
              </div>
              <AvatarBadge avatar={oppAvatar} size="md" />
            </div>
          </div>
        </div>

        {/* Main Question Arena Card */}
        <div className="card-elevated overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {/* Dynamic Progress Timer Bar */}
          <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                timeLeft <= 5 ? 'bg-rose-500' : timeLeft <= 10 ? 'bg-amber-500' : 'bg-emerald-500'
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
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 font-mono-ipa text-sm font-black tabular-nums ${
                    timeLeft <= 5
                      ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-white'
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
  // RENDER 4: FLAGSHIP KAHOOT STADIUM HUB (21 EXAM PACKS 0->9.0+ & CUSTOM DUEL)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Stadium Aurora Bento Hero */}
      <div className="arena-stadium-mesh relative overflow-hidden rounded-3xl border border-indigo-400/25 p-6 text-white shadow-xl sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold tracking-wide uppercase backdrop-blur-xs">
              <Swords className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>LEXIARENA KAHOOT STADIUM • BAND 0 → IELTS 9.0+</span>
            </div>

            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              {tText(
                lang,
                'Đấu Trường Kahoot 1 vs 1 Toàn Diện: Từ Vựng • Ngữ Pháp • Nghe • Viết',
                'Full 4-Skill 1v1 Kahoot Arena: Vocabulary • Grammar • Listening • Writing',
              )}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100">
              {tText(
                lang,
                'Hệ thống 21 bộ đề thi Kahoot biên soạn bài bản từ mất gốc (Band 0–3.5) lên đỉnh cao IELTS 9.0+, tích hợp 5 dạng câu hỏi tương tác thực chiến. Đấu ngay với AI Rival hoặc mở phòng PIN 2 người!',
                '21 structured Kahoot Exam Packs spanning Beginner (0–3.5) to IELTS 9.0+ Mastery across 5 interactive question mechanics. Battle AI Rivals instantly or host 2-player PIN rooms!',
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-white/95 backdrop-blur-xs"
                  >
                    <MIcon className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>{tText(lang, m.vi, m.en)}</span>
                  </span>
                )
              })}
            </div>
          </div>

          {/* Right: Live Ranked ELO Card */}
          <div className="rounded-3xl border border-white/15 bg-white/12 p-5 backdrop-blur-md lg:col-span-4">
            {authUser ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <AvatarBadge avatar={authUser.avatarEmoji} size="md" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold">{authUser.fullName}</div>
                      <div className="text-[11px] text-indigo-200">@{authUser.username}</div>
                    </div>
                  </div>
                  <span className="rounded-xl bg-amber-400/20 px-2.5 py-1 text-[10px] font-black tracking-wide text-amber-300 uppercase">
                    {computeRankTierLabel(authUser.eloRating)}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
                  <div>
                    <div className="text-[10px] font-bold tracking-wider text-indigo-200 uppercase">
                      ELO Rating
                    </div>
                    <div className="font-mono-ipa text-3xl font-black tabular-nums text-amber-300">
                      {authUser.eloRating}
                    </div>
                  </div>
                  <div className="text-right text-xs font-bold tabular-nums">
                    <div className="text-emerald-300">
                      {authUser.pvpWins} {tText(lang, 'Thắng', 'Wins')}
                    </div>
                    <div className="text-indigo-200">
                      {authUser.pvpLosses} {tText(lang, 'Thua', 'Losses')}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3 text-center">
                <div className="text-xs font-bold leading-relaxed text-indigo-100">
                  {tText(
                    lang,
                    'Chơi thử miễn phí toàn bộ 21 Bộ đề Kahoot với AI Rival ngay bên dưới, hoặc đăng nhập để mở phòng PIN & đua Top ELO!',
                    'Practice all 21 Kahoot Exam Packs vs AI Rivals instantly with zero login, or sign in for 2-player PIN rooms & Ranked ELO!',
                  )}
                </div>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="btn-tactile min-h-[44px] w-full rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 shadow-sm hover:bg-amber-300"
                >
                  {tText(lang, 'Đăng nhập / Đăng ký Đua Hạng ELO', 'Sign In / Register for Ranked ELO')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Top Quick Controls Row: Mode Switcher + AI Rival Difficulty + Join Friend PIN */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Mode Switcher + AI Rival Selector */}
        <div className="card-elevated flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setHubTab('DECK_PACKS')}
                className={`btn-tactile inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
                  hubTab === 'DECK_PACKS'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>
                  {tText(lang, `Kho ${examDecks.length} Bộ Đề Kahoot (0 → 9.0+)`, `${examDecks.length} Curated Kahoot Packs`)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHubTab('CUSTOM_MIX')}
                className={`btn-tactile inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
                  hubTab === 'CUSTOM_MIX'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{tText(lang, 'Đấu Tự Do & Lọc Dạng Câu', 'Custom Skill & Mechanic Duel')}</span>
              </button>
            </div>
          </div>

          {/* Global AI Rival Tier Picker */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {tText(lang, 'Đối thủ AI Rival khi đấu đơn 1v1:', '1v1 AI Rival Difficulty:')}
            </div>
            <div className="flex flex-wrap gap-1.5">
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
                  className={`btn-tactile rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    botTier === tier.id
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Instant Join Friend's PIN Room */}
        <div className="card-elevated flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {tText(lang, 'Vào Phòng Bạn Bè Bằng Mã PIN', 'Join Friend’s 1v1 PIN Room')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tText(lang, 'Nhập mã PIN 6 số hoặc bấm Ghép trận nhanh trực tuyến', 'Enter a 6-digit Room PIN or queue Quick Match')}
              </p>
            </div>
            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchCustomMatch({ vsBot: false, quickMatchmaking: true })}
              className="btn-tactile inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tText(lang, 'Ghép nhanh', 'Quick Match')}</span>
            </button>
          </div>

          <form onSubmit={handleJoinPin} className="mt-3 flex gap-2.5">
            <input
              type="text"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={tText(lang, 'PIN 6 số...', '6-digit PIN')}
              aria-label={tText(lang, 'Mã PIN phòng đấu', 'Room PIN')}
              className="min-h-[46px] w-full flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-3 text-center font-mono-ipa text-base font-black tracking-[0.18em] tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="btn-tactile min-h-[46px] shrink-0 rounded-2xl bg-slate-900 px-5 text-xs font-black text-white hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              {tText(lang, 'Vào Phòng →', 'Join Room →')}
            </button>
          </form>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB A: 21 CURATED KAHOOT EXAM DECKS EXPLORER (STAGE 1 -> STAGE 7)     */}
      {/* ===================================================================== */}
      {hubTab === 'DECK_PACKS' && (
        <div className="space-y-5">
          {/* Stage Filter Bar (0 -> 9.0+) & Skill Filter Pills */}
          <div className="card-elevated space-y-3.5 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Sparkles className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                <span>
                  {tText(
                    lang,
                    'Chọn Chặng Lộ Trình IELTS (0 → 9.0+) & Bộ Đề Thực Chiến',
                    'Filter Kahoot Exam Packs by IELTS Stage (0 → 9.0+) & Skill',
                  )}
                </span>
              </h2>
              <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                {tText(
                  lang,
                  `Hiển thị ${filteredExamDecks.length} bộ đề (${filteredExamDecks.reduce((a, d) => a + d.questionCount, 0)} câu hỏi)`,
                  `Showing ${filteredExamDecks.length} exam packs (${filteredExamDecks.reduce((a, d) => a + d.questionCount, 0)} questions)`,
                )}
              </span>
            </div>

            {/* 7 Stage Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedStageTab('ALL')}
                className={`btn-tactile min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-extrabold ${
                  selectedStageTab === 'ALL'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tText(lang, 'Tất cả 7 Chặng (0 → 9.0+)', 'All 7 Stages (0 → 9.0+)')}
              </button>
              {STAGE_META.map((st) => (
                <button
                  key={st.stageOrder}
                  type="button"
                  onClick={() => setSelectedStageTab(st.stageOrder)}
                  className={`btn-tactile min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-extrabold ${
                    selectedStageTab === st.stageOrder
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {tText(lang, st.shortVi, st.shortEn)}
                </button>
              ))}
            </div>

            {/* Skill Sub-Filter */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {tText(lang, 'Lọc theo kỹ năng:', 'Filter by skill:')}
              </span>
              {(
                [
                  { id: 'ALL' as const, vi: 'Mọi kỹ năng', en: 'All Skills', icon: Layers },
                  { id: 'VOCABULARY' as const, vi: 'Từ vựng', en: 'Vocabulary', icon: BookOpen },
                  { id: 'GRAMMAR' as const, vi: 'Ngữ pháp', en: 'Grammar', icon: GraduationCap },
                  { id: 'LISTENING' as const, vi: 'Listening', en: 'Listening', icon: Headphones },
                  { id: 'WRITING' as const, vi: 'Writing', en: 'Writing', icon: PenTool },
                ] as const
              ).map((sk) => {
                const Icon = sk.icon
                const active = deckSkillFilter === sk.id
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setDeckSkillFilter(sk.id)}
                    className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tText(lang, sk.vi, sk.en)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 21 Kahoot Exam Packs Grid */}
          <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredExamDecks.map((deck) => {
              const stMeta =
                STAGE_META.find((s) => s.stageOrder === deck.stageOrder) ?? STAGE_META[0]
              return (
                <article
                  key={deck.deckCode}
                  className="card-elevated-interactive relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  {/* Top Stage Gradient Accent Bar */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r ${stMeta.accentBar}`}
                  />

                  <div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold ${stMeta.badgeCls}`}>
                        {tText(lang, `Chặng ${deck.stageOrder}`, `Stage ${deck.stageOrder}`)} • Band {deck.bandLevel} ({stMeta.cefr})
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono-ipa text-[11px] font-extrabold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {deck.questionCount} {tText(lang, 'câu', 'Qs')}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                      {tText(lang, deck.titleVi, deck.titleEn)}
                    </h3>

                    {/* Included Skills */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {deck.skills.map((sk) => {
                        const m = getSkillBadgeMeta(sk as PvpSkill, lang)
                        const Icon = m.icon
                        return (
                          <span
                            key={sk}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ${m.cls}`}
                          >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{m.label}</span>
                          </span>
                        )
                      })}
                    </div>

                    {/* Included Kahoot Mechanics */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {deck.questionTypes.map((qt) => {
                        const tm = getQuestionTypeMeta(qt as PvpQuestionType, lang)
                        return (
                          <span
                            key={qt}
                            className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                          >
                            {tm.short}
                          </span>
                        )
                      })}
                    </div>
                  </div>

                  {/* Action Buttons: Instant AI Rival + 2-Player PIN Room */}
                  <div className="mt-5 grid grid-cols-12 gap-2 pt-2">
                    <button
                      type="button"
                      disabled={startingMatch}
                      onClick={() => void launchDeckBattle(deck, true)}
                      className="btn-tactile col-span-8 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 py-2.5 text-xs font-black text-white shadow-xs hover:bg-emerald-500 disabled:opacity-55"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>{tText(lang, 'Đấu 1v1 AI Rival', 'Battle AI Rival')}</span>
                    </button>

                    <button
                      type="button"
                      disabled={startingMatch}
                      onClick={() => void launchDeckBattle(deck, false)}
                      title={tText(lang, 'Mở phòng mã PIN 2 người cho bộ đề này', 'Host 2-Player PIN Room for this pack')}
                      className="btn-tactile col-span-4 inline-flex min-h-[44px] items-center justify-center gap-1 rounded-2xl border border-indigo-200 bg-indigo-50 px-2.5 py-2.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 disabled:opacity-55 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                    >
                      <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>PIN</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB B: CUSTOM FREE-MIX BUILDER (4 SKILLS x 7 BANDS x 5 MECHANICS)     */}
      {/* ===================================================================== */}
      {hubTab === 'CUSTOM_MIX' && (
        <div className="card-elevated space-y-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-5 w-5 text-indigo-500" aria-hidden="true" />
              <span>
                {tText(
                  lang,
                  'Tự Tạo Đề Đối Kháng Tùy Biến Từ Ngân Hàng 168 Câu Hỏi (0 → 9.0+)',
                  'Build a Custom 1v1 Duel from the 168-Question IELTS 0 → 9.0+ Bank',
                )}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Trộn ngẫu nhiên theo đúng kỹ năng, mức Band hoặc chuyên luyện riêng một dạng câu hỏi Kahoot (VD: chỉ luyện Ghép từ thành câu hoặc Điền từ)',
                'Mix randomly by skill, IELTS band, or isolate a specific Kahoot mechanic (e.g., Sentence Builder or Error Fix)',
              )}
            </p>
          </div>

          {/* 5 Skill Cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {(
              [
                {
                  id: 'MIXED' as const,
                  icon: Swords,
                  vi: 'Tổng hợp 4 Kỹ năng',
                  en: 'All 4 Skills Mixed',
                  descVi: 'Từ vựng + Ngữ pháp + Nghe + Viết',
                  descEn: 'Vocab + Grammar + Listening + Writing',
                },
                {
                  id: 'VOCABULARY' as const,
                  icon: BookOpen,
                  vi: 'Chuyên Từ Vựng',
                  en: 'Vocabulary Focus',
                  descVi: 'Collocations & Chuỗi Paraphrase',
                  descEn: 'Collocations & Paraphrasing Chains',
                },
                {
                  id: 'GRAMMAR' as const,
                  icon: GraduationCap,
                  vi: 'Chuyên Ngữ Pháp',
                  en: 'Grammar Focus',
                  descVi: 'Câu đơn A1 → Đảo ngữ & Phân từ C2',
                  descEn: 'A1 Clauses → C2 Inversion & Participles',
                },
                {
                  id: 'LISTENING' as const,
                  icon: Headphones,
                  vi: 'Chuyên Listening',
                  en: 'Listening Focus',
                  descVi: 'Chép chính tả & Bẫy đổi ý Part 1–4',
                  descEn: 'Dictation & Distractors Part 1–4',
                },
                {
                  id: 'WRITING' as const,
                  icon: PenTool,
                  vi: 'Chuyên Writing',
                  en: 'Writing Focus',
                  descVi: 'Ghép câu, Task 1 Data & Task 2 Essay',
                  descEn: 'Sentence Building, Task 1 & Task 2',
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon
              const active = skillMode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSkillMode(m.id)}
                  className={`btn-tactile flex flex-col items-start rounded-2xl border p-4 text-left ${
                    active
                      ? 'border-indigo-500 bg-indigo-50/85 ring-2 ring-indigo-500/25 dark:bg-indigo-500/15'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    {tText(lang, m.vi, m.en)}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {tText(lang, m.descVi, m.descEn)}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Band, Question Mechanic & Rounds Selectors */}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mức Band IELTS (0 → 9.0+)', 'IELTS Band Pool (0 → 9.0+)')}
              </label>
              <select
                value={bandFilter}
                onChange={(e) => setBandFilter(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ALL">{tText(lang, 'Toàn bộ lộ trình (0 – 9.0+)', 'Entire Roadmap (0 – 9.0+)')}</option>
                <option value="0-3.5">{tText(lang, 'Chặng 1: Mất gốc / A1 (0 – 3.5)', 'Stage 1: Beginner A1 (0 – 3.5)')}</option>
                <option value="3.5-4.5">{tText(lang, 'Chặng 2: Sơ cấp / A2 (3.5 – 4.5)', 'Stage 2: Elementary A2 (3.5 – 4.5)')}</option>
                <option value="4.5-5.5">{tText(lang, 'Chặng 3: Nền tảng / B1 (4.5 – 5.5)', 'Stage 3: Foundation B1 (4.5 – 5.5)')}</option>
                <option value="6.0-6.5">{tText(lang, 'Chặng 4: Trọng tâm / B2 (6.0 – 6.5)', 'Stage 4: Academic Core B2 (6.0 – 6.5)')}</option>
                <option value="7.0-7.5">{tText(lang, 'Chặng 5: Nâng cao / C1 (7.0 – 7.5)', 'Stage 5: Advanced C1 (7.0 – 7.5)')}</option>
                <option value="8.0-8.5">{tText(lang, 'Chặng 6: Phản biện / C1+ (8.0 – 8.5)', 'Stage 6: High-Band C1+ (8.0 – 8.5)')}</option>
                <option value="9.0+">{tText(lang, 'Chặng 7: Tinh thông / C2 (9.0+)', 'Stage 7: Mastery C2 (9.0+)')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Dạng câu hỏi Kahoot', 'Kahoot Question Mechanic')}
              </label>
              <select
                value={mechanicFilter}
                onChange={(e) => setMechanicFilter(e.target.value as 'ALL' | PvpQuestionType)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ALL">{tText(lang, 'Kết hợp đa dạng cả 5 dạng', 'All 5 Mechanics Combined')}</option>
                <option value="SENTENCE_ORDER">{tText(lang, 'Ghép từ xáo trộn thành câu', 'Sentence Word Builder')}</option>
                <option value="FILL_BLANK">{tText(lang, 'Điền từ chính xác vào ô trống', 'Gap-Fill Typing')}</option>
                <option value="WORD_UPGRADE">{tText(lang, 'Sửa lỗi & Nâng cấp từ [...]', 'Error Fix & Word Upgrade')}</option>
                <option value="MCQ">{tText(lang, 'Trắc nghiệm tốc độ 4 ô', '4-Tile Speed MCQ')}</option>
                <option value="TRUE_FALSE">{tText(lang, 'Phán đoán Đúng / Sai 2 ô', '2-Tile Speed True / False')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Số lượng câu hỏi mỗi trận', 'Questions per Match')}
              </label>
              <select
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value))}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={6}>{tText(lang, '6 câu (Nhanh gọn)', '6 Rounds (Quick)')}</option>
                <option value={8}>{tText(lang, '8 câu (Tiêu chuẩn Kahoot)', '8 Rounds (Standard Pack)')}</option>
                <option value={10}>{tText(lang, '10 câu (Chuyên sâu)', '10 Rounds (Extended)')}</option>
                <option value={12}>{tText(lang, '12 câu (Marathon Học thuật)', '12 Rounds (Marathon)')}</option>
              </select>
            </div>
          </div>

          {/* Launch Buttons */}
          <div className="grid gap-3 pt-1 sm:grid-cols-12">
            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchCustomMatch({ vsBot: true })}
              className="btn-tactile flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3.5 text-sm font-black text-white shadow-md hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 sm:col-span-6"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {authUser
                  ? tText(lang, 'Đấu Ngay 1v1 với AI Rival (Tính ELO)', 'Instant 1v1 vs AI Rival (Ranked ELO)')
                  : tText(lang, 'Đấu Ngay 1v1 với AI Rival (Chơi thử)', 'Play 1v1 vs AI Rival Now (Free Practice)')}
              </span>
            </button>

            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchCustomMatch({ vsBot: false, quickMatchmaking: false })}
              className="btn-tactile flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3.5 text-xs font-black text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 sm:col-span-3"
            >
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tText(lang, 'Tạo Phòng Mã PIN', 'Create PIN Room')}</span>
            </button>

            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void launchCustomMatch({ vsBot: false, quickMatchmaking: true })}
              className="btn-tactile flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-4 py-3.5 text-xs font-black text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 sm:col-span-3"
            >
              <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tText(lang, 'Ghép Trận Nhanh', 'Quick Matchmaking')}</span>
            </button>
          </div>
        </div>
      )}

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
            <History className="h-5 w-5 text-indigo-500" aria-hidden="true" />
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
                    <div className="font-mono-ipa text-sm font-black text-slate-900 dark:text-white">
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
