import type {
  AuthUser,
  CefrLevel,
  LeaderboardEntry,
  PvpExamDeckSummary,
  PvpMatchView,
  PvpMode,
  PvpQuestionType,
  PvpQuestionView,
  PvpSkill,
  RoadmapStageDto,
  VocabCard,
  VocabDeck,
} from '../types'

const TOKEN_KEY = 'lexiarena_jwt_token_v2'
const API_BASE = import.meta.env.VITE_API_BASE ?? '/api'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token)
  } else {
    window.localStorage.removeItem(TOKEN_KEY)
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) ?? {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  })

  if (!res.ok) {
    let errMsg = `Lỗi kết nối máy chủ (${res.status})`
    try {
      const errBody = (await res.json()) as { message?: string }
      if (errBody?.message) errMsg = errBody.message
    } catch {
      // ignore json parse failure
    }
    throw new Error(errMsg)
  }

  return (await res.json()) as T
}

// ============================================================================
// REAL-TIME VISITOR HEARTBEAT & TRAFFIC ANALYTICS
// ============================================================================
const VISITOR_KEY = 'lexiarena_visitor_id_v1'
const SESSION_KEY = 'lexiarena_session_id_v1'

function randomId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function detectVisitorClientInfo(): {
  visitorId: string
  sessionId: string
  deviceType: string
  browser: string
  referrer: string
} {
  if (typeof window === 'undefined') {
    return {
      visitorId: 'ssr',
      sessionId: 'ssr',
      deviceType: 'Desktop',
      browser: 'Chrome',
      referrer: '',
    }
  }

  let visitorId = window.localStorage.getItem(VISITOR_KEY)
  if (!visitorId) {
    visitorId = randomId('vis')
    window.localStorage.setItem(VISITOR_KEY, visitorId)
  }

  let sessionId = window.sessionStorage.getItem(SESSION_KEY)
  if (!sessionId) {
    sessionId = randomId('ses')
    window.sessionStorage.setItem(SESSION_KEY, sessionId)
  }

  const ua = navigator.userAgent || ''
  let deviceType = 'Desktop'
  if (/Tablet|iPad/i.test(ua)) deviceType = 'Tablet'
  else if (/Mobi|Android|iPhone/i.test(ua)) deviceType = 'Mobile'

  let browser = 'Other'
  if (/Edg\//i.test(ua)) browser = 'Edge'
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome'
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari'
  else if (/Firefox\//i.test(ua)) browser = 'Firefox'

  return {
    visitorId,
    sessionId,
    deviceType,
    browser,
    referrer: document.referrer ? document.referrer.slice(0, 180) : 'Direct',
  }
}

export async function apiTrackHeartbeat(pagePath: string, isNewPageview: boolean): Promise<void> {
  try {
    const info = detectVisitorClientInfo()
    await apiFetch('/analytics/heartbeat', {
      method: 'POST',
      body: JSON.stringify({
        ...info,
        pagePath,
        isNewPageview,
      }),
    })
  } catch {
    // non-blocking telemetry
  }
}

// ============================================================================
// AUTHENTICATION & USER PROFILE
// ============================================================================
export interface AuthResponse {
  token: string
  user: AuthUser
}

export async function apiRegister(payload: {
  username: string
  email: string
  password: string
  fullName: string
  targetBand?: string
  avatarEmoji?: string
}): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  setAuthToken(data.token)
  return data
}

export async function apiLogin(payload: {
  identifier: string
  password: string
}): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  setAuthToken(data.token)
  return data
}

export async function apiGetMe(): Promise<AuthUser> {
  return apiFetch<AuthUser>('/auth/me')
}

