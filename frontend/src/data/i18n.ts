import type { Language } from '../types'

export const translations = {
  vi: {
    appName: 'ForumFlash',
    appTagline: 'Lộ trình IELTS 0 → 9.0+ chuẩn Huy Forum • Đấu trường PvP 1v1',
    nav: {
      roadmap: 'Lộ trình 0–9.0+',
      flashcards: 'Kho Từ vựng',
      grammar: 'Ngữ pháp',
      pvp: 'Đấu PvP 1v1',
      leaderboard: 'Bảng xếp hạng',
      garden: 'Vườn Mochi',
      stats: 'Tiến độ',
      settings: 'Tài khoản & Cài đặt',
      admin: 'Quản trị Admin',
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
    appName: 'ForumFlash',
    appTagline: 'IELTS 0 → 9.0+ Huy Forum Roadmap • 1v1 PvP Arena',
    nav: {
      roadmap: 'IELTS 0–9.0+ Map',
      flashcards: 'Vocabulary',
      grammar: 'Grammar',
      pvp: '1v1 PvP Arena',
      leaderboard: 'Leaderboards',
      garden: 'Mochi Garden',
      stats: 'Analytics',
      settings: 'Account & Settings',
      admin: 'Admin Portal',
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
