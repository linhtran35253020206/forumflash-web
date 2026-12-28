import confetti from 'canvas-confetti'
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { GRAMMAR_LESSONS } from '../data/grammarData'
import { tText } from '../data/i18n'
import type { CefrLevel, GrammarLesson, UserState } from '../types'
import { speakText } from '../utils/speech'

interface GrammarViewProps {
  state: UserState
  initialLessonId?: string | null
  onClearInitialLesson?: () => void
  onCompleteGrammar: (lesson: GrammarLesson, score: number, total: number) => void
}

const LEVELS: ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function GrammarView({
  state,
  initialLessonId,
  onClearInitialLesson,
  onCompleteGrammar,
}: GrammarViewProps) {
  const lang = state.settings.language
  const accent = state.settings.accentVoice

  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL')
  const [activeLesson, setActiveLesson] = useState<GrammarLesson | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (initialLessonId) {
      const found = GRAMMAR_LESSONS.find((g) => g.id === initialLessonId)
      if (found) {
        setActiveLesson(found)
        setAnswers({})
        setSubmitted(false)
      }
      onClearInitialLesson?.()
    }
  }, [initialLessonId, onClearInitialLesson])

  const filteredLessons = useMemo(
    () =>
      GRAMMAR_LESSONS.filter((l) => (levelFilter === 'ALL' ? true : l.level === levelFilter)),
    [levelFilter],
  )

  if (activeLesson) {
    const allAnswered = activeLesson.exercises.every((ex) => answers[ex.id] !== undefined)
    const correctCount = activeLesson.exercises.filter(
      (ex) => answers[ex.id] === ex.correctIndex,
    ).length

    const handleSubmitQuiz = () => {
      if (!allAnswered || submitted) return
      setSubmitted(true)
      onCompleteGrammar(activeLesson, correctCount, activeLesson.exercises.length)
      if (correctCount >= Math.ceil(activeLesson.exercises.length / 2)) {
        try {
          void confetti({ particleCount: 65, spread: 60, origin: { y: 0.65 } })
        } catch {
          // ignore
        }
      }
    }

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {tText(lang, 'Lộ trình ngữ pháp', 'Grammar Roadmap')}
          </button>
          <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            CEFR {activeLesson.level} • {activeLesson.durationMin}{' '}
            {tText(lang, 'phút đọc', 'min read')}
          </span>
        </div>

        {/* Lesson Header */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {tText(lang, activeLesson.titleVi, activeLesson.titleEn)}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {tText(lang, activeLesson.summaryVi, activeLesson.summaryEn)}
          </p>

          {/* Theory Sections */}
          <div className="mt-6 space-y-6">
            {activeLesson.sections.map((sec, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {tText(lang, sec.headingVi, sec.headingEn)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {tText(lang, sec.contentVi, sec.contentEn)}
                </p>

                {sec.formula && (
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 px-4 py-3 text-xs font-mono-ipa font-semibold text-emerald-300 dark:bg-slate-950">
                    {sec.formula}
                  </pre>
                )}

                <div className="mt-3.5 space-y-2">
                  {sec.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-3 rounded-xl bg-white p-3 text-xs shadow-2xs dark:bg-slate-900"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          “{ex.en}”
                        </div>
                        <div className="mt-0.5 text-slate-500 dark:text-slate-400">→ {ex.vi}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ex.en, accent)}
                        className="shrink-0 rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-slate-800"
                        title={tText(lang, 'Nghe câu mẫu', 'Listen')}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Common Mistake Alert */}
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="font-extrabold">
                  {tText(lang, 'Lưu ý tránh bẫy thường gặp', 'Watch Out: Common Pitfall')}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                  {tText(lang, activeLesson.commonMistakeVi, activeLesson.commonMistakeEn)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Practice Exercises */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              ✍️ {tText(lang, 'Bài tập thực hành củng cố', 'Interactive Practice Check')}
            </h3>
            {submitted && (
              <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                {tText(lang, 'Điểm số:', 'Score:')} {correctCount}/{activeLesson.exercises.length}
              </span>
            )}
          </div>

          <div className="mt-5 space-y-5">
            {activeLesson.exercises.map((ex, qIdx) => {
              const selected = answers[ex.id]
              return (
                <div
                  key={ex.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {qIdx + 1}. {ex.question}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {ex.options.map((opt, optIdx) => {
                      const isChosen = selected === optIdx
                      const isRight = optIdx === ex.correctIndex
                      let cls =
                        'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'

                      if (!submitted && isChosen) {
                        cls =
                          'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-200'
                      } else if (submitted) {
                        if (isRight) {
                          cls =
                            'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                        } else if (isChosen) {
                          cls =
                            'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                        } else {
                          cls = 'border-slate-200 opacity-55 dark:border-slate-800'
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [ex.id]: optIdx,
                            }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${cls}`}
                        >
                          <span>{opt}</span>
                          {submitted && isRight && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {submitted && (
                    <div className="mt-3 rounded-xl bg-white p-3 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {tText(lang, 'Giải thích:', 'Explanation:')}
                      </span>{' '}
                      {tText(lang, ex.explanationVi, ex.explanationEn)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {!submitted ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmitQuiz}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                {tText(lang, 'Nộp bài & Nhận hạt giống', 'Submit & Claim Seeds')}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  🎉 +{20 + correctCount * 10} XP • +2 🌱 • +2 💧
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({})
                    setSubmitted(false)
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  {tText(lang, 'Làm lại bài tập', 'Retry Quiz')}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLesson(null)}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  {tText(lang, 'Học bài tiếp theo →', 'Back to Lessons →')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-teal-200/80 bg-gradient-to-r from-teal-700 via-emerald-700 to-emerald-600 p-6 text-white shadow-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          <BookOpenCheck className="h-3.5 w-3.5" />
          CEFR Grammar A1 – C2
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold">
          {tText(
            lang,
            'Lộ trình Ngữ pháp Tinh gọn & Trực quan',
            'Structured CEFR Micro-Grammar Curriculum',
          )}
        </h2>
        <p className="mt-1 text-sm text-emerald-50/90">
          {tText(
            lang,
            'Lý thuyết cô đọng trong 5 phút, công thức rõ ràng, cảnh báo lỗi sai phổ biến và bài tập có giải thích chi tiết.',
            '5-minute bite-sized explanations, clear formulas, pitfall alerts, and explained practice questions.',
          )}
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevelFilter(lv)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              levelFilter === lv
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {lv === 'ALL' ? tText(lang, 'Tất cả cấp độ', 'All Levels') : lv}
          </button>
        ))}
      </div>

      {/* Lessons List */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredLessons.map((lesson) => {
          const done = state.completedGrammar[lesson.id]
          return (
            <div
              key={lesson.id}
              onClick={() => {
                setActiveLesson(lesson)
                setAnswers({})
                setSubmitted(false)
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      CEFR {lesson.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.durationMin} {tText(lang, 'phút', 'min')}
                    </span>
                  </div>
                  {done && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {done.score}/{done.total}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                  {tText(lang, lesson.titleVi, lesson.titleEn)}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {tText(lang, lesson.summaryVi, lesson.summaryEn)}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-bold text-emerald-600 dark:border-slate-800 dark:text-emerald-400">
                <span>
                  {lesson.sections.length} {tText(lang, 'phần lý thuyết', 'sections')} •{' '}
                  {lesson.exercises.length} {tText(lang, 'bài tập', 'exercises')}
                </span>
                <span>{done ? tText(lang, 'Ôn lại bài →', 'Review →') : tText(lang, 'Học ngay →', 'Start →')}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
