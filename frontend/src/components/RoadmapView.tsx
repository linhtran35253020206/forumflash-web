import confetti from 'canvas-confetti'
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Droplets,
  Flame,
  Gift,
  GraduationCap,
  Lightbulb,
  Sparkles,
  Sprout,
  Swords,
  Target,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { GRAMMAR_LESSONS } from '../data/grammarData'
import { tText } from '../data/i18n'
import { KAHOOT_EXAM_DECKS_CATALOG } from '../data/pvpDecksData'
import { BUILTIN_CARDS, BUILTIN_DECKS } from '../data/vocabData'
import type {
  AuthUser,
  CefrLevel,
  RoadmapStageDto,
  UserState,
  VocabCard,
  VocabDeck,
} from '../types'
import { getDateKey } from '../utils/storage'
import { AvatarBadge } from './BrandIcons'
import { PlacementModal } from './PlacementModal'

interface RoadmapViewProps {
  state: UserState
  authUser: AuthUser | null
  stages: RoadmapStageDto[]
  serverDecks: VocabDeck[]
  serverCards: VocabCard[]
  onOpenDeck: (deckId: string) => void
  onOpenGrammar: (lessonId: string) => void
  onOpenGarden: () => void
  onOpenPvpBand: (bandFilter: string, stageOrder?: number) => void
  onClaimChest: (chestId: string, level: CefrLevel) => void
  onFinishPlacement: (level: CefrLevel, score: number, total: number) => void
}

