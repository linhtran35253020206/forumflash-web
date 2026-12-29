import confetti from 'canvas-confetti'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Copy,
  Flame,
  Headphones,
  History,
  KeyRound,
  Lightbulb,
  PenTool,
  Play,
  RefreshCw,
  Send,
  Shield,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { tText } from '../data/i18n'
import type { AuthUser, Language, PvpMatchView, PvpQuestionView, PvpRoundState } from '../types'
import {
  type AdminPvpQuestionRaw,
  apiCreatePvpMatch,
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
  onRequireAuth: () => void
  onRefreshUser: () => void
}

const KAHOOT_TILES = [
  {
    shape: '▲',
    bg: 'bg-rose-500 hover:bg-rose-600 border-rose-700 text-white shadow-rose-500/20',
    dim: 'bg-rose-500/20 border-rose-400/30 text-rose-800 dark:text-rose-200',
  },
  {
    shape: '◆',
    bg: 'bg-sky-500 hover:bg-sky-600 border-sky-700 text-white shadow-sky-500/20',
    dim: 'bg-sky-500/20 border-sky-400/30 text-sky-800 dark:text-sky-200',
  },
  {
    shape: '●',
    bg: 'bg-amber-500 hover:bg-amber-600 border-amber-700 text-white shadow-amber-500/20',
    dim: 'bg-amber-500/20 border-amber-400/30 text-amber-900 dark:text-amber-200',
  },
  {
    shape: '■',
    bg: 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white shadow-emerald-500/20',
    dim: 'bg-emerald-500/20 border-emerald-400/30 text-emerald-900 dark:text-emerald-200',
  },
]

const FALLBACK_GUEST_QUESTIONS: AdminPvpQuestionRaw[] = [
  {
    id: 901,
    skill: 'LISTENING',
    questionType: 'FILL_BLANK',
    bandLevel: '4.5-5.5',
    promptVi: 'Listen to the IELTS Part 1 announcement and type the missing word:',
    questionText: 'University ______ must be booked at least two months before the semester begins.',
    audioScript: 'University accommodation must be booked at least two months before the semester begins.',
    correctOptionIndex: -1,
    acceptedAnswers: 'accommodation',
    hintVi: 'n. (a____________ — housing/lodging; double c and double m)',
    explanationVi: '“Accommodation” is a classic IELTS Listening Part 1 spelling item with two “c”s and two “m”s.',
    timeLimitSec: 22,
    basePoints: 1000,
  },
  {
    id: 902,
    skill: 'LISTENING',
    questionType: 'MCQ',
    bandLevel: '6.0-6.5',
    promptVi: 'Listen carefully for the speaker’s self-correction distractor:',
    questionText: 'Which day does the student finally choose for the swimming class?',
    audioScript:
      'I originally wanted to join the Wednesday evening swimming class, actually wait—I have a seminar then, so let’s book Thursday morning instead.',
    optionsJson: JSON.stringify([
      'Wednesday evening',
      'Thursday morning',
      'Thursday evening',
      'Wednesday morning',
    ]),
    correctOptionIndex: 1,
    explanationVi: 'The speaker mentions Wednesday evening first, then pivots with “actually wait... instead” to Thursday morning.',
    timeLimitSec: 20,
    basePoints: 1000,
  },
  {
    id: 903,
    skill: 'WRITING',
    questionType: 'FILL_BLANK',
    bandLevel: '7.0-7.5',
    promptVi: 'Type the C1 academic verb meaning “reduce the severity of negative impacts”:',
    questionText: 'Early warning systems and coastal mangroves can ______ the destructive impact of typhoons.',
    correctOptionIndex: -1,
    acceptedAnswers: 'mitigate|alleviate',
    hintVi: 'v. (m_______ — lessen harm or risk)',
    explanationVi: '“Mitigate” collocates naturally with negative nouns such as impact, risk, damage, and effects.',
    timeLimitSec: 22,
    basePoints: 1000,
  },
  {
    id: 904,
    skill: 'WRITING',
    questionType: 'MCQ',
    bandLevel: '7.0-7.5',
    promptVi: 'Select the grammatically accurate reduced participle clause (no dangling modifier):',
    questionText: 'Which sentence uses a participle clause accurately in academic Writing Task 2?',
    optionsJson: JSON.stringify([
      'Faced with rising sea levels, coastal cities are investing heavily in seawalls.',
      'Walking through the museum, the ancient paintings impressed the tourists.',
      'Having polluted the river for years, strict fines were imposed on the factory.',
      'Equipped with high-speed internet, remote learning has become effortless.',
    ]),
    correctOptionIndex: 0,
    explanationVi: 'The fronted participle “Faced with rising sea levels” must share the same subject as the main clause (“coastal cities”).',
    timeLimitSec: 20,
    basePoints: 1000,
  },
  {
    id: 905,
    skill: 'WRITING',
    questionType: 'MCQ',
    bandLevel: '8.0-9.0+',
    promptVi: 'Choose the accurate Band 9.0 negative inversion structure with “Not only”:',
    questionText: 'Which sentence demonstrates flawless subject-auxiliary inversion?',
    optionsJson: JSON.stringify([
      'Not only early childhood education fosters cognitive growth, but it also narrows social gaps.',
      'Not only does early childhood education foster cognitive growth, but it also narrows social disparities.',
      'Not only does early childhood education fosters cognitive growth, it also narrows social gaps.',
      'Not only is early childhood education foster cognitive growth, but also narrows social disparities.',
    ]),
    correctOptionIndex: 1,
    explanationVi: 'Fronted “Not only” triggers subject-auxiliary inversion with the base verb: “Not only DOES [subject] FOSTER...”.',
    timeLimitSec: 20,
    basePoints: 1000,
  },
  {
    id: 906,
    skill: 'LISTENING',
    questionType: 'FILL_BLANK',
    bandLevel: '7.0-7.5',
    promptVi: 'Listen to the Section 4 technology lecture and fill in the missing C1 adjective:',
    questionText: 'Generative artificial intelligence is transforming creative industries at an ______ pace.',
    audioScript: 'Generative artificial intelligence is transforming creative industries at an unprecedented pace.',
    correctOptionIndex: -1,
    acceptedAnswers: 'unprecedented',
    hintVi: 'adj. (u____________ — never seen or experienced before)',
    explanationVi: '“At an unprecedented pace” is a high-value academic collocation across IELTS Listening and Writing.',
    timeLimitSec: 22,
    basePoints: 1000,
  },
]

