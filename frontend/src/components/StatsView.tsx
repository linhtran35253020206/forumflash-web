import {
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Flame,
  History,
  Sprout,
  Zap,
} from 'lucide-react'
import { useMemo } from 'react'
import { GRAMMAR_LESSONS } from '../data/grammarData'
import { tText } from '../data/i18n'
import { BUILTIN_CARDS } from '../data/vocabData'
import type { CefrLevel, UserState, VocabCard } from '../types'
import { getDateKey } from '../utils/storage'

interface StatsViewProps {
  state: UserState
  serverCards?: VocabCard[]
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function StatsView({ state, serverCards = [] }: StatsViewProps) {
  const lang = state.settings.language
  const allCards = useMemo(
    () => [
      ...(serverCards.length > 0 ? serverCards : BUILTIN_CARDS),
      ...state.customCards,
    ],
    [serverCards, state.customCards],
  )

  const masteredTotal = useMemo(
    () => allCards.filter((c) => state.cardProgress[c.id]?.status === 'mastered').length,
    [allCards, state.cardProgress],
  )
  const learningTotal = useMemo(
    () =>
      allCards.filter((c) => {
        const st = state.cardProgress[c.id]?.status
        return st === 'learning' || st === 'review'
      }).length,
    [allCards, state.cardProgress],
  )
  const completedGrammarCount = Object.keys(state.completedGrammar).length

  // Past 14 days chart data
  const last14Days = useMemo(() => {
    const arr: { key: string; shortLabel: string; xp: number; cards: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = getDateKey(d)
      const shortLabel = `${d.getDate()}/${d.getMonth() + 1}`
      arr.push({
        key,
        shortLabel,
        xp: state.stats.dailyXpByDate[key] ?? 0,
        cards: state.stats.dailyCardsByDate[key] ?? 0,
      })
    }
    return arr
  }, [state.stats.dailyCardsByDate, state.stats.dailyXpByDate])

  const maxDailyXp = Math.max(40, ...last14Days.map((d) => d.xp))

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {tText(lang, 'Chuỗi ngày học', 'Current Streak')}
            </span>
            <Flame className="h-5 w-5 text-amber-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {state.stats.streak}{' '}
            <span className="text-sm font-semibold text-slate-400">
              {tText(lang, 'ngày', 'days')}
            </span>
          </div>
          <div className="mt-1 text-xs tabular-nums text-slate-400">
            {tText(lang, 'Kỷ lục cao nhất:', 'Best streak:')} {state.stats.bestStreak}
          </div>
        </div>

        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {tText(lang, 'Tổng điểm tích lũy', 'Total Experience')}
            </span>
            <Zap className="h-5 w-5 text-emerald-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {state.stats.xp.toLocaleString()}{' '}
            <span className="text-sm font-semibold text-emerald-500">XP</span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {tText(lang, 'Cấp trọng tâm:', 'Focus level:')} CEFR {state.profile.currentLevel}
          </div>
        </div>

        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {tText(lang, 'Từ vựng thành thạo', 'Words Mastered')}
            </span>
            <Award className="h-5 w-5 text-sky-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {masteredTotal}
            <span className="text-sm font-semibold text-slate-400">/{allCards.length}</span>
          </div>
          <div className="mt-1 text-xs tabular-nums text-slate-400">
            {learningTotal} {tText(lang, 'từ đang trong chu kỳ ôn', 'words in SRS review')}
          </div>
        </div>

        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {tText(lang, 'Chuyên đề Ngữ pháp', 'Grammar Completed')}
            </span>
            <CheckCircle2 className="h-5 w-5 text-teal-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {completedGrammarCount}
            <span className="text-sm font-semibold text-slate-400">/{GRAMMAR_LESSONS.length}</span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {tText(lang, 'Đủ 7 chặng IELTS 0 → 9.0+', 'All 7 IELTS stages (A1 – C2)')}
          </div>
        </div>
      </div>

      {/* 14-Day Activity Chart & Exact CEFR Vocabulary Breakdown (Sums to Exact 112/allCards.length!) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Nhịp độ học tập 14 ngày gần nhất', '14-Day Study Activity (XP)')}
            </h3>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-1.5 pt-4">
            {last14Days.map((day) => {
              const heightPct = day.xp === 0 ? 6 : Math.max(14, Math.round((day.xp / maxDailyXp) * 100))
              return (
                <div
                  key={day.key}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div className="pointer-events-none absolute -top-7 z-10 hidden rounded-lg bg-slate-900 px-2 py-1 text-[10px] font-bold whitespace-nowrap tabular-nums text-white group-hover:block dark:bg-slate-700">
                    {day.xp} XP • {day.cards} {tText(lang, 'thẻ', 'cards')}
                  </div>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[26px] rounded-t-xl transition-all ${
                        day.xp > 0
                          ? 'bg-gradient-to-t from-emerald-600 to-teal-400'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    />
                  </div>
                  <span className="mt-2 text-[10px] font-medium tabular-nums text-slate-400">
                    {day.shortLabel}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Exact CEFR Vocabulary Breakdown (Pure Vocabulary Cards — 100% Consistent Total!) */}
        <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {tText(lang, 'Độ phủ Từ vựng theo CEFR', 'Vocabulary Mastery by CEFR')}
              </h3>
            </div>
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {allCards.length} {tText(lang, 'từ', 'words')}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {LEVELS.map((lv) => {
              const lvCards = allCards.filter((c) => c.level === lv)
              const lvLearned = lvCards.filter(
                (c) => state.cardProgress[c.id] && state.cardProgress[c.id].status !== 'new',
              ).length
              const totalCardsInLevel = lvCards.length
              const pct = totalCardsInLevel > 0 ? Math.round((lvLearned / totalCardsInLevel) * 100) : 0

              return (
                <div key={lv}>
                  <div className="mb-1 flex items-center justify-between text-xs font-bold tabular-nums">
                    <span className="text-slate-700 dark:text-slate-200">CEFR {lv}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {lvLearned}/{totalCardsInLevel} {tText(lang, 'từ', 'words')} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Study Timeline */}
      <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {tText(lang, 'Nhật ký học tập gần đây', 'Recent Learning Activity')}
          </h3>
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {state.history.slice(0, 12).map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {tText(lang, item.titleVi, item.titleEn)}
                </div>
                <div className="text-xs tabular-nums text-slate-400">
                  {new Date(item.timestamp).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                {item.xpEarned > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />+{item.xpEarned} XP
                  </span>
                )}
                {item.seedsEarned > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Sprout className="h-3.5 w-3.5" aria-hidden="true" />+{item.seedsEarned}
                  </span>
                )}
                {item.waterEarned > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />+{item.waterEarned}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
