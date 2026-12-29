import {
  Award,
  BookOpen,
  Compass,
  Crown,
  Flame,
  GraduationCap,
  Rocket,
  Shield,
  Sparkles,
  Sprout,
} from 'lucide-react'

export function LexiArenaLogo({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="lexi-crest-bg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="52%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="lexi-crest-bolt" x1="20" y1="14" x2="44" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#lexi-crest-bg)" />
      <path
        d="M32 11L49 18.5V31.5C49 42.6 41.8 50.8 32 54C22.2 50.8 15 42.6 15 31.5V18.5L32 11Z"
        fill="white"
        fillOpacity="0.14"
        stroke="white"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      <path
        d="M34.5 18L23 34H31.5L29.5 46L41 30H32.5L34.5 18Z"
        fill="url(#lexi-crest-bolt)"
        stroke="#fffbeb"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const AVATAR_CHOICES = [
  { code: 'OWL', labelVi: 'Cú Học Thuật', labelEn: 'Scholar Owl' },
  { code: 'EAGLE', labelVi: 'Đại Bàng 9.0', labelEn: 'Summit Eagle' },
  { code: 'FOX', labelVi: 'Cáo Chiến Thuật', labelEn: 'Tactical Fox' },
  { code: 'SPROUT', labelVi: 'Mầm Xanh Mochi', labelEn: 'Mochi Sprout' },
  { code: 'ROCKET', labelVi: 'Tên Lửa Bứt Phá', labelEn: 'Boost Rocket' },
  { code: 'CROWN', labelVi: 'Quán Quân Arena', labelEn: 'Arena Champion' },
  { code: 'GRAD', labelVi: 'Tân Học Giả', labelEn: 'Academic Fellow' },
  { code: 'SHIELD', labelVi: 'Chiến Binh ELO', labelEn: 'ELO Duelist' },
] as const

export function AvatarBadge({
  avatar,
  size = 'md',
}: {
  avatar?: string | null
  size?: 'sm' | 'md' | 'lg'
}) {
  const raw = (avatar || 'OWL').trim()
  const dim =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : size === 'lg'
        ? 'h-13 w-13 rounded-2xl'
        : 'h-10 w-10 rounded-xl'
  const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'

  // Map both clean codes AND legacy emojis from older DB rows to crisp SVG badges
  if (raw === 'EAGLE' || raw === '🦅') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Award className={iconDim} />
      </span>
    )
  }
  if (raw === 'FOX' || raw === '🦊') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Flame className={iconDim} />
      </span>
    )
  }
  if (raw === 'SPROUT' || raw === '🌱' || raw === '🍡') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Sprout className={iconDim} />
      </span>
    )
  }
  if (raw === 'ROCKET' || raw === '🚀') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Rocket className={iconDim} />
      </span>
    )
  }
  if (raw === 'CROWN' || raw === '👑') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Crown className={iconDim} />
      </span>
    )
  }
  if (raw === 'GRAD' || raw === '🎓') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <GraduationCap className={iconDim} />
      </span>
    )
  }
  if (raw === 'SHIELD' || raw === '🐼' || raw === 'PANDA') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Shield className={iconDim} />
      </span>
    )
  }
  if (raw === 'BOT' || raw === '🤖') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-slate-700 to-indigo-800 text-amber-300 shadow-2xs ${dim}`}
        aria-hidden="true"
      >
        <Compass className={iconDim} />
      </span>
    )
  }

  // Default: OWL / Scholar BookOpen + Sparkles
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-2xs ${dim}`}
      aria-hidden="true"
    >
      {raw === 'SPARK' ? <Sparkles className={iconDim} /> : <BookOpen className={iconDim} />}
    </span>
  )
}
