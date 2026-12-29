import { Award, Crown, Flame, Medal, RefreshCw, Swords, Trophy, Zap } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { tText } from '../data/i18n'
import type { AuthUser, Language, LeaderboardEntry } from '../types'
import { apiGetLeaderboards } from '../utils/api'
import { AvatarBadge } from './BrandIcons'

interface LeaderboardViewProps {
  lang: Language
  authUser: AuthUser | null
  onGoPvp: () => void
}

type BoardTab = 'pvp' | 'streak' | 'xp'

const TIER_BADGE: Record<string, string> = {
  'Challenger 9.0': 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30',
  Grandmaster: 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/30',
  Diamond: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30',
  Gold: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
  Silver: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600',
  Bronze: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/30',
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

  const renderMetric = (entry: LeaderboardEntry, centered = false) => {
    const alignCls = centered ? 'text-center' : 'text-right'
    if (tab === 'pvp') {
      return (
        <div className={alignCls}>
          <div className="text-base font-black tabular-nums text-indigo-600 dark:text-indigo-400">
            {entry.eloRating} <span className="text-xs font-bold">ELO</span>
          </div>
          <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {entry.pvpWins}W – {entry.pvpLosses}L
          </div>
        </div>
      )
    }
    if (tab === 'streak') {
      return (
        <div className={alignCls}>
          <div className="inline-flex items-center gap-1 text-base font-black tabular-nums text-amber-600 dark:text-amber-400">
            <Flame className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>{entry.streak}</span>
            <span className="text-xs font-bold">{tText(lang, 'ngày', 'days')}</span>
          </div>
          <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {tText(lang, 'Kỷ lục:', 'Best:')} {entry.bestStreak}
          </div>
        </div>
      )
    }
    return (
      <div className={alignCls}>
        <div className="inline-flex items-center gap-1 text-base font-black tabular-nums text-emerald-600 dark:text-emerald-400">
          <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>{entry.xp.toLocaleString()}</span>
          <span className="text-xs font-bold">XP</span>
        </div>
        <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          {entry.totalWordsMastered} {tText(lang, 'từ thành thạo', 'mastered')}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card-elevated flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tText(lang, 'Hệ thống Xếp hạng Đám mây Trực tuyến', 'Live Cloud Rankings')}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {tText(lang, 'Bảng Xếp Hạng Cao Thủ LexiArena', 'LexiArena Hall of Fame')}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {tText(
              lang,
              'Vinh danh những học viên Đối kháng 1v1 xuất sắc nhất, chuỗi ngày học bền bỉ nhất và học lực cao nhất.',
              'Celebrating top 1v1 Arena duelists, longest study streaks, and highest XP scholars.',
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchBoards}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{tText(lang, 'Làm mới', 'Refresh')}</span>
          </button>
          <button
            type="button"
            onClick={onGoPvp}
            className="btn-tactile inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-500"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Vào Đấu 1v1 Leo Hạng', 'Enter 1v1 Arena')}</span>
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
              vi: 'Đối kháng 1v1',
              en: '1v1 Arena ELO',
            },
            {
              id: 'streak' as const,
              icon: Flame,
              vi: 'Chuỗi ngày học',
              en: 'Study Streak',
            },
            {
              id: 'xp' as const,
              icon: Zap,
              vi: 'Học lực & XP',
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
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tText(lang, b.vi, b.en)}</span>
            </button>
          )
        })}
      </div>

      {/* Top 3 Podium Cards — Strictly Aligned Horizontal Baselines & Single Vector Medal */}
      {top3.length > 0 && (
        <div className="grid items-stretch gap-4 sm:grid-cols-3">
          {top3.map((item, idx) => {
            const podiumStyles = [
              'border-amber-300 bg-gradient-to-b from-amber-50/90 to-white ring-2 ring-amber-400/25 dark:border-amber-500/40 dark:from-amber-950/30 dark:to-slate-900',
              'border-slate-300 bg-gradient-to-b from-slate-50 to-white dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900',
              'border-orange-200 bg-gradient-to-b from-orange-50/70 to-white dark:border-orange-500/30 dark:from-orange-950/20 dark:to-slate-900',
            ]
            const rankLabels = [
              tText(lang, 'Quán quân #1', 'Champion #1'),
              tText(lang, 'Á quân #2', 'Runner-up #2'),
              tText(lang, 'Hạng #3', 'Third Place #3'),
            ]

            return (
              <div
                key={item.userId}
                className={`card-elevated flex h-full flex-col justify-between rounded-3xl border p-5 text-center ${podiumStyles[idx]}`}
              >
                {/* Top Medal & Identity */}
                <div className="flex flex-col items-center">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/95 px-3 py-1 text-xs font-black text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                    {idx === 0 ? (
                      <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    ) : (
                      <Medal
                        className={`h-3.5 w-3.5 ${idx === 1 ? 'text-slate-400' : 'text-orange-500'}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{rankLabels[idx]}</span>
                  </div>

                  <div className="mt-3.5">
                    <AvatarBadge avatar={item.avatarEmoji} size="lg" />
                  </div>

                  <div className="mt-2.5 flex min-h-[2.75rem] items-center justify-center px-2">
                    <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                      {item.fullName}
                    </h3>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    @{item.username} • Band {item.currentBand}
                  </div>
                </div>

                {/* Aligned Bottom Tier & Metric */}
                <div className="mt-4 border-t border-slate-200/60 pt-3.5 dark:border-slate-800">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                        TIER_BADGE[item.rankTier] ?? TIER_BADGE.Silver
                      }`}
                    >
                      {item.rankTier}
                    </span>
                  </div>
                  <div className="mt-2.5 flex justify-center">{renderMetric(item, true)}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full Ranking Table */}
      <div className="card-elevated overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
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
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black tabular-nums ${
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

                  <AvatarBadge avatar={entry.avatarEmoji} size="md" />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                        {entry.fullName}
                      </span>
                      {isMe && (
                        <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                          {tText(lang, 'BẠN', 'YOU')}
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
                      @{entry.username} •{' '}
                      {tText(
                        lang,
                        `Hiện tại Band ${entry.currentBand} → Mục tiêu ${entry.targetBand}+`,
                        `Current Band ${entry.currentBand} → Target ${entry.targetBand}+`,
                      )}
                    </div>
                  </div>
                </div>

                <div className="shrink-0">{renderMetric(entry)}</div>
              </div>
            )
          })}

          {activeList.length === 0 && !loading && (
            <div className="p-8 text-center text-sm text-slate-500">
              <Medal className="mx-auto mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
              {tText(lang, 'Chưa có dữ liệu bảng xếp hạng.', 'No leaderboard entries yet.')}
            </div>
          )}
        </div>
      </div>

      {/* Rank Tier Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
          <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
          <span>{tText(lang, 'Thang bậc ELO Đấu trường:', 'Arena ELO Rank Tiers:')}</span>
        </span>
        <div className="flex flex-wrap gap-2 tabular-nums">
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
