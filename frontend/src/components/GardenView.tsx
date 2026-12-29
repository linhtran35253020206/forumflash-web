import confetti from 'canvas-confetti'
import { BookHeart, Droplets, Lock, Sparkles, Sprout, Trees } from 'lucide-react'
import { useState } from 'react'
import { MOCHI_STORIES, PLANT_SPECIES } from '../data/gamificationData'
import { tText } from '../data/i18n'
import type { Language, PlantedTree, PlantSpecies, UserState } from '../types'
import { MochiSvg } from './MochiMascot'

interface GardenViewProps {
  state: UserState
  onPlantSeed: (plotIndex: number, species: PlantSpecies) => void
  onWaterPlant: (plotIndex: number) => void
  onHarvestReplant: (plotIndex: number) => void
}

function PlantStageIllustration({
  species,
  stage,
}: {
  species: PlantSpecies
  stage: 0 | 1 | 2 | 3
}) {
  const { primary, secondary, accent } = species.palette

  return (
    <svg width="110" height="110" viewBox="0 0 120 120" className="mx-auto">
      {/* Soil mound */}
      <ellipse cx="60" cy="100" rx="36" ry="9" fill="#92400e" opacity="0.85" />
      <ellipse cx="60" cy="98" rx="28" ry="6" fill="#78350f" />

      {stage === 0 && (
        /* Stage 0: Glowing Seed */
        <g className="animate-mochi-float">
          <ellipse cx="60" cy="91" rx="8" ry="6" fill={accent} stroke="#78350f" strokeWidth="2" />
          <circle cx="58" cy="89" r="2" fill="#ffffff" opacity="0.8" />
        </g>
      )}

      {stage === 1 && (
        /* Stage 1: Tender Sprout */
        <g className="animate-leaf-sway">
          <path d="M60 98 Q60 80 60 72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 76 C60 64 76 62 79 71 C73 77 65 78 60 76 Z" fill={primary} />
          <path d="M60 78 C60 67 45 65 42 73 C48 78 55 79 60 78 Z" fill={secondary} />
        </g>
      )}

      {stage === 2 && (
        /* Stage 2: Young Sapling */
        <g className="animate-leaf-sway">
          <path d="M60 98 L60 54" stroke="#854d0e" strokeWidth="6" strokeLinecap="round" />
          <path d="M60 74 L46 63" stroke="#854d0e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M60 68 L74 58" stroke="#854d0e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="46" r="18" fill={primary} opacity="0.92" />
          <circle cx="44" cy="58" r="13" fill={secondary} opacity="0.9" />
          <circle cx="75" cy="55" r="13" fill={secondary} opacity="0.9" />
        </g>
      )}

      {stage === 3 && (
        /* Stage 3: Full Majestic Blooming Tree */
        <g className="animate-leaf-sway">
          <path d="M60 98 L60 46" stroke="#713f12" strokeWidth="8" strokeLinecap="round" />
          <path d="M60 72 L41 58" stroke="#713f12" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M60 66 L79 54" stroke="#713f12" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="60" cy="36" r="23" fill={primary} />
          <circle cx="39" cy="50" r="17" fill={secondary} />
          <circle cx="81" cy="50" r="17" fill={secondary} />
          <circle cx="48" cy="32" r="14" fill={primary} />
          <circle cx="72" cy="32" r="14" fill={primary} />
          {/* Blossoms / Fruits */}
          <circle cx="52" cy="35" r="4.5" fill={accent} />
          <circle cx="70" cy="38" r="4.5" fill={accent} />
          <circle cx="40" cy="50" r="4" fill="#ffffff" opacity="0.9" />
          <circle cx="80" cy="49" r="4" fill="#ffffff" opacity="0.9" />
          <circle cx="61" cy="24" r="4" fill={accent} />
        </g>
      )}
    </svg>
  )
}

function stageName(stage: 0 | 1 | 2 | 3, lang: Language): string {
  const namesVi = ['Hạt giống mới gieo', 'Mầm non nảy lộc', 'Cây non vươn tán', 'Đơm hoa rực rỡ']
  const namesEn = ['Planted Seed', 'Fresh Sprout', 'Growing Sapling', 'Full Blossom']
  return lang === 'vi' ? namesVi[stage] : namesEn[stage]
}

