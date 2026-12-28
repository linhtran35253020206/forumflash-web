import confetti from 'canvas-confetti'
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Gift,
  GraduationCap,
  Lightbulb,
  Sparkles,
  Sprout,
  Swords,
  Target,
} from 'lucide-react'
import { useState } from 'react'
import { GRAMMAR_LESSONS } from '../data/grammarData'
import { tText } from '../data/i18n'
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
  onOpenPvpBand: (bandFilter: string) => void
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
    huyForumTipVi:
      'Phương pháp Huy Forum: Học phiên ngắn 5–10 phút (Micro-learning), đọc to câu ví dụ để gắn từ với ngữ cảnh.',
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
    huyForumTipVi: 'Phương pháp Huy Forum: Rèn Nghe – Chép chính tả (Dictation) tên riêng, địa danh, lịch trình.',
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
    huyForumTipVi: 'Phương pháp Huy Forum: Nắm chắc động từ xu hướng (fluctuate, plummet, surge) và Paraphrase mở bài.',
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
    huyForumTipVi: 'Phương pháp Huy Forum: Điểm 6.5 nằm ở Collocations tự nhiên và bắt tín hiệu đổi ý (however, actually).',
    milestonesVi: '120+ Academic Collocations | Phá bẫy gây nhiễu Listening Part 2 & 3',
    accentGradient: 'from-teal-500 to-emerald-700',
    targetWordCount: 1200,
  },
  {
    id: 5,
    code: 'stage-5-huyforum-advanced',
    stageOrder: 5,
    bandRange: '7.0-7.5',
    cefrMapping: 'C1',
    titleVi: 'Chặng 5: Chuỗi Paraphrasing Vàng & Mệnh đề Cô đọng',
    titleEn: 'Stage 5: Golden Paraphrasing Chains & Concise Clauses',
    descriptionVi: 'Nâng tầm lập luận với chuỗi từ đồng nghĩa phân tầng sắc thái và mệnh đề phân từ.',
    descriptionEn: 'Elevate arguments with nuanced synonym chains and participle clauses.',
    huyForumTipVi: 'Phương pháp Huy Forum: Không dùng từ to sai ngữ cảnh; học theo chuỗi (reduce -> alleviate -> mitigate).',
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
    huyForumTipVi: 'Phương pháp Huy Forum: Bài viết 8.0+ thắng ở đoạn Nhượng bộ – Phản biện sắc sảo, không tuyệt đối hóa.',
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
    titleVi: 'Chặng 7: Đỉnh cao Tinh hoa Học thuật IELTS 9.0+ (ForumFlash Mastery)',
    titleEn: 'Stage 7: IELTS 9.0+ Academic Mastery (Huy Forum Signature)',
    descriptionVi: 'Đạt độ tự nhiên, chính xác tuyệt đối về từ vựng C2 trừu tượng và Đảo ngữ học thuật.',
    descriptionEn: 'Achieve native-scholarly precision in abstract C2 lexicon and rhetorical inversion.',
    huyForumTipVi: 'Phương pháp Huy Forum (9.0 IELTS): Sự trong sáng, chính xác tuyệt đối về ngữ nghĩa kết hợp nhịp câu biến hóa.',
    milestonesVi: 'Từ vựng C2 đa tầng nghĩa | Đảo ngữ & Câu chẻ mượt mà | Chinh phục IELTS 9.0+',
    accentGradient: 'from-rose-500 to-pink-600',
    targetWordCount: 3500,
  },
]

