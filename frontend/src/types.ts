export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export type Language = 'vi' | 'en'
export type ThemeMode = 'light' | 'dark'
export type FontSizeMode = 'sm' | 'md' | 'lg'
export type AppTab =
  | 'roadmap'
  | 'flashcards'
  | 'grammar'
  | 'pvp'
  | 'leaderboard'
  | 'garden'
  | 'stats'
  | 'settings'
export type MemoryRating = 'again' | 'hard' | 'good' | 'easy'
export type MochiMood = 'happy' | 'excited' | 'studious' | 'proud' | 'sleepy' | 'love'

export interface AuthUser {
  id: number
  username: string
  email: string
  fullName: string
  avatarEmoji: string
  role: 'USER' | 'ADMIN'
  status: 'ACTIVE' | 'LOCKED'
  currentBand: string
  targetBand: string
  cefrLevel: CefrLevel
  dailyGoalCards: number
  placementDone: boolean
  xp: number
  streak: number
  bestStreak: number
  lastStudyDate: string | null
  seeds: number
  waterDrops: number
  mochiAffection: number
  eloRating: number
  pvpWins: number
  pvpLosses: number
  pvpDraws: number
  totalWordsMastered: number
  studyStateJson?: string | null
  createdAt?: string | null
}

export interface RoadmapStageDto {
  id: number
  code: string
  stageOrder: number
  bandRange: string
  cefrMapping: string
  titleVi: string
  titleEn: string
  descriptionVi: string
  descriptionEn: string
  strategyTipVi: string
  milestonesVi: string
  accentGradient: string
  targetWordCount: number
}

export interface VocabCard {
  id: string
  serverId?: number
  deckId: string
  word: string
  pos: string
  ipa: string
  meaningVi: string
  meaningEn: string
  exampleEn: string
  exampleVi: string
  collocations?: string[]
  paraphraseChain?: string
  bandTag?: string
  level: CefrLevel
  isCustom?: boolean
}

export interface VocabDeck {
  id: string
  serverId?: number
  stageId?: number
  bandRange?: string
  titleVi: string
  titleEn: string
  descriptionVi: string
  descriptionEn: string
  level: CefrLevel
  category: string
  color: 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'teal'
  isCustom?: boolean
}

export interface CardProgress {
  cardId: string
  status: 'new' | 'learning' | 'review' | 'mastered'
  ease: number
  intervalDays: number
  repetitions: number
  nextReviewAt: number
  lastReviewedAt: number
  starred?: boolean
}

export interface GrammarExercise {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanationVi: string
  explanationEn: string
}

export interface GrammarSection {
  headingVi: string
  headingEn: string
  contentVi: string
  contentEn: string
  formula?: string
  examples: { en: string; vi: string }[]
}

export interface GrammarLesson {
  id: string
  level: CefrLevel
  stageOrder?: number
  order: number
  titleVi: string
  titleEn: string
  summaryVi: string
  summaryEn: string
  durationMin: number
  sections: GrammarSection[]
  commonMistakeVi: string
  commonMistakeEn: string
  exercises: GrammarExercise[]
}

export interface PlacementQuestion {
  id: string
  level: CefrLevel
  question: string
  options: string[]
  correctIndex: number
  explanationVi: string
  explanationEn: string
}

export interface PlantSpecies {
  id: string
  nameVi: string
  nameEn: string
  descVi: string
  descEn: string
  seedCost: number
  waterNeededPerStage: number
  xpRewardOnBloom: number
  rarity: 'common' | 'rare' | 'epic'
  palette: {
    primary: string
    secondary: string
    accent: string
  }
}

export interface PlantedTree {
  plotIndex: number
  speciesId: string
  stage: 0 | 1 | 2 | 3
  waterCount: number
  plantedAt: number
  bloomedAt?: number
}

export interface MochiStory {
  id: string
  unlockThreshold: number
  unlockType: 'streak' | 'xp' | 'trees'
  titleVi: string
  titleEn: string
  storyVi: string
  storyEn: string
  mood: MochiMood
}

