import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Laptop,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Swords,
  Terminal,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { KAHOOT_EXAM_DECKS_CATALOG } from '../data/pvpDecksData'
import type { AuthUser, PvpQuestionType, PvpSkill, RoadmapStageDto } from '../types'
import {
  type AdminOverviewData,
  type AdminPvpQuestionRaw,
  type ServerCardRaw,
  type ServerDeckRaw,
  apiAdminCreateCard,
  apiAdminCreateDeck,
  apiAdminCreatePvpQuestion,
  apiAdminDeleteCard,
  apiAdminDeleteDeck,
  apiAdminDeletePvpQuestion,
  apiAdminDeleteUser,
  apiAdminListPvpQuestions,
  apiAdminOverview,
  apiAdminResetPassword,
  apiAdminSetUserRole,
  apiAdminSetUserStatus,
  apiAdminUsers,
  apiLogin,
} from '../utils/api'
import { AvatarBadge, LexiArenaLogo } from './BrandIcons'

interface AdminViewProps {
  authUser: AuthUser | null
  stages: RoadmapStageDto[]
  rawDecks: ServerDeckRaw[]
  rawCards: ServerCardRaw[]
  onAuthenticatedAdmin: (user: AuthUser) => void
  onLogoutAdmin: () => void
  onExitAdminPortal: () => void
  onCurriculumChanged: () => void
}

type AdminSection = 'traffic' | 'overview' | 'users' | 'vocab' | 'pvp'

const PAGE_LABELS: Record<string, string> = {
  roadmap: 'Mạng Nơ-ron Lộ trình 0–9.0+',
  flashcards: 'Kho Từ vựng 3D SRS',
  grammar: 'Chuyên đề Ngữ pháp',
  pvp: 'Đấu trường Cyber PvP ∞',
  leaderboard: 'Bảng xếp hạng ELO',
  garden: 'Khu vườn Mochi',
  stats: 'Tiến độ học tập',
  settings: 'Tài khoản & Hồ sơ Cyber',
  '/admin': 'Trung tâm Chỉ huy (/admin)',
}

const ADMIN_BOOT_LOG = [
  '> establishing encrypted_soc_tunnel [TLS 1.3]…',
  '> verifying clearance_matrix :: ROLE_ADMIN',
  '> telemetry_stream [ap-southeast-1]: STANDBY',
  '> awaiting operator credentials_',
]

function formatPageLabel(path: string): string {
  return PAGE_LABELS[path] ?? path
}