export async function apiUpdateProfile(payload: {
  fullName?: string
  avatarEmoji?: string
  currentBand?: string
  targetBand?: string
  cefrLevel?: string
  dailyGoalCards?: number
  placementDone?: boolean
}): Promise<AuthUser> {
  return apiFetch<AuthUser>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function apiSyncStudyState(payload: {
  xp: number
  streak: number
  bestStreak: number
  lastStudyDate: string | null
  seeds: number
  waterDrops: number
  mochiAffection: number
  totalWordsMastered: number
  cefrLevel: string
  currentBand?: string
  placementDone: boolean
  studyStateJson: string
}): Promise<AuthUser> {
  return apiFetch<AuthUser>('/auth/sync-state', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function apiChangePassword(payload: {
  currentPassword: string
  newPassword: string
}): Promise<{ success: boolean; message: string }> {
  return apiFetch('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiForgotPassword(email: string): Promise<{
  success: boolean
  emailSent: boolean
  message: string
  devOtpCode?: string
}> {
  return apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function apiResetPassword(payload: {
  email: string
  otpCode: string
  newPassword: string
}): Promise<{ success: boolean; message: string }> {
  return apiFetch('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

// ============================================================================
// CURRICULUM (ROADMAP 0 -> 9.0+, DECKS, CARDS & SRS PROGRESS)
// ============================================================================
export interface ServerDeckRaw {
  id: number
  slug: string
  stageId: number | null
  bandRange: string
  level: string
  category: string
  titleVi: string
  titleEn: string
  descriptionVi: string
  descriptionEn: string
  color: string
  systemDeck: boolean
  ownerUserId: number | null
}

export interface ServerCardRaw {
  id: number
  deckId: number
  word: string
  pos: string
  ipa: string
  meaningVi: string
  meaningEn: string
  exampleEn: string
  exampleVi: string
  collocations?: string | null
  paraphraseChain?: string | null
  level: string
  bandTag?: string | null
}

export interface ServerCardProgressRaw {
  cardKey: string
  status: 'new' | 'learning' | 'review' | 'mastered'
  ease: number
  intervalDays: number
  repetitions: number
  nextReviewAt: number
  lastReviewedAt: number
  starred: boolean
}

export function mapServerDeck(d: ServerDeckRaw): VocabDeck {
  const validColors = ['emerald', 'sky', 'amber', 'violet', 'rose', 'teal'] as const
  const col = (validColors.includes(d.color as (typeof validColors)[number])
    ? d.color
    : 'emerald') as VocabDeck['color']
  return {
    id: `srv-deck-${d.id}`,
    serverId: d.id,
    stageId: d.stageId ?? undefined,
    bandRange: d.bandRange,
    titleVi: d.titleVi,
    titleEn: d.titleEn,
    descriptionVi: d.descriptionVi,
    descriptionEn: d.descriptionEn,
    level: (d.level as CefrLevel) || 'B1',
    category: d.category,
    color: col,
    isCustom: !d.systemDeck,
  }
}

export function mapServerCard(c: ServerCardRaw): VocabCard {
  const cols = c.collocations
    ? c.collocations
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
    : []
  return {
    id: `srv-card-${c.id}`,
    serverId: c.id,
    deckId: `srv-deck-${c.deckId}`,
    word: c.word,
    pos: c.pos,
    ipa: c.ipa,
    meaningVi: c.meaningVi,
    meaningEn: c.meaningEn,
    exampleEn: c.exampleEn,
    exampleVi: c.exampleVi,
    collocations: cols,
    paraphraseChain: c.paraphraseChain ?? undefined,
    bandTag: c.bandTag ?? undefined,
    level: (c.level as CefrLevel) || 'B1',
  }
}

export async function apiBootstrapCurriculum(): Promise<{
  stages: RoadmapStageDto[]
  decks: VocabDeck[]
  cards: VocabCard[]
  rawDecks: ServerDeckRaw[]
  rawCards: ServerCardRaw[]
  cardProgress: ServerCardProgressRaw[]
}> {
  const raw = await apiFetch<{
    stages: RoadmapStageDto[]
    decks: ServerDeckRaw[]
    cards: ServerCardRaw[]
    cardProgress: ServerCardProgressRaw[]
  }>('/curriculum/bootstrap')

  const normalizedStages: RoadmapStageDto[] = (raw.stages ?? []).map((s) => ({
    ...s,
    strategyTipVi: s.strategyTipVi ?? '',
  }))

  return {
    stages: normalizedStages,
    decks: raw.decks.map(mapServerDeck),
    cards: raw.cards.map(mapServerCard),
    rawDecks: raw.decks,
    rawCards: raw.cards,
    cardProgress: raw.cardProgress ?? [],
  }
}

export async function apiUpsertCardProgress(payload: {
  cardKey: string
  status: string
  ease: number
  intervalDays: number
  repetitions: number
  nextReviewAt: number
  lastReviewedAt: number
  starred: boolean
}): Promise<void> {
  await apiFetch('/curriculum/card-progress', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

// ============================================================================
// PVP 1v1 KAHOOT ARENA (INFINITE SEEDED FORGE: 10 / 15 / 30 / 50 ROUNDS)
// ============================================================================
export interface PvpForgeRequest {
  seed?: string
  count: 7 | 10 | 15 | 30 | 50
  scopeStage?: number | null
  maxStage?: number
  mode: PvpMode
  questionTypeFilter?: string
  focusWords?: string[]
}

export async function apiForgePvpQuestions(payload: PvpForgeRequest): Promise<{
  seed: string
  scopeLabel: string
  totalRounds: number
  questions: PvpQuestionView[]
}> {
  return apiFetch('/pvp/forge', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiGetPvpExamDecks(): Promise<PvpExamDeckSummary[]> {
  return apiFetch('/pvp/decks')
}

export async function apiGetPvpPracticeQuestions(params?: {
  deckCode?: string | null
  stageOrder?: number | null
}): Promise<AdminPvpQuestionRaw[]> {
  const qs = new URLSearchParams()
  if (params?.deckCode && params.deckCode !== 'ALL') qs.set('deckCode', params.deckCode)
  if (params?.stageOrder && params.stageOrder > 0) qs.set('stageOrder', String(params.stageOrder))
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return apiFetch(`/pvp/practice-questions${suffix}`)
}

export async function apiCreatePvpMatch(payload: {
  mode: PvpMode
  bandFilter?: string
  deckCode?: string | null
  stageOrder?: number | null
  seed?: string
  scopeStage?: number | null
  maxStage?: number
  focusWords?: string[]
  questionTypeFilter?: string
  totalRounds: number
  vsBot: boolean
  botTier?: 'BAND_45' | 'BAND_65' | 'BAND_75' | 'BAND_90'
  quickMatchmaking?: boolean
}): Promise<PvpMatchView> {
  return apiFetch('/pvp/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiJoinPvpByPin(roomPin: string): Promise<PvpMatchView> {
  return apiFetch('/pvp/join-pin', {
    method: 'POST',
    body: JSON.stringify({ roomPin }),
  })
}

export async function apiStartPvpBot(matchId: number, botTier = 'BAND_75'): Promise<PvpMatchView> {
  return apiFetch(`/pvp/matches/${matchId}/start-bot?botTier=${botTier}`, {
    method: 'POST',
  })
}

export async function apiGetPvpMatch(matchId: number): Promise<PvpMatchView> {
  return apiFetch(`/pvp/matches/${matchId}`)
}

export async function apiSubmitPvpAnswer(
  matchId: number,
  payload: { roundIndex: number; answer: string; elapsedMs: number },
): Promise<PvpMatchView> {
  return apiFetch(`/pvp/matches/${matchId}/answer`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiGetPvpHistory(): Promise<
  {
    id: number
    roomPin: string
    status: string
    mode: string
    bandFilter?: string
    deckCode?: string | null
    deckTitle?: string | null
    player1Id: number
    player1Name: string
    player1Avatar: string
    player1Score: number
    player1EloDelta: number
    player2Id: number | null
    player2Name: string | null
    player2Avatar: string | null
    player2Score: number
    player2EloDelta: number
    winnerUserId: number | null
    vsBot: boolean
    createdAt: string
  }[]
> {
  return apiFetch('/pvp/history')
}

// ============================================================================
// LEADERBOARDS
// ============================================================================
export async function apiGetLeaderboards(): Promise<{
  pvp: LeaderboardEntry[]
  streak: LeaderboardEntry[]
  xp: LeaderboardEntry[]
}> {
  return apiFetch('/leaderboard')
}

// ============================================================================
// STANDALONE ADMIN OPERATIONS & TRAFFIC ANALYTICS CONSOLE (/admin)
// ============================================================================
export interface TrafficDailyPoint {
  date: string
  label: string
  visitors: number
  sessions: number
  pageviews: number
}

export interface VisitorSessionDto {
  id: number
  sessionId: string
  visitorId: string
  userId?: number | null
  userLabel: string
  isOnline: boolean
  currentPage: string
  entryPage: string
  pageviewsCount: number
  deviceType: string
  browser: string
  referrer?: string
  startedAt: string
  lastActiveAt: string
}

export interface AdminTrafficStats {
  onlineNow: number
  todayUniqueVisitors: number
  todaySessions: number
  todayPageviews: number
  totalUniqueVisitors: number
  totalSessions: number
  totalPageviews: number
  authenticatedVisits: number
  dailyTraffic: TrafficDailyPoint[]
  topPages: { pagePath: string; views: number }[]
  deviceBreakdown: { device: string; count: number }[]
  browserBreakdown: { browser: string; count: number }[]
  recentSessions: VisitorSessionDto[]
}

export interface AdminOverviewData {
  totalUsers: number
  activeUsers: number
  totalStages: number
  totalDecks: number
  totalCards: number
  totalPvpQuestions: number
  totalPvpMatches: number
  bandDistribution: Record<string, number>
  recentMatches: {
    id: number
    roomPin: string
    mode: string
    deckCode?: string | null
    deckTitle?: string | null
    status: string
    player1Name: string
    player1Score: number
    player2Name: string | null
    player2Score: number
    createdAt: string
  }[]
  traffic?: AdminTrafficStats
}

export async function apiAdminOverview(): Promise<AdminOverviewData> {
  return apiFetch('/admin/overview')
}

export async function apiAdminUsers(): Promise<AuthUser[]> {
  return apiFetch('/admin/users')
}

export async function apiAdminSetUserStatus(id: number, status: 'ACTIVE' | 'LOCKED'): Promise<AuthUser> {
  return apiFetch(`/admin/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function apiAdminSetUserRole(id: number, role: 'USER' | 'ADMIN'): Promise<AuthUser> {
  return apiFetch(`/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export async function apiAdminResetPassword(id: number, newPassword: string): Promise<{ message: string }> {
  return apiFetch(`/admin/users/${id}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  })
}

export async function apiAdminDeleteUser(id: number): Promise<void> {
  await apiFetch(`/admin/users/${id}`, { method: 'DELETE' })
}

export async function apiAdminCreateDeck(payload: Partial<ServerDeckRaw>): Promise<ServerDeckRaw> {
  return apiFetch('/admin/decks', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiAdminDeleteDeck(id: number): Promise<void> {
  await apiFetch(`/admin/decks/${id}`, { method: 'DELETE' })
}

export async function apiAdminCreateCard(payload: Partial<ServerCardRaw>): Promise<ServerCardRaw> {
  return apiFetch('/admin/cards', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiAdminDeleteCard(id: number): Promise<void> {
  await apiFetch(`/admin/cards/${id}`, { method: 'DELETE' })
}

export interface AdminPvpQuestionRaw {
  id?: number
  stageOrder?: number
  deckCode?: string
  deckTitleVi?: string
  deckTitleEn?: string
  skill: PvpSkill
  questionType: PvpQuestionType
  bandLevel: string
  promptVi: string
  questionText: string
  audioScript?: string | null
  optionsJson?: string | null
  correctOptionIndex: number
  acceptedAnswers?: string | null
  hintVi?: string | null
  explanationVi: string
  timeLimitSec: number
  basePoints?: number
}

export async function apiAdminListPvpQuestions(): Promise<AdminPvpQuestionRaw[]> {
  return apiFetch('/admin/pvp-questions')
}

export async function apiAdminCreatePvpQuestion(payload: AdminPvpQuestionRaw): Promise<AdminPvpQuestionRaw> {
  return apiFetch('/admin/pvp-questions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function apiAdminDeletePvpQuestion(id: number): Promise<void> {
  await apiFetch(`/admin/pvp-questions/${id}`, { method: 'DELETE' })
}
