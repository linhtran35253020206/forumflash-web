import confetti from 'canvas-confetti'
import {
  CheckCircle2,
  Copy,
  Flame,
  Headphones,
  History,
  KeyRound,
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
import type { AuthUser, Language, PvpMatchView, PvpQuestionView } from '../types'
import {
  apiCreatePvpMatch,
  apiGetPvpHistory,
  apiGetPvpMatch,
  apiJoinPvpByPin,
  apiStartPvpBot,
  apiSubmitPvpAnswer,
} from '../utils/api'
import { speakText } from '../utils/speech'

interface PvpArenaViewProps {
  lang: Language
  accentVoice: 'en-US' | 'en-GB'
  authUser: AuthUser | null
  initialBandFilter?: string | null
  onRequireAuth: () => void
  onRefreshUser: () => void
}

const KAHOOT_TILES = [
  {
    shape: '▲',
    bg: 'bg-rose-500 hover:bg-rose-600 border-rose-600 text-white shadow-rose-500/20',
    dim: 'bg-rose-500/25 border-rose-400/30 text-rose-800 dark:text-rose-200',
  },
  {
    shape: '◆',
    bg: 'bg-sky-500 hover:bg-sky-600 border-sky-600 text-white shadow-sky-500/20',
    dim: 'bg-sky-500/25 border-sky-400/30 text-sky-800 dark:text-sky-200',
  },
  {
    shape: '●',
    bg: 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white shadow-amber-500/20',
    dim: 'bg-amber-500/25 border-amber-400/30 text-amber-900 dark:text-amber-200',
  },
  {
    shape: '■',
    bg: 'bg-emerald-500 hover:bg-emerald-600 border-emerald-600 text-white shadow-emerald-500/20',
    dim: 'bg-emerald-500/25 border-emerald-400/30 text-emerald-900 dark:text-emerald-200',
  },
]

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

  // Adaptive visibility-aware polling with in-flight deduplication (scales cleanly to 100+ concurrent players)
  useEffect(() => {
    if (!activeMatch) return
    if (activeMatch.status === 'FINISHED' || activeMatch.status === 'CANCELLED') return

    const shouldPoll =
      activeMatch.status === 'WAITING' || (!activeMatch.vsBot && activeMatch.status === 'IN_PROGRESS')
    if (!shouldPoll) return

    const intervalMs = activeMatch.status === 'WAITING' ? 2000 : 1400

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
        setErrorMsg(err instanceof Error ? err.message : 'Lỗi gửi đáp án')
      } finally {
        setSubmitting(false)
      }
    },
    [activeMatch, currentQuestion, currentRoundIdx, myAnswer, submitting, onRefreshUser, loadHistory],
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
        handleLockAnswer('__TIMEOUT__')
      }
    }, 250)

    return () => window.clearInterval(iv)
  }, [activeMatch, currentQuestion, myAnswer, handleLockAnswer])

  // Victory Confetti on Match Finish
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'FINISHED' || !authUser) return
    if (celebratedMatchRef.current === activeMatch.id) return
    celebratedMatchRef.current = activeMatch.id
    if (activeMatch.winnerUserId === authUser.id) {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } })
    }
  }, [activeMatch, authUser])

  const parsedOptions: string[] = useMemo(() => {
    if (!currentQuestion?.optionsJson) return []
    try {
      return JSON.parse(currentQuestion.optionsJson) as string[]
    } catch {
      return []
    }
  }, [currentQuestion?.optionsJson])

  // =========================================================================
  // START / JOIN ACTIONS
  // =========================================================================
  const startMatch = async (opts: { vsBot: boolean; quickMatchmaking?: boolean }) => {
    if (!authUser) {
      onRequireAuth()
      return
    }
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
      setErrorMsg(err instanceof Error ? err.message : 'Không thể khởi tạo trận đấu')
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
      setErrorMsg(err instanceof Error ? err.message : 'Không thể vào phòng PIN')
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
            <Users className="h-4 w-4" />
            {tText(lang, 'Phòng Chờ Đấu Trường Kahoot 1 vs 1', '1v1 Kahoot Duel Lobby')}
          </div>

          <p className="mt-4 text-sm text-indigo-100">
            {tText(
              lang,
              'Gửi mã PIN 6 số này cho bạn bè (hoặc mở tab ẩn danh đăng nhập tài khoản thứ 2) để bắt đầu đối kháng thời gian thực:',
              'Share this 6-digit PIN with your opponent to start the live 1v1 battle:',
            )}
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-3xl bg-white px-7 py-4 text-slate-900 shadow-lg">
            <span className="font-mono text-4xl font-black tracking-[0.22em] text-indigo-700 sm:text-5xl">
              {activeMatch.roomPin}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(activeMatch.roomPin)
                setCopiedPin(true)
                setTimeout(() => setCopiedPin(false), 2000)
              }}
              className="rounded-2xl bg-indigo-50 p-2.5 text-indigo-700 hover:bg-indigo-100"
              title="Copy PIN"
            >
              <Copy className="h-5 w-5" />
            </button>
          </div>
          {copiedPin && (
            <div className="mt-2 text-xs font-bold text-emerald-300">
              ✓ {tText(lang, 'Đã sao chép mã PIN!', 'PIN copied!')}
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-4 text-sm font-bold">
            <div className="rounded-2xl bg-white/15 px-4 py-2.5">
              {activeMatch.player1Avatar} {activeMatch.player1Name} ({activeMatch.player1EloBefore} ELO)
            </div>
            <span className="text-lg font-black text-amber-300">VS</span>
            <div className="flex items-center gap-2 rounded-2xl border border-dashed border-white/40 bg-white/10 px-4 py-2.5 text-indigo-100">
              <RefreshCw className="h-4 w-4 animate-spin" />
              {tText(lang, 'Đang chờ đối thủ...', 'Waiting for player 2...')}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={async () => {
                const started = await apiStartPvpBot(activeMatch.id, botTier)
                setActiveMatch(started)
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300"
            >
              <Zap className="h-4 w-4" />
              {tText(lang, 'Không muốn chờ? Đấu ngay với AI Rival!', 'Start Immediately vs AI Rival!')}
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
    const oppName = (isP1 ? activeMatch.player2Name : activeMatch.player1Name) ?? 'Đối thủ'
    const oppAvatar = (isP1 ? activeMatch.player2Avatar : activeMatch.player1Avatar) ?? '🤖'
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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/20 text-3xl shadow-inner">
            {isWin ? '🏆' : isDraw ? '🤝' : '⚔️'}
          </div>
          <h2 className="mt-3 text-2xl font-black sm:text-3xl">
            {isWin
              ? tText(lang, 'CHIẾN THẮNG ÁP ĐẢO!', 'VICTORY IN THE ARENA!')
              : isDraw
                ? tText(lang, 'TRẬN ĐẤU HÒA KỊCH TÍNH!', 'INTENSE DRAW!')
                : tText(lang, 'TRẬN ĐẤU ĐẦY NỖ LỰC!', 'WELL FOUGHT MATCH!')}
          </h2>
          <p className="mt-1 text-sm opacity-90">
            {tText(lang, ' Biến động xếp hạng SQL Server:', 'SQL Server ELO Rating Change:')}{' '}
            <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-extrabold">
              {myEloDelta >= 0 ? `+${myEloDelta}` : myEloDelta} ELO
            </span>
          </p>

          <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-xs">
              <div className="text-2xl">{isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar}</div>
              <div className="mt-1 text-sm font-extrabold">
                {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
              </div>
              <div className="mt-1 text-3xl font-black text-amber-300">{myFinalScore}</div>
              <div className="text-xs opacity-85">
                {myCorrectCount}/{activeMatch.totalRounds} {tText(lang, 'câu đúng', 'correct')}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <div className="text-2xl">{oppAvatar}</div>
              <div className="mt-1 text-sm font-extrabold">{oppName}</div>
              <div className="mt-1 text-3xl font-black">{oppFinalScore}</div>
              <div className="text-xs opacity-85">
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
              className="rounded-2xl bg-white px-6 py-3 text-xs font-black text-slate-900 shadow-md hover:bg-slate-100"
            >
              {tText(lang, 'Quay về Sảnh Đấu Trường', 'Back to PvP Lobby')}
            </button>
          </div>
        </div>

        {/* Detailed Question-by-Question Listening & Writing Review */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            📚 {tText(lang, 'Giải chi tiết Listening & Writing sau trận đấu', 'Post-Match Listening & Writing Breakdown')}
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
                        className={`rounded-lg px-2 py-0.5 ${
                          q.skill === 'LISTENING'
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                        }`}
                      >
                        {q.skill === 'LISTENING' ? '🎧 LISTENING' : '✍️ WRITING'} • Band {q.bandLevel}
                      </span>
                      <span className="text-slate-500">#{idx + 1}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                        ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {ok ? 'Chính xác' : 'Cần ôn lại'}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{q.questionText}</p>
                  {q.audioScript && (
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-sky-700 dark:text-sky-300">
                      <button
                        type="button"
                        onClick={() => playListeningAudio(q.audioScript!, accentVoice)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2 py-1 font-bold hover:bg-sky-200 dark:bg-sky-500/20"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Nghe lại
                      </button>
                      <span className="italic">Transcript: “{q.audioScript}”</span>
                    </div>
                  )}
                  <div className="mt-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    ✓ Đáp án chuẩn: {rightLabel}
                  </div>
                  {q.explanationVi && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">💡 {q.explanationVi}</p>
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
  // RENDER 3: LIVE IN-PROGRESS KAHOOT 1v1 BATTLE ARENA
  // =========================================================================
  if (activeMatch && activeMatch.status === 'IN_PROGRESS' && currentQuestion) {
    const myLiveScore = isP1 ? activeMatch.player1Score : activeMatch.player2Score
    const oppLiveScore = isP1 ? activeMatch.player2Score : activeMatch.player1Score
    const oppName = (isP1 ? activeMatch.player2Name : activeMatch.player1Name) ?? 'Opponent'
    const oppAvatar = (isP1 ? activeMatch.player2Avatar : activeMatch.player1Avatar) ?? '🤖'
    const bothAnsweredThisRound = myAnswer !== null && oppAnswer !== null
    const timePct = Math.round((timeLeft / Math.max(1, currentQuestion.timeLimitSec)) * 100)

    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Top Live 1v1 Scoreboard */}
        <div className="grid grid-cols-12 items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="col-span-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-xl dark:bg-emerald-500/20">
              {isP1 ? activeMatch.player1Avatar : activeMatch.player2Avatar}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-500">
                {isP1 ? activeMatch.player1Name : activeMatch.player2Name} ({tText(lang, 'Bạn', 'You')})
              </div>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {myLiveScore} <span className="text-xs font-bold">pts</span>
              </div>
            </div>
          </div>

          <div className="col-span-2 text-center">
            <div className="inline-flex flex-col items-center rounded-2xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">
                {tText(lang, 'Vòng', 'Round')}
              </span>
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {currentRoundIdx + 1}/{activeMatch.totalRounds}
              </span>
            </div>
          </div>

          <div className="col-span-5 flex items-center justify-end gap-3 text-right">
            <div className="min-w-0">
              <div className="flex items-center justify-end gap-1.5 truncate text-xs font-bold text-slate-500">
                {oppAnswer !== null && (
                  <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    ⚡ Đã chốt
                  </span>
                )}
                <span className="truncate">{oppName}</span>
              </div>
              <div className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                {oppLiveScore} <span className="text-xs font-bold">pts</span>
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-xl dark:bg-indigo-500/20">
              {oppAvatar}
            </div>
          </div>
        </div>

        {/* Question Card + Timer Bar */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
          {/* Dynamic Timer Bar */}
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
                    <Headphones className="h-3.5 w-3.5" />
                  ) : (
                    <PenTool className="h-3.5 w-3.5" />
                  )}
                  {currentQuestion.skill} • Band {currentQuestion.bandLevel}
                </span>
                <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {currentQuestion.questionType === 'MCQ'
                    ? tText(lang, 'Trắc nghiệm tốc độ Kahoot', 'Kahoot Speed Multiple Choice')
                    : tText(lang, 'Điền từ chính xác vào chỗ trống', 'Precision Fill-in-the-Blank')}
                </span>
              </div>

              {myAnswer === null && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 font-mono text-sm font-black ${
                    timeLeft <= 5
                      ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-white'
                  }`}
                >
                  <Timer className="h-4 w-4" />
                  {timeLeft}s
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
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-sky-500"
                >
                  <Volume2 className="h-4 w-4" />
                  {tText(lang, 'Phát lại băng ghi âm (1.0x)', 'Replay Recording (1.0x)')}
                </button>
                <button
                  type="button"
                  onClick={() => playListeningAudio(currentQuestion.audioScript!, accentVoice, 0.76)}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-white px-3.5 py-2.5 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-slate-900 dark:text-sky-200"
                >
                  🐢 {tText(lang, 'Nghe chậm rõ âm (0.8x)', 'Slow Audio (0.8x)')}
                </button>
                <span className="text-xs text-sky-700 dark:text-sky-300">
                  {tText(
                    lang,
                    'Lắng nghe kỹ ngữ cảnh & từ khóa IELTS trước khi chốt!',
                    'Listen carefully for IELTS keywords & distractors!',
                  )}
                </span>
              </div>
            )}

            {/* Main Question Stem */}
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 text-base font-extrabold leading-relaxed text-slate-900 dark:bg-slate-800/70 dark:text-white sm:text-lg">
              {currentQuestion.questionText}
            </div>

            {/* === INTERACTION MODE A: KAHOOT 4-TILE MCQ === */}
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
                      onClick={() => handleLockAnswer(String(idx))}
                      className={`flex min-h-[78px] items-center gap-3.5 rounded-2xl border-b-4 px-5 py-4 text-left text-sm font-extrabold shadow-md transition active:translate-y-0.5 ${btnClass}`}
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
                    💡 {tText(lang, 'Gợi ý từ loại & nghĩa:', 'Hint:')} {currentQuestion.hintVi}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (fillInput.trim()) handleLockAnswer(fillInput.trim())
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
                    className="flex-1 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3.5 text-base font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  {myAnswer === null && (
                    <button
                      type="submit"
                      disabled={!fillInput.trim() || submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {tText(lang, 'Chốt Đáp Án', 'Lock In')}
                    </button>
                  )}
                </form>
              </div>
            )}

            {/* === POST-ROUND FEEDBACK & NEXT ROUND BUTTON === */}
            {myAnswer !== null && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {myCorrect ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        CHÍNH XÁC! +{myPoints} pts 🔥
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-black text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                        <XCircle className="h-4 w-4" />
                        {myAnswer === '__TIMEOUT__' ? 'HẾT GIỜ (+0 pts)' : 'CHƯA CHÍNH XÁC (+0 pts)'}
                      </span>
                    )}

                    {bothAnsweredThisRound ? (
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        Đối thủ vòng này: +{oppPoints} pts
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        Đang chờ đối thủ hoàn thành vòng này...
                      </span>
                    )}
                  </div>

                  {currentRoundIdx + 1 < activeMatch.totalRounds && bothAnsweredThisRound && (
                    <button
                      type="button"
                      onClick={() => setCurrentRoundIdx((i) => i + 1)}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-500"
                    >
                      {tText(lang, 'Sang Câu Tiếp Theo →', 'Next Round →')}
                    </button>
                  )}
                </div>

                {currentQuestion.acceptedAnswers && (
                  <div className="mt-3 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    ✓ Từ vựng chuẩn: {currentQuestion.acceptedAnswers.split('|').join(' / ')}
                  </div>
                )}
                {currentQuestion.audioScript && (
                  <div className="mt-1.5 text-xs italic text-sky-700 dark:text-sky-300">
                    🎧 Transcript: “{currentQuestion.audioScript}”
                  </div>
                )}
                {currentQuestion.explanationVi && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    💡 {currentQuestion.explanationVi}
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
  // RENDER 4: DEFAULT PVP 1v1 ARENA LOBBY
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Hero PvP Banner */}
      <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold">
              <Swords className="h-4 w-4 text-amber-300" />
              <span>KAHOOT-STYLE 1 VS 1 IELTS ARENA</span>
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              {tText(
                lang,
                'Đấu Trường Đối Kháng 1 vs 1: Chuyên Sâu Listening & Writing',
                '1 vs 1 IELTS Arena: Listening & Writing Mastery',
              )}
            </h1>
            <p className="mt-2 text-sm text-indigo-100">
              {tText(
                lang,
                'Thi đấu tốc độ thời gian thực qua Trắc nghiệm 4 ô màu Kahoot và Nghe/Viết điền từ học thuật vào chỗ trống. Thắng trận để leo hạng ELO từ Bronze lên Challenger 9.0!',
                'Compete head-to-head in Kahoot multiple-choice and precision Listening/Writing fill-in-the-blank rounds to climb the SQL Server ELO leaderboard!',
              )}
            </p>
          </div>

          {/* Player ELO Card */}
          <div className="min-w-[220px] rounded-3xl bg-white/15 p-5 backdrop-blur-md">
            {authUser ? (
              <>
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{authUser.avatarEmoji}</span>
                  <div>
                    <div className="text-sm font-extrabold">{authUser.fullName}</div>
                    <div className="text-[11px] text-indigo-200">@{authUser.username}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-indigo-200">ELO Rating</div>
                    <div className="text-3xl font-black text-amber-300">{authUser.eloRating}</div>
                  </div>
                  <div className="text-right text-xs font-bold">
                    <div className="text-emerald-300">{authUser.pvpWins} Thắng</div>
                    <div className="text-indigo-200">{authUser.pvpLosses} Thua</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-2.5 text-center">
                <div className="text-xs font-bold text-indigo-100">
                  {tText(
                    lang,
                    'Đăng nhập tài khoản SQL Server để lưu điểm ELO & đấu 1v1!',
                    'Sign in to track ELO and enter 1v1 battles!',
                  )}
                </div>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="w-full rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  {tText(lang, 'Đăng nhập / Đăng ký ngay', 'Sign In / Register')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Match Configuration & 3 Launch Modes */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Skill & Band Config + Launch Buttons */}
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            {tText(lang, '1. Chọn Kỹ năng Trọng tâm & Mức Band IELTS', '1. Select Focus Skill & IELTS Band')}
          </h2>

          {/* Skill Focus Selector */}
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  id: 'MIXED',
                  icon: Swords,
                  titleVi: 'Tổng hợp Toàn diện',
                  descVi: 'Kết hợp cả Listening & Writing (Trắc nghiệm + Điền từ)',
                },
                {
                  id: 'LISTENING',
                  icon: Headphones,
                  titleVi: 'Chuyên sâu Listening',
                  descVi: 'Nghe chép chính tả Dictation & Phá bẫy đổi ý Distractors',
                },
                {
                  id: 'WRITING',
                  icon: PenTool,
                  titleVi: 'Chuyên sâu Writing',
                  descVi: 'Collocations học thuật, Paraphrase Huy Forum & Đảo ngữ 9.0',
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
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-50/80 ring-2 ring-indigo-500/25 dark:bg-indigo-500/15'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                  />
                  <div className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    {m.titleVi}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {m.descVi}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Band & Rounds */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mức độ Band đề thi', 'IELTS Band Pool')}
              </label>
              <select
                value={bandFilter}
                onChange={(e) => setBandFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ALL">Tất cả Band (4.5 → 9.0+)</option>
                <option value="4.5-5.5">IELTS Foundation (4.5 – 5.5)</option>
                <option value="6.0-6.5">IELTS Core (6.0 – 6.5)</option>
                <option value="7.0-7.5">Huy Forum Advanced (7.0 – 7.5)</option>
                <option value="8.0-9.0+">IELTS Mastery (8.0 – 9.0+)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Số vòng đối kháng', 'Number of Rounds')}
              </label>
              <select
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value={4}>4 câu (Đấu chớp nhoáng 1 phút)</option>
                <option value={6}>6 câu (Tiêu chuẩn Kahoot 1v1)</option>
                <option value={8}>8 câu (Đại chiến Học thuật)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Hạng Đối thủ AI (khi đấu máy)', 'AI Rival Strength')}
              </label>
              <select
                value={botTier}
                onChange={(e) => setBotTier(e.target.value as 'BAND_65' | 'BAND_75' | 'BAND_90')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="BAND_65">🍡 Mochi Challenger (Band 6.5)</option>
                <option value="BAND_75">🦉 Cao thủ Học thuật (Band 7.5)</option>
                <option value="BAND_90">🦅 Học giả ForumFlash (Band 9.0)</option>
              </select>
            </div>
          </div>

          {/* Launch Buttons */}
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => startMatch({ vsBot: true })}
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3.5 text-xs font-black text-white shadow-md hover:from-emerald-500 hover:to-teal-500"
            >
              <Play className="h-4 w-4 fill-current" />
              {tText(lang, 'Đấu Ngay 1v1 vs AI Rival', 'Instant 1v1 vs AI Rival')}
            </button>

            <button
              type="button"
              onClick={() => startMatch({ vsBot: false, quickMatchmaking: false })}
              className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3.5 text-xs font-black text-white shadow-md hover:bg-indigo-500"
            >
              <KeyRound className="h-4 w-4" />
              {tText(lang, 'Tạo Phòng Mã PIN (2 Người)', 'Create PIN Room (2 Players)')}
            </button>

            <button
              type="button"
              onClick={() => startMatch({ vsBot: false, quickMatchmaking: true })}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-4 py-3.5 text-xs font-black text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              <Flame className="h-4 w-4" />
              {tText(lang, 'Ghép Trận Nhanh Online', 'Quick Online Matchmaking')}
            </button>
          </div>
        </div>

        {/* Right: Join Room by Kahoot PIN */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <Trophy className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, '2. Nhập Mã PIN Vào Phòng Bạn Bè', '2. Enter Friend’s Kahoot PIN')}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Nhập mã PIN 6 chữ số do người chơi 1 tạo để bước ngay vào trận so tài Listening & Writing trực tiếp!',
                'Enter the 6-digit Room PIN shared by Player 1 to jump into a live head-to-head match!',
              )}
            </p>

            <form onSubmit={handleJoinPin} className="mt-5 space-y-3">
              <input
                type="text"
                maxLength={8}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="VD: 482910"
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3 text-center font-mono text-xl font-black tracking-[0.2em] text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-slate-900 py-3.5 text-xs font-black text-white hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              >
                {tText(lang, 'Vào Phòng Đối Kháng →', 'Join 1v1 Room →')}
              </button>
            </form>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 text-[11px] text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              <Shield className="h-3.5 w-3.5 text-emerald-500" />
              Cơ chế tính điểm Kahoot + ELO:
            </div>
            <p className="mt-1">
              Trả lời đúng càng nhanh nhận tối đa <strong>1.000 pts/câu</strong> + thưởng chuỗi Combo{' '}
              <strong>+200 pts</strong>. Thắng trận cộng <strong>+12 → +32 ELO</strong> & hạt giống vườn Mochi!
            </p>
          </div>
        </div>
      </div>

      {/* Recent PvP Match History from SQL Server */}
      {authUser && history.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-indigo-500" />
            {tText(lang, 'Lịch sử Đấu Trường 1v1 Gần Đây (SQL Server)', 'Recent 1v1 Match History')}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((m) => {
              const amP1 = m.player1Id === authUser.id
              const myS = amP1 ? m.player1Score : m.player2Score
              const opS = amP1 ? m.player2Score : m.player1Score
              const opN = (amP1 ? m.player2Name : m.player1Name) ?? 'Chờ đối thủ'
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
                        {m.status !== 'FINISHED' ? m.status : won ? 'THẮNG' : myS === opS ? 'HÒA' : 'THUA'}
                      </span>
                      <span className="text-slate-500">• {m.mode}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                      vs {opN}
                    </div>
                    <div className="text-[11px] text-slate-400">PIN: {m.roomPin}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      {myS} - {opS}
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