const FALLBACK_STAGES: RoadmapStageDto[] = [
  {
    id: 1,
    code: 'stage-1-foundation',
    stageOrder: 1,
    bandRange: '0-3.5',
    cefrMapping: 'A1',
    titleVi: 'Chặng 1: Khởi tạo Gốc rễ & Phản xạ Âm thanh',
    titleEn: 'Stage 1: Root Foundation & Phonetic Reflex',
    descriptionVi: 'Xây gốc phát âm IPA, từ vựng sinh hoạt cốt lõi và câu đơn chuẩn xác.',
    descriptionEn: 'Master IPA pronunciation, everyday vocabulary, and simple sentences.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Học phiên ngắn 5–10 phút (Micro-learning), đọc to câu ví dụ để gắn từ với ngữ cảnh.',
    milestonesVi: 'Nắm vững 44 âm IPA | 300+ từ vựng đời sống | Viết đúng câu đơn Hiện tại & Quá khứ',
    accentGradient: 'from-emerald-500 to-teal-600',
    targetWordCount: 350,
  },
  {
    id: 2,
    code: 'stage-2-pre-ielts',
    stageOrder: 2,
    bandRange: '3.5-4.5',
    cefrMapping: 'A2',
    titleVi: 'Chặng 2: Xây nền Ngữ cảnh & Chính tả Listening',
    titleEn: 'Stage 2: Contextual Fluency & Listening Spelling',
    descriptionVi: 'Diệt sạch lỗi chính tả trong IELTS Listening Part 1 và mở rộng từ vựng chủ đề.',
    descriptionEn: 'Eliminate spelling errors in IELTS Listening Part 1.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Rèn Nghe – Chép chính tả (Dictation) tên riêng, địa danh, lịch trình.',
    milestonesVi: 'Đạt 90% Listening Part 1 | Phân biệt Quá khứ đơn & Hiện tại hoàn thành',
    accentGradient: 'from-sky-500 to-cyan-600',
    targetWordCount: 550,
  },
  {
    id: 3,
    code: 'stage-3-stepping-stone',
    stageOrder: 3,
    bandRange: '4.5-5.5',
    cefrMapping: 'B1',
    titleVi: 'Chặng 3: Khung Câu phức & Biểu đồ Writing Task 1',
    titleEn: 'Stage 3: Complex Sentences & Task 1 Data Lexicon',
    descriptionVi: 'Làm chủ từ vựng xu hướng biểu đồ và cách nối câu phức logic.',
    descriptionEn: 'Command chart trend vocabulary and logical complex sentences.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Nắm chắc động từ xu hướng (fluctuate, plummet, surge) và Paraphrase mở bài.',
    milestonesVi: 'Viết chuẩn mọi dạng biểu đồ Task 1 | Sử dụng linh hoạt mệnh đề quan hệ & câu điều kiện',
    accentGradient: 'from-amber-500 to-orange-600',
    targetWordCount: 850,
  },
  {
    id: 4,
    code: 'stage-4-academic-core',
    stageOrder: 4,
    bandRange: '6.0-6.5',
    cefrMapping: 'B2',
    titleVi: 'Chặng 4: Bứt phá Collocations & Phá bẫy Distractors',
    titleEn: 'Stage 4: Academic Collocations & Distractor Mastery',
    descriptionVi: 'Chinh phục chủ đề Môi trường, Đô thị, Y tế bằng hệ thống Collocations chuẩn xác.',
    descriptionEn: 'Tackle major IELTS topics with natural academic collocations.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Điểm 6.5 nằm ở Collocations tự nhiên và bắt tín hiệu đổi ý (however, actually).',
    milestonesVi: '120+ Academic Collocations | Phá bẫy gây nhiễu Listening Part 2 & 3',
    accentGradient: 'from-teal-500 to-emerald-700',
    targetWordCount: 1200,
  },
  {
    id: 5,
    code: 'stage-5-academic-advanced',
    stageOrder: 5,
    bandRange: '7.0-7.5',
    cefrMapping: 'C1',
    titleVi: 'Chặng 5: Chuỗi Paraphrasing Vàng & Mệnh đề Cô đọng',
    titleEn: 'Stage 5: Golden Paraphrasing Chains & Concise Clauses',
    descriptionVi: 'Nâng tầm lập luận với chuỗi từ đồng nghĩa phân tầng sắc thái và mệnh đề phân từ.',
    descriptionEn: 'Elevate arguments with nuanced synonym chains and participle clauses.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Không dùng từ to sai ngữ cảnh; học theo chuỗi (reduce → alleviate → mitigate).',
    milestonesVi: 'Phản xạ Paraphrase 4 kỹ năng | Rút gọn câu bằng Mệnh đề phân từ',
    accentGradient: 'from-violet-500 to-indigo-600',
    targetWordCount: 1800,
  },
  {
    id: 6,
    code: 'stage-6-high-band',
    stageOrder: 6,
    bandRange: '8.0-8.5',
    cefrMapping: 'C1',
    titleVi: 'Chặng 6: Tư duy Phản biện & Ngôn ngữ Tinh chuẩn',
    titleEn: 'Stage 6: Critical Counter-Argument & Precision Register',
    descriptionVi: 'Làm chủ Hedging, Danh từ hóa (Nominalization) và từ vựng Kinh tế – Chính sách.',
    descriptionEn: 'Command academic hedging, nominalization, and policy discourse.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena: Bài viết 8.0+ thắng ở đoạn Nhượng bộ – Phản biện sắc sảo, không tuyệt đối hóa.',
    milestonesVi: 'Đoạn Counter-argument mẫu mực | Đạt 37–39/40 câu Listening & Reading',
    accentGradient: 'from-fuchsia-600 to-purple-700',
    targetWordCount: 2500,
  },
  {
    id: 7,
    code: 'stage-7-mastery-9plus',
    stageOrder: 7,
    bandRange: '9.0+',
    cefrMapping: 'C2',
    titleVi: 'Chặng 7: Đỉnh cao Tinh hoa Học thuật IELTS 9.0+ (LexiArena Mastery)',
    titleEn: 'Stage 7: IELTS 9.0+ Academic Mastery (LexiArena Signature)',
    descriptionVi: 'Đạt độ tự nhiên, chính xác tuyệt đối về từ vựng C2 trừu tượng và Đảo ngữ học thuật.',
    descriptionEn: 'Achieve native-scholarly precision in abstract C2 lexicon and rhetorical inversion.',
    strategyTipVi:
      'Chiến thuật Học thuật LexiArena (9.0 IELTS): Sự trong sáng, chính xác tuyệt đối về ngữ nghĩa kết hợp nhịp câu biến hóa.',
    milestonesVi: 'Từ vựng C2 đa tầng nghĩa | Đảo ngữ & Câu chẻ mượt mà | Chinh phục IELTS 9.0+',
    accentGradient: 'from-rose-500 to-pink-600',
    targetWordCount: 3500,
  },
]