function mapStageToPvpBand(bandRange: string): string {
  if (bandRange.includes('9.0') || bandRange.includes('8.0')) return '8.0-9.0+'
  if (bandRange.includes('7.0')) return '7.0-7.5'
  if (bandRange.includes('6.0')) return '6.0-6.5'
  return '4.5-5.5'
}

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
    <div className="space-y-7">
      {/* Hero Daily Dashboard */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <span>{authUser?.avatarEmoji || state.profile.avatarEmoji}</span>
                <span>
                  {tText(lang, 'Xin chào,', 'Welcome,')}{' '}
                  {authUser?.fullName || state.profile.name}!
                </span>
                <span>•</span>
                <span>Band {activeBandLabel}</span>
                <span>→</span>
                <span className="text-rose-600 dark:text-rose-400">
                  Target IELTS {targetBandLabel}+
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {tText(
                  lang,
                  'Lộ trình Người mới (0) → IELTS 9.0+ theo phương pháp ForumFlash',
                  'Beginner (0) → IELTS 9.0+ Roadmap inspired by Huy Forum',
                )}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {tText(
                  lang,
                  'Kết hợp Micro-learning từ vựng ngữ cảnh, chuỗi Paraphrasing nâng band của thầy Huy Forum và Đấu trường PvP 1v1 thực chiến Listening – Writing.',
                  'Combining micro-learning flashcards, Huy Forum paraphrasing chains, and 1v1 Listening & Writing PvP battles.',
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowPlacement(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Compass className="h-4 w-4" />
              {state.profile.placementDone
                ? tText(lang, 'Kiểm tra lại trình độ', 'Retake Placement Test')
                : tText(lang, 'Test xếp lớp đầu vào (2 phút)', 'Take 2-Min Placement Test')}
            </button>
          </div>

          {/* Daily Goal Progress */}
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {tText(lang, 'Mục tiêu thẻ từ hôm nay:', 'Today’s Flashcard Goal:')}{' '}
                <span className="text-emerald-600 dark:text-emerald-400">
                  {studiedToday} / {goalCards} {tText(lang, 'thẻ', 'cards')}
                </span>
              </span>
              <span className="text-slate-500">{goalPct}%</span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak & Quick Garden Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-orange-50/60 to-emerald-50/50 p-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {tText(lang, 'Chuỗi ngày học liên tiếp', 'Active Study Streak')}
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {state.stats.streak}
                </span>
                <span className="text-sm font-bold text-slate-500">
                  {tText(lang, 'ngày', 'days')}
                </span>
              </div>
            </div>
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <Flame className="h-7 w-7 fill-current" />
            </div>
          </div>

          <div className="my-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-2xl bg-white/80 p-3 dark:bg-slate-800/80">
              <div className="font-extrabold text-emerald-600 dark:text-emerald-400">
                {state.stats.seeds} 🌱
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {tText(lang, 'Hạt giống đang có', 'Available Seeds')}
              </div>
            </div>
            <div className="rounded-2xl bg-white/80 p-3 dark:bg-slate-800/80">
              <div className="font-extrabold text-sky-600 dark:text-sky-400">
                {state.stats.waterDrops} 💧
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {tText(lang, 'Giọt sương tưới cây', 'Dewdrops')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGarden}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-500"
          >
            <Sprout className="h-4 w-4" />
            {tText(lang, 'Ghé thăm Khu Vườn Mochi →', 'Visit Mochi’s Garden →')}
          </button>
        </div>
      </div>

      {/* 7-Stage IELTS 0 -> 9.0+ Roadmap */}
      <div className="space-y-6">
        {displayStages.map((stage) => {
          const cefr = (stage.cefrMapping.replace('+', '') as CefrLevel) || 'B1'
          const stageDecks = activeDecks.filter(
            (d) =>
              !d.isCustom &&
              (d.stageId === stage.id || d.bandRange === stage.bandRange || (!d.stageId && d.level === cefr)),
          )
          const stageCardIds = activeCards
            .filter((c) => stageDecks.some((d) => d.id === c.deckId))
            .map((c) => c.id)
          const studiedCount = stageCardIds.filter(
            (cid) => state.cardProgress[cid] && state.cardProgress[cid].status !== 'new',
          ).length

          const grammar = GRAMMAR_LESSONS.find((g) => g.level === cefr)
          const grammarDone = grammar ? state.completedGrammar[grammar.id] : undefined

          const chestId = `chest-stage-${stage.stageOrder}`
          const chestClaimed = state.claimedRoadmapChests.includes(chestId)
          const chestReady = studiedCount >= 3 || Boolean(grammarDone)
          const isCurrentFocus =
            activeBandLabel === stage.bandRange || state.profile.currentLevel === cefr

          const milestones = stage.milestonesVi
            ? stage.milestonesVi.split('|').map((m) => m.trim()).filter(Boolean)
            : []

          return (
            <div
              key={stage.code}
              className={`relative overflow-hidden rounded-3xl border bg-white p-6 shadow-xs transition dark:bg-slate-900 ${
                isCurrentFocus
                  ? 'border-emerald-400 ring-2 ring-emerald-500/20 dark:border-emerald-500/60'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Stage Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-13 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${stage.accentGradient} px-2 text-white shadow-sm`}
                  >
                    <span className="text-[10px] font-bold uppercase opacity-85">BAND</span>
                    <span className="text-sm font-black">{stage.bandRange}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {tText(lang, stage.titleVi, stage.titleEn)}
                      </h3>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        CEFR {stage.cefrMapping} • ~{stage.targetWordCount} từ tích lũy
                      </span>
                      {isCurrentFocus && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <Sparkles className="h-3 w-3" />
                          {tText(lang, 'Chặng trọng tâm', 'Active Stage')}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {tText(lang, stage.descriptionVi, stage.descriptionEn)}
                    </p>
                  </div>
                </div>

                {/* Quick PvP Challenge for this Band */}
                <button
                  type="button"
                  onClick={() => onOpenPvpBand(mapStageToPvpBand(stage.bandRange))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  <Swords className="h-3.5 w-3.5" />
                  {tText(lang, 'Thực chiến PvP 1v1 chặng này', '1v1 PvP Practice')}
                </button>
              </div>

              {/* Huy Forum Methodology Tip Box */}
              {stage.huyForumTipVi && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/60 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <span className="font-bold">{stage.huyForumTipVi}</span>
                    {milestones.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {milestones.map((ms) => (
                          <span
                            key={ms}
                            className="rounded-lg bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-900/70 dark:text-slate-300"
                          >
                            ✓ {ms}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Connected Learning Stations (Vocabulary Decks + Grammar + Chest) */}
              <div className="mt-5 grid gap-3.5 md:grid-cols-2 lg:grid-cols-4">
                {stageDecks.map((deck, dIdx) => {
                  const deckCards = activeCards.filter((c) => c.deckId === deck.id)
                  const studiedInDeck = deckCards.filter(
                    (c) => state.cardProgress[c.id] && state.cardProgress[c.id].status !== 'new',
                  ).length
                  return (
                    <button
                      key={deck.id}
                      type="button"
                      onClick={() => onOpenDeck(deck.id)}
                      className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-500/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            {deck.category} #{dIdx + 1}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                            {tText(lang, deck.titleVi, deck.titleEn)}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {studiedInDeck}/{deckCards.length} {tText(lang, 'thẻ đã mở', 'cards')}
                          </div>
                        </div>
                      </div>
                      {studiedInDeck >= deckCards.length && deckCards.length > 0 && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      )}
                    </button>
                  )
                })}

                {/* Grammar Micro-Lesson */}
                {grammar && (
                  <button
                    type="button"
                    onClick={() => onOpenGrammar(grammar.id)}
                    className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-teal-400 hover:bg-teal-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-teal-500/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                          {tText(lang, 'Ngữ pháp Ứng dụng', 'Applied Grammar')}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-sm font-extrabold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                          {tText(lang, grammar.titleVi, grammar.titleEn)}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {grammarDone
                            ? `${tText(lang, 'Đã đạt', 'Scored')} ${grammarDone.score}/${grammarDone.total}`
                            : `${grammar.durationMin} ${tText(lang, 'phút thực hành', 'min practice')}`}
                        </div>
                      </div>
                    </div>
                    {grammarDone && <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-500" />}
                  </button>
                )}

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
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                    chestClaimed
                      ? 'border-emerald-200 bg-emerald-50/40 opacity-80 dark:border-emerald-500/20 dark:bg-emerald-500/10'
                      : chestReady
                        ? 'animate-pulse border-amber-400 bg-amber-50 shadow-sm hover:bg-amber-100 dark:border-amber-500/50 dark:bg-amber-500/15'
                        : 'border-dashed border-slate-200 bg-slate-50/40 opacity-65 dark:border-slate-800 dark:bg-slate-800/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        chestClaimed
                          ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : chestReady
                            ? 'bg-amber-200 text-amber-700 dark:bg-amber-500/30 dark:text-amber-200'
                            : 'bg-slate-200/70 text-slate-400 dark:bg-slate-800'
                      }`}
                    >
                      <Gift className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {tText(lang, 'Rương Cột Mốc', 'Milestone Chest')}
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {chestClaimed
                          ? tText(lang, 'Đã nhận quà chặng', 'Claimed')
                          : chestReady
                            ? tText(lang, 'Mở +3 🌱 & +3 💧!', 'Claim +3 🌱 & +3 💧!')
                            : tText(lang, 'Học 3 từ để mở rương', 'Study 3 cards to unlock')}
                      </div>
                    </div>
                  </div>
                  {chestClaimed && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
                </button>
              </div>
            </div>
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
