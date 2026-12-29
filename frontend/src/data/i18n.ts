import type { Language } from '../types'

export const translations = {
  vi: {
    appName: 'LexiArena',
    appTagline: 'Học viện Từ vựng IELTS 0 → 9.0+ • Đấu trường Đối kháng 1v1',
    navGroups: {
      learn: 'Học tập',
      compete: 'Thi đấu',
      personal: 'Cá nhân',
    },
    nav: {
      roadmap: 'Lộ trình 0–9.0+',
      flashcards: 'Kho Từ vựng',
      grammar: 'Ngữ pháp',
      pvp: 'Đấu trường 1v1',
      leaderboard: 'Bảng xếp hạng',
      garden: 'Vườn Mochi',
      stats: 'Tiến độ học',
      settings: 'Tài khoản',
    },
    statsBar: {
      streak: 'Chuỗi ngày',
      days: 'ngày',
      xp: 'Điểm XP',
      seeds: 'Hạt giống',
      water: 'Giọt sương',
      dailyGoal: 'Mục tiêu hôm nay',
      cardsUnit: 'thẻ',
    },
    common: {
      start: 'Bắt đầu',
      continue: 'Tiếp tục',
      review: 'Ôn tập',
      completed: 'Đã hoàn thành',
      back: 'Quay lại',
      save: 'Lưu lại',
      cancel: 'Hủy',
      close: 'Đóng',
      level: 'Trình độ',
      allLevels: 'Tất cả cấp độ',
    },
  },
  en: {
    appName: 'LexiArena',
    appTagline: 'IELTS 0 → 9.0+ Academic Lexicon • Live 1v1 PvP Arena',
    navGroups: {
      learn: 'Academy',
      compete: 'Competition',
      personal: 'Personal',
    },
    nav: {
      roadmap: 'IELTS 0–9.0+ Map',
      flashcards: 'Vocabulary',
      grammar: 'Grammar',
      pvp: '1v1 Arena',
      leaderboard: 'Leaderboards',
      garden: 'Mochi Garden',
      stats: 'Progress',
      settings: 'Account',
    },
    statsBar: {
      streak: 'Day Streak',
      days: 'days',
      xp: 'Total XP',
      seeds: 'Seeds',
      water: 'Dewdrops',
      dailyGoal: 'Daily Goal',
      cardsUnit: 'cards',
    },
    common: {
      start: 'Start',
      continue: 'Continue',
      review: 'Review',
      completed: 'Completed',
      back: 'Back',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      level: 'Level',
      allLevels: 'All Levels',
    },
  },
} as const

export function tText(lang: Language, vi: string, en: string): string {
  return lang === 'vi' ? vi : en
}
