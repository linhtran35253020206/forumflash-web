import { Heart, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { tText } from '../data/i18n'
import type { Language, MochiMood } from '../types'

interface MochiSvgProps {
  mood?: MochiMood
  size?: number
  className?: string
}

export function MochiSvg({ mood = 'happy', size = 84, className = '' }: MochiSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="60" cy="104" rx="34" ry="7" fill="#10b981" opacity="0.18" />

      {/* Top Sprout Leaf on Mochi's Head */}
      <g className="animate-leaf-sway">
        <path d="M60 28 L60 18" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M60 19 C60 10 74 8 77 16 C72 20 65 21 60 19 Z"
          fill="#34d399"
          stroke="#059669"
          strokeWidth="2"
        />
        <path
          d="M60 20 C60 12 47 10 44 17 C49 21 55 21 60 20 Z"
          fill="#6ee7b7"
          stroke="#059669"
          strokeWidth="2"
        />
      </g>

      {/* Optional Crown for Proud Mood */}
      {mood === 'proud' && (
        <path
          d="M44 31 L49 21 L60 27 L71 21 L76 31 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Squishy Mochi Body */}
      <path
        d="M22 68 C22 42 38 28 60 28 C82 28 98 42 98 68 C98 89 84 98 60 98 C36 98 22 89 22 68 Z"
        fill="#FFFDF9"
        stroke="#10b981"
        strokeWidth="3"
      />
      {/* Subtle Cream Inner Highlight */}
      <path
        d="M32 50 C37 38 48 34 60 34"
        stroke="#d1fae5"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Rosy Cheeks */}
      <ellipse cx="36" cy="69" rx="7" ry="4.2" fill="#fda4af" opacity="0.75" />
      <ellipse cx="84" cy="69" rx="7" ry="4.2" fill="#fda4af" opacity="0.75" />

      {/* Eyes by Mood */}
      {mood === 'excited' || mood === 'love' ? (
        <>
          <path
            d="M40 61 Q45 55 50 61"
            stroke="#1e293b"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M70 61 Q75 55 80 61"
            stroke="#1e293b"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'sleepy' ? (
        <>
          <path
            d="M40 62 Q45 66 50 62"
            stroke="#475569"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M70 62 Q75 66 80 62"
            stroke="#475569"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="45" cy="60" r="4.5" fill="#1e293b" />
          <circle cx="43.5" cy="58.5" r="1.5" fill="#ffffff" />
          <circle cx="75" cy="60" r="4.5" fill="#1e293b" />
          <circle cx="73.5" cy="58.5" r="1.5" fill="#ffffff" />
        </>
      )}

      {/* Round Glasses for Studious Mood */}
      {mood === 'studious' && (
        <g stroke="#0f766e" strokeWidth="2.4">
          <circle cx="45" cy="60" r="9.5" fill="#ccfbf1" fillOpacity="0.25" />
          <circle cx="75" cy="60" r="9.5" fill="#ccfbf1" fillOpacity="0.25" />
          <line x1="54.5" y1="60" x2="65.5" y2="60" />
        </g>
      )}

      {/* Mouth by Mood */}
      {mood === 'excited' ? (
        <path
          d="M53 68 Q60 78 67 68 Z"
          fill="#fb7185"
          stroke="#1e293b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : mood === 'sleepy' ? (
        <circle cx="60" cy="70" r="3" fill="#94a3b8" />
      ) : (
        <path
          d="M53 68 Q60 74 67 68"
          stroke="#1e293b"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Floating Hearts for Love Mood */}
      {mood === 'love' && (
        <path
          d="M92 34 C92 30 97 29 99 33 C101 29 106 30 106 34 C106 39 99 43 99 43 C99 43 92 39 92 34 Z"
          fill="#f43f5e"
        />
      )}

      {/* Little Mochi Arms */}
      <path
        d="M23 73 Q16 77 21 82"
        stroke="#10b981"
        strokeWidth="3"
        strokeLinecap="round"
        fill="#FFFDF9"
      />
      <path
        d="M97 73 Q104 77 99 82"
        stroke="#10b981"
        strokeWidth="3"
        strokeLinecap="round"
        fill="#FFFDF9"
      />
    </svg>
  )
}

interface MochiCompanionWidgetProps {
  lang: Language
  streak: number
  studiedToday: number
  dailyGoal: number
  affection: number
  onPetMochi: () => void
}

const QUOTES_VI = [
  'Mỗi ngày 10 thẻ từ nhỏ thôi, một năm bạn đã làm chủ hơn 3.000 từ rồi đó!',
  'Đừng sợ quên từ nhé — lần ôn lại ngay khi sắp quên mới giúp não nhớ sâu nhất!',
  'Đọc to câu ví dụ lên một lần xem, Mochi thích nghe giọng bạn lắm!',
  'Mỗi bài ngữ pháp hoàn thành sẽ tặng thêm giọt sương tưới vườn cây xanh mát!',
  'Bạn đang giữ nhịp học rất tuyệt, cứ thong thả tiến từng bước nhé!',
]

const QUOTES_EN = [
  'Just 10 flashcards a day adds up to over 3,000 mastered words a year!',
  'Forgetting is part of learning—reviewing right before a word fades locks it in!',
  'Try reading one example sentence out loud; Mochi loves cheering you on!',
  'Every completed grammar lesson drops fresh dew for our growing garden!',
  'You are building an awesome rhythm—one calm step at a time!',
]

export function MochiCompanionWidget({
  lang,
  streak,
  studiedToday,
  dailyGoal,
  affection,
  onPetMochi,
}: MochiCompanionWidgetProps) {
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [justPetted, setJustPetted] = useState(false)

  const mood: MochiMood = justPetted
    ? 'love'
    : studiedToday >= dailyGoal
      ? 'proud'
      : studiedToday > 0
        ? 'studious'
        : streak >= 3
          ? 'excited'
          : 'happy'

  const handlePet = () => {
    setJustPetted(true)
    setQuoteIdx((i) => (i + 1) % QUOTES_VI.length)
    onPetMochi()
    setTimeout(() => setJustPetted(false), 1400)
  }

  const quotes = lang === 'vi' ? QUOTES_VI : QUOTES_EN

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/90 via-white to-teal-50/40 p-3.5 shadow-2xs dark:border-emerald-500/20 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{tText(lang, 'Bạn đồng hành Mochi', 'Mochi Companion')}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold tabular-nums text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
          {affection}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-2.5">
        <div
          onClick={handlePet}
          title={tText(lang, 'Chạm để vỗ về Mochi', 'Tap to pet Mochi')}
          className={`shrink-0 cursor-pointer select-none ${justPetted ? 'animate-mochi-pop' : 'animate-mochi-float'}`}
        >
          <MochiSvg mood={mood} size={62} />
        </div>
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          “{quotes[quoteIdx]}”
        </p>
      </div>

      <button
        type="button"
        onClick={handlePet}
        className="btn-tactile mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white/95 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-slate-700"
      >
        <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
        <span>{tText(lang, 'Cổ vũ cùng Mochi', 'Cheer with Mochi')}</span>
      </button>
    </div>
  )
}
