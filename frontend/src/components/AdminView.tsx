import {
  Activity,
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Eye,
  Globe,
  KeyRound,
  Laptop,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Swords,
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
  roadmap: 'Lộ trình IELTS 0–9.0+',
  flashcards: 'Kho Từ vựng 3D SRS',
  grammar: 'Chuyên đề Ngữ pháp',
  pvp: 'Đấu trường PvP 1v1',
  leaderboard: 'Bảng xếp hạng ELO',
  garden: 'Khu vườn Mochi',
  stats: 'Tiến độ học tập',
  settings: 'Tài khoản & Cài đặt',
  '/admin': 'Cổng Quản trị (/admin)',
}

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

  // PvP Question Create & Filter State (All 4 Skills x 5 Mechanics x 7 Stages / 21 Decks)
  const [qStageOrder, setQStageOrder] = useState<number>(4)
  const [qDeckCode, setQDeckCode] = useState<string>('s4-vocab-colloc')
  const [qDeckTitleVi, setQDeckTitleVi] = useState<string>('Đề 4.1: Academic Collocations Môi trường & Đô thị')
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
        setLoginErr('Tài khoản này không có quyền Quản trị viên (ROLE_ADMIN).')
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
  // STANDALONE DEDICATED ADMIN AUTHENTICATION GATE (NO HINTS / NO AUTOFILL)
  // =========================================================================
  if (!authUser || authUser.role !== 'ADMIN') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/95 p-7 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LexiArenaLogo size={42} />
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-emerald-400 uppercase">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Operations Console
                </div>
                <h1 className="mt-0.5 text-lg font-extrabold text-white">LexiArena Admin Portal</h1>
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Cổng quản trị & giám sát lưu lượng truy cập độc lập. Vui lòng xác thực bằng tài khoản Quản trị viên được cấp quyền.
          </p>

          {authUser && authUser.role !== 'ADMIN' && (
            <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-200">
              Bạn đang đăng nhập tài khoản học viên <strong>@{authUser.username}</strong> (không có quyền Quản trị). Vui lòng đăng nhập bằng tài khoản Quản trị viên bên dưới.
            </div>
          )}

          {loginErr && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loginErr}</span>
            </div>
          )}

          <form onSubmit={handleAdminGateLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">
                Email hoặc Định danh Quản trị
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Nhập định danh quản trị..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-300">
                Mật khẩu Quản trị
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPw}
                onChange={(e) => setLoginPw(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-tactile flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loginLoading ? 'Đang xác thực quyền Admin...' : 'Đăng nhập Cổng Quản trị'}</span>
            </button>
          </form>

          <div className="mt-5 border-t border-slate-800 pt-4 text-center">
            <button
              type="button"
              onClick={onExitAdminPortal}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quay về Giao diện Học viên LexiArena</span>
            </button>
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
        descriptionVi: deckDescVi.trim() || 'Bộ từ vựng IELTS biên soạn bởi đội ngũ học thuật LexiArena',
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
        explanationVi: qExplain.trim() || 'Giải thích học thuật bởi hội đồng chuyên môn LexiArena.',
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
      showNotice('Đã thêm câu hỏi Kahoot 1v1 mới thành công!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể thêm câu hỏi PvP', true)
    }
  }

  const cardsInSelectedDeck = rawCards.filter((c) => c.deckId === selectedDeckId)
  const traffic = overview?.traffic
  const maxDailyPv = Math.max(10, ...(traffic?.dailyTraffic.map((d) => d.pageviews) ?? [10]))
  const totalTopViews = Math.max(1, (traffic?.topPages ?? []).reduce((a, p) => a + p.views, 0))

  // =========================================================================
  // STANDALONE FULL-SCREEN ADMIN OPERATIONS & TRAFFIC CONSOLE
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Operations Command Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900 px-4 py-3.5 text-white shadow-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LexiArenaLogo size={38} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight">LexiArena Admin Console</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-emerald-300">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  <span>{traffic?.onlineNow ?? 0} đang online</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Giám sát lưu lượng truy cập thời gian thực, quản lý người dùng & học liệu Cloud
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Làm mới số liệu</span>
            </button>

            <button
              type="button"
              onClick={onExitAdminPortal}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Về Trang Học Viên</span>
            </button>

            <button
              type="button"
              onClick={onLogoutAdmin}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/30"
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
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-sm ${
              toast.isErr
                ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
            }`}
          >
            {toast.isErr ? (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {(
            [
              { id: 'traffic', label: 'Lưu lượng Truy cập', icon: Activity },
              { id: 'overview', label: 'Tổng quan Học thuật', icon: BarChart3 },
              { id: 'users', label: `Người dùng (${users.length})`, icon: Users },
              { id: 'vocab', label: `Kho Từ vựng (${rawCards.length})`, icon: BookOpen },
              { id: 'pvp', label: `Đề PvP 1v1 (${pvpQuestions.length})`, icon: Swords },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`btn-tactile flex items-center justify-center gap-2 rounded-2xl border px-3.5 py-3 text-xs font-extrabold ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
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
            {/* 4 Live Traffic KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="card-elevated rounded-3xl border border-emerald-200 bg-white p-5 dark:border-emerald-500/30 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Đang truy cập (5 phút qua)
                  </span>
                  <Activity className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                    {traffic?.onlineNow ?? 0}
                  </span>
                  <span className="text-xs font-bold text-slate-500">người đang online</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Tự động cập nhật mỗi 30 giây
                </div>
              </div>

              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Khách truy cập hôm nay
                  </span>
                  <Users className="h-5 w-5 text-indigo-500" aria-hidden="true" />
                </div>
                <div className="mt-2 text-3xl font-black tabular-nums text-slate-900 dark:text-white">
                  {traffic?.todayUniqueVisitors ?? 0}
                </div>
                <div className="mt-1 text-[11px] tabular-nums text-indigo-600 dark:text-indigo-400">
                  {traffic?.todaySessions ?? 0} phiên truy cập hôm nay
                </div>
              </div>

              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Lượt xem trang hôm nay
                  </span>
                  <Eye className="h-5 w-5 text-sky-500" aria-hidden="true" />
                </div>
                <div className="mt-2 text-3xl font-black tabular-nums text-slate-900 dark:text-white">
                  {traffic?.todayPageviews ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-sky-600 dark:text-sky-400">
                  Bao gồm chuyển tab & tải trang
                </div>
              </div>

              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Tổng lưu lượng tích lũy
                  </span>
                  <Globe className="h-5 w-5 text-amber-500" aria-hidden="true" />
                </div>
                <div className="mt-2 text-3xl font-black tabular-nums text-slate-900 dark:text-white">
                  {traffic?.totalUniqueVisitors ?? 0}{' '}
                  <span className="text-xs font-bold text-slate-400">khách</span>
                </div>
                <div className="mt-1 text-[11px] tabular-nums text-amber-600 dark:text-amber-400">
                  {traffic?.totalPageviews ?? 0} tổng lượt xem • {traffic?.authenticatedVisits ?? 0} phiên đăng nhập
                </div>
              </div>
            </div>

            {/* 14-Day Traffic Chart + Top Pages / Device Breakdown */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* 14-Day Bar Chart */}
              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Biểu đồ Lưu lượng Truy cập Website (14 ngày gần nhất)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Theo dõi số lượng khách duy nhất (Unique Visitors) và tổng lượt xem trang mỗi ngày
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                      <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" /> Lượt xem
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Khách duy nhất
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex h-48 items-end justify-between gap-1.5 pt-6">
                  {(traffic?.dailyTraffic ?? []).map((pt) => {
                    const pvH = pt.pageviews === 0 ? 5 : Math.max(14, Math.round((pt.pageviews / maxDailyPv) * 100))
                    const visH = pt.visitors === 0 ? 4 : Math.max(10, Math.round((pt.visitors / maxDailyPv) * 100))
                    return (
                      <div
                        key={pt.date}
                        className="group relative flex h-full flex-1 flex-col items-center justify-end"
                      >
                        <div className="pointer-events-none absolute -top-8 z-10 hidden rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap tabular-nums text-white shadow-md group-hover:block dark:bg-slate-700">
                          {pt.label}: {pt.visitors} khách • {pt.pageviews} lượt xem
                        </div>
                        <div className="flex h-full w-full items-end justify-center gap-0.5">
                          <div
                            style={{ height: `${visH}%` }}
                            className={`w-2.5 rounded-t-md transition-all ${
                              pt.visitors > 0 ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-800'
                            }`}
                          />
                          <div
                            style={{ height: `${pvH}%` }}
                            className={`w-2.5 rounded-t-md transition-all ${
                              pt.pageviews > 0 ? 'bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'
                            }`}
                          />
                        </div>
                        <span className="mt-2 text-[10px] font-medium tabular-nums text-slate-400">
                          {pt.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Top Visited Pages & Device/Browser Breakdown */}
              <div className="card-elevated space-y-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Phân hệ được truy cập nhiều nhất
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {(traffic?.topPages ?? []).length === 0 ? (
                      <p className="text-xs text-slate-400">Đang ghi nhận lượt xem đầu tiên...</p>
                    ) : (
                      (traffic?.topPages ?? []).map((p) => {
                        const pct = Math.round((p.views / totalTopViews) * 100)
                        return (
                          <div key={p.pagePath} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="truncate text-slate-700 dark:text-slate-200">
                                {formatPageLabel(p.pagePath)}
                              </span>
                              <span className="shrink-0 tabular-nums text-slate-500">
                                {p.views} lượt ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-indigo-500"
                                style={{ width: `${Math.max(6, pct)}%` }}
                              />
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Thiết bị & Trình duyệt
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-bold">
                    {(traffic?.deviceBreakdown ?? []).map((d) => (
                      <span
                        key={d.device}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {d.device === 'Mobile' ? (
                          <Smartphone className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5 text-indigo-500" />
                        )}
                        {d.device}: {d.count}
                      </span>
                    ))}
                    {(traffic?.browserBreakdown ?? []).map((b) => (
                      <span
                        key={b.browser}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 tabular-nums text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        <Laptop className="h-3.5 w-3.5 text-sky-500" />
                        {b.browser}: {b.count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live & Recent Visitor Sessions Log */}
            <div className="card-elevated overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Nhật ký Phiên truy cập Website Gần nhất
                  </h3>
                  <p className="text-xs text-slate-500">
                    Danh sách khách vãng lai & học viên đang hoạt động trên website theo thời gian thực
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                    <tr>
                      <th className="px-5 py-3">Trạng thái</th>
                      <th className="px-4 py-3">Người truy cập</th>
                      <th className="px-4 py-3">Đang xem phân hệ</th>
                      <th className="px-4 py-3">Số trang xem</th>
                      <th className="px-4 py-3">Thiết bị / Trình duyệt</th>
                      <th className="px-5 py-3 text-right">Hoạt động cuối</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(traffic?.recentSessions ?? []).map((s) => (
                      <tr key={s.sessionId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-5 py-3">
                          {s.isOnline ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Online
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              Đã rời
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-extrabold text-slate-900 dark:text-white">
                            {s.userLabel}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400">
                            ID: {s.visitorId.slice(0, 16)}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                          {formatPageLabel(s.currentPage)}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {s.pageviewsCount} trang
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {s.deviceType} • {s.browser}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-slate-500">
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
                { label: 'Tổng Tài khoản', val: overview.totalUsers, sub: `${overview.activeUsers} đang kích hoạt` },
                { label: 'Chặng Lộ trình', val: overview.totalStages, sub: 'Band 0 → IELTS 9.0+' },
                { label: 'Bộ Chủ đề Từ vựng', val: overview.totalDecks, sub: 'Hệ thống & Cá nhân' },
                { label: 'Thẻ Flashcard', val: overview.totalCards, sub: 'Kèm IPA & Paraphrase' },
                { label: 'Đề & Trận PvP 1v1', val: `${overview.totalPvpQuestions} / ${overview.totalPvpMatches}`, sub: 'Câu hỏi / Trận đã đấu' },
              ].map((k) => (
                <div
                  key={k.label}
                  className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="text-xs font-bold text-slate-500">{k.label}</div>
                  <div className="mt-2 text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                    {k.val}
                  </div>
                  <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">{k.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Phân bổ Học viên theo Band IELTS hiện tại
                </h3>
                <div className="mt-4 space-y-3">
                  {Object.entries(overview.bandDistribution).map(([band, count]) => (
                    <div key={band} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold tabular-nums">
                        <span>Band {band}</span>
                        <span>{count} tài khoản</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${Math.min(100, Math.round((count / Math.max(1, overview.totalUsers)) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Nhật ký các trận Đấu trường 1v1 mới nhất
                </h3>
                <div className="mt-4 space-y-2.5">
                  {overview.recentMatches.slice(0, 6).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/60"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {m.player1Name}
                        </span>{' '}
                        vs{' '}
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                          {m.player2Name ?? 'Đang chờ...'}
                        </span>
                        <div className="text-[11px] tabular-nums text-slate-400">
                          PIN: {m.roomPin} • {m.mode} • {m.status}
                        </div>
                      </div>
                      <div className="font-mono font-black tabular-nums text-slate-800 dark:text-white">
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
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Tìm theo tên, @username hoặc email..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="text-xs font-bold text-slate-500">
                Hiển thị {filteredUsers.length} / {users.length} tài khoản
              </div>
            </div>

            <div className="card-elevated overflow-x-auto rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-3">Tài khoản</th>
                    <th className="px-4 py-3">Band / ELO / Chuỗi</th>
                    <th className="px-4 py-3">Phân quyền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác Quản trị</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge avatar={u.avatarEmoji} size="sm" />
                          <div>
                            <div className="font-extrabold text-slate-900 dark:text-white">
                              {u.fullName}
                            </div>
                            <div className="text-slate-400">
                              @{u.username} • {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        Band {u.currentBand} • <span className="text-indigo-600 dark:text-indigo-400">{u.eloRating} ELO</span> • {u.streak} ngày
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-lg px-2 py-0.5 font-extrabold ${
                            u.role === 'ADMIN'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-lg px-2 py-0.5 font-extrabold ${
                            u.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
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
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 font-bold hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                            title="Khóa / Mở khóa"
                          >
                            {u.status === 'ACTIVE' ? (
                              <Lock className="h-3.5 w-3.5 text-amber-600" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5 text-emerald-600" />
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
                            className="rounded-xl border border-slate-200 px-2.5 py-1.5 font-bold hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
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
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            title="Đặt lại mật khẩu"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-sky-600" />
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
                            className="rounded-xl border border-rose-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:border-rose-500/30"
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
            <div className="card-elevated space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Tạo Bộ Chủ Đề Từ Vựng Hệ Thống Mới
              </h3>
              <form onSubmit={handleCreateDeck} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  required
                  value={deckTitleVi}
                  onChange={(e) => setDeckTitleVi(e.target.value)}
                  placeholder="Tên bộ từ (VD: Chủ đề Vũ trụ & Khoa học Band 8.0)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="text"
                  value={deckDescVi}
                  onChange={(e) => setDeckDescVi(e.target.value)}
                  placeholder="Mô tả ngắn gọn trọng tâm bài học..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={deckStageId}
                    onChange={(e) => setDeckStageId(Number(e.target.value))}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        Chặng {s.stageOrder} ({s.bandRange})
                      </option>
                    ))}
                  </select>
                  <select
                    value={deckBand}
                    onChange={(e) => setDeckBand(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {['0-3.5', '3.5-4.5', '4.5-5.5', '6.0-6.5', '7.0-7.5', '8.0-8.5', '9.0+'].map((b) => (
                      <option key={b} value={b}>
                        Band {b}
                      </option>
                    ))}
                  </select>
                  <select
                    value={deckLevel}
                    onChange={(e) => setDeckLevel(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
                      <option key={lv} value={lv}>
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="submit"
                  className="btn-tactile inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 font-extrabold text-white hover:bg-emerald-500"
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
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-slate-900 dark:text-white">{d.titleVi}</div>
                      <div className="text-[11px] text-slate-500">
                        Band {d.bandRange} • {d.level} •{' '}
                        {rawCards.filter((c) => c.deckId === d.id).length} thẻ
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation()
                        if (!window.confirm(`Xóa bộ thẻ "${d.titleVi}" và toàn bộ từ bên trong?`)) return
                        await apiAdminDeleteDeck(d.id)
                        onCurriculumChanged()
                        void refreshAdminData()
                      }}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-elevated space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Thêm Thẻ Từ Vựng Học Thuật vào:{' '}
                <span className="text-emerald-600">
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
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={cardPos}
                    onChange={(e) => setCardPos(e.target.value)}
                    placeholder="Loại từ (n./v./adj.)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={cardIpa}
                    onChange={(e) => setCardIpa(e.target.value)}
                    placeholder="IPA (/juːˈbɪk.../)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={cardMeaningVi}
                  onChange={(e) => setCardMeaningVi(e.target.value)}
                  placeholder="Nghĩa tiếng Việt chuẩn xác..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={cardExampleEn}
                    onChange={(e) => setCardExampleEn(e.target.value)}
                    placeholder="Câu ví dụ tiếng Anh thực chiến IELTS..."
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={cardExampleVi}
                    onChange={(e) => setCardExampleVi(e.target.value)}
                    placeholder="Dịch nghĩa câu ví dụ..."
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={cardCollocations}
                    onChange={(e) => setCardCollocations(e.target.value)}
                    placeholder="Collocations (ngăn cách bởi dấu | )"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={cardParaphrase}
                    onChange={(e) => setCardParaphrase(e.target.value)}
                    placeholder="Chuỗi Paraphrase Học thuật (reduce -> mitigate)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 font-extrabold text-white hover:bg-slate-800 dark:bg-emerald-600"
                >
                  <Plus className="h-4 w-4" /> Thêm Thẻ Vào Bộ Này
                </button>
              </form>

              <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {cardsInSelectedDeck.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white">{c.word}</span>{' '}
                      <span className="text-slate-400">
                        ({c.pos}) {c.ipa}
                      </span>{' '}
                      — <span className="font-semibold text-emerald-700 dark:text-emerald-400">{c.meaningVi}</span>
                      {c.paraphraseChain && (
                        <div className="text-[11px] text-violet-600 dark:text-violet-400">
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
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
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
        {/* 5. PVP 1V1 KAHOOT QUESTION & 21-DECK BANK CRUD                      */}
        {/* =================================================================== */}
        {section === 'pvp' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreatePvpQuestion}
              className="card-elevated space-y-3.5 rounded-3xl border border-slate-200 bg-white p-6 text-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Thêm Câu Hỏi Kahoot 1v1 Đa Cơ Chế (4 Kỹ năng • 5 Dạng câu hỏi • Band 0 → 9.0+)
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-extrabold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {KAHOOT_EXAM_DECKS_CATALOG.map((d) => (
                    <option key={d.deckCode} value={d.deckCode}>
                      {d.titleVi} ({d.bandLevel})
                    </option>
                  ))}
                  <option value="custom-admin-pack">+ Tạo Bộ Đề Mới Tùy Chỉnh</option>
                </select>

                <input
                  type="text"
                  value={qDeckTitleVi}
                  onChange={(e) => setQDeckTitleVi(e.target.value)}
                  placeholder="Tên hiển thị Bộ đề Kahoot..."
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <select
                  value={qBand}
                  onChange={(e) => setQBand(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-extrabold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="0-3.5">Chặng 1: Band 0 – 3.5 (A1)</option>
                  <option value="3.5-4.5">Chặng 2: Band 3.5 – 4.5 (A2)</option>
                  <option value="4.5-5.5">Chặng 3: Band 4.5 – 5.5 (B1)</option>
                  <option value="6.0-6.5">Chặng 4: Band 6.0 – 6.5 (B2)</option>
                  <option value="7.0-7.5">Chặng 5: Band 7.0 – 7.5 (C1)</option>
                  <option value="8.0-8.5">Chặng 6: Band 8.0 – 8.5 (C1+)</option>
                  <option value="9.0+">Chặng 7: Band 9.0+ (C2)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={qSkill}
                  onChange={(e) => setQSkill(e.target.value as PvpSkill)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-extrabold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="VOCABULARY">TỪ VỰNG (VOCABULARY)</option>
                  <option value="GRAMMAR">NGỮ PHÁP (GRAMMAR)</option>
                  <option value="LISTENING">NGHE (LISTENING)</option>
                  <option value="WRITING">VIẾT (WRITING)</option>
                </select>

                <select
                  value={qType}
                  onChange={(e) => {
                    setQType(e.target.value as PvpQuestionType)
                    setQCorrectIdx(0)
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-extrabold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="MCQ">Trắc nghiệm tốc độ 4 ô (MCQ)</option>
                  <option value="TRUE_FALSE">Phán đoán Đúng / Sai 2 ô (TRUE_FALSE)</option>
                  <option value="SENTENCE_ORDER">Ghép các từ thành câu hoàn chỉnh (SENTENCE_ORDER)</option>
                  <option value="FILL_BLANK">Điền từ chính xác vào ô trống (FILL_BLANK)</option>
                  <option value="WORD_UPGRADE">Sửa lỗi & Nâng cấp từ trong ngoặc [...] (WORD_UPGRADE)</option>
                </select>
              </div>

              <input
                type="text"
                required
                value={qPromptVi}
                onChange={(e) => setQPromptVi(e.target.value)}
                placeholder="Yêu cầu đề bài (VD: Sắp xếp các cụm từ thành câu Đảo ngữ chuẩn Band 9.0...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Nội dung câu hỏi (dùng ______ cho FILL_BLANK hoặc [từ sai] cho WORD_UPGRADE)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />

              {qSkill === 'LISTENING' && (
                <input
                  type="text"
                  value={qAudio}
                  onChange={(e) => setQAudio(e.target.value)}
                  placeholder="Băng ghi âm tiếng Anh hệ thống sẽ đọc (Audio Transcript)..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2 dark:border-sky-500/30 dark:bg-slate-800 dark:text-white"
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
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt1}
                      onChange={(e) => setQOpt1(e.target.value)}
                      placeholder="Đáp án B (Ô ◆)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt2}
                      onChange={(e) => setQOpt2(e.target.value)}
                      placeholder="Đáp án C (Ô ●)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      required
                      value={qOpt3}
                      onChange={(e) => setQOpt3(e.target.value)}
                      placeholder="Đáp án D (Ô ■)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <select
                    value={qCorrectIdx}
                    onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                    className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 font-extrabold text-emerald-800 dark:bg-slate-800 dark:text-emerald-300"
                  >
                    <option value={0}>Đáp án đúng: Ô A (0)</option>
                    <option value={1}>Đáp án đúng: Ô B (1)</option>
                    <option value={2}>Đáp án đúng: Ô C (2)</option>
                    <option value={3}>Đáp án đúng: Ô D (3)</option>
                  </select>
                </div>
              )}

              {qType === 'TRUE_FALSE' && (
                <select
                  value={qCorrectIdx}
                  onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                  className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 font-extrabold text-emerald-800 dark:bg-slate-800 dark:text-emerald-300"
                >
                  <option value={0}>Đáp án chuẩn: ĐÚNG (Accurate)</option>
                  <option value={1}>Đáp án chuẩn: SAI (Incorrect)</option>
                </select>
              )}

              {qType === 'SENTENCE_ORDER' && (
                <input
                  type="text"
                  required
                  value={qChunksRaw}
                  onChange={(e) => setQChunksRaw(e.target.value)}
                  placeholder="Nhập các cụm từ THEO ĐÚNG THỨ TỰ ngăn cách bởi | (VD: Not only does | early education | foster growth, | but it also narrows gaps.)"
                  className="w-full rounded-xl border border-indigo-300 bg-indigo-50/50 px-3 py-2.5 font-bold dark:border-indigo-500/40 dark:bg-slate-800 dark:text-white"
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
                    className="rounded-xl border border-emerald-300 bg-emerald-50/50 px-3 py-2 font-bold dark:border-emerald-500/40 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="text"
                    value={qHint}
                    onChange={(e) => setQHint(e.target.value)}
                    placeholder="Gợi ý từ loại & chữ cái đầu (VD: v. m_______)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}

              <input
                type="text"
                value={qExplain}
                onChange={(e) => setQExplain(e.target.value)}
                placeholder="Giải thích học thuật hiển thị sau khi kết thúc câu hỏi..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />

              <button
                type="submit"
                className="btn-tactile inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 font-extrabold text-white hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" /> Lưu Câu Hỏi Vào Ngân Hàng Kahoot
              </button>
            </form>

            <div className="card-elevated space-y-3 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Ngân hàng Đề Kahoot PvP 1v1 ({pvpQuestions.length} câu hỏi trên 21 Bộ đề)
                </h3>

                <div className="flex flex-wrap gap-2 text-xs">
                  <select
                    value={pvpFilterStage}
                    onChange={(e) =>
                      setPvpFilterStage(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="ALL">Tất cả 7 Chặng</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((st) => (
                      <option key={st} value={st}>
                        Chặng {st}
                      </option>
                    ))}
                  </select>

                  <select
                    value={pvpFilterSkill}
                    onChange={(e) => setPvpFilterSkill(e.target.value as 'ALL' | PvpSkill)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="ALL">Mọi kỹ năng</option>
                    <option value="VOCABULARY">VOCABULARY</option>
                    <option value="GRAMMAR">GRAMMAR</option>
                    <option value="LISTENING">LISTENING</option>
                    <option value="WRITING">WRITING</option>
                  </select>
                </div>
              </div>

              <div className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {pvpQuestions
                  .filter((pq) =>
                    pvpFilterStage === 'ALL' ? true : (pq.stageOrder ?? 1) === pvpFilterStage,
                  )
                  .filter((pq) =>
                    pvpFilterSkill === 'ALL' ? true : pq.skill === pvpFilterSkill,
                  )
                  .map((pq) => (
                    <div key={pq.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {pq.deckTitleVi || pq.deckCode || `Chặng ${pq.stageOrder ?? 1}`}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 ${
                              pq.skill === 'LISTENING'
                                ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                                : pq.skill === 'VOCABULARY'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                  : pq.skill === 'GRAMMAR'
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                    : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                            }`}
                          >
                            {pq.skill} • {pq.questionType} • Band {pq.bandLevel}
                          </span>
                        </div>
                        <div className="mt-1 font-semibold text-slate-500 dark:text-slate-400">
                          {pq.promptVi}
                        </div>
                        <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                          {pq.questionText}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!pq.id) return
                          await apiAdminDeletePvpQuestion(pq.id)
                          void refreshAdminData()
                          showNotice('Đã xóa câu hỏi Kahoot PvP')
                        }}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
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