function normalizeWord(s: string | null | undefined): string {
  return (s || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
}

function checkLocalAnswer(q: PvpQuestionView, ans: string): boolean {
  if (!ans || !ans.trim() || ans === '__TIMEOUT__') return false
  if (q.questionType === 'MCQ') {
    const n = Number(ans.trim())
    return !Number.isNaN(n) && n === Number(q.correctOptionIndex)
  }
  const norm = normalizeWord(ans)
  if (!q.acceptedAnswers) return false
  return q.acceptedAnswers.split('|').some((c) => normalizeWord(c) === norm)
}

function calcLocalPoints(basePoints: number, limitSec: number, elapsedMs: number, streakBefore: number): number {
  const limitMs = Math.max(5000, (limitSec || 20) * 1000)
  const ratio = Math.min(1, Math.max(0, elapsedMs / limitMs))
  const speedPts = Math.round((basePoints || 1000) * (1 - ratio * 0.45))
  const bonus = streakBefore >= 3 ? 200 : streakBefore >= 1 ? 100 : 0
  return speedPts + bonus
}

function getLocalBotMeta(tier: 'BAND_65' | 'BAND_75' | 'BAND_90', lang: Language) {
  if (tier === 'BAND_65') {
    return {
      name: tText(lang, 'Mochi Challenger (Band 6.5)', 'Mochi Challenger (Band 6.5)'),
      avatar: 'SPROUT',
      elo: 1160,
      acc: 0.6,
    }
  }
  if (tier === 'BAND_90') {
    return {
      name: tText(lang, 'Đại Kiện Tướng LexiArena (Band 9.0)', 'LexiArena Grandmaster (Band 9.0)'),
      avatar: 'EAGLE',
      elo: 1760,
      acc: 0.86,
    }
  }
  return {
    name: tText(lang, 'Học giả Học thuật (Band 7.5)', 'Academic Scholar (Band 7.5)'),
    avatar: 'OWL',
    elo: 1460,
    acc: 0.74,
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

export function PvpArenaView({
  lang,
  accentVoice,
  authUser,
  guestName,
  initialBandFilter,
  onRequireAuth,
  onRefreshUser,
}: PvpArenaViewProps) {
  const [skillMode, setSkillMode] = useState<'MIXED' | 'LISTENING' | 'WRITING'>('MIXED')
  const [bandFilter, setBandFilter] = useState<string>(initialBandFilter || 'ALL')
  const [totalRounds, setTotalRounds] = useState<number>(6)
  const [botTier, setBotTier] = useState<'BAND_65' | 'BAND_75' | 'BAND_90'>('BAND_75')
  const [pinInput, setPinInput] = useState('')
  const [copiedPin, setCopiedPin] = useState(false)

  const [activeMatch, setActiveMatch] = useState<PvpMatchView | null>(null)
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0)
  const [fillInput, setFillInput] = useState('')
  const [timeLeft, setTimeLeft] = useState(20)
  const [submitting, setSubmitting] = useState(false)
  const [startingMatch, setStartingMatch] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [history, setHistory] = useState<Awaited<ReturnType<typeof apiGetPvpHistory>>>([])

  const roundStartRef = useRef<number>(Date.now())
  const celebratedMatchRef = useRef<number | null>(null)
  const pollInFlightRef = useRef<boolean>(false)

  useEffect(() => {
    if (initialBandFilter) setBandFilter(initialBandFilter)
  }, [initialBandFilter])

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
    loadHistory()
  }, [loadHistory])

  // Visibility-aware low-quota polling ONLY for 2-human online matches (0 requests for AI Rival!)
  useEffect(() => {
    if (!activeMatch || activeMatch.isLocalGuestMatch) return
    if (activeMatch.status === 'FINISHED' || activeMatch.status === 'CANCELLED') return

    const shouldPoll =
      activeMatch.status === 'WAITING' || (!activeMatch.vsBot && activeMatch.status === 'IN_PROGRESS')
    if (!shouldPoll) return

    const intervalMs = activeMatch.status === 'WAITING' ? 3000 : 2200

    const pollOnce = async () => {
      if (pollInFlightRef.current) return
      if (typeof document !== 'undefined' && document.hidden) return
      pollInFlightRef.current = true
      try {
        const updated = await apiGetPvpMatch(activeMatch.id)
        setActiveMatch(updated)
        if (updated.status === 'FINISHED') {
          onRefreshUser()
          loadHistory()
        }
      } catch {
        // ignore transient poll error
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

  const handleLockAnswer = useCallback(
    async (answerValue: string) => {
      if (!activeMatch || !currentQuestion || submitting || myAnswer !== null) return
      setSubmitting(true)
      try {
        const elapsedMs = Date.now() - roundStartRef.current

        // Local Guest AI Rival execution (zero login required, zero backend latency!)
        if (activeMatch.isLocalGuestMatch) {
          const roundsCopy: PvpRoundState[] = activeMatch.rounds.map((r) => ({ ...r }))
          const rs = roundsCopy[currentRoundIdx]
          const ok = checkLocalAnswer(currentQuestion, answerValue)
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
          const botMs = Math.round(4000 + Math.random() * 8000)
          let botStreak = 0
          for (let i = currentRoundIdx - 1; i >= 0; i--) {
            if (roundsCopy[i].p2Correct) botStreak++
            else break
          }
          rs.p2Answer = botOk ? 'RIGHT' : 'WRONG'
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
            player1EloDelta: p1S > p2S ? 18 : p1S === p2S ? 2 : -10,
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
        setActiveMatch(updated)
        if (updated.status === 'FINISHED') {
          onRefreshUser()
          loadHistory()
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
      submitting,
    ],
  )

  // Reset clock & auto-play Listening audio when a new active round begins
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !currentQuestion) return
    if (myAnswer !== null) return

    roundStartRef.current = Date.now()
    setTimeLeft(currentQuestion.timeLimitSec || 20)
    setFillInput('')

    if (currentQuestion.skill === 'LISTENING' && currentQuestion.audioScript) {
      playListeningAudio(currentQuestion.audioScript, accentVoice, 0.94)
    }
  }, [activeMatch?.id, activeMatch?.status, currentRoundIdx, currentQuestion?.id, myAnswer, accentVoice])

  // Countdown tick per round
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'IN_PROGRESS' || !currentQuestion) return
    if (myAnswer !== null) return

    const iv = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - roundStartRef.current) / 1000)
      const remain = Math.max(0, (currentQuestion.timeLimitSec || 20) - elapsedSec)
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
      void confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } })
    }
  }, [activeMatch, isP1])

  const parsedOptions: string[] = useMemo(() => {
    if (!currentQuestion?.optionsJson) return []
    try {
      return JSON.parse(currentQuestion.optionsJson) as string[]
    } catch {
      return []
    }
  }, [currentQuestion?.optionsJson])

  // =========================================================================
  // START / JOIN ACTIONS (GUEST-FRIENDLY AI RIVAL + AUTHED MULTIPLAYER)
  // =========================================================================
  const startGuestAiMatch = async () => {
    setStartingMatch(true)
    setErrorMsg(null)
    try {
      let rawPool: AdminPvpQuestionRaw[] = []
      try {
        rawPool = await apiGetPvpPracticeQuestions()
      } catch {
        rawPool = FALLBACK_GUEST_QUESTIONS
      }
      if (!rawPool || rawPool.length === 0) rawPool = FALLBACK_GUEST_QUESTIONS

      let pool = rawPool
      if (skillMode !== 'MIXED') {
        const bySkill = pool.filter((q) => q.skill === skillMode)
        if (bySkill.length >= 3) pool = bySkill
      }
      if (bandFilter !== 'ALL') {
        const byBand = pool.filter((q) => q.bandLevel === bandFilter)
        if (byBand.length >= 3) pool = byBand
      }

      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(totalRounds, pool.length))
      const botMeta = getLocalBotMeta(botTier, lang)

      const questions: PvpQuestionView[] = shuffled.map((q, idx) => ({
        index: idx,
        id: q.id ?? idx + 1,
        skill: q.skill,
        questionType: q.questionType,
        bandLevel: q.bandLevel,
        promptVi: q.promptVi,
        questionText: q.questionText,
        audioScript: q.audioScript ?? null,
        optionsJson: q.optionsJson ?? null,
        hintVi: q.hintVi ?? null,
        timeLimitSec: q.timeLimitSec || 20,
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

      setCurrentRoundIdx(0)
      setActiveMatch({
        id: Date.now(),
        roomPin: 'PRACTICE',
        status: 'IN_PROGRESS',
        mode: skillMode,
        bandFilter,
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

  const startMatch = async (opts: { vsBot: boolean; quickMatchmaking?: boolean }) => {
    if (!authUser) {
      if (opts.vsBot) {
        await startGuestAiMatch()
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
        totalRounds,
        vsBot: opts.vsBot,
        botTier,
        quickMatchmaking: opts.quickMatchmaking,
      })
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

  // =========================================================================
  // RENDER 1: WAITING ROOM (KAHOOT PIN SCREEN)
  // =========================================================================
  if (activeMatch && activeMatch.status === 'WAITING') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 text-center text-white shadow-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-extrabold uppercase tracking-wider">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Phòng Chờ Đấu Trường 1 vs 1', '1v1 Arena Duel Lobby')}</span>
          </div>

          <p className="mt-4 text-sm text-indigo-100">
            {tText(
              lang,
              'Gửi mã PIN 6 chữ số này cho đối thủ để bắt đầu trận đấu Listening & Writing thời gian thực:',
              'Share this 6-digit Room PIN with your opponent to start the live 1v1 battle:',
            )}
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-3xl bg-white px-7 py-4 text-slate-900 shadow-lg">
            <span className="font-mono text-4xl font-black tracking-[0.22em] tabular-nums text-indigo-700 sm:text-5xl">
              {activeMatch.roomPin}
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(activeMatch.roomPin)
                setCopiedPin(true)
                setTimeout(() => setCopiedPin(false), 2000)
              }}
              className="rounded-2xl bg-indigo-50 p-2.5 text-indigo-700 hover:bg-indigo-100"
              aria-label={tText(lang, 'Sao chép mã PIN', 'Copy Room PIN')}
            >
              <Copy className="h-5 w-5" />
            </button>
          </div>
          {copiedPin && (
            <div className="mt-2 text-xs font-bold text-emerald-300">
              {tText(lang, 'Đã sao chép mã PIN!', 'PIN copied to clipboard!')}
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
              <span>{tText(lang, 'Đang chờ đối thủ...', 'Waiting for Player 2...')}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={async () => {
                const started = await apiStartPvpBot(activeMatch.id, botTier)
                setActiveMatch(started)
              }}
              className="btn-tactile inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>{tText(lang, 'Không muốn chờ? Đấu ngay với AI Rival!', 'Start Immediately vs AI Rival!')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMatch(null)}
              className="rounded-2xl bg-white/15 px-4 py-3 text-xs font-bold text-white hover:bg-white/25"
            >
              {tText(lang, 'Rời phòng chờ', 'Leave Lobby')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // RENDER 2: FINISHED MATCH PODIUM & FULL LISTENING/WRITING REVIEW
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

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div
          className={`rounded-3xl border p-7 text-center text-white shadow-xl ${
            isWin
              ? 'border-emerald-300 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700'
              : isDraw
                ? 'border-amber-300 bg-gradient-to-br from-amber-500 to-orange-600'
                : 'border-slate-700 bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-900'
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
          <h2 className="mt-3 text-2xl font-black sm:text-3xl">
            {isWin
              ? tText(lang, 'CHIẾN THẮNG ÁP ĐẢO!', 'VICTORY IN THE ARENA!')
              : isDraw
                ? tText(lang, 'TRẬN ĐẤU HÒA KỊCH TÍNH!', 'INTENSE DRAW!')
                : tText(lang, 'TRẬN ĐẤU ĐẦY NỖ LỰC!', 'WELL FOUGHT MATCH!')}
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

          <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-4">
            <div className="flex flex-col items-center rounded-2xl bg-white/15 p-4 backdrop-blur-xs">
              <AvatarBadge
                avatar={isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar}
                size="md"
              />
              <div className="mt-2 text-sm font-extrabold">
                {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
              </div>
              <div className="mt-1 text-3xl font-black tabular-nums text-amber-300">{myFinalScore}</div>
              <div className="text-xs tabular-nums opacity-85">
                {myCorrectCount}/{activeMatch.totalRounds} {tText(lang, 'câu đúng', 'correct')}
              </div>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <AvatarBadge avatar={oppAvatar} size="md" />
              <div className="mt-2 text-sm font-extrabold">{oppName}</div>
              <div className="mt-1 text-3xl font-black tabular-nums">{oppFinalScore}</div>
              <div className="text-xs tabular-nums opacity-85">
                {isP1 ? activeMatch.player2Correct : activeMatch.player1Correct}/{activeMatch.totalRounds}{' '}
                {tText(lang, 'câu đúng', 'correct')}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveMatch(null)
                setCurrentRoundIdx(0)
              }}
              className="btn-tactile rounded-2xl bg-white px-6 py-3 text-xs font-black text-slate-900 shadow-md hover:bg-slate-100"
            >
              {tText(lang, 'Quay về Sảnh Đấu Trường', 'Back to Arena Lobby')}
            </button>
            {activeMatch.isLocalGuestMatch && !authUser && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="btn-tactile rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300"
              >
                {tText(lang, 'Đăng nhập để đấu xếp hạng ELO', 'Sign In for Ranked ELO')}
              </button>
            )}
          </div>
        </div>

        {/* Detailed Question-by-Question Listening & Writing Review */}
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {tText(
              lang,
              'Giải chi tiết Listening & Writing sau trận đấu',
              'Post-Match Listening & Writing Breakdown',
            )}
          </h3>
          <div className="mt-4 space-y-4">
            {activeMatch.questions.map((q, idx) => {
              const r = activeMatch.rounds[idx]
              const ok = isP1 ? r?.p1Correct : r?.p2Correct
              const opts = q.optionsJson ? (JSON.parse(q.optionsJson) as string[]) : []
              const rightLabel =
                q.questionType === 'MCQ' && q.correctOptionIndex !== undefined && q.correctOptionIndex >= 0
                  ? opts[q.correctOptionIndex]
                  : q.acceptedAnswers?.split('|').join(' / ')

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 ${
                          q.skill === 'LISTENING'
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                        }`}
                      >
                        {q.skill === 'LISTENING' ? (
                          <Headphones className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <PenTool className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {q.skill} • Band {q.bandLevel}
                        </span>
                      </span>
                      <span className="tabular-nums text-slate-500">#{idx + 1}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                        ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      <span>{ok ? tText(lang, 'Chính xác', 'Correct') : tText(lang, 'Cần ôn lại', 'Review needed')}</span>
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{q.questionText}</p>
                  {q.audioScript && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-sky-700 dark:text-sky-300">
                      <button
                        type="button"
                        onClick={() => playListeningAudio(q.audioScript!, accentVoice)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2 py-1 font-bold hover:bg-sky-200 dark:bg-sky-500/20"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tText(lang, 'Nghe lại', 'Replay')}</span>
                      </button>
                      <span className="italic">“{q.audioScript}”</span>
                    </div>
                  )}
                  <div className="mt-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    {tText(lang, 'Đáp án chuẩn:', 'Correct Answer:')} {rightLabel}
                  </div>
                  {q.explanationVi && (
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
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
  // RENDER 3: LIVE IN-PROGRESS 1v1 BATTLE ARENA
  // =========================================================================
  if (activeMatch && activeMatch.status === 'IN_PROGRESS' && currentQuestion) {
    const myLiveScore = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppLiveScore = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    const oppName = (isP1 ? activeMatch.player2Name : activeMatch.player1Name) ?? tText(lang, 'Đối thủ', 'Opponent')
    const oppAvatar = (isP1 ? activeMatch.player2Avatar : activeMatch.player1Avatar) ?? 'BOT'
    const bothAnsweredThisRound = myAnswer !== null && oppAnswer !== null
    const timePct = Math.round((timeLeft / Math.max(1, currentQuestion.timeLimitSec)) * 100)

    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Top Live 1v1 Scoreboard */}
        <div className="card-elevated grid grid-cols-12 items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="col-span-5 flex items-center gap-3">
            <AvatarBadge avatar={isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar} size="md" />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-500 dark:text-slate-400">
                {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
              </div>
              <div className="text-xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                {myLiveScore} <span className="text-xs font-bold">pts</span>
              </div>
            </div>
          </div>

          <div className="col-span-2 text-center">
            <div className="inline-flex flex-col items-center rounded-2xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">
                {tText(lang, 'Vòng', 'Round')}
              </span>
              <span className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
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
              <div className="text-xl font-black tabular-nums text-indigo-600 dark:text-indigo-400">
                {oppLiveScore} <span className="text-xs font-bold">pts</span>
              </div>
            </div>
            <AvatarBadge avatar={oppAvatar} size="md" />
          </div>
        </div>

        {/* Question Card + Timer Bar */}
        <div className="card-elevated overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                timeLeft <= 5 ? 'bg-rose-500' : timeLeft <= 10 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${myAnswer !== null ? 100 : timePct}%` }}
            />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold ${
                    currentQuestion.skill === 'LISTENING'
                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                      : 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300'
                  }`}
                >
                  {currentQuestion.skill === 'LISTENING' ? (
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {currentQuestion.skill} • Band {currentQuestion.bandLevel}
                  </span>
                </span>
                <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {currentQuestion.questionType === 'MCQ'
                    ? tText(lang, 'Trắc nghiệm tốc độ 4 ô', 'Speed 4-Choice MCQ')
                    : tText(lang, 'Điền từ chính xác vào chỗ trống', 'Precision Fill-in-the-Blank')}
                </span>
              </div>

              {myAnswer === null && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 font-mono text-sm font-black tabular-nums ${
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

            <p className="mt-4 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {currentQuestion.promptVi}
            </p>

            {/* Listening Audio Controls */}
            {currentQuestion.skill === 'LISTENING' && currentQuestion.audioScript && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 dark:border-sky-500/30 dark:bg-sky-500/10">
                <button
                  type="button"
                  onClick={() => playListeningAudio(currentQuestion.audioScript!, accentVoice, 0.94)}
                  className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-sky-500"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{tText(lang, 'Phát lại băng ghi âm (1.0x)', 'Replay Recording (1.0x)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playListeningAudio(currentQuestion.audioScript!, accentVoice, 0.76)}
                  className="btn-tactile inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-white px-3.5 py-2.5 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-slate-900 dark:text-sky-200"
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tText(lang, 'Nghe chậm rõ âm (0.8x)', 'Slow Audio (0.8x)')}</span>
                </button>
                <span className="text-xs text-sky-700 dark:text-sky-300">
                  {tText(
                    lang,
                    'Lắng nghe kỹ ngữ cảnh & bẫy đổi ý trước khi chốt!',
                    'Listen carefully for context & self-correction distractors!',
                  )}
                </span>
              </div>
            )}

            {/* Main Question Stem */}
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 text-base font-extrabold leading-relaxed text-slate-900 dark:bg-slate-800/70 dark:text-white sm:text-lg">
              {currentQuestion.questionText}
            </div>

            {/* === INTERACTION MODE A: 4-TILE MCQ === */}
            {currentQuestion.questionType === 'MCQ' && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {parsedOptions.map((opt, idx) => {
                  const tile = KAHOOT_TILES[idx % 4]
                  const isChosen = myAnswer === String(idx)
                  const isRight =
                    myAnswer !== null && currentQuestion.correctOptionIndex === idx

                  let btnClass = tile.bg
                  if (myAnswer !== null) {
                    if (isRight) {
                      btnClass =
                        'bg-emerald-600 border-emerald-400 text-white ring-4 ring-emerald-500/35'
                    } else if (isChosen) {
                      btnClass = 'bg-rose-600 border-rose-400 text-white opacity-90'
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
                      className={`btn-tactile flex min-h-[78px] items-center gap-3.5 rounded-2xl border-b-4 px-5 py-4 text-left text-sm font-extrabold shadow-md ${btnClass}`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/15 text-base font-black">
                        {tile.shape}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* === INTERACTION MODE B: FILL IN THE BLANK (TYPING) === */}
            {currentQuestion.questionType === 'FILL_BLANK' && (
              <div className="mt-6 space-y-3">
                {currentQuestion.hintVi && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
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
                    placeholder={tText(
                      lang,
                      'Gõ chính xác từ tiếng Anh còn thiếu rồi nhấn Enter...',
                      'Type the exact missing English word and press Enter...',
                    )}
                    className="flex-1 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3.5 text-base font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
                  />
                  {myAnswer === null && (
                    <button
                      type="submit"
                      disabled={!fillInput.trim() || submitting}
                      className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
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
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-black tabular-nums text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {tText(lang, `CHÍNH XÁC! +${myPoints} pts`, `CORRECT! +${myPoints} pts`)}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-black text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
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
                        {tText(lang, `Đối thủ vòng này: +${oppPoints} pts`, `Opponent this round: +${oppPoints} pts`)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>
                          {tText(lang, 'Đang chờ đối thủ hoàn thành vòng này...', 'Waiting for opponent to finish...')}
                        </span>
                      </span>
                    )}
                  </div>

                  {currentRoundIdx + 1 < activeMatch.totalRounds && bothAnsweredThisRound && (
                    <button
                      type="button"
                      onClick={() => setCurrentRoundIdx((i) => i + 1)}
                      className="btn-tactile rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-500"
                    >
                      {tText(lang, 'Sang câu tiếp theo →', 'Next Round →')}
                    </button>
                  )}
                </div>

                {currentQuestion.acceptedAnswers && (
                  <div className="mt-3 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    {tText(lang, 'Từ vựng chuẩn:', 'Accepted Answer:')}{' '}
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
  // RENDER 4: DEFAULT PVP 1v1 ARENA LOBBY (100% BILINGUAL & ZERO TEXT CLIPPING)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Hero PvP Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold tracking-wide uppercase">
              <Swords className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>LEXIARENA 1 VS 1 ACADEMIC DUEL</span>
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              {tText(
                lang,
                'Đấu Trường Đối Kháng 1 vs 1: Chuyên Sâu Listening & Writing',
                '1 vs 1 IELTS Arena: Listening & Writing Mastery',
              )}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100">
              {tText(
                lang,
                'Thi đấu tốc độ qua Trắc nghiệm 4 ô màu và Nghe/Viết điền từ học thuật vào chỗ trống. Chơi ngay với AI Rival không cần tài khoản, hoặc đăng nhập để mở phòng PIN 2 người & leo hạng ELO!',
                'Compete head-to-head in speed 4-choice MCQ and precision Listening/Writing fill-in-the-blank rounds. Practice instantly vs AI Rival with no login required, or sign in for 2-player PIN rooms & ranked ELO!',
              )}
            </p>
          </div>

          {/* Player ELO Card */}
          <div className="min-w-[230px] rounded-3xl bg-white/15 p-5 backdrop-blur-md">
            {authUser ? (
              <>
                <div className="flex items-center gap-2.5">
                  <AvatarBadge avatar={authUser.avatarEmoji} size="md" />
                  <div>
                    <div className="text-sm font-extrabold">{authUser.fullName}</div>
                    <div className="text-[11px] text-indigo-200">@{authUser.username}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-indigo-200">ELO Rating</div>
                    <div className="text-3xl font-black tabular-nums text-amber-300">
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
              <div className="space-y-2.5 text-center">
                <div className="text-xs font-bold text-indigo-100">
                  {tText(
                    lang,
                    'Bạn có thể Đấu thử với AI Rival ngay bên dưới, hoặc đăng nhập để đua hạng ELO!',
                    'Play vs AI Rival instantly below, or sign in to track Ranked ELO & host PIN rooms!',
                  )}
                </div>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="btn-tactile w-full rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  {tText(lang, 'Đăng nhập / Đăng ký', 'Sign In / Register')}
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

      {/* Match Configuration & Launch Modes */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Skill & Band Config + Spacious Unclipped Controls */}
        <div className="card-elevated space-y-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-indigo-500" aria-hidden="true" />
            <span>
              {tText(lang, '1. Chọn Kỹ năng Trọng tâm & Cấu hình Trận đấu', '1. Select Focus Skill & Match Settings')}
            </span>
          </h2>

          {/* Skill Focus Selector (100% Bilingual VI / EN) */}
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  id: 'MIXED' as const,
                  icon: Swords,
                  titleVi: 'Tổng hợp Toàn diện',
                  titleEn: 'Balanced Mixed',
                  descVi: 'Kết hợp cả Listening & Writing (Trắc nghiệm + Điền từ)',
                  descEn: 'Both Listening & Writing (Speed MCQ + Fill-in-Blank)',
                },
                {
                  id: 'LISTENING' as const,
                  icon: Headphones,
                  titleVi: 'Chuyên sâu Listening',
                  titleEn: 'Listening Focus',
                  descVi: 'Nghe chép chính tả & Phá bẫy đổi ý Distractors',
                  descEn: 'Audio spelling dictation & self-correction distractors',
                },
                {
                  id: 'WRITING' as const,
                  icon: PenTool,
                  titleVi: 'Chuyên sâu Writing',
                  titleEn: 'Writing Focus',
                  descVi: 'Collocations học thuật, Paraphrase & Đảo ngữ 9.0',
                  descEn: 'Academic collocations, paraphrasing & Band 9.0 inversion',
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
                      ? 'border-indigo-500 bg-indigo-50/80 ring-2 ring-indigo-500/25 dark:bg-indigo-500/15'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    {tText(lang, m.titleVi, m.titleEn)}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {tText(lang, m.descVi, m.descEn)}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Band, Rounds & AI Rival Selects — Generous Padding & Concise Unclipped Labels */}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mức Band đề thi', 'IELTS Band Pool')}
              </label>
              <select
                value={bandFilter}
                onChange={(e) => setBandFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-8 pl-3 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ALL">{tText(lang, 'Mọi Band (4.5 – 9.0+)', 'All Bands (4.5 – 9.0+)')}</option>
                <option value="4.5-5.5">{tText(lang, 'Nền tảng (4.5 – 5.5)', 'Foundation (4.5 – 5.5)')}</option>
                <option value="6.0-6.5">{tText(lang, 'Trọng tâm (6.0 – 6.5)', 'Academic Core (6.0 – 6.5)')}</option>
                <option value="7.0-7.5">{tText(lang, 'Nâng cao (7.0 – 7.5)', 'Advanced (7.0 – 7.5)')}</option>
                <option value="8.0-9.0+">{tText(lang, 'Tinh thông (8.0 – 9.0+)', 'Mastery (8.0 – 9.0+)')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Số vòng đấu', 'Number of Rounds')}
              </label>
              <select
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-8 pl-3 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={4}>{tText(lang, '4 câu (Chớp nhoáng)', '4 Rounds (Blitz)')}</option>
                <option value={6}>{tText(lang, '6 câu (Tiêu chuẩn)', '6 Rounds (Standard)')}</option>
                <option value={8}>{tText(lang, '8 câu (Chuyên sâu)', '8 Rounds (Extended)')}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Cấp độ Đối thủ AI', 'AI Rival Tier')}
              </label>
              <select
                value={botTier}
                onChange={(e) => setBotTier(e.target.value as 'BAND_65' | 'BAND_75' | 'BAND_90')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-8 pl-3 text-xs font-extrabold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="BAND_65">{tText(lang, 'Mochi (Band 6.5)', 'Mochi (Band 6.5)')}</option>
                <option value="BAND_75">{tText(lang, 'Học giả (Band 7.5)', 'Scholar (Band 7.5)')}</option>
                <option value="BAND_90">{tText(lang, 'Kiện tướng (Band 9.0)', 'Grandmaster (Band 9.0)')}</option>
              </select>
            </div>
          </div>

          {/* Spacious 2-Tier Launch Buttons — Zero Cramped Multi-Line Wrapping */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={startingMatch}
              onClick={() => void startMatch({ vsBot: true })}
              className="btn-tactile flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3.5 text-sm font-black text-white shadow-md hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {authUser
                  ? tText(lang, 'Đấu Ngay 1v1 với Đối thủ AI (Tính điểm ELO)', 'Instant 1v1 vs AI Rival (Ranked ELO)')
                  : tText(
                      lang,
                      'Đấu Ngay 1v1 với Đối thủ AI (Chơi thử ngay • Không cần đăng nhập)',
                      'Play 1v1 vs AI Rival Now (Instant Practice • No Login Needed)',
                    )}
              </span>
            </button>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={startingMatch}
                onClick={() => void startMatch({ vsBot: false, quickMatchmaking: false })}
                className="btn-tactile flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-xs font-black text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tText(lang, 'Tạo Phòng Mã PIN (2 Người)', 'Create 2-Player PIN Room')}</span>
              </button>

              <button
                type="button"
                disabled={startingMatch}
                onClick={() => void startMatch({ vsBot: false, quickMatchmaking: true })}
                className="btn-tactile flex items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-black text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tText(lang, 'Ghép Trận Nhanh Trực Tuyến', 'Quick Online Matchmaking')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Join Room by PIN */}
        <div className="card-elevated flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, '2. Nhập Mã PIN Vào Phòng Bạn Bè', '2. Join a Friend’s Room PIN')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Nhập mã PIN 6 chữ số do chủ phòng chia sẻ để vào so tài Listening & Writing trực tiếp!',
                'Enter the 6-digit Room PIN shared by Player 1 to jump into a live head-to-head match!',
              )}
            </p>

            <form onSubmit={handleJoinPin} className="mt-5 space-y-3">
              <input
                type="text"
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={tText(lang, 'VD: 482910', 'e.g. 482910')}
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3 text-center font-mono text-xl font-black tracking-[0.2em] tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
              />
              <button
                type="submit"
                className="btn-tactile w-full rounded-2xl bg-slate-900 py-3.5 text-xs font-black text-white hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              >
                {tText(lang, 'Vào Phòng Đối Kháng →', 'Join 1v1 Room →')}
              </button>
            </form>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              <Shield className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
              <span>{tText(lang, 'Cơ chế tính điểm Tốc độ + ELO:', 'Speed Scoring & ELO System:')}</span>
            </div>
            <p className="mt-1">
              {tText(
                lang,
                'Trả lời đúng càng nhanh nhận tối đa 1.000 pts/câu + thưởng chuỗi Combo +200 pts. Thắng trận xếp hạng cộng +12 → +32 ELO & quà vườn Mochi!',
                'Faster accurate answers earn up to 1,000 pts/round + up to +200 pts Combo bonus. Ranked wins award +12 to +32 ELO & Mochi Garden drops!',
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Recent PvP Match History */}
      {authUser && history.length > 0 && (
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-indigo-500" aria-hidden="true" />
            <span>{tText(lang, 'Lịch sử Đấu Trường 1v1 Gần Đây', 'Recent 1v1 Match History')}</span>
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
                  className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div>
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
                      <span className="text-slate-500">• {m.mode}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                      vs {opN}
                    </div>
                    <div className="text-[11px] tabular-nums text-slate-400">PIN: {m.roomPin}</div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      {myS} – {opS}
                    </div>
                    {m.status === 'FINISHED' && (
                      <div
                        className={`text-xs font-extrabold ${
                          delta >= 0 ? 'text-emerald-600' : 'text-rose-500'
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
