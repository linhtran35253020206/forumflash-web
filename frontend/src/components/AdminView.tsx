import {
  BarChart3,
  BookOpen,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Swords,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { AuthUser, RoadmapStageDto } from '../types'
import {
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
} from '../utils/api'

interface AdminViewProps {
  authUser: AuthUser | null
  stages: RoadmapStageDto[]
  rawDecks: ServerDeckRaw[]
  rawCards: ServerCardRaw[]
  onCurriculumChanged: () => void
}

type AdminSection = 'overview' | 'users' | 'vocab' | 'pvp'

export function AdminView({
  authUser,
  stages,
  rawDecks,
  rawCards,
  onCurriculumChanged,
}: AdminViewProps) {
  const [section, setSection] = useState<AdminSection>('overview')
  const [overview, setOverview] = useState<Awaited<ReturnType<typeof apiAdminOverview>> | null>(null)
  const [users, setUsers] = useState<AuthUser[]>([])
  const [pvpQuestions, setPvpQuestions] = useState<AdminPvpQuestionRaw[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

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

  // PvP Question Create State
  const [qSkill, setQSkill] = useState<'LISTENING' | 'WRITING'>('WRITING')
  const [qType, setQType] = useState<'MCQ' | 'FILL_BLANK'>('FILL_BLANK')
  const [qBand, setQBand] = useState('7.0-7.5')
  const [qPromptVi, setQPromptVi] = useState('')
  const [qText, setQText] = useState('')
  const [qAudio, setQAudio] = useState('')
  const [qOpt0, setQOpt0] = useState('')
  const [qOpt1, setQOpt1] = useState('')
  const [qOpt2, setQOpt2] = useState('')
  const [qOpt3, setQOpt3] = useState('')
  const [qCorrectIdx, setQCorrectIdx] = useState(0)
  const [qAccepted, setQAccepted] = useState('')
  const [qHint, setQHint] = useState('')
  const [qExplain, setQExplain] = useState('')

  const showNotice = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3200)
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
      showNotice(err instanceof Error ? err.message : 'Lỗi tải dữ liệu quản trị')
    } finally {
      setLoading(false)
    }
  }, [authUser])

  useEffect(() => {
    refreshAdminData()
  }, [refreshAdminData])

  useEffect(() => {
    if (rawDecks.length > 0 && !rawDecks.some((d) => d.id === selectedDeckId)) {
      setSelectedDeckId(rawDecks[0].id)
    }
  }, [rawDecks, selectedDeckId])

  if (!authUser || authUser.role !== 'ADMIN') {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        <ShieldAlert className="mx-auto h-10 w-10" />
        <h2 className="mt-3 text-lg font-extrabold">Khu vực chỉ dành cho Quản trị viên (ADMIN)</h2>
        <p className="mt-1 text-xs">
          Vui lòng đăng nhập tài khoản Admin (ví dụ: <code>admin@forumflash.vn</code> /{' '}
          <code>Admin@123</code>) để truy cập hệ thống quản trị SQL Server.
        </p>
      </div>
    )
  }

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!deckTitleVi.trim()) return
    try {
      const created = await apiAdminCreateDeck({
        titleVi: deckTitleVi.trim(),
        titleEn: deckTitleVi.trim(),
        descriptionVi: deckDescVi.trim() || 'Bộ từ vựng IELTS biên soạn bởi Admin',
        descriptionEn: deckDescVi.trim() || 'IELTS Vocabulary Deck curated by Admin',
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
      refreshAdminData()
      showNotice('✅ Đã thêm bộ từ vựng mới vào SQL Server!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể tạo bộ từ')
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
      refreshAdminData()
      showNotice('✅ Đã lưu thẻ từ vựng mới vào SQL Server!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể lưu thẻ từ')
    }
  }

  const handleCreatePvpQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!qPromptVi.trim() || !qText.trim()) return
    try {
      const optionsJson =
        qType === 'MCQ' ? JSON.stringify([qOpt0, qOpt1, qOpt2, qOpt3]) : null
      await apiAdminCreatePvpQuestion({
        skill: qSkill,
        questionType: qType,
        bandLevel: qBand,
        promptVi: qPromptVi.trim(),
        questionText: qText.trim(),
        audioScript: qSkill === 'LISTENING' ? qAudio.trim() || qText.trim() : null,
        optionsJson,
        correctOptionIndex: qType === 'MCQ' ? qCorrectIdx : -1,
        acceptedAnswers: qType === 'FILL_BLANK' ? qAccepted.trim() : null,
        hintVi: qType === 'FILL_BLANK' ? qHint.trim() : null,
        explanationVi: qExplain.trim() || 'Giải thích học thuật bởi đội ngũ Admin ForumFlash.',
        timeLimitSec: 20,
        basePoints: 1000,
      })
      setQPromptVi('')
      setQText('')
      setQAudio('')
      setQAccepted('')
      setQHint('')
      setQExplain('')
      refreshAdminData()
      showNotice('✅ Đã thêm câu hỏi Đấu trường PvP 1v1 vào SQL Server!')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Không thể thêm câu hỏi PvP')
    }
  }

  const cardsInSelectedDeck = rawCards.filter((c) => c.deckId === selectedDeckId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-200 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            PORTAL QUẢN TRỊ HỆ THỐNG • SQL SERVER
          </div>
          <h1 className="mt-2 text-2xl font-black">ForumFlash IELTS Admin Console</h1>
          <p className="text-xs text-slate-300">
            Quản lý tài khoản học viên, biên soạn kho từ vựng IELTS 0 → 9.0+ và ngân hàng đề Đấu trường PvP 1v1.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshAdminData}
          className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-white/25"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Đồng bộ SQL Server
        </button>
      </div>

      {toast && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          {toast}
        </div>
      )}

      {/* Sub-navigation */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            { id: 'overview', label: 'Tổng quan Hệ thống', icon: BarChart3 },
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
              className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-extrabold transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* === 1. OVERVIEW SECTION === */}
      {section === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              { label: 'Tổng Học viên', val: overview.totalUsers, sub: `${overview.activeUsers} đang hoạt động` },
              { label: 'Chặng Lộ trình', val: overview.totalStages, sub: 'Band 0 → IELTS 9.0+' },
              { label: 'Bộ Chủ đề Từ vựng', val: overview.totalDecks, sub: 'System & Personal' },
              { label: 'Thẻ Flashcard SQL', val: overview.totalCards, sub: 'Kèm IPA & Paraphrase' },
              { label: 'Câu hỏi & Trận PvP', val: `${overview.totalPvpQuestions} / ${overview.totalPvpMatches}`, sub: 'Đề / Trận đã đấu' },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="text-xs font-bold text-slate-500">{k.label}</div>
                <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{k.val}</div>
                <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">{k.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Band distribution */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Phân bổ Học viên theo Band IELTS hiện tại
              </h3>
              <div className="mt-4 space-y-3">
                {Object.entries(overview.bandDistribution).map(([band, count]) => (
                  <div key={band} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Band {band}</span>
                      <span>{count} học viên</span>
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

            {/* Recent PvP Matches */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Nhật ký các trận Đấu trường PvP 1v1 mới nhất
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
                      <div className="text-[11px] text-slate-400">
                        PIN: {m.roomPin} • {m.mode} • {m.status}
                      </div>
                    </div>
                    <div className="font-mono font-black text-slate-800 dark:text-white">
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

      {/* === 2. USER MANAGEMENT SECTION === */}
      {section === 'users' && (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-3">Học viên</th>
                <th className="px-4 py-3">Band / ELO / Streak</th>
                <th className="px-4 py-3">Quyền</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác Quản trị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{u.avatarEmoji}</span>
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
                  <td className="px-4 py-3 font-semibold">
                    Band {u.currentBand} • <span className="text-indigo-600">{u.eloRating} ELO</span> • 🔥{' '}
                    {u.streak}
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
                          refreshAdminData()
                          showNotice(`Đã chuyển trạng thái ${u.username} sang ${next}`)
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
                          refreshAdminData()
                          showNotice(`Đã cập nhật quyền ${u.username} → ${nextRole}`)
                        }}
                        className="rounded-xl border border-slate-200 px-2.5 py-1.5 font-bold hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        {u.role === 'ADMIN' ? 'Hạ USER' : 'Cấp ADMIN'}
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const np = window.prompt(
                            `Nhập mật khẩu mới cho tài khoản @${u.username}:`,
                            'Forum@123',
                          )
                          if (!np) return
                          const res = await apiAdminResetPassword(u.id, np)
                          showNotice(`✅ ${res.message}`)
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
                          refreshAdminData()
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
      )}

      {/* === 3. VOCABULARY & ROADMAP DECKS CRUD === */}
      {section === 'vocab' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create Deck + List Decks */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ➕ Tạo Bộ Chủ Đề Từ Vựng Mới (SQL Server)
            </h3>
            <form onSubmit={handleCreateDeck} className="space-y-2.5 text-xs">
              <input
                type="text"
                required
                value={deckTitleVi}
                onChange={(e) => setDeckTitleVi(e.target.value)}
                placeholder="Tên bộ từ (VD: Chủ đề Vũ trụ & Khoa học Band 8.0)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                value={deckDescVi}
                onChange={(e) => setDeckDescVi(e.target.value)}
                placeholder="Mô tả ngắn gọn trọng tâm bài học..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={deckStageId}
                  onChange={(e) => setDeckStageId(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800"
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800"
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 font-bold dark:border-slate-700 dark:bg-slate-800"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 font-extrabold text-white hover:bg-emerald-500"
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
                      refreshAdminData()
                    }}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Add Card to Selected Deck */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              📝 Thêm Thẻ Từ Vựng Học Thuật vào:{' '}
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
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="text"
                  value={cardPos}
                  onChange={(e) => setCardPos(e.target.value)}
                  placeholder="Loại từ (n./v./adj.)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="text"
                  value={cardIpa}
                  onChange={(e) => setCardIpa(e.target.value)}
                  placeholder="IPA (/juːˈbɪk.../)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <input
                type="text"
                required
                value={cardMeaningVi}
                onChange={(e) => setCardMeaningVi(e.target.value)}
                placeholder="Nghĩa tiếng Việt chuẩn xác..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cardExampleEn}
                  onChange={(e) => setCardExampleEn(e.target.value)}
                  placeholder="Câu ví dụ tiếng Anh thực chiến IELTS..."
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="text"
                  value={cardExampleVi}
                  onChange={(e) => setCardExampleVi(e.target.value)}
                  placeholder="Dịch nghĩa câu ví dụ..."
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cardCollocations}
                  onChange={(e) => setCardCollocations(e.target.value)}
                  placeholder="Collocations (ngăn cách bởi dấu | )"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="text"
                  value={cardParaphrase}
                  onChange={(e) => setCardParaphrase(e.target.value)}
                  placeholder="Chuỗi Paraphrase Huy Forum (reduce -> mitigate)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 font-extrabold text-white hover:bg-slate-800 dark:bg-emerald-600"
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
                        ⚡ Paraphrase: {c.paraphraseChain}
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

      {/* === 4. PVP 1V1 LISTENING & WRITING QUESTION BANK === */}
      {section === 'pvp' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreatePvpQuestion}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 text-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ⚔️ Thêm Câu Hỏi Đấu Trường PvP 1v1 Mới (Listening / Writing)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={qSkill}
                onChange={(e) => setQSkill(e.target.value as 'LISTENING' | 'WRITING')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-extrabold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="LISTENING">🎧 LISTENING</option>
                <option value="WRITING">✍️ WRITING</option>
              </select>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as 'MCQ' | 'FILL_BLANK')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-extrabold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="FILL_BLANK">Điền từ vào ô trống (FILL_BLANK)</option>
                <option value="MCQ">Trắc nghiệm 4 ô Kahoot (MCQ)</option>
              </select>
              <select
                value={qBand}
                onChange={(e) => setQBand(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-extrabold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="4.5-5.5">Band 4.5 – 5.5</option>
                <option value="6.0-6.5">Band 6.0 – 6.5</option>
                <option value="7.0-7.5">Band 7.0 – 7.5</option>
                <option value="8.0-9.0+">Band 8.0 – 9.0+</option>
              </select>
            </div>

            <input
              type="text"
              required
              value={qPromptVi}
              onChange={(e) => setQPromptVi(e.target.value)}
              placeholder="Yêu cầu đề bài (VD: ✍️ Điền động từ C1 mang nghĩa giảm thiểu rủi ro...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Nội dung câu hỏi (dùng ______ cho chỗ trống cần điền)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
            />

            {qSkill === 'LISTENING' && (
              <input
                type="text"
                value={qAudio}
                onChange={(e) => setQAudio(e.target.value)}
                placeholder="Băng ghi âm tiếng Anh hệ thống sẽ đọc qua giọng chuẩn IELTS (Audio Transcript)..."
                className="w-full rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2 dark:border-sky-500/30 dark:bg-slate-800"
              />
            )}

            {qType === 'FILL_BLANK' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={qAccepted}
                  onChange={(e) => setQAccepted(e.target.value)}
                  placeholder="Đáp án chấp nhận (VD: mitigate|alleviate)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="text"
                  value={qHint}
                  onChange={(e) => setQHint(e.target.value)}
                  placeholder="Gợi ý (VD: v. m_______ — giảm thiểu)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { val: qOpt0, set: setQOpt0, idx: 0, label: 'Đáp án A (▲ Đỏ)' },
                  { val: qOpt1, set: setQOpt1, idx: 1, label: 'Đáp án B (◆ Xanh dương)' },
                  { val: qOpt2, set: setQOpt2, idx: 2, label: 'Đáp án C (● Vàng)' },
                  { val: qOpt3, set: setQOpt3, idx: 3, label: 'Đáp án D (■ Xanh lá)' },
                ].map((o) => (
                  <div key={o.idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={qCorrectIdx === o.idx}
                      onChange={() => setQCorrectIdx(o.idx)}
                    />
                    <input
                      type="text"
                      required
                      value={o.val}
                      onChange={(e) => o.set(e.target.value)}
                      placeholder={o.label}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                ))}
              </div>
            )}

            <input
              type="text"
              value={qExplain}
              onChange={(e) => setQExplain(e.target.value)}
              placeholder="Giải thích học thuật hiển thị sau vòng đấu..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 font-extrabold text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" /> Lưu Câu Hỏi Vào Ngân Hàng PvP
            </button>
          </form>

          {/* Existing PvP Questions List */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Ngân hàng câu hỏi hiện có ({pvpQuestions.length} câu)
            </h4>
            <div className="mt-3 max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {pvpQuestions.map((q) => (
                <div key={q.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2 font-extrabold">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {q.skill} • {q.questionType} • Band {q.bandLevel}
                      </span>
                    </div>
                    <div className="mt-1 font-bold text-slate-900 dark:text-white">{q.questionText}</div>
                    <div className="text-[11px] text-slate-500">{q.explanationVi}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!q.id) return
                      await apiAdminDeletePvpQuestion(q.id)
                      refreshAdminData()
                      showNotice('Đã xóa câu hỏi PvP')
                    }}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