export function GardenView({
  state,
  onPlantSeed,
  onWaterPlant,
  onHarvestReplant,
}: GardenViewProps) {
  const lang = state.settings.language
  const [selectingPlot, setSelectingPlot] = useState<number | null>(null)

  const bloomedTreesCount = state.garden.filter((t) => t.stage === 3).length
  const plots = [0, 1, 2, 3, 4, 5]

  const isStoryUnlocked = (story: (typeof MOCHI_STORIES)[number]): boolean => {
    if (story.unlockType === 'xp') return state.stats.xp >= story.unlockThreshold
    if (story.unlockType === 'streak') return state.stats.bestStreak >= story.unlockThreshold
    return bloomedTreesCount >= story.unlockThreshold
  }

  return (
    <div className="space-y-7">
      {/* Garden Hero */}
      <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="hidden rounded-3xl bg-white/15 p-2 backdrop-blur-xs sm:block">
              <MochiSvg mood={bloomedTreesCount > 0 ? 'love' : 'excited'} size={78} />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                <Trees className="h-3.5 w-3.5" />
                {tText(lang, 'Khu Vườn Tri Thức Của Mochi', 'Mochi’s Study Sanctuary Garden')}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold">
                {tText(
                  lang,
                  'Học bài nhận Hạt giống, tưới Giọt sương cho cây nở hoa!',
                  'Study for Seeds, water with Dewdrops, and watch trees bloom!',
                )}
              </h2>
              <p className="mt-1 text-sm text-emerald-50/90">
                {tText(
                  lang,
                  `Đã nở rộ ${bloomedTreesCount}/6 ô vườn • Mỗi cây đơm hoa tặng thưởng lớn XP và mở khóa truyện kể Mochi.`,
                  `${bloomedTreesCount}/6 plots in full bloom • Blooming trees grant bonus XP and unlock Mochi stories.`,
                )}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
              <div className="inline-flex items-center gap-1 text-xl font-extrabold tabular-nums">
                <Sprout className="h-4 w-4" aria-hidden="true" />
                <span>{state.stats.seeds}</span>
              </div>
              <div className="text-[11px] text-emerald-100">
                {tText(lang, 'Hạt giống', 'Seeds')}
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
              <div className="inline-flex items-center gap-1 text-xl font-extrabold tabular-nums">
                <Droplets className="h-4 w-4" aria-hidden="true" />
                <span>{state.stats.waterDrops}</span>
              </div>
              <div className="text-[11px] text-emerald-100">
                {tText(lang, 'Giọt sương', 'Dewdrops')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Garden Plots Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plots.map((plotIdx) => {
          const planted: PlantedTree | undefined = state.garden.find(
            (g) => g.plotIndex === plotIdx,
          )
          const species = planted
            ? PLANT_SPECIES.find((s) => s.id === planted.speciesId)
            : undefined

          if (!planted || !species) {
            return (
              <div
                key={plotIdx}
                className="flex min-h-[250px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-emerald-200 bg-emerald-50/30 p-6 text-center transition hover:border-emerald-400 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-emerald-500/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                  <Sprout className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {tText(lang, `Ô đất vườn #${plotIdx + 1}`, `Garden Plot #${plotIdx + 1}`)}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {tText(
                    lang,
                    'Đất tơi xốp sẵn sàng gieo hạt giống mới',
                    'Fertile soil ready for a new seed',
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectingPlot(plotIdx)}
                  className="btn-tactile mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-500"
                >
                  <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tText(lang, 'Chọn hạt giống gieo trồng', 'Plant a Seed')}</span>
                </button>
              </div>
            )
          }

          const neededForNext = (planted.stage + 1) * species.waterNeededPerStage
          const stageWaterProgress =
            planted.stage === 3
              ? species.waterNeededPerStage
              : species.waterNeededPerStage - (neededForNext - planted.waterCount)

          return (
            <div
              key={plotIdx}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {stageName(planted.stage, lang)}
                </span>
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  {species.rarity}
                </span>
              </div>

              <div className="my-2">
                <PlantStageIllustration species={species} stage={planted.stage} />
              </div>

              <div className="text-center">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {tText(lang, species.nameVi, species.nameEn)}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {tText(lang, species.descVi, species.descEn)}
                </p>

                {planted.stage < 3 ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                      <span>{tText(lang, 'Độ ẩm lên cấp tiếp theo', 'Growth to next stage')}</span>
                      <span>
                        {stageWaterProgress}/{species.waterNeededPerStage} 💧
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all"
                        style={{
                          width: `${(stageWaterProgress / species.waterNeededPerStage) * 100}%`,
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={state.stats.waterDrops <= 0}
                      onClick={() => {
                        const willBloom =
                          planted.stage === 2 &&
                          stageWaterProgress + 1 >= species.waterNeededPerStage
                        onWaterPlant(plotIdx)
                        if (willBloom) {
                          try {
                            void confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } })
                          } catch {
                            // ignore
                          }
                        }
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-sky-500 disabled:opacity-40"
                    >
                      <Droplets className="h-4 w-4" />
                      {state.stats.waterDrops > 0
                        ? tText(lang, 'Tưới 1 Giọt sương (-1 💧)', 'Water Plant (-1 💧)')
                        : tText(lang, 'Học thêm thẻ từ để nhận Giọt sương!', 'Study flashcards to earn Dewdrops!')}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    <div className="rounded-xl bg-amber-50 py-1.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      🌸 {tText(lang, `Đã nở rộ (+${species.xpRewardOnBloom} XP)`, `Full Bloom (+${species.xpRewardOnBloom} XP)`)}
                    </div>
                    <button
                      type="button"
                      onClick={() => onHarvestReplant(plotIdx)}
                      className="w-full rounded-xl border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      {tText(lang, 'Thu hoạch hoa & trồng cây mới (+2 🌱)', 'Harvest & Replant Plot (+2 🌱)')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Seed Shop Modal */}
      {selectingPlot !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  🌱 {tText(lang, `Chọn giống cây cho Ô vườn #${selectingPlot + 1}`, `Choose Seed for Plot #${selectingPlot + 1}`)}
                </h3>
                <p className="text-xs text-slate-500">
                  {tText(lang, 'Hạt giống hiện có:', 'Your Seeds:')} {state.stats.seeds} 🌱
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectingPlot(null)}
                className="rounded-xl px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {tText(lang, 'Đóng', 'Close')}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PLANT_SPECIES.map((sp) => {
                const canAfford = state.stats.seeds >= sp.seedCost
                return (
                  <div
                    key={sp.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          {sp.rarity}
                        </span>
                        <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          +{sp.xpRewardOnBloom} XP {tText(lang, 'khi nở', 'on bloom')}
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {tText(lang, sp.nameVi, sp.nameEn)}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {tText(lang, sp.descVi, sp.descEn)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        onPlantSeed(selectingPlot, sp)
                        setSelectingPlot(null)
                      }}
                      className="mt-3 w-full rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-40"
                    >
                      {canAfford
                        ? tText(lang, `Gieo hạt (${sp.seedCost} 🌱)`, `Plant (${sp.seedCost} 🌱)`)
                        : tText(lang, `Cần ${sp.seedCost} 🌱`, `Needs ${sp.seedCost} 🌱`)}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mochi's Unlockable Story Journal */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
            <BookHeart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Nhật Ký Hành Trình Của Mochi', 'Mochi’s Illustrated Story Journal')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Duy trì chuỗi ngày học, tích lũy XP và chăm cây nở hoa để mở khóa các mẩu chuyện nhỏ của Mochi.',
                'Build streaks, earn XP, and bloom trees to unlock Mochi’s heartwarming chapters.',
              )}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {MOCHI_STORIES.map((story) => {
            const unlocked = isStoryUnlocked(story)
            return (
              <div
                key={story.id}
                className={`rounded-2xl border p-4 transition ${
                  unlocked
                    ? 'border-emerald-200/80 bg-emerald-50/30 dark:border-emerald-500/20 dark:bg-slate-800/60'
                    : 'border-slate-200 bg-slate-50/70 opacity-70 dark:border-slate-800 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {tText(lang, story.titleVi, story.titleEn)}
                  </h4>
                  {unlocked ? (
                    <Sparkles className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </div>
                {unlocked ? (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {tText(lang, story.storyVi, story.storyEn)}
                  </p>
                ) : (
                  <p className="mt-2 text-xs italic text-slate-500">
                    🔒{' '}
                    {story.unlockType === 'xp'
                      ? tText(lang, `Mở khóa khi đạt ${story.unlockThreshold} XP`, `Unlocks at ${story.unlockThreshold} XP`)
                      : story.unlockType === 'streak'
                        ? tText(
                            lang,
                            `Mở khóa khi đạt chuỗi ${story.unlockThreshold} ngày học`,
                            `Unlocks at a ${story.unlockThreshold}-day streak`,
                          )
                        : tText(
                            lang,
                            `Mở khóa khi có ${story.unlockThreshold} cây nở hoa`,
                            `Unlocks when ${story.unlockThreshold} tree blooms`,
                          )}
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