export function RoadmapView({
  state,
  authUser,
  stages,
  serverDecks,
  serverCards,
  onOpenDeck,
  onOpenGrammar,
  onOpenGarden,
  onOpenPvpBand,
  onClaimChest,
  onFinishPlacement,
}: RoadmapViewProps) {
  const lang = state.settings.language
  const [showPlacement, setShowPlacement] = useState(false)

  const displayStages = stages.length > 0 ? stages : FALLBACK_STAGES
  const activeDecks = serverDecks.length > 0 ? serverDecks : BUILTIN_DECKS
  const activeCards = serverCards.length > 0 ? serverCards : BUILTIN_CARDS

  const today = getDateKey()
  const studiedToday = state.stats.dailyCardsByDate[today] ?? 0
  const goalCards = state.profile.dailyGoalCards
  const goalPct = Math.min(100, Math.round((studiedToday / Math.max(1, goalCards)) * 100))

  const activeBandLabel = authUser?.currentBand || state.profile.currentBand || '0-3.5'
  const targetBandLabel = authUser?.targetBand || state.profile.targetBand || '7.5'

  return (
    <div className="space-y-6">
      {/* Hero Daily Dashboard */}
      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <div className="card-elevated hero-aurora-mesh relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          {/* Subtle Ambient Mesh Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/15 via-teal-400/10 to-indigo-500/10 blur-2xl"
          />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/90 py-1 pr-3.5 pl-1.5 text-xs font-extrabold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <AvatarBadge avatar={authUser?.avatarEmoji || state.profile.avatarEmoji} size="sm" />
                <span>
                  {tText(lang, 'Xin chào,', 'Welcome,')}{' '}
                  {authUser?.fullName || state.profile.name}
                </span>
                <span className="opacity-50">•</span>
                <span>Band {activeBandLabel}</span>
                <span className="opacity-50">→</span>
                <span className="text-indigo-600 dark:text-indigo-300">
                  {tText(lang, `Mục tiêu ${targetBandLabel}+`, `Target ${targetBandLabel}+`)}
                </span>
              </div>

              <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {tText(
                  lang,
                  'Lộ trình Học thuật từ Người mới (0) → IELTS 9.0+',
                  'Academic Mastery Roadmap: Beginner (0) → IELTS 9.0+',
                )}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {tText(
                  lang,
                  'Kết hợp Flashcard 3D lặp lại ngắt quãng (SRS), 7 chuyên đề Ngữ pháp ứng dụng và 21 Bộ đề Kahoot đối kháng 1v1 toàn diện 4 kỹ năng (Từ vựng • Ngữ pháp • Nghe • Viết).',
                  'Combining spaced-repetition 3D flashcards, 7 applied grammar modules, and 21 multi-mechanic 1v1 Kahoot Exam Packs across all 4 skills.',
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPlacement(true)}
                className="btn-tactile inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {state.profile.placementDone
                    ? tText(lang, 'Đánh giá lại trình độ', 'Retake Placement Test')
                    : tText(lang, 'Kiểm tra xếp lớp (2 phút)', '2-Min Placement Diagnostic')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenPvpBand('ALL')}
                className="btn-tactile inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-500"
              >
                <Swords className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tText(lang, 'Kho 21 Đề Kahoot 1v1', '21 Kahoot Exam Packs')}</span>
              </button>
            </div>
          </div>

          {/* Daily Goal Progress */}
          <div className="relative mt-6 rounded-2xl border border-slate-200/75 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-800/55">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                <Target className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{tText(lang, 'Mục tiêu thẻ từ hôm nay:', 'Today’s Flashcard Goal:')}</span>
                <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {studiedToday} / {goalCards} {tText(lang, 'thẻ', 'cards')}
                </span>
              </span>
              <span className="font-extrabold tabular-nums text-slate-600 dark:text-slate-300">
                {goalPct}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak & Quick Garden Sanctuary Card (Balanced Vertical Rhythm) */}
        <div className="card-elevated flex flex-col justify-between gap-4 rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-emerald-50/60 p-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/35 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {tText(lang, 'Chuỗi ngày học liên tiếp', 'Active Study Streak')}
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-4xl font-black tabular-nums text-slate-900 dark:text-white">
                  {state.stats.streak}
                </span>
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                  {tText(lang, 'ngày', 'days')}
                </span>
                <span className="ml-1.5 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  {tText(lang, `Kỷ lục ${state.stats.bestStreak}`, `Best ${state.stats.bestStreak}`)}
                </span>
              </div>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <Flame className="h-6 w-6 fill-current" aria-hidden="true" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-2.5 dark:border-slate-800 dark:bg-slate-800/80">
              <div className="flex items-center gap-1 font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{state.stats.seeds}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {tText(lang, 'Hạt giống', 'Seeds')}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-2.5 dark:border-slate-800 dark:bg-slate-800/80">
              <div className="flex items-center gap-1 font-extrabold tabular-nums text-sky-700 dark:text-sky-400">
                <Droplets className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{state.stats.waterDrops}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {tText(lang, 'Giọt sương', 'Dewdrops')}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-2.5 dark:border-slate-800 dark:bg-slate-800/80">
              <div className="flex items-center gap-1 font-extrabold tabular-nums text-indigo-700 dark:text-indigo-400">
                <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{state.stats.xp}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">XP</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGarden}
            className="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-500"
          >
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Chăm sóc Vườn Tri Thức Mochi', 'Visit Mochi’s Study Garden')}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 7-Stage IELTS 0 -> 9.0+ Roadmap */}
      <div className="space-y-5">
        {displayStages.map((stage) => {
          const cefr = (stage.cefrMapping.replace('+', '') as CefrLevel) || 'B1'
          const stageDecks = activeDecks.filter(
            (d) =>
              !d.isCustom &&
              (d.stageId === stage.id ||
                d.bandRange === stage.bandRange ||
                (!d.stageId && d.level === cefr)),
          )
          const stageCardIds = activeCards
            .filter((c) => stageDecks.some((d) => d.id === c.deckId))
            .map((c) => c.id)
          const studiedCount = stageCardIds.filter(
            (cid) => state.cardProgress[cid] && state.cardProgress[cid].status !== 'new',
          ).length

          // 1-to-1 Grammar mapping per stageOrder (eliminates Stage 5 & 6 duplication!)
          const grammar =
            GRAMMAR_LESSONS.find((g) => g.stageOrder === stage.stageOrder) ??
            GRAMMAR_LESSONS.find((g) => g.level === cefr)
          const grammarDone = grammar ? state.completedGrammar[grammar.id] : undefined

          const chestId = `chest-stage-${stage.stageOrder}`
          const chestClaimed = state.claimedRoadmapChests.includes(chestId)
          const chestReady = studiedCount >= 3 || Boolean(grammarDone)
          const isCurrentFocus = activeBandLabel === stage.bandRange

          const tipText = stage.strategyTipVi
          const milestones = stage.milestonesVi
            ? stage.milestonesVi
                .split('|')
                .map((m) => m.trim())
                .filter(Boolean)
            : []

          return (
            <section
              key={stage.code}
              className={`card-elevated relative overflow-hidden rounded-3xl border bg-white p-5 transition sm:p-6 dark:bg-slate-900 ${
                isCurrentFocus
                  ? 'border-emerald-400 ring-2 ring-emerald-500/20 dark:border-emerald-500/60'
                  : 'border-slate-200/90 dark:border-slate-800'
              }`}
            >
              {/* Stage Header */}
              <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex min-w-[92px] shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${stage.accentGradient} px-3 py-2.5 text-white shadow-sm`}
                  >
                    <span className="text-[10px] font-extrabold tracking-wider uppercase opacity-90">
                      BAND
                    </span>
                    <span className="mt-0.5 whitespace-nowrap text-sm font-black tabular-nums">
                      {stage.bandRange}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        CEFR {stage.cefrMapping} •{' '}
                        {tText(
                          lang,
                          `Mục tiêu ~${stage.targetWordCount.toLocaleString()} từ`,
                          `Target ~${stage.targetWordCount.toLocaleString()} words`,
                        )}
                      </span>
                      {isCurrentFocus && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {tText(lang, 'Chặng trọng tâm', 'Current Focus')}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
                      {tText(lang, stage.titleVi, stage.titleEn)}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {tText(lang, stage.descriptionVi, stage.descriptionEn)}
                    </p>
                  </div>
                </div>

                {/* Quick PvP Kahoot Packs Challenge for this Stage */}
                <button
                  type="button"
                  onClick={() => onOpenPvpBand(stage.bandRange, stage.stageOrder)}
                  className="btn-tactile inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold whitespace-nowrap text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {tText(
                      lang,
                      `Thử sức ${KAHOOT_EXAM_DECKS_CATALOG.filter((d) => d.stageOrder === stage.stageOrder).length} Đề Kahoot Chặng ${stage.stageOrder}`,
                      `Battle Stage ${stage.stageOrder} Kahoot Packs`,
                    )}
                  </span>
                </button>
              </div>

              {/* Academic Strategy Tip Box */}
              {tipText && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/75 bg-amber-50/55 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-relaxed">{tipText}</p>
                    {milestones.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {milestones.map((ms) => (
                          <span
                            key={ms}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200/60 bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300"
                          >
                            <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span>{ms}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Connected Learning Stations (Vocab Decks + Stage Grammar + Stage Kahoot Packs + Milestone Chest) */}
              <div className="mt-5 grid items-stretch gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
                {stageDecks.map((deck, dIdx) => {
                  const deckCards = activeCards.filter((c) => c.deckId === deck.id)
                  const studiedInDeck = deckCards.filter(
                    (c) => state.cardProgress[c.id] && state.cardProgress[c.id].status !== 'new',
                  ).length
                  const deckTitle = tText(lang, deck.titleVi, deck.titleEn)
                  const pct =
                    deckCards.length > 0 ? Math.round((studiedInDeck / deckCards.length) * 100) : 0

                  return (
                    <button
                      key={deck.id}
                      type="button"
                      title={deckTitle}
                      onClick={() => onOpenDeck(deck.id)}
                      className="btn-tactile group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 text-left hover:border-emerald-400 hover:bg-emerald-50/45 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-500/50"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400">
                            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {tText(lang, `Từ vựng #${dIdx + 1}`, `Vocab #${dIdx + 1}`)}
                            </span>
                          </span>
                          {studiedInDeck >= deckCards.length && deckCards.length > 0 && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                          )}
                        </div>
                        <div className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                          {deckTitle}
                        </div>
                      </div>

                      <div className="mt-3 pt-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                          <span>
                            {studiedInDeck}/{deckCards.length} {tText(lang, 'thẻ', 'cards')}
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  )
                })}

                {/* Dedicated Stage Grammar Micro-Lesson */}
                {grammar && (
                  <button
                    type="button"
                    title={tText(lang, grammar.titleVi, grammar.titleEn)}
                    onClick={() => onOpenGrammar(grammar.id)}
                    className="btn-tactile group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 text-left hover:border-teal-400 hover:bg-teal-50/45 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-teal-500/50"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-teal-700 dark:text-teal-400">
                          <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{tText(lang, 'Chuyên đề Ngữ pháp', 'Applied Grammar')}</span>
                        </span>
                        {grammarDone && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" aria-hidden="true" />
                        )}
                      </div>
                      <div className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                        {tText(lang, grammar.titleVi, grammar.titleEn)}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {grammarDone
                        ? tText(
                            lang,
                            `Đã hoàn thành (${grammarDone.score}/${grammarDone.total} câu đúng)`,
                            `Completed (${grammarDone.score}/${grammarDone.total} correct)`,
                          )
                        : tText(
                            lang,
                            `${grammar.durationMin} phút lý thuyết & thực hành`,
                            `${grammar.durationMin} min lesson & exercises`,
                          )}
                    </div>
                  </button>
                )}

                {/* Dedicated Stage Kahoot Exam Packs Station */}
                <button
                  type="button"
                  onClick={() => onOpenPvpBand(stage.bandRange, stage.stageOrder)}
                  className="btn-tactile group flex h-full flex-col justify-between rounded-2xl border border-indigo-200/85 bg-indigo-50/55 p-4 text-left hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-indigo-950/25 dark:hover:border-indigo-400"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                        <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{tText(lang, 'Đề Kahoot 1v1', 'Kahoot Packs')}</span>
                      </span>
                      <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 font-mono-ipa text-[10px] font-black text-white">
                        24 Qs
                      </span>
                    </div>
                    <div className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                      {tText(
                        lang,
                        `3 Bộ Đề Thực Chiến Band ${stage.bandRange}`,
                        `3 Exam Packs • Band ${stage.bandRange}`,
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 text-[11px] font-semibold text-indigo-700/85 dark:text-indigo-300/85">
                    {tText(
                      lang,
                      'Từ vựng • Ngữ pháp • Nghe • Ghép câu',
                      'Vocab • Grammar • Listen • Sentence Order',
                    )}
                  </div>
                </button>

                {/* Milestone Seed Chest */}
                <button
                  type="button"
                  disabled={!chestReady || chestClaimed}
                  onClick={() => {
                    onClaimChest(chestId, cefr)
                    try {
                      void confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } })
                    } catch {
                      // ignore
                    }
                  }}
                  className={`btn-tactile flex h-full flex-col justify-between rounded-2xl border p-4 text-left ${
                    chestClaimed
                      ? 'border-emerald-200 bg-emerald-50/40 opacity-85 dark:border-emerald-500/20 dark:bg-emerald-500/10'
                      : chestReady
                        ? 'border-amber-400 bg-amber-50 shadow-sm hover:bg-amber-100 dark:border-amber-500/50 dark:bg-amber-500/15'
                        : 'border-dashed border-slate-200 bg-slate-50/40 opacity-75 dark:border-slate-800 dark:bg-slate-800/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-400">
                        <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{tText(lang, 'Rương Thưởng Chặng', 'Milestone Chest')}</span>
                      </span>
                      {chestClaimed && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      )}
                    </div>
                    <div className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900 dark:text-white">
                      {chestClaimed
                        ? tText(lang, 'Đã mở rương cột mốc', 'Milestone Claimed')
                        : chestReady
                          ? tText(lang, 'Nhận thưởng +35 XP & Quà vườn!', 'Claim +35 XP & Garden Drops!')
                          : tText(lang, 'Học 3 thẻ từ để mở khóa rương', 'Study 3 cards to unlock chest')}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 pt-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400">
                      <Sprout className="h-3 w-3" aria-hidden="true" /> +3
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5 text-sky-700 dark:text-sky-400">
                      <Droplets className="h-3 w-3" aria-hidden="true" /> +3
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                      <Zap className="h-3 w-3" aria-hidden="true" /> +35 XP
                    </span>
                  </div>
                </button>
              </div>
            </section>
          )
        })}
      </div>

      {showPlacement && (
        <PlacementModal
          lang={lang}
          onClose={() => setShowPlacement(false)}
          onFinishPlacement={onFinishPlacement}
        />
      )}
    </div>
  )
}
