import confetti from 'canvas-confetti'
import { Award, CheckCircle2, Compass, Lightbulb, X } from 'lucide-react'
import { useState } from 'react'
import { PLACEMENT_QUESTIONS } from '../data/gamificationData'
import { tText } from '../data/i18n'
import type { CefrLevel, Language } from '../types'

interface PlacementModalProps {
  lang: Language
  onClose: () => void
  onFinishPlacement: (recommendedLevel: CefrLevel, score: number, total: number) => void
}

function scoreToCefr(score: number): CefrLevel {
  if (score <= 2) return 'A1'
  if (score <= 4) return 'A2'
  if (score <= 6) return 'B1'
  if (score <= 7) return 'B2'
  if (score <= 9) return 'C1'
  return 'C2'
}

export function PlacementModal({ lang, onClose, onFinishPlacement }: PlacementModalProps) {
  const [idx, setIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = PLACEMENT_QUESTIONS[idx]

  const handleNext = () => {
    if (selectedOpt === null) return
    const nextScore = score + (selectedOpt === current.correctIndex ? 1 : 0)
    if (idx + 1 < PLACEMENT_QUESTIONS.length) {
      setScore(nextScore)
      setIdx(idx + 1)
      setSelectedOpt(null)
    } else {
      setScore(nextScore)
      setDone(true)
      const level = scoreToCefr(nextScore)
      onFinishPlacement(level, nextScore, PLACEMENT_QUESTIONS.length)
      try {
        void confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } })
      } catch {
        // ignore
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {tText(lang, 'Kiểm Tra Trình Độ Xếp Lớp CEFR', 'CEFR Placement Diagnostic')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tText(lang, '10 câu hỏi nhanh từ A1 đến C2 cùng Mochi', '10 quick questions from A1 to C2 with Mochi')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <Award className="h-9 w-9" />
            </div>
            <div className="mt-3 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {tText(lang, 'Kết quả đánh giá của bạn', 'Your Recommended Level')}
            </div>
            <div className="mt-1 text-4xl font-extrabold text-slate-900 dark:text-white">
              CEFR {scoreToCefr(score)}
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {tText(
                lang,
                `Bạn trả lời đúng ${score}/${PLACEMENT_QUESTIONS.length} câu! Đã cộng +60 XP, +3 Hạt giống và cập nhật lộ trình gợi ý.`,
                `You scored ${score}/${PLACEMENT_QUESTIONS.length}! Earned +60 XP, +3 Seeds and updated your recommended level.`,
              )}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-500"
            >
              {tText(lang, 'Khám phá bản đồ học ngay', 'Explore Study Map')}
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                {tText(lang, 'Cấp độ câu hỏi:', 'Item Level:')} {current.level}
              </span>
              <span className="text-slate-500">
                {idx + 1} / {PLACEMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${((idx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <p className="pt-1 text-base font-bold text-slate-900 dark:text-white">
              {current.question}
            </p>

            <div className="space-y-2">
              {current.options.map((opt, optIdx) => {
                const isChosen = selectedOpt === optIdx
                const isRight = optIdx === current.correctIndex
                let cls =
                  'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100'
                if (selectedOpt !== null) {
                  if (isRight) {
                    cls =
                      'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                  } else if (isChosen) {
                    cls =
                      'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                  } else {
                    cls = 'border-slate-200 opacity-50 dark:border-slate-800'
                  }
                }
                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={selectedOpt !== null}
                    onClick={() => setSelectedOpt(optIdx)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
                  >
                    <span>{opt}</span>
                    {selectedOpt !== null && isRight && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedOpt !== null && (
              <div className="flex items-start gap-2 rounded-2xl bg-slate-100 p-3.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                <span>{tText(lang, current.explanationVi, current.explanationEn)}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={handleNext}
                className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                {idx + 1 < PLACEMENT_QUESTIONS.length
                  ? tText(lang, 'Câu tiếp theo →', 'Next Question →')
                  : tText(lang, 'Xem kết quả xếp lớp', 'See My Level')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
