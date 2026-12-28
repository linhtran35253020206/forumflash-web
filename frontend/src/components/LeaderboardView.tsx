import { Award, Crown, Flame, Medal, RefreshCw, Swords, Trophy, Zap } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { tText } from '../data/i18n'
import type { AuthUser, Language, LeaderboardEntry } from '../types'
import { apiGetLeaderboards } from '../utils/api'

interface LeaderboardViewProps {
  lang: Language
  authUser: AuthUser | null
  onGoPvp: () => void
}

type BoardTab = 'pvp' | 'streak' | 'xp'

const TIER_BADGE: Record<string, string> = {
  'Challenger 9.0': 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300',
  Grandmaster: 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/20 dark:text-violet-300',
  Diamond: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-300',
  Gold: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300',
  Silver: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200',
  Bronze: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300',
}

export function LeaderboardView({ lang, authUser, onGoPvp }: LeaderboardViewProps) {
  const [tab, setTab] = useState<BoardTab>('pvp')
  const [loading, setLoading] = useState(true)
  const [boards, setBoards] = useState<{
    pvp: LeaderboardEntry[]
    streak: LeaderboardEntry[]
    xp: LeaderboardEntry[]
  }>({ pvp: [], streak: [], xp: [] })

  const fetchBoards = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiGetLeaderboards()
      setBoards(data)
    } catch {
      // keep existing
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBoards()
  }, [fetchBoards])

  const activeList = boards[tab] ?? []
  const top3 = activeList.slice(0, 3)

  const renderMetric = (entry: LeaderboardEntry) => {
    if (tab === 'pvp') {
      return (
        <div className="text-right">
          <div className="text-base font-black text-indigo-600 dark:text-indigo-400">
            {entry.eloRating} <span className="text-xs font-bold">ELO</span>
          </div>
          <div className="text-[11px] text-slate-400">
            {entry.pvpWins}W - {entry.pvpLosses}L
          </div>
        </div>
      )
    }
    if (tab === 'streak') {
      return (
        <div className="text-right">
          <div className="text-base font-black text-amber-600 dark:text-amber-400">
            🔥 {entry.streak} <span className="text-xs font-bold">{tText(lang, 'ngày', 'days')}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            {tText(lang, 'Kỷ lục:', 'Best:')} {entry.bestStreak}
          </div>
        </div>
      )
    }
    return (
      <div className="text-right">
        <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
          ⚡ {entry.xp.toLocaleString()} <span className="text-xs font-bold">XP</span>
        </div>
        <div className="text-[11px] text-slate-400">
          {entry.totalWordsMastered} {tText(lang, 'từ thuộc sâu', 'mastered')}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" />
            {tText(lang, 'Bảng Vàng Thi Đua Trực Tuyến (SQL Server)', 'Live SQL Server Leaderboards')}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {tText(
              lang,
              'Bảng Xếp Hạng Cao Thủ ForumFlash IELTS',
              'ForumFlash IELTS Hall of Fame',
            )}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {tText(
              lang,
              'Vinh danh những chiến binh Đối kháng 1v1 xuất sắc nhất, chuỗi ngày học bền bỉ nhất và tổng XP cao nhất.',
              'Celebrating top 1v1 PvP duelists, longest study streaks, and highest XP scholars.',
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchBoards}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {tText(lang, 'Làm mới', 'Refresh')}
          </button>
          <button
            type="button"
            onClick={onGoPvp}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-500"
          >
            <Swords className="h-4 w-4" />
            {tText(lang, 'Vào Đấu PvP Leo Hạng', 'Play 1v1 to Climb')}
          </button>
        </div>
      </div>

      {/* 3 Category Switcher Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-200/70 p-1.5 dark:bg-slate-900">
        {(
          [
            {
              id: 'pvp' as const,
              icon: Swords,
              vi: 'Đối kháng PvP 1v1',
              en: '1v1 PvP ELO',
            },
            {
              id: 'streak' as const,
              icon: Flame,
              vi: 'Chuỗi học bền bỉ',
              en: 'Study Streak',
            },
            {
              id: 'xp' as const,
              icon: Zap,
              vi: 'Học lực & Tổng XP',
              en: 'Total XP & Vocab',
            },
          ] as const
        ).map((b) => {
          const Icon = b.icon
          const active = tab === b.id
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setTab(b.id)}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition sm:text-sm ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tText(lang, b.vi, b.en)}</span>
            </button>
          )
        })}
      </div>

      {/* Top 3 Podium Cards */}
      {top3.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {top3.map((item, idx) => {
            const podiumStyles = [
              'border-amber-300 bg-gradient-to-b from-amber-50 to-white ring-2 ring-amber-400/30 dark:border-amber-500/40 dark:from-amber-950/30 dark:to-slate-900',
              'border-slate-300 bg-gradient-to-b from-slate-50 to-white dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900',
              'border-orange-200 bg-gradient-to-b from-orange-50/70 to-white dark:border-orange-500/30 dark:from-orange-950/20 dark:to-slate-900',
            ]
            const medals = ['👑 Hạng 1', '🥈 Hạng 2', '🥉 Hạng 3']

            return (
              <div
                key={item.userId}
                className={`relative rounded-3xl border p-5 text-center shadow-xs ${podiumStyles[idx]}`}
              >
                <div className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-0.5 text-xs font-black text-slate-800 shadow-2xs dark:bg-slate-800 dark:text-white">
                  {idx === 0 && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                  {medals[idx]}
                </div>
                <div className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-xs dark:bg-slate-800">
                  {item.avatarEmoji}
                </div>
                <div className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {item.fullName}
                </div>
                <div className="text-xs text-slate-500">
                  @{item.username} • Band {item.currentBand}
                </div>
                <div className="mt-2">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                      TIER_BADGE[item.rankTier] ?? TIER_BADGE.Silver
                    }`}
                  >
                    {item.rankTier}
                  </span>
                </div>
                <div className="mt-3 flex justify-center">{renderMetric(item)}</div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full Ranking Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {activeList.map((entry) => {
            const isMe = authUser?.id === entry.userId
            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between gap-3 px-5 py-3.5 transition ${
                  isMe
                    ? 'bg-emerald-50/90 dark:bg-emerald-500/10'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      entry.rank === 1
                        ? 'bg-amber-400 text-slate-950'
                        : entry.rank === 2
                          ? 'bg-slate-300 text-slate-900'
                          : entry.rank === 3
                            ? 'bg-orange-300 text-slate-950'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    #{entry.rank}
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xl dark:bg-slate-800">
                    {entry.avatarEmoji}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                        {entry.fullName}
                      </span>
                      {isMe && (
                        <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                          BẠN
                        </span>
                      )}
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${
                          TIER_BADGE[entry.rankTier] ?? TIER_BADGE.Silver
                        }`}
                      >
                        {entry.rankTier}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      @{entry.username} • Hiện tại: Band {entry.currentBand} → Mục tiêu:{' '}
                      {entry.targetBand}+
                    </div>
                  </div>
                </div>

                <div className="shrink-0">{renderMetric(entry)}</div>
              </div>
            )
          })}

          {activeList.length === 0 && !loading && (
            <div className="p-8 text-center text-sm text-slate-500">
              <Medal className="mx-auto mb-2 h-8 w-8 text-slate-400" />
              {tText(lang, 'Chưa có dữ liệu bảng xếp hạng.', 'No leaderboard entries yet.')}
            </div>
          )}
        </div>
      </div>

      {/* Rank Tier Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
          <Award className="h-4 w-4 text-amber-500" />
          Thang bậc ELO Đấu trường:
        </span>
        <div className="flex flex-wrap gap-2">
          <span>Bronze (&lt;1020)</span>•<span>Silver (1020+)</span>•<span>Gold (1180+)</span>•
          <span>Diamond (1350+)</span>•<span>Grandmaster (1500+)</span>•
          <span className="font-extrabold text-rose-600 dark:text-rose-400">
            Challenger 9.0 (1700+)
          </span>
        </div>
      </div>
    </div>
  )
}