export function AdminView({
  authUser,
  stages,
  rawDecks,
  rawCards,
  onAuthenticatedAdmin,
  onLogoutAdmin,
  onExitAdminPortal,
  onCurriculumChanged,
}: AdminViewProps) {
  const [section, setSection] = useState<AdminSection>('traffic')
  const [overview, setOverview] = useState<AdminOverviewData | null>(null)
  const [users, setUsers] = useState<AuthUser[]>([])
  const [pvpQuestions, setPvpQuestions] = useState<AdminPvpQuestionRaw[]>([])
  const [toast, setToast] = useState<{ msg: string; isErr?: boolean } | null>(null)
  const [loading, setLoading] = useState(false)
  const [userSearch, setUserSearch] = useState('')

  // Dedicated Admin Gate Login State (Zero credential hints or autofill!)
  const [loginId, setLoginId] = useState('')
  const [loginPw, setLoginPw] = useState('')
  const [showAdminPw, setShowAdminPw] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [bootLines, setBootLines] = useState(1)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginErr, setLoginErr] = useState<string | null>(null)

  // Vocab Deck Create State
  const [deckTitleVi, setDeckTitleVi] = useState('')
  const [deckDescVi, setDeckDescVi] = useState('')
  const [deckStageId, setDeckStageId] = useState<number>(stages[0]?.id ?? 1)
  const [deckBand, setDeckBand] = useState('6.0-6.5')
  const [deckLevel, setDeckLevel] = useState('B2')
  const [deckCategory, setDeckCategory] = useState('IELTS Core')

  // Vocab Card Create State
  const [selectedDeckId, setSelectedDeckId] = useState<number>(rawDecks[0]?.id ?? 1)
  const [cardWord, setCardWord] = useState('')
  const [cardPos, setCardPos] = useState('v.')
  const [cardIpa, setCardIpa] = useState('')
  const [cardMeaningVi, setCardMeaningVi] = useState('')
  const [cardExampleEn, setCardExampleEn] = useState('')
  const [cardExampleVi, setCardExampleVi] = useState('')
  const [cardCollocations, setCardCollocations] = useState('')
  const [cardParaphrase, setCardParaphrase] = useState('')

  // PvP Question Create & Filter State
  const [qStageOrder, setQStageOrder] = useState<number>(4)
  const [qDeckCode, setQDeckCode] = useState<string>('s4-vocab-colloc')
  const [qDeckTitleVi, setQDeckTitleVi] = useState<string>(
    'Đề 4.1: Academic Collocations Môi trường & Đô thị',
  )
  const [qSkill, setQSkill] = useState<PvpSkill>('VOCABULARY')
  const [qType, setQType] = useState<PvpQuestionType>('MCQ')
  const [qBand, setQBand] = useState('6.0-6.5')
  const [qPromptVi, setQPromptVi] = useState('')
  const [qText, setQText] = useState('')
  const [qAudio, setQAudio] = useState('')
  const [qOpt0, setQOpt0] = useState('')
  const [qOpt1, setQOpt1] = useState('')
  const [qOpt2, setQOpt2] = useState('')
  const [qOpt3, setQOpt3] = useState('')
  const [qChunksRaw, setQChunksRaw] = useState('')
  const [qCorrectIdx, setQCorrectIdx] = useState(0)
  const [qAccepted, setQAccepted] = useState('')
  const [qHint, setQHint] = useState('')
  const [qExplain, setQExplain] = useState('')
  const [pvpFilterSkill, setPvpFilterSkill] = useState<'ALL' | PvpSkill>('ALL')
  const [pvpFilterStage, setPvpFilterStage] = useState<number | 'ALL'>('ALL')

  useEffect(() => {
    if (authUser && authUser.role === 'ADMIN') return
    const iv = window.setInterval(() => {
      setBootLines((n) => {
        if (n >= ADMIN_BOOT_LOG.length) {
          window.clearInterval(iv)
          return n
        }
        return n + 1
      })
    }, 320)
    return () => window.clearInterval(iv)
  }, [authUser])

  const showNotice = (msg: string, isErr = false) => {
    setToast({ msg, isErr })
    setTimeout(() => setToast(null), 3500)
  }

  const refreshAdminData = useCallback(async () => {
    if (!authUser || authUser.role !== 'ADMIN') return
    setLoading(true)
    try {
      const [ov, us, pq] = await Promise.all([
        apiAdminOverview(),
        apiAdminUsers(),
        apiAdminListPvpQuestions(),
      ])
      setOverview(ov)
      setUsers(us)
      setPvpQuestions(pq)
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Lỗi tải dữ liệu hệ thống', true)
    } finally {
      setLoading(false)
    }
  }, [authUser])

  useEffect(() => {
    void refreshAdminData()
  }, [refreshAdminData])

  // Auto-refresh live traffic every 30s when viewing Traffic Analytics tab
  useEffect(() => {
    if (!authUser || authUser.role !== 'ADMIN' || section !== 'traffic') return
    const timer = window.setInterval(() => {
      if (!document.hidden) void refreshAdminData()
    }, 30000)
    return () => window.clearInterval(timer)
  }, [authUser, section, refreshAdminData])

  useEffect(() => {
    if (rawDecks.length > 0 && !rawDecks.some((d) => d.id === selectedDeckId)) {
      setSelectedDeckId(rawDecks[0].id)
    }
  }, [rawDecks, selectedDeckId])

  const handleAdminGateLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginErr(null)
    setLoginLoading(true)
    try {
      const res = await apiLogin({ identifier: loginId.trim(), password: loginPw })
      if (res.user.role !== 'ADMIN') {
        setLoginErr('Truy cập bị từ chối: Tài khoản này không có quyền Quản trị viên (ROLE_ADMIN).')
        return
      }
      onAuthenticatedAdmin(res.user)
      setLoginPw('')
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : 'Xác thực Quản trị viên thất bại')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleCapsCheck = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'))
    }
  }

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q),
    )
  }, [users, userSearch])

  // =========================================================================
  // STANDALONE CYBER SOC ADMIN AUTHENTICATION GATE (ZERO HINTS / ZERO AUTOFILL)
  // =========================================================================
  if (!authUser || authUser.role !== 'ADMIN') {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#030613] px-4 py-10 text-slate-100">
        {/* Animated Cyber Grid Backdrop */}
        <div
          aria-hidden="true"
          className="animate-grid-pan pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(rgba(34,211,238,0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.11) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl"
        />

        <div className="hud-corners neon-ring relative z-10 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#070c1d]/95 shadow-2xl md:grid-cols-[1fr_1.1fr]">
          {/* LEFT: SOC Security Telemetry Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden border-r border-cyan-400/15 bg-gradient-to-b from-[#09132c] via-[#060c1d] to-[#100b22] p-7 md:flex">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              className="animate-radar-spin pointer-events-none absolute -right-14 -bottom-14 h-64 w-64 text-amber-400/15"
              fill="none"
            >
              <polygon
                points="110,12 195,61 195,159 110,208 25,159 25,61"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <circle cx="110" cy="110" r="56" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="110" cy="110" r="28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
              <line x1="110" y1="110" x2="180" y2="70" stroke="rgba(251,191,36,0.6)" strokeWidth="1.8" />
            </svg>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3.5">
                <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-1.5 shadow-lg shadow-amber-500/15">
                  <LexiArenaLogo size={42} />
                </div>
                <div>
                  <div className="font-hud text-xs font-extrabold tracking-widest text-amber-300 uppercase">
                    LEXIARENA // SOC COMMAND
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-cyan-300">
                    <span className="inline-block h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                    <span>RESTRICTED CLEARANCE :: /ADMIN</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/20 bg-[#030712]/90 p-4">
                <div className="mb-2.5 flex items-center justify-between border-b border-cyan-400/15 pb-2 font-mono text-[11px] text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>soc_guard_gate.sh</span>
                  </span>
                  <span className="text-cyan-400/75">HS256 + RLS</span>
                </div>
                <div className="min-h-[106px] space-y-1.5 font-mono text-xs leading-relaxed">
                  {ADMIN_BOOT_LOG.slice(0, bootLines).map((ln, idx) => (
                    <div
                      key={ln}
                      className={
                        idx === ADMIN_BOOT_LOG.length - 1 ? 'font-bold text-amber-300' : 'text-cyan-200/85'
                      }
                    >
                      {ln}
                      {idx === bootLines - 1 && (
                        <span
                          aria-hidden="true"
                          className="animate-caret-blink ml-1 inline-block h-3.5 w-2 bg-amber-400 align-middle"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-3">
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-cyan-200">
                  <Radio className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Live Visitor Telemetry
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-amber-200">
                  <Server className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Supabase Cloud RLS
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Trung tâm điều hành lưu lượng thời gian thực, kiểm soát quyền tài khoản và quản trị kho học liệu Cloud.
              </p>
            </div>
          </div>

          {/* RIGHT: Admin Credentials Verification Form */}
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-hud text-[10px] font-extrabold tracking-wider text-amber-300 uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CLEARANCE LEVEL :: ROLE_ADMIN</span>
            </div>

            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              XÁC THỰC TRUNG TÂM QUẢN TRỊ
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Cổng giám sát vận hành độc lập. Chỉ tài khoản Quản trị viên được cấp quyền mới có thể truy cập.
            </p>

            {authUser && authUser.role !== 'ADMIN' && (
              <div className="mt-4 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200">
                Phiên hiện tại là học viên <strong>@{authUser.username}</strong> (chưa có quyền{' '}
                <code>ROLE_ADMIN</code>). Vui lòng xác thực bằng tài khoản Quản trị bên dưới.
              </div>
            )}

            {loginErr && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{loginErr}</span>
              </div>
            )}

            <form onSubmit={handleAdminGateLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="soc-admin-id"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  Email hoặc Định danh Quản trị viên
                </label>
                <input
                  id="soc-admin-id"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Nhập định danh quản trị..."
                  className="cyber-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="soc-admin-pw"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  Khóa Mật khẩu Quản trị
                </label>
                <div className="relative">
                  <input
                    id="soc-admin-pw"
                    type={showAdminPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPw}
                    onChange={(e) => setLoginPw(e.target.value)}
                    onKeyUp={handleCapsCheck}
                    onKeyDown={handleCapsCheck}
                    placeholder="••••••••••••"
                    className="cyber-input min-h-[46px] w-full rounded-xl py-2.5 pr-12 pl-3.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPw((v) => !v)}
                    aria-label={showAdminPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute top-0 right-0 flex min-h-[46px] min-w-[46px] items-center justify-center text-slate-400 hover:text-cyan-300"
                  >
                    {showAdminPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {capsLockOn && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Cảnh báo: Phím Caps Lock đang bật</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="btn-neon flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>ĐANG XÁC MINH QUYỀN ADMIN…</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>MỞ KHÓA TRUNG TÂM CHỈ HUY</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-cyan-400/15 pt-4 text-center">
              <button
                type="button"
                onClick={onExitAdminPortal}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-slate-400 transition hover:text-cyan-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quay về Giao diện Học viên LexiArena</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // AUTHENTICATED ADMIN HANDLERS
  // =========================================================================
  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!deckTitleVi.trim()) return
    try {
      const created = await apiAdminCreateDeck({
        titleVi: deckTitleVi.trim(),
        titleEn: deckTitleVi.trim(),
        descriptionVi:
          deckDescVi.trim() || 'Bộ từ vựng IELTS biên soạn bởi đội ngũ học thuật LexiArena',
        descriptionEn: deckDescVi.trim() || 'IELTS Vocabulary Deck curated by LexiArena',
        stageId: deckStageId,
        bandRange: deckBand,
        level: deckLevel,
        category: deckCategory,
        color: 'emerald',
      })
      setDeckTitleVi('')
      setDeckDescVi('')
      setSelectedDeckId(created.id)
      onCurriculumChanged()
      void refreshAdminData()
      showNotice('Đã thêm bộ chủ đề từ vựng mới thành công!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể tạo bộ từ', true)
    }
  }

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardWord.trim() || !cardMeaningVi.trim()) return
    try {
      const deck = rawDecks.find((d) => d.id === selectedDeckId)
      await apiAdminCreateCard({
        deckId: selectedDeckId,
        word: cardWord.trim(),
        pos: cardPos.trim() || 'n.',
        ipa: cardIpa.trim() || '/.../',
        meaningVi: cardMeaningVi.trim(),
        meaningEn: cardMeaningVi.trim(),
        exampleEn: cardExampleEn.trim() || `Example sentence using ${cardWord.trim()}.`,
        exampleVi: cardExampleVi.trim() || cardMeaningVi.trim(),
        collocations: cardCollocations.trim() || null,
        paraphraseChain: cardParaphrase.trim() || null,
        level: deck?.level ?? 'B2',
        bandTag: `Band ${deck?.bandRange ?? '6.5+'}`,
      })
      setCardWord('')
      setCardIpa('')
      setCardMeaningVi('')
      setCardExampleEn('')
      setCardExampleVi('')
      setCardCollocations('')
      setCardParaphrase('')
      onCurriculumChanged()
      void refreshAdminData()
      showNotice('Đã lưu thẻ từ vựng mới lên hệ thống!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể lưu thẻ từ', true)
    }
  }

  const handleCreatePvpQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!qPromptVi.trim() || !qText.trim()) return
    try {
      let optionsJson: string | null = null
      let correctOptionIndex = -1
      let acceptedAnswers: string | null = null
      let timeLimitSec = 22

      if (qType === 'MCQ') {
        optionsJson = JSON.stringify([qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()])
        correctOptionIndex = qCorrectIdx
        timeLimitSec = 20
      } else if (qType === 'TRUE_FALSE') {
        optionsJson = JSON.stringify(['Đúng (Accurate)', 'Sai (Incorrect)'])
        correctOptionIndex = qCorrectIdx === 1 ? 1 : 0
        timeLimitSec = 16
      } else if (qType === 'SENTENCE_ORDER') {
        const chunks = qChunksRaw
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean)
        if (chunks.length < 3) {
          showNotice('Dạng Ghép câu cần nhập ít nhất 3 cụm từ ngăn cách bởi dấu |', true)
          return
        }
        const scrambled = [...chunks].reverse()
        optionsJson = JSON.stringify(scrambled)
        acceptedAnswers = chunks.join(' ')
        timeLimitSec = 28
      } else {
        acceptedAnswers = qAccepted.trim()
        timeLimitSec = 24
      }

      await apiAdminCreatePvpQuestion({
        stageOrder: qStageOrder,
        deckCode: qDeckCode.trim() || 'custom-admin-pack',
        deckTitleVi: qDeckTitleVi.trim() || 'Đề bổ sung bởi Hội đồng Học thuật',
        deckTitleEn: qDeckTitleVi.trim() || 'Academic Council Custom Pack',
        skill: qSkill,
        questionType: qType,
        bandLevel: qBand,
        promptVi: qPromptVi.trim(),
        questionText: qText.trim(),
        audioScript: qSkill === 'LISTENING' ? qAudio.trim() || qText.trim() : null,
        optionsJson,
        correctOptionIndex,
        acceptedAnswers,
        hintVi: qHint.trim() || null,
        explanationVi:
          qExplain.trim() || 'Giải thích học thuật bởi hội đồng chuyên môn LexiArena.',
        timeLimitSec,
        basePoints: qType === 'SENTENCE_ORDER' ? 1100 : 1000,
      })
      setQPromptVi('')
      setQText('')
      setQAudio('')
      setQAccepted('')
      setQChunksRaw('')
      setQHint('')
      setQExplain('')
      void refreshAdminData()
      showNotice('Đã thêm câu hỏi Kahoot 1v1 mới vào nguồn Lò Rèn Đề Vô Hạn!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể thêm câu hỏi PvP', true)
    }
  }

  const cardsInSelectedDeck = rawCards.filter((c) => c.deckId === selectedDeckId)
  const traffic = overview?.traffic
  const maxDailyPv = Math.max(10, ...(traffic?.dailyTraffic.map((d) => d.pageviews) ?? [10]))
  const totalTopViews = Math.max(1, (traffic?.topPages ?? []).reduce((a, p) => a + p.views, 0))

  // =========================================================================
  // STANDALONE FULL-SCREEN CYBER SOC OPERATIONS & TELEMETRY CONSOLE
  // =========================================================================
  return (
    <div
      className="min-h-screen bg-[#040816] text-slate-100"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 6%, rgba(34,211,238,0.12) 0px, transparent 42%), radial-gradient(circle at 88% 8%, rgba(168,85,247,0.12) 0px, transparent 42%), linear-gradient(rgba(34,211,238,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.045) 1px, transparent 1px)',
        backgroundSize: 'auto, auto, 44px 44px, 44px 44px',
      }}
    >
      {/* Top Cyber SOC Command Bar */}
      <header className="sticky top-0 z-30 border-b border-cyan-400/20 bg-[#070d20]/90 px-4 py-3.5 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-1">
              <LexiArenaLogo size={36} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="neon-text font-hud text-base font-extrabold tracking-wide">
                  LEXIARENA // SOC CONSOLE
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-emerald-300">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  <span>{traffic?.onlineNow ?? 0} LIVE ONLINE</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Operator: <strong className="text-cyan-300">@{authUser.username}</strong> • Giám sát
                lưu lượng thời gian thực, phân quyền tài khoản & Lò Rèn Học Liệu Cloud
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Đồng bộ Telemetry</span>
            </button>

            <button
              type="button"
              onClick={onExitAdminPortal}
              className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400/40 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Giao diện Học viên</span>
            </button>

            <button
              type="button"
              onClick={onLogoutAdmin}
              className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
              title="Đăng xuất Admin"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8">
        {toast && (
          <div
            role="status"
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-lg ${
              toast.isErr
                ? 'border-rose-500/45 bg-rose-500/15 text-rose-200'
                : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
            }`}
          >
            {toast.isErr ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Cyber Command Navigation Tabs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {(
            [
              { id: 'traffic', label: 'Radar Lưu Lượng', icon: Activity },
              { id: 'overview', label: 'Tổng Quan Hệ Thống', icon: Cpu },
              { id: 'users', label: `Tài Khoản (${users.length})`, icon: Users },
              { id: 'vocab', label: `Từ Vựng (${rawCards.length})`, icon: BookOpen },
              { id: 'pvp', label: `Nguồn Đề PvP (${pvpQuestions.length})`, icon: Swords },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`btn-tactile flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-3.5 py-3 text-xs font-extrabold transition ${
                  active
                    ? 'btn-neon border-transparent'
                    : 'border-cyan-400/15 bg-[#0b1328]/90 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* =================================================================== */}
        {/* 1. REAL-TIME WEBSITE VISITOR & TRAFFIC ANALYTICS                    */}
        {/* =================================================================== */}
        {section === 'traffic' && (
          <div className="space-y-6">
            {/* 4 Neon Telemetry KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="hud-corners rounded-3xl border border-emerald-400/30 bg-[#0b1328]/95 p-5 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Đang online (5 phút qua)</span>
                  <Activity className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-hud text-3xl font-black tabular-nums text-emerald-300">
                    {traffic?.onlineNow ?? 0}
                  </span>
                  <span className="text-xs font-bold text-emerald-400/80">active nodes</span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-400">
                  Auto-refresh cycle: 30s
                </div>
              </div>

              <div className="hud-corners rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-5 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Khách duy nhất hôm nay</span>
                  <Users className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                </div>
                <div className="font-hud mt-2 text-3xl font-black tabular-nums text-white">
                  {traffic?.todayUniqueVisitors ?? 0}
                </div>
                <div className="mt-1 text-[11px] tabular-nums text-cyan-300">
                  {traffic?.todaySessions ?? 0} phiên kết nối hôm nay
                </div>
              </div>

              <div className="hud-corners rounded-3xl border border-blue-400/20 bg-[#0b1328]/95 p-5 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Lượt xem trang hôm nay</span>
                  <Eye className="h-5 w-5 text-blue-400" aria-hidden="true" />
                </div>
                <div className="font-hud mt-2 text-3xl font-black tabular-nums text-white">
                  {traffic?.todayPageviews ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-blue-300">Pageviews & chuyển phân hệ</div>
              </div>

              <div className="hud-corners rounded-3xl border border-purple-400/25 bg-[#0b1328]/95 p-5 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Tổng lưu lượng tích lũy</span>
                  <Globe className="h-5 w-5 text-purple-400" aria-hidden="true" />
                </div>
                <div className="font-hud mt-2 text-3xl font-black tabular-nums text-amber-300">
                  {traffic?.totalUniqueVisitors ?? 0}
                </div>
                <div className="mt-1 text-[11px] tabular-nums text-purple-300">
                  {traffic?.totalPageviews ?? 0} views • {traffic?.authenticatedVisits ?? 0} phiên đăng nhập
                </div>
              </div>
            </div>

            {/* 14-Day Cyber Bar Chart + Top Modules */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="hud-corners rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6 shadow-xl lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      Biểu Đồ Xung Lưu Lượng Truy Cập (14 Ngày Gần Nhất)
                    </h3>
                    <p className="text-xs text-slate-400">
                      So sánh Khách duy nhất (Neon Teal) và Tổng lượt xem trang (Cyber Violet)
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1.5 text-purple-300">
                      <span className="h-2.5 w-2.5 rounded-xs bg-purple-500 shadow-[0_0_8px_#a855f7]" /> Lượt xem
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400 shadow-[0_0_8px_#1de9c6]" /> Khách duy nhất
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex h-52 items-end justify-between gap-1.5 rounded-2xl border border-cyan-400/10 bg-[#060b19] px-3 pt-8 pb-3">
                  {(traffic?.dailyTraffic ?? []).map((pt) => {
                    const pvH =
                      pt.pageviews === 0 ? 5 : Math.max(14, Math.round((pt.pageviews / maxDailyPv) * 100))
                    const visH =
                      pt.visitors === 0 ? 4 : Math.max(10, Math.round((pt.visitors / maxDailyPv) * 100))
                    return (
                      <div
                        key={pt.date}
                        className="group relative flex h-full flex-1 flex-col items-center justify-end"
                      >
                        <div className="pointer-events-none absolute -top-7 z-10 hidden rounded-lg border border-cyan-400/30 bg-[#030712] px-2.5 py-1 font-mono text-[10px] font-bold whitespace-nowrap tabular-nums text-cyan-200 shadow-lg group-hover:block">
                          {pt.label}: {pt.visitors} khách • {pt.pageviews} views
                        </div>
                        <div className="flex h-full w-full items-end justify-center gap-0.5">
                          <div
                            style={{ height: `${visH}%` }}
                            className={`w-2.5 rounded-t-md transition-all ${
                              pt.visitors > 0
                                ? 'bg-gradient-to-t from-emerald-600 to-cyan-300 shadow-[0_0_10px_rgba(29,233,198,0.45)]'
                                : 'bg-slate-800/80'
                            }`}
                          />
                          <div
                            style={{ height: `${pvH}%` }}
                            className={`w-2.5 rounded-t-md transition-all ${
                              pt.pageviews > 0
                                ? 'bg-gradient-to-t from-blue-600 to-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.45)]'
                                : 'bg-slate-800/80'
                            }`}
                          />
                        </div>
                        <span className="mt-2 font-mono text-[10px] tabular-nums text-slate-400">
                          {pt.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="hud-corners space-y-5 rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6 shadow-xl lg:col-span-5">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Phân Hệ Thu Hút Truy Cập Nhất</h3>
                  <div className="mt-3.5 space-y-3">
                    {(traffic?.topPages ?? []).length === 0 ? (
                      <p className="text-xs text-slate-400">Đang khởi tạo luồng dữ liệu...</p>
                    ) : (
                      (traffic?.topPages ?? []).map((p) => {
                        const pct = Math.round((p.views / totalTopViews) * 100)
                        return (
                          <div key={p.pagePath} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="truncate text-slate-200">
                                {formatPageLabel(p.pagePath)}
                              </span>
                              <span className="shrink-0 font-mono tabular-nums text-cyan-300">
                                {p.views} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"
                                style={{ width: `${Math.max(6, pct)}%` }}
                              />
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

                <div className="border-t border-cyan-400/15 pt-4">
                  <h4 className="font-hud text-[11px] font-extrabold tracking-wider text-cyan-300 uppercase">
                    Thiết Bị & Trình Duyệt
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-bold">
                    {(traffic?.deviceBreakdown ?? []).map((d) => (
                      <span
                        key={d.device}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-1.5 tabular-nums text-cyan-200"
                      >
                        {d.device === 'Mobile' ? (
                          <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5 text-cyan-400" />
                        )}
                        {d.device}: {d.count}
                      </span>
                    ))}
                    {(traffic?.browserBreakdown ?? []).map((b) => (
                      <span
                        key={b.browser}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/25 bg-purple-500/10 px-2.5 py-1.5 tabular-nums text-purple-200"
                      >
                        <Laptop className="h-3.5 w-3.5 text-purple-400" />
                        {b.browser}: {b.count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Visitor Sessions Feed */}
            <div className="hud-corners overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 shadow-xl">
              <div className="flex items-center justify-between border-b border-cyan-400/15 px-6 py-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    Nhật Ký Kết Nối Phiên Truy Cập Thời Gian Thực
                  </h3>
                  <p className="text-xs text-slate-400">
                    Theo dõi luồng di chuyển trực tiếp của khách truy cập và học viên trên hệ thống
                  </p>
                </div>
                <BarChart3 className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-cyan-400/15 bg-[#060b19] font-hud text-[10px] font-extrabold tracking-wider text-cyan-300 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Trạng thái</th>
                      <th className="px-4 py-3.5">Định danh phiên</th>
                      <th className="px-4 py-3.5">Phân hệ hiện tại</th>
                      <th className="px-4 py-3.5">Lượt xem</th>
                      <th className="px-4 py-3.5">Thiết bị / Agent</th>
                      <th className="px-5 py-3.5 text-right">Xung cuối</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cyan-400/10">
                    {(traffic?.recentSessions ?? []).map((s) => (
                      <tr key={s.sessionId} className="transition hover:bg-cyan-500/5">
                        <td className="px-5 py-3">
                          {s.isOnline ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#1de9c6]" />
                              ONLINE
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                              IDLE
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-extrabold text-white">{s.userLabel}</div>
                          <div className="font-mono text-[10px] text-slate-400">
                            NODE: {s.visitorId.slice(0, 16)}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-cyan-300">
                          {formatPageLabel(s.currentPage)}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold tabular-nums text-slate-200">
                          {s.pageviewsCount} views
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {s.deviceType} • {s.browser}
                        </td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums text-slate-400">
                          {s.lastActiveAt ? new Date(s.lastActiveAt).toLocaleString('vi-VN') : '—'}
                        </td>
                      </tr>
                    ))}
                    {(traffic?.recentSessions ?? []).length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                          Chưa có phiên truy cập nào được ghi nhận.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 2. ACADEMIC & PVP SYSTEM OVERVIEW                                   */}
        {/* =================================================================== */}
        {section === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[
                {
                  label: 'Tổng Tài Khoản',
                  val: overview.totalUsers,
                  sub: `${overview.activeUsers} ACTIVE`,
                },
                {
                  label: 'Mạng Nơ-ron Chặng',
                  val: overview.totalStages,
                  sub: 'Band 0 → IELTS 9.0+',
                },
                {
                  label: 'Bộ Chủ Đề Từ Vựng',
                  val: overview.totalDecks,
                  sub: 'System & Custom',
                },
                {
                  label: 'Thẻ Flashcard Gốc',
                  val: overview.totalCards,
                  sub: 'IPA + Paraphrase Chain',
                },
                {
                  label: 'Nguồn PvP / Trận Đấu',
                  val: `${overview.totalPvpQuestions} / ${overview.totalPvpMatches}`,
                  sub: 'Hạt giống / Trận hoàn tất',
                },
              ].map((k) => (
                <div
                  key={k.label}
                  className="hud-corners rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-5 shadow-lg"
                >
                  <div className="text-xs font-bold text-slate-400">{k.label}</div>
                  <div className="font-hud mt-2 text-2xl font-black tabular-nums text-white">
                    {k.val}
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-cyan-300">{k.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="hud-corners rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6">
                <h3 className="text-sm font-extrabold text-white">
                  Phân Bổ Học Viên Theo Chặng Band IELTS
                </h3>
                <div className="mt-4 space-y-3">
                  {Object.entries(overview.bandDistribution).map(([band, count]) => (
                    <div key={band} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold tabular-nums">
                        <span className="text-slate-200">Band {band}</span>
                        <span className="font-mono text-cyan-300">{count} học viên</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((count / Math.max(1, overview.totalUsers)) * 100),
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hud-corners rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6">
                <h3 className="text-sm font-extrabold text-white">
                  Nhật Ký Các Trận Đấu Trường 1v1 Gần Nhất
                </h3>
                <div className="mt-4 space-y-2.5">
                  {overview.recentMatches.slice(0, 6).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-2xl border border-cyan-400/15 bg-[#060b19] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-extrabold text-white">{m.player1Name}</span>{' '}
                        <span className="text-slate-500">vs</span>{' '}
                        <span className="font-extrabold text-cyan-300">
                          {m.player2Name ?? 'Đang chờ...'}
                        </span>
                        <div className="font-mono text-[11px] tabular-nums text-slate-400">
                          PIN: {m.roomPin} • {m.deckTitle || m.mode} • {m.status}
                        </div>
                      </div>
                      <div className="font-hud font-black tabular-nums text-amber-300">
                        {m.player1Score} : {m.player2Score}
                      </div>
                    </div>
                  ))}
                  {overview.recentMatches.length === 0 && (
                    <p className="text-xs text-slate-400">Chưa có trận PvP nào được ghi nhận.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 3. USER MANAGEMENT                                                  */}
        {/* =================================================================== */}
        {section === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-96">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cyan-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Tìm kiếm tên, @username hoặc email..."
                  className="cyber-input min-h-[44px] w-full rounded-2xl py-2.5 pr-4 pl-10 text-xs font-semibold"
                />
              </div>
              <div className="font-mono text-xs font-bold text-cyan-300">
                HIỂN THỊ {filteredUsers.length} / {users.length} TÀI KHOẢN
              </div>
            </div>

            <div className="hud-corners overflow-x-auto rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-cyan-400/15 bg-[#060b19] font-hud text-[10px] font-extrabold tracking-wider text-cyan-300 uppercase">
                  <tr>
                    <th className="px-4 py-3.5">Học viên / Operator</th>
                    <th className="px-4 py-3.5">Band / ELO / Streak</th>
                    <th className="px-4 py-3.5">Quyền hạn</th>
                    <th className="px-4 py-3.5">Trạng thái</th>
                    <th className="px-4 py-3.5 text-right">Lệnh Điều Khiển</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-400/10">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="transition hover:bg-cyan-500/5">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge avatar={u.avatarEmoji} size="sm" />
                          <div>
                            <div className="font-extrabold text-white">{u.fullName}</div>
                            <div className="font-mono text-[11px] text-slate-400">
                              @{u.username} • {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-slate-200">
                        Band {u.currentBand} •{' '}
                        <span className="font-hud text-amber-300">{u.eloRating} ELO</span> •{' '}
                        {u.streak} ngày
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-lg px-2.5 py-0.5 font-hud text-[10px] font-extrabold ${
                            u.role === 'ADMIN'
                              ? 'border border-amber-400/40 bg-amber-500/15 text-amber-300'
                              : 'border border-slate-700 bg-slate-800/80 text-slate-300'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-lg px-2.5 py-0.5 font-hud text-[10px] font-extrabold ${
                            u.status === 'ACTIVE'
                              ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                              : 'border border-rose-500/40 bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={u.id === authUser.id}
                            onClick={async () => {
                              const next = u.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE'
                              await apiAdminSetUserStatus(u.id, next)
                              void refreshAdminData()
                              showNotice(`Đã chuyển trạng thái @${u.username} sang ${next}`)
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-cyan-400/20 bg-slate-900 px-2.5 py-1.5 font-bold text-slate-200 hover:border-cyan-400/50 disabled:opacity-40"
                            title="Khóa / Mở khóa"
                          >
                            {u.status === 'ACTIVE' ? (
                              <Lock className="h-3.5 w-3.5 text-amber-400" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={u.id === authUser.id}
                            onClick={async () => {
                              const nextRole = u.role === 'ADMIN' ? 'USER' : 'ADMIN'
                              await apiAdminSetUserRole(u.id, nextRole)
                              void refreshAdminData()
                              showNotice(`Đã cập nhật quyền @${u.username} → ${nextRole}`)
                            }}
                            className="min-h-[36px] rounded-xl border border-cyan-400/20 bg-slate-900 px-2.5 py-1.5 font-bold text-cyan-200 hover:border-cyan-400/50 disabled:opacity-40"
                          >
                            {u.role === 'ADMIN' ? 'Hạ USER' : 'Cấp ADMIN'}
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              const np = window.prompt(
                                `Nhập mật khẩu mới (tối thiểu 6 ký tự) cho tài khoản @${u.username}:`,
                                '',
                              )
                              if (!np || np.trim().length < 6) return
                              const res = await apiAdminResetPassword(u.id, np.trim())
                              showNotice(res.message)
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-cyan-400/20 bg-slate-900 px-2.5 py-1.5 font-bold text-sky-300 hover:border-cyan-400/50"
                            title="Đặt lại mật khẩu"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={u.id === authUser.id}
                            onClick={async () => {
                              if (!window.confirm(`Xóa vĩnh viễn tài khoản @${u.username}?`)) return
                              await apiAdminDeleteUser(u.id)
                              void refreshAdminData()
                              showNotice(`Đã xóa tài khoản @${u.username}`)
                            }}
                            className="min-h-[36px] rounded-xl border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40"
                            title="Xóa tài khoản"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 4. VOCABULARY & ROADMAP DECKS CRUD                                  */}
        {/* =================================================================== */}
        {section === 'vocab' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="hud-corners space-y-4 rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-5 lg:col-span-5">
              <h3 className="text-sm font-extrabold text-white">
                Khởi Tạo Node Chủ Đề Từ Vựng Hệ Thống Mới
              </h3>
              <form onSubmit={handleCreateDeck} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  required
                  value={deckTitleVi}
                  onChange={(e) => setDeckTitleVi(e.target.value)}
                  placeholder="Tên bộ từ (VD: Chủ đề Vũ trụ & AI Band 8.0)"
                  className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 font-semibold"
                />
                <input
                  type="text"
                  value={deckDescVi}
                  onChange={(e) => setDeckDescVi(e.target.value)}
                  placeholder="Mô tả ngắn gọn trọng tâm học thuật..."
                  className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={deckStageId}
                    onChange={(e) => setDeckStageId(Number(e.target.value))}
                    className="cyber-input min-h-[42px] rounded-xl px-2 py-2 font-bold"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                        Chặng {s.stageOrder} ({s.bandRange})
                      </option>
                    ))}
                  </select>
                  <select
                    value={deckBand}
                    onChange={(e) => setDeckBand(e.target.value)}
                    className="cyber-input min-h-[42px] rounded-xl px-2 py-2 font-bold"
                  >
                    {['0-3.5', '3.5-4.5', '4.5-5.5', '6.0-6.5', '7.0-7.5', '8.0-8.5', '9.0+'].map(
                      (b) => (
                        <option key={b} value={b} className="bg-slate-900 text-white">
                          Band {b}
                        </option>
                      ),
                    )}
                  </select>
                  <select
                    value={deckLevel}
                    onChange={(e) => setDeckLevel(e.target.value)}
                    className="cyber-input min-h-[42px] rounded-xl px-2 py-2 font-bold"
                  >
                    {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
                      <option key={lv} value={lv} className="bg-slate-900 text-white">
                        CEFR {lv}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={deckCategory}
                  onChange={(e) => setDeckCategory(e.target.value)}
                  placeholder="Danh mục (VD: Academic 9.0+)"
                  className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2"
                />
                <button
                  type="submit"
                  className="btn-neon inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl py-2.5 font-extrabold"
                >
                  <Plus className="h-4 w-4" /> Lưu Bộ Chủ Đề
                </button>
              </form>

              <div className="max-h-80 space-y-2 overflow-y-auto pt-2">
                {rawDecks.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setSelectedDeckId(d.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3 text-xs transition ${
                      selectedDeckId === d.id
                        ? 'border-cyan-400 bg-cyan-500/15'
                        : 'border-cyan-400/15 bg-[#060b19] hover:border-cyan-400/35'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-white">{d.titleVi}</div>
                      <div className="text-[11px] text-slate-400">
                        Band {d.bandRange} • {d.level} •{' '}
                        {rawCards.filter((c) => c.deckId === d.id).length} thẻ
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation()
                        if (!window.confirm(`Xóa bộ thẻ "${d.titleVi}" và toàn bộ từ bên trong?`))
                          return
                        await apiAdminDeleteDeck(d.id)
                        onCurriculumChanged()
                        void refreshAdminData()
                      }}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="hud-corners space-y-4 rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-5 lg:col-span-7">
              <h3 className="text-sm font-extrabold text-white">
                Nạp Thẻ Từ Vựng Học Thuật (Tự Động Sinh Đề Cho Lò Rèn PvP ∞):{' '}
                <span className="text-cyan-300">
                  {rawDecks.find((d) => d.id === selectedDeckId)?.titleVi}
                </span>
              </h3>

              <form onSubmit={handleCreateCard} className="space-y-2.5 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={cardWord}
                    onChange={(e) => setCardWord(e.target.value)}
                    placeholder="Từ vựng (VD: ubiquitous)"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2 font-bold"
                  />
                  <input
                    type="text"
                    value={cardPos}
                    onChange={(e) => setCardPos(e.target.value)}
                    placeholder="Loại từ (n./v./adj.)"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    value={cardIpa}
                    onChange={(e) => setCardIpa(e.target.value)}
                    placeholder="IPA (/juːˈbɪk.../)"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={cardMeaningVi}
                  onChange={(e) => setCardMeaningVi(e.target.value)}
                  placeholder="Nghĩa tiếng Việt chuẩn xác..."
                  className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 font-semibold"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={cardExampleEn}
                    onChange={(e) => setCardExampleEn(e.target.value)}
                    placeholder="Câu ví dụ tiếng Anh thực chiến IELTS..."
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    value={cardExampleVi}
                    onChange={(e) => setCardExampleVi(e.target.value)}
                    placeholder="Dịch nghĩa câu ví dụ..."
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={cardCollocations}
                    onChange={(e) => setCardCollocations(e.target.value)}
                    placeholder="Collocations (ngăn cách bởi dấu | )"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    value={cardParaphrase}
                    onChange={(e) => setCardParaphrase(e.target.value)}
                    placeholder="Chuỗi Paraphrase Học thuật (reduce -> mitigate)"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-neon inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 py-2.5 font-extrabold"
                >
                  <Plus className="h-4 w-4" /> Thêm Thẻ Vào Node Này
                </button>
              </form>

              <div className="max-h-72 divide-y divide-cyan-400/10 overflow-y-auto">
                {cardsInSelectedDeck.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-extrabold text-white">{c.word}</span>{' '}
                      <span className="font-mono text-slate-400">
                        ({c.pos}) {c.ipa}
                      </span>{' '}
                      — <span className="font-semibold text-emerald-300">{c.meaningVi}</span>
                      {c.paraphraseChain && (
                        <div className="text-[11px] text-purple-300">
                          Paraphrase: {c.paraphraseChain}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiAdminDeleteCard(c.id)
                        onCurriculumChanged()
                        showNotice(`Đã xóa thẻ "${c.word}"`)
                      }}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 5. PVP 1V1 INFINITE FORGE SEED BANK CRUD                            */}
        {/* =================================================================== */}
        {section === 'pvp' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreatePvpQuestion}
              className="hud-corners space-y-3.5 rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6 text-xs"
            >
              <h3 className="text-sm font-extrabold text-white">
                Bổ Sung Câu Hỏi Hạt Giống Cho Lò Rèn Đề Vô Hạn ∞ (4 Kỹ Năng • 5 Cơ Chế • Band 0 → 9.0+)
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={qDeckCode}
                  onChange={(e) => {
                    const code = e.target.value
                    setQDeckCode(code)
                    const found = KAHOOT_EXAM_DECKS_CATALOG.find((d) => d.deckCode === code)
                    if (found) {
                      setQStageOrder(found.stageOrder)
                      setQBand(found.bandLevel)
                      setQDeckTitleVi(found.titleVi)
                    }
                  }}
                  className="cyber-input min-h-[42px] rounded-xl px-3 py-2.5 font-extrabold"
                >
                  {KAHOOT_EXAM_DECKS_CATALOG.map((d) => (
                    <option key={d.deckCode} value={d.deckCode} className="bg-slate-900 text-white">
                      {d.titleVi} ({d.bandLevel})
                    </option>
                  ))}
                  <option value="custom-admin-pack" className="bg-slate-900 text-white">
                    + Nhóm Hạt Giống Mới Tùy Chỉnh
                  </option>
                </select>

                <input
                  type="text"
                  value={qDeckTitleVi}
                  onChange={(e) => setQDeckTitleVi(e.target.value)}
                  placeholder="Nhãn nhóm hạt giống..."
                  className="cyber-input min-h-[42px] rounded-xl px-3 py-2.5 font-semibold"
                />

                <select
                  value={qBand}
                  onChange={(e) => setQBand(e.target.value)}
                  className="cyber-input min-h-[42px] rounded-xl px-3 py-2.5 font-extrabold"
                >
                  <option value="0-3.5" className="bg-slate-900 text-white">Chặng 1: Band 0 – 3.5 (A1)</option>
                  <option value="3.5-4.5" className="bg-slate-900 text-white">Chặng 2: Band 3.5 – 4.5 (A2)</option>
                  <option value="4.5-5.5" className="bg-slate-900 text-white">Chặng 3: Band 4.5 – 5.5 (B1)</option>
                  <option value="6.0-6.5" className="bg-slate-900 text-white">Chặng 4: Band 6.0 – 6.5 (B2)</option>
                  <option value="7.0-7.5" className="bg-slate-900 text-white">Chặng 5: Band 7.0 – 7.5 (C1)</option>
                  <option value="8.0-8.5" className="bg-slate-900 text-white">Chặng 6: Band 8.0 – 8.5 (C1+)</option>
                  <option value="9.0+" className="bg-slate-900 text-white">Chặng 7: Band 9.0+ (C2)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={qSkill}
                  onChange={(e) => setQSkill(e.target.value as PvpSkill)}
                  className="cyber-input min-h-[42px] rounded-xl px-3 py-2.5 font-extrabold"
                >
                  <option value="VOCABULARY" className="bg-slate-900 text-white">TỪ VỰNG (VOCABULARY)</option>
                  <option value="GRAMMAR" className="bg-slate-900 text-white">NGỮ PHÁP (GRAMMAR)</option>
                  <option value="LISTENING" className="bg-slate-900 text-white">NGHE (LISTENING)</option>
                  <option value="WRITING" className="bg-slate-900 text-white">VIẾT (WRITING)</option>
                </select>

                <select
                  value={qType}
                  onChange={(e) => {
                    setQType(e.target.value as PvpQuestionType)
                    setQCorrectIdx(0)
                  }}
                  className="cyber-input min-h-[42px] rounded-xl px-3 py-2.5 font-extrabold"
                >
                  <option value="MCQ" className="bg-slate-900 text-white">Trắc nghiệm tốc độ 4 ô (MCQ)</option>
                  <option value="TRUE_FALSE" className="bg-slate-900 text-white">Phán đoán Đúng / Sai 2 ô (TRUE_FALSE)</option>
                  <option value="SENTENCE_ORDER" className="bg-slate-900 text-white">Ghép các từ thành câu hoàn chỉnh (SENTENCE_ORDER)</option>
                  <option value="FILL_BLANK" className="bg-slate-900 text-white">Điền từ chính xác vào ô trống (FILL_BLANK)</option>
                  <option value="WORD_UPGRADE" className="bg-slate-900 text-white">Sửa lỗi & Nâng cấp từ trong ngoặc [...] (WORD_UPGRADE)</option>
                </select>
              </div>

              <input
                type="text"
                required
                value={qPromptVi}
                onChange={(e) => setQPromptVi(e.target.value)}
                placeholder="Yêu cầu đề bài (VD: Sắp xếp các cụm từ thành câu Đảo ngữ chuẩn Band 9.0...)"
                className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 font-semibold"
              />
              <input
                type="text"
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Nội dung câu hỏi (dùng ______ cho FILL_BLANK hoặc [từ sai] cho WORD_UPGRADE)..."
                className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 font-semibold"
              />

              {qSkill === 'LISTENING' && (
                <input
                  type="text"
                  value={qAudio}
                  onChange={(e) => setQAudio(e.target.value)}
                  placeholder="Băng ghi âm tiếng Anh hệ thống sẽ đọc (Audio Transcript)..."
                  className="cyber-input min-h-[42px] w-full rounded-xl border-sky-400/40 px-3 py-2"
                />
              )}

              {qType === 'MCQ' && (
                <div className="space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={qOpt0}
                      onChange={(e) => setQOpt0(e.target.value)}
                      placeholder="Đáp án A (Ô ▲)"
                      className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt1}
                      onChange={(e) => setQOpt1(e.target.value)}
                      placeholder="Đáp án B (Ô ◆)"
                      className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt2}
                      onChange={(e) => setQOpt2(e.target.value)}
                      placeholder="Đáp án C (Ô ●)"
                      className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt3}
                      onChange={(e) => setQOpt3(e.target.value)}
                      placeholder="Đáp án D (Ô ■)"
                      className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                    />
                  </div>
                  <select
                    value={qCorrectIdx}
                    onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                    className="cyber-input min-h-[42px] rounded-xl border-emerald-400/40 px-3 py-2 font-extrabold text-emerald-300"
                  >
                    <option value={0} className="bg-slate-900">Đáp án đúng: Ô A (0)</option>
                    <option value={1} className="bg-slate-900">Đáp án đúng: Ô B (1)</option>
                    <option value={2} className="bg-slate-900">Đáp án đúng: Ô C (2)</option>
                    <option value={3} className="bg-slate-900">Đáp án đúng: Ô D (3)</option>
                  </select>
                </div>
              )}

              {qType === 'TRUE_FALSE' && (
                <select
                  value={qCorrectIdx}
                  onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                  className="cyber-input min-h-[42px] rounded-xl border-emerald-400/40 px-3 py-2.5 font-extrabold text-emerald-300"
                >
                  <option value={0} className="bg-slate-900">Đáp án chuẩn: ĐÚNG (Accurate)</option>
                  <option value={1} className="bg-slate-900">Đáp án chuẩn: SAI (Incorrect)</option>
                </select>
              )}

              {qType === 'SENTENCE_ORDER' && (
                <input
                  type="text"
                  required
                  value={qChunksRaw}
                  onChange={(e) => setQChunksRaw(e.target.value)}
                  placeholder="Nhập các cụm từ THEO ĐÚNG THỨ TỰ ngăn cách bởi | (VD: Not only does | early education | foster growth, | but it also narrows gaps.)"
                  className="cyber-input min-h-[42px] w-full rounded-xl border-purple-400/40 px-3 py-2.5 font-bold"
                />
              )}

              {(qType === 'FILL_BLANK' || qType === 'WORD_UPGRADE') && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={qAccepted}
                    onChange={(e) => setQAccepted(e.target.value)}
                    placeholder="Các đáp án chấp nhận (ngăn cách bởi |, VD: mitigate|alleviate)"
                    className="cyber-input min-h-[42px] rounded-xl border-emerald-400/40 px-3 py-2 font-bold"
                  />
                  <input
                    type="text"
                    value={qHint}
                    onChange={(e) => setQHint(e.target.value)}
                    placeholder="Gợi ý từ loại & chữ cái đầu (VD: v. m_______)"
                    className="cyber-input min-h-[42px] rounded-xl px-3 py-2"
                  />
                </div>
              )}

              <input
                type="text"
                value={qExplain}
                onChange={(e) => setQExplain(e.target.value)}
                placeholder="Giải thích học thuật hiển thị sau khi kết thúc câu hỏi..."
                className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2"
              />

              <button
                type="submit"
                className="btn-neon inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-6 py-2.5 font-extrabold"
              >
                <Plus className="h-4 w-4" /> Nạp Vào Lò Rèn Đề Vô Hạn ∞
              </button>
            </form>

            <div className="hud-corners space-y-3 rounded-3xl border border-cyan-400/20 bg-[#0b1328]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-white">
                  Kho Hạt Giống Câu Hỏi Chuyên Môn ({pvpQuestions.length} mẫu gốc)
                </h3>

                <div className="flex flex-wrap gap-2 text-xs">
                  <select
                    value={pvpFilterStage}
                    onChange={(e) =>
                      setPvpFilterStage(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                    }
                    className="cyber-input min-h-[38px] rounded-xl px-2.5 py-1.5 font-bold"
                  >
                    <option value="ALL" className="bg-slate-900">Tất cả 7 Chặng</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((st) => (
                      <option key={st} value={st} className="bg-slate-900">
                        Chặng {st}
                      </option>
                    ))}
                  </select>

                  <select
                    value={pvpFilterSkill}
                    onChange={(e) => setPvpFilterSkill(e.target.value as 'ALL' | PvpSkill)}
                    className="cyber-input min-h-[38px] rounded-xl px-2.5 py-1.5 font-bold"
                  >
                    <option value="ALL" className="bg-slate-900">Mọi kỹ năng</option>
                    <option value="VOCABULARY" className="bg-slate-900">VOCABULARY</option>
                    <option value="GRAMMAR" className="bg-slate-900">GRAMMAR</option>
                    <option value="LISTENING" className="bg-slate-900">LISTENING</option>
                    <option value="WRITING" className="bg-slate-900">WRITING</option>
                  </select>
                </div>
              </div>

              <div className="max-h-[480px] divide-y divide-cyan-400/10 overflow-y-auto">
                {pvpQuestions
                  .filter((pq) =>
                    pvpFilterStage === 'ALL' ? true : (pq.stageOrder ?? 1) === pvpFilterStage,
                  )
                  .filter((pq) => (pvpFilterSkill === 'ALL' ? true : pq.skill === pvpFilterSkill))
                  .map((pq) => (
                    <div
                      key={pq.id}
                      className="flex items-start justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
                          <span className="rounded-md border border-cyan-400/20 bg-slate-900 px-2 py-0.5 text-cyan-200">
                            {pq.deckTitleVi || pq.deckCode || `Chặng ${pq.stageOrder ?? 1}`}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 ${
                              pq.skill === 'LISTENING'
                                ? 'bg-sky-500/20 text-sky-300'
                                : pq.skill === 'VOCABULARY'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : pq.skill === 'GRAMMAR'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            {pq.skill} • {pq.questionType} • Band {pq.bandLevel}
                          </span>
                        </div>
                        <div className="mt-1 font-semibold text-slate-400">{pq.promptVi}</div>
                        <p className="mt-0.5 font-bold text-white">{pq.questionText}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!pq.id) return
                          await apiAdminDeletePvpQuestion(pq.id)
                          void refreshAdminData()
                          showNotice('Đã xóa câu hỏi hạt giống PvP')
                        }}
                        className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