export interface StudyLogEntry {
  id: string
  timestamp: number
  dateKey: string
  type: 'flashcard' | 'quiz' | 'grammar' | 'placement' | 'garden' | 'pvp'
  titleVi: string
  titleEn: string
  xpEarned: number
  seedsEarned: number
  waterEarned: number
}

export interface UserState {
  profile: {
    name: string
    avatarEmoji: string
    currentLevel: CefrLevel
    currentBand?: string
    targetBand?: string
    dailyGoalCards: number
    placementDone: boolean
    accountEmail?: string
  }
  settings: {
    language: Language
    theme: ThemeMode
    fontSize: FontSizeMode
    accentVoice: 'en-US' | 'en-GB'
    autoPlayAudio: boolean
  }
  stats: {
    xp: number
    seeds: number
    waterDrops: number
    streak: number
    bestStreak: number
    lastStudyDate: string | null
    dailyCardsByDate: Record<string, number>
    dailyXpByDate: Record<string, number>
  }
  cardProgress: Record<string, CardProgress>
  completedGrammar: Record<string, { score: number; total: number; completedAt: number }>
  claimedRoadmapChests: string[]
  garden: PlantedTree[]
  mochiAffection: number
  customDecks: VocabDeck[]
  customCards: VocabCard[]
  history: StudyLogEntry[]
}

export type PvpSkill = 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'WRITING'
export type PvpMode = 'MIXED' | PvpSkill
export type PvpRoundCount = 7 | 10 | 15 | 30 | 50

export interface LearnedScope {
  maxStage: number
  focusWords: string[]
}

export type PvpQuestionType =
  | 'MCQ'
  | 'TRUE_FALSE'
  | 'FILL_BLANK'
  | 'SENTENCE_ORDER'
  | 'WORD_UPGRADE'

export interface PvpExamDeckSummary {
  order: number
  stageOrder: number
  bandLevel: string
  deckCode: string
  titleVi: string
  titleEn: string
  questionCount: number
  skills: string[]
  questionTypes: string[]
}

export interface PvpQuestionView {
  index: number
  id: number
  stageOrder?: number
  deckCode?: string
  deckTitleVi?: string | null
  deckTitleEn?: string | null
  skill: PvpSkill
  questionType: PvpQuestionType
  bandLevel: string
  promptVi: string
  questionText: string
  audioScript?: string | null
  optionsJson?: string | null
  hintVi?: string | null
  timeLimitSec: number
  basePoints: number
  correctOptionIndex?: number
  acceptedAnswers?: string | null
  explanationVi?: string | null
}

export interface PvpRoundState {
  roundIndex: number
  p1Answer: string | null
  p1Correct: boolean | null
  p1Points: number
  p1TimeMs: number
  p2Answer: string | null
  p2Correct: boolean | null
  p2Points: number
  p2TimeMs: number
}

export interface PvpMatchView {
  id: number
  roomPin: string
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED'
  mode: PvpMode
  bandFilter: string
  deckCode?: string | null
  deckTitle?: string | null
  totalRounds: number
  vsBot: boolean
  isLocalGuestMatch?: boolean
  isDailyBlitz?: boolean
  challengeTarget?: {
    challengerName: string
    targetScore: number
  }
  viewerRole: 'P1' | 'P2'
  player1Id: number
  player1Name: string
  player1Avatar: string
  player1EloBefore: number
  player1Score: number
  player1Correct: number
  player1EloDelta: number
  player2Id: number | null
  player2Name: string | null
  player2Avatar: string | null
  player2EloBefore: number
  player2Score: number
  player2Correct: number
  player2EloDelta: number
  winnerUserId: number | null
  questions: PvpQuestionView[]
  rounds: PvpRoundState[]
}

export interface LeaderboardEntry {
  rank: number
  userId: number
  username: string
  fullName: string
  avatarEmoji: string
  currentBand: string
  targetBand: string
  eloRating: number
  rankTier: string
  pvpWins: number
  pvpLosses: number
  streak: number
  bestStreak: number
  xp: number
  totalWordsMastered: number
}
