import type { StudyLogEntry, UserState } from '../types'

const STORAGE_KEY = 'lexiarena_web_state_v2'
const CYBER_DARK_MIGRATION_KEY = 'lexiarena_cyber_dark_v5'

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getYesterdayKey(date: Date = new Date()): string {
  const prev = new Date(date)
  prev.setDate(prev.getDate() - 1)
  return getDateKey(prev)
}

export function createDefaultUserState(): UserState {
  return {
    profile: {
      name: 'Học viên Mochi',
      avatarEmoji: 'OWL',
      currentLevel: 'A1',
      dailyGoalCards: 10,
      placementDone: false,
    },
    settings: {
      language: 'vi',
      theme: 'dark',
      fontSize: 'md',
      accentVoice: 'en-US',
      autoPlayAudio: true,
    },
    stats: {
      xp: 25,
      seeds: 6,
      waterDrops: 4,
      streak: 1,
      bestStreak: 1,
      lastStudyDate: getDateKey(),
      dailyCardsByDate: {},
      dailyXpByDate: { [getDateKey()]: 25 },
    },
    cardProgress: {},
    completedGrammar: {},
    claimedRoadmapChests: [],
    garden: [
      {
        plotIndex: 0,
        speciesId: 'plant-clover',
        stage: 1,
        waterCount: 2,
        plantedAt: Date.now() - 3600 * 1000,
      },
    ],
    mochiAffection: 3,
    customDecks: [],
    customCards: [],
    history: [
      {
        id: 'welcome-log',
        timestamp: Date.now(),
        dateKey: getDateKey(),
        type: 'garden',
        titleVi: 'Chào mừng đến với LexiArena & nhận hạt giống khởi đầu!',
        titleEn: 'Welcome to LexiArena & claimed starter garden seeds!',
        xpEarned: 25,
        seedsEarned: 6,
        waterEarned: 4,
      },
    ],
  }
}

export function loadUserState(): UserState {
  if (typeof window === 'undefined') return createDefaultUserState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultUserState()
    const parsed = JSON.parse(raw) as Partial<UserState>
    const def = createDefaultUserState()
    const mergedSettings = { ...def.settings, ...(parsed.settings ?? {}) }
    if (!window.localStorage.getItem(CYBER_DARK_MIGRATION_KEY)) {
      mergedSettings.theme = 'dark'
      window.localStorage.setItem(CYBER_DARK_MIGRATION_KEY, '1')
    }
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile ?? {}) },
      settings: mergedSettings,
      stats: { ...def.stats, ...(parsed.stats ?? {}) },
    }
  } catch {
    return createDefaultUserState()
  }
}

export function saveUserState(state: UserState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota error
  }
}

export function applyStudyReward(
  prev: UserState,
  reward: {
    xp: number
    seeds: number
    water: number
    cardsStudied?: number
    logType: StudyLogEntry['type']
    titleVi: string
    titleEn: string
  },
): UserState {
  const today = getDateKey()
  const yesterday = getYesterdayKey()
  let nextStreak = prev.stats.streak
  if (prev.stats.lastStudyDate !== today) {
    if (prev.stats.lastStudyDate === yesterday) {
      nextStreak = prev.stats.streak + 1
    } else {
      nextStreak = 1
    }
  }
  const bestStreak = Math.max(prev.stats.bestStreak, nextStreak)
  const prevTodayCards = prev.stats.dailyCardsByDate[today] ?? 0
  const prevTodayXp = prev.stats.dailyXpByDate[today] ?? 0

  const newLog: StudyLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    dateKey: today,
    type: reward.logType,
    titleVi: reward.titleVi,
    titleEn: reward.titleEn,
    xpEarned: reward.xp,
    seedsEarned: reward.seeds,
    waterEarned: reward.water,
  }

  return {
    ...prev,
    stats: {
      ...prev.stats,
      xp: prev.stats.xp + reward.xp,
      seeds: prev.stats.seeds + reward.seeds,
      waterDrops: prev.stats.waterDrops + reward.water,
      streak: nextStreak,
      bestStreak,
      lastStudyDate: today,
      dailyCardsByDate: {
        ...prev.stats.dailyCardsByDate,
        [today]: prevTodayCards + (reward.cardsStudied ?? 0),
      },
      dailyXpByDate: {
        ...prev.stats.dailyXpByDate,
        [today]: prevTodayXp + reward.xp,
      },
    },
    history: [newLog, ...prev.history].slice(0, 60),
  }
}
