import {
  BarChart3,
  BookOpen,
  Flame,
  GraduationCap,
  LogIn,
  Map,
  Moon,
  Settings,
  ShieldCheck,
  Sprout,
  Sun,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthModal } from './components/AuthModal'
import { AvatarBadge, LexiArenaLogo } from './components/BrandIcons'
import { MochiCompanionWidget } from './components/MochiMascot'
import { RoadmapView } from './components/RoadmapView'

const FlashcardsView = lazy(() =>
  import('./components/FlashcardsView').then((m) => ({ default: m.FlashcardsView })),
)
const GrammarView = lazy(() =>
  import('./components/GrammarView').then((m) => ({ default: m.GrammarView })),
)
const PvpArenaView = lazy(() =>
  import('./components/PvpArenaView').then((m) => ({ default: m.PvpArenaView })),
)
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView })),
)
const GardenView = lazy(() =>
  import('./components/GardenView').then((m) => ({ default: m.GardenView })),
)
const StatsView = lazy(() =>
  import('./components/StatsView').then((m) => ({ default: m.StatsView })),
)
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView })),
)
const AdminView = lazy(() =>
  import('./components/AdminView').then((m) => ({ default: m.AdminView })),
)

import { PLANT_SPECIES } from './data/gamificationData'
import { GRAMMAR_LESSONS } from './data/grammarData'
import { tText, translations } from './data/i18n'
import { BUILTIN_CARDS } from './data/vocabData'
import type {
  AppTab,
  AuthUser,
  CardProgress,
  CefrLevel,
  GrammarLesson,
  LearnedScope,
  MemoryRating,
  PlantSpecies,
  RoadmapStageDto,
  UserState,
  VocabCard,
  VocabDeck,
} from './types'
import {
  type ServerCardRaw,
  type ServerDeckRaw,
  apiBootstrapCurriculum,
  apiGetMe,
  apiSyncStudyState,
  apiTrackHeartbeat,
  apiUpsertCardProgress,
  getAuthToken,
  setAuthToken,
} from './utils/api'
import {
  type IncomingChallengePayload,
  parseChallengeFromUrl,
} from './utils/shareCard'
import { computeNextCardProgress, createInitialCardProgress } from './utils/srs'
import {
  applyStudyReward,
  createDefaultUserState,
  getDateKey,
  loadUserState,
  saveUserState,
} from './utils/storage'

function detectAdminPath(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.pathname.toLowerCase().startsWith('/admin')
}

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState())
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => detectAdminPath())
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window !== 'undefined' && parseChallengeFromUrl(window.location.search)) {
      return 'pvp'
    }
    return 'roadmap'
  })
  const [pendingDeckId, setPendingDeckId] = useState<string | null>(null)
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null)
  const [pendingPvpBand, setPendingPvpBand] = useState<string | null>(null)
  const [pendingPvpStage, setPendingPvpStage] = useState<number | null>(null)
  const [pendingDailyBlitz, setPendingDailyBlitz] = useState<boolean>(false)
  const [incomingChallenge, setIncomingChallenge] = useState<IncomingChallengePayload | null>(() =>
    typeof window !== 'undefined' ? parseChallengeFromUrl(window.location.search) : null,
  )

  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | null>(null)
  const [stages, setStages] = useState<RoadmapStageDto[]>([])
  const [serverDecks, setServerDecks] = useState<VocabDeck[]>([])
  const [serverCards, setServerCards] = useState<VocabCard[]>([])
  const [rawDecks, setRawDecks] = useState<ServerDeckRaw[]>([])
  const [rawCards, setRawCards] = useState<ServerCardRaw[]>([])

  const syncTimerRef = useRef<number | null>(null)
  const lastTrackedPageRef = useRef<string | null>(null)

  const lang = state.settings.language
  const t = translations[lang]

  // Listen to browser Back / Forward between '/' and '/admin'
  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(detectAdminPath())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigateAdminPortal = useCallback((enterAdmin: boolean) => {
    if (typeof window !== 'undefined') {
      const targetUrl = enterAdmin ? '/admin' : '/'
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl)
      }
    }
    setIsAdminRoute(enterAdmin)
  }, [])

  const hydrateUserIntoLocalState = useCallback((user: AuthUser) => {
    setAuthUser(user)
    setState((prev) => {
      let extra: Partial<UserState> = {}
      if (user.studyStateJson) {
        try {
          extra = JSON.parse(user.studyStateJson) as Partial<UserState>
        } catch {
          extra = {}
        }
      }
      return {
        ...prev,
        ...(extra.completedGrammar ? { completedGrammar: extra.completedGrammar } : {}),
        ...(extra.claimedRoadmapChests ? { claimedRoadmapChests: extra.claimedRoadmapChests } : {}),
        ...(extra.garden ? { garden: extra.garden } : {}),
        ...(extra.customDecks ? { customDecks: extra.customDecks } : {}),
        ...(extra.customCards ? { customCards: extra.customCards } : {}),
        ...(extra.history ? { history: extra.history } : {}),
        profile: {
          ...prev.profile,
          name: user.fullName,
          avatarEmoji: user.avatarEmoji || prev.profile.avatarEmoji,
          currentLevel: (user.cefrLevel as CefrLevel) || prev.profile.currentLevel,
          currentBand: user.currentBand,
          targetBand: user.targetBand,
          dailyGoalCards: user.dailyGoalCards || prev.profile.dailyGoalCards,
          placementDone: user.placementDone,
          accountEmail: user.email,
        },
        stats: {
          ...prev.stats,
          ...(extra.stats ?? {}),
          xp: Math.max(user.xp, extra.stats?.xp ?? 0),
          seeds: user.seeds,
          waterDrops: user.waterDrops,
          streak: user.streak,
          bestStreak: Math.max(user.bestStreak, user.streak),
          lastStudyDate: user.lastStudyDate ?? prev.stats.lastStudyDate,
        },
        mochiAffection: user.mochiAffection || prev.mochiAffection,
      }
    })
  }, [])

  const loadCurriculumFromServer = useCallback(async () => {
    try {
      const data = await apiBootstrapCurriculum()
      setStages(data.stages)
      setServerDecks(data.decks)
      setServerCards(data.cards)
      setRawDecks(data.rawDecks)
      setRawCards(data.rawCards)

      if (data.cardProgress.length > 0) {
        setState((prev) => {
          const mergedProgress: Record<string, CardProgress> = { ...prev.cardProgress }
          for (const cp of data.cardProgress) {
            mergedProgress[cp.cardKey] = {
              cardId: cp.cardKey,
              status: cp.status,
              ease: cp.ease,
              intervalDays: cp.intervalDays,
              repetitions: cp.repetitions,
              nextReviewAt: cp.nextReviewAt,
              lastReviewedAt: cp.lastReviewedAt,
              starred: cp.starred,
            }
          }
          return { ...prev, cardProgress: mergedProgress }
        })
      }
    } catch {
      // Gracefully falls back to built-in decks when offline
    }
  }, [])

  const refreshMe = useCallback(async () => {
    if (!getAuthToken()) return
    try {
      const me = await apiGetMe()
      setAuthUser(me)
    } catch {
      setAuthToken(null)
      setAuthUser(null)
    }
  }, [])

  // Initial Bootstrap
  useEffect(() => {
    const init = async () => {
      if (getAuthToken()) {
        try {
          const me = await apiGetMe()
          hydrateUserIntoLocalState(me)
        } catch {
          setAuthToken(null)
        }
      }
      await loadCurriculumFromServer()
    }
    void init()
  }, [hydrateUserIntoLocalState, loadCurriculumFromServer])

  // Real-time Visitor Traffic Telemetry (Pageviews + 90s Keepalive for Live Online Counter)
  useEffect(() => {
    const currentPageKey = isAdminRoute ? '/admin' : activeTab
    if (lastTrackedPageRef.current !== currentPageKey) {
      lastTrackedPageRef.current = currentPageKey
      void apiTrackHeartbeat(currentPageKey, true)
    }

    const keepAlive = window.setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        void apiTrackHeartbeat(isAdminRoute ? '/admin' : activeTab, false)
      }
    }, 90_000)

    return () => window.clearInterval(keepAlive)
  }, [activeTab, isAdminRoute, authUser?.id])

  // Sync theme, font size, localStorage, and debounced Cloud Sync
  useEffect(() => {
    const root = document.documentElement
    if (state.settings.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    root.setAttribute('data-font-size', state.settings.fontSize)
    root.lang = state.settings.language
    saveUserState(state)

    if (authUser && getAuthToken()) {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current)
      syncTimerRef.current = window.setTimeout(() => {
        const masteredCount = Object.values(state.cardProgress).filter(
          (p) => p.status === 'mastered',
        ).length
        const snapshotJson = JSON.stringify({
          stats: {
            dailyCardsByDate: state.stats.dailyCardsByDate,
            dailyXpByDate: state.stats.dailyXpByDate,
          },
          completedGrammar: state.completedGrammar,
          claimedRoadmapChests: state.claimedRoadmapChests,
          garden: state.garden,
          customDecks: state.customDecks,
          customCards: state.customCards,
          history: state.history.slice(0, 35),
        })
        apiSyncStudyState({
          xp: state.stats.xp,
          streak: state.stats.streak,
          bestStreak: state.stats.bestStreak,
          lastStudyDate: state.stats.lastStudyDate,
          seeds: state.stats.seeds,
          waterDrops: state.stats.waterDrops,
          mochiAffection: state.mochiAffection,
          totalWordsMastered: masteredCount,
          cefrLevel: state.profile.currentLevel,
          currentBand: state.profile.currentBand,
          placementDone: state.profile.placementDone,
          studyStateJson: snapshotJson,
        })
          .then((u) => setAuthUser(u))
          .catch(() => {})
      }, 3000)
    }
  }, [state, authUser?.id])

  const todayKey = getDateKey()
  const studiedToday = state.stats.dailyCardsByDate[todayKey] ?? 0

  const learnedScope = useMemo<LearnedScope>(() => {
    const levelToStage: Record<CefrLevel, number> = {
      A1: 1,
      A2: 2,
      B1: 3,
      B2: 4,
      C1: 5,
      C2: 7,
    }
    let maxStage = levelToStage[state.profile.currentLevel] ?? 1

    for (const lesson of GRAMMAR_LESSONS) {
      if (state.completedGrammar[lesson.id]) {
        maxStage = Math.max(maxStage, lesson.stageOrder || 1)
      }
    }

    const baseCards = serverCards.length > 0 ? serverCards : BUILTIN_CARDS
    const allCards = [...baseCards, ...state.customCards]
    const cardById: Record<string, VocabCard | undefined> = {}
    for (const c of allCards) {
      cardById[c.id] = c
    }

    const reviewedEntries: { word: string; ts: number }[] = []
    for (const [cardId, prog] of Object.entries(state.cardProgress)) {
      if (!prog || prog.status === 'new') continue
      const card = cardById[cardId]
      if (!card) continue
      let cStage = levelToStage[card.level] ?? 1
      if (card.level === 'C1' && card.bandTag) {
        const m = card.bandTag.match(/\d+(?:\.\d+)?/)
        if (m && parseFloat(m[0]) >= 8) cStage = 6
      }
      maxStage = Math.max(maxStage, cStage)
      if (card.word?.trim()) {
        reviewedEntries.push({
          word: card.word.trim(),
          ts: Number(prog.lastReviewedAt || 0),
        })
      }
    }

    reviewedEntries.sort((a, b) => b.ts - a.ts)
    const seen = new Set<string>()
    const focusWords: string[] = []
    for (const item of reviewedEntries) {
      const low = item.word.toLowerCase()
      if (seen.has(low)) continue
      seen.add(low)
      focusWords.push(item.word)
      if (focusWords.length >= 300) break
    }

    return {
      maxStage: Math.max(1, Math.min(7, maxStage)),
      focusWords,
    }
  }, [
    state.profile.currentLevel,
    state.completedGrammar,
    state.cardProgress,
    state.customCards,
    serverCards,
  ])

  // Handlers
  const handleRateCard = (cardId: string, rating: MemoryRating) => {
    const nextProg = computeNextCardProgress(state.cardProgress[cardId], cardId, rating)
    setState((prev) => ({
      ...prev,
      cardProgress: {
        ...prev.cardProgress,
        [cardId]: nextProg,
      },
    }))
    if (authUser) {
      apiUpsertCardProgress({
        cardKey: cardId,
        status: nextProg.status,
        ease: nextProg.ease,
        intervalDays: nextProg.intervalDays,
        repetitions: nextProg.repetitions,
        nextReviewAt: nextProg.nextReviewAt,
        lastReviewedAt: nextProg.lastReviewedAt,
        starred: Boolean(nextProg.starred),
      }).catch(() => {})
    }
  }

  const handleToggleStar = (cardId: string) => {
    const curr = state.cardProgress[cardId] ?? createInitialCardProgress(cardId)
    const updated = { ...curr, starred: !curr.starred }
    setState((prev) => ({
      ...prev,
      cardProgress: {
        ...prev.cardProgress,
        [cardId]: updated,
      },
    }))
    if (authUser) {
      apiUpsertCardProgress({
        cardKey: cardId,
        status: updated.status,
        ease: updated.ease,
        intervalDays: updated.intervalDays,
        repetitions: updated.repetitions,
        nextReviewAt: updated.nextReviewAt,
        lastReviewedAt: updated.lastReviewedAt,
        starred: Boolean(updated.starred),
      }).catch(() => {})
    }
  }

  const handleCompleteFlashcardSession = (payload: {
    xp: number
    seeds: number
    water: number
    cardsStudied: number
    titleVi: string
    titleEn: string
  }) => {
    setState((prev) =>
      applyStudyReward(prev, {
        xp: payload.xp,
        seeds: payload.seeds,
        water: payload.water,
        cardsStudied: payload.cardsStudied,
        logType: 'flashcard',
        titleVi: payload.titleVi,
        titleEn: payload.titleEn,
      }),
    )
  }

  const handleSaveCustomDeck = (deck: VocabDeck, newCards: VocabCard[]) => {
    setState((prev) => {
      const exists = prev.customDecks.some((d) => d.id === deck.id)
      const nextDecks = exists
        ? prev.customDecks.map((d) => (d.id === deck.id ? deck : d))
        : [deck, ...prev.customDecks]
      return {
        ...prev,
        customDecks: nextDecks,
        customCards: [...prev.customCards, ...newCards],
      }
    })
  }

  const handleDeleteCustomDeck = (deckId: string) => {
    setState((prev) => ({
      ...prev,
      customDecks: prev.customDecks.filter((d) => d.id !== deckId),
      customCards: prev.customCards.filter((c) => c.deckId !== deckId),
    }))
  }

  const handleDeleteCustomCard = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      customCards: prev.customCards.filter((c) => c.id !== cardId),
    }))
  }

  const handleCompleteGrammar = (lesson: GrammarLesson, score: number, total: number) => {
    setState((prev) => {
      const prevBest = prev.completedGrammar[lesson.id]
      const updatedCompleted = {
        ...prev.completedGrammar,
        [lesson.id]: {
          score: prevBest ? Math.max(prevBest.score, score) : score,
          total,
          completedAt: Date.now(),
        },
      }
      const rewarded = applyStudyReward(prev, {
        xp: 20 + score * 10,
        seeds: 2,
        water: 2,
        logType: 'grammar',
        titleVi: `Hoàn thành Ngữ pháp ${lesson.level}: ${lesson.titleVi} (${score}/${total})`,
        titleEn: `Completed ${lesson.level} Grammar: ${lesson.titleEn} (${score}/${total})`,
      })
      return {
        ...rewarded,
        completedGrammar: updatedCompleted,
      }
    })
  }

  const handleClaimChest = (chestId: string, level: CefrLevel) => {
    setState((prev) => {
      if (prev.claimedRoadmapChests.includes(chestId)) return prev
      const rewarded = applyStudyReward(prev, {
        xp: 35,
        seeds: 3,
        water: 3,
        logType: 'garden',
        titleVi: `Mở rương cột mốc lộ trình IELTS (${level})`,
        titleEn: `Unlocked IELTS Roadmap Milestone Chest (${level})`,
      })
      return {
        ...rewarded,
        claimedRoadmapChests: [...prev.claimedRoadmapChests, chestId],
      }
    })
  }

  const handleFinishPlacement = (level: CefrLevel, score: number, total: number) => {
    const bandMap: Record<CefrLevel, string> = {
      A1: '0-3.5',
      A2: '3.5-4.5',
      B1: '4.5-5.5',
      B2: '6.0-6.5',
      C1: '7.0-7.5',
      C2: '9.0+',
    }
    setState((prev) => {
      const rewarded = applyStudyReward(prev, {
        xp: 60,
        seeds: 3,
        water: 2,
        logType: 'placement',
        titleVi: `Hoàn thành xếp lớp IELTS: Đạt Band ${bandMap[level]} / ${level} (${score}/${total})`,
        titleEn: `Completed IELTS Placement: Band ${bandMap[level]} / ${level} (${score}/${total})`,
      })
      return {
        ...rewarded,
        profile: {
          ...rewarded.profile,
          currentLevel: level,
          currentBand: bandMap[level],
          placementDone: true,
        },
      }
    })
  }

  const handlePlantSeed = (plotIndex: number, species: PlantSpecies) => {
    setState((prev) => {
      if (prev.stats.seeds < species.seedCost) return prev
      const filteredGarden = prev.garden.filter((g) => g.plotIndex !== plotIndex)
      return {
        ...prev,
        stats: {
          ...prev.stats,
          seeds: prev.stats.seeds - species.seedCost,
        },
        garden: [
          ...filteredGarden,
          {
            plotIndex,
            speciesId: species.id,
            stage: 0,
            waterCount: 0,
            plantedAt: Date.now(),
          },
        ],
      }
    })
  }

  const handleWaterPlant = (plotIndex: number) => {
    setState((prev) => {
      if (prev.stats.waterDrops <= 0) return prev
      const target = prev.garden.find((g) => g.plotIndex === plotIndex)
      if (!target || target.stage >= 3) return prev
      const species = PLANT_SPECIES.find((s) => s.id === target.speciesId)
      if (!species) return prev

      const nextWater = target.waterCount + 1
      const computedStage = Math.min(
        3,
        Math.floor(nextWater / species.waterNeededPerStage),
      ) as 0 | 1 | 2 | 3
      const justBloomed = target.stage < 3 && computedStage === 3

      let nextState: UserState = {
        ...prev,
        stats: {
          ...prev.stats,
          waterDrops: prev.stats.waterDrops - 1,
        },
        garden: prev.garden.map((g) =>
          g.plotIndex === plotIndex
            ? {
                ...g,
                waterCount: nextWater,
                stage: computedStage,
                bloomedAt: justBloomed ? Date.now() : g.bloomedAt,
              }
            : g,
        ),
      }

      if (justBloomed) {
        nextState = applyStudyReward(nextState, {
          xp: species.xpRewardOnBloom,
          seeds: 1,
          water: 0,
          logType: 'garden',
          titleVi: `Cây "${species.nameVi}" đã nở hoa rực rỡ trong vườn Mochi!`,
          titleEn: `"${species.nameEn}" reached full bloom in Mochi’s Garden!`,
        })
      }

      return nextState
    })
  }

  const handleHarvestReplant = (plotIndex: number) => {
    setState((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        seeds: prev.stats.seeds + 2,
      },
      garden: prev.garden.filter((g) => g.plotIndex !== plotIndex),
    }))
  }

  const handleLogout = () => {
    setAuthToken(null)
    setAuthUser(null)
  }

  // =========================================================================
  // STANDALONE DEDICATED ADMIN PORTAL ROUTE (/admin)
  // =========================================================================
  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs font-bold text-slate-400">
            Đang khởi tải Cổng Quản trị LexiArena...
          </div>
        }
      >
        <AdminView
          authUser={authUser}
          stages={stages}
          rawDecks={rawDecks}
          rawCards={rawCards}
          onAuthenticatedAdmin={(user) => {
            hydrateUserIntoLocalState(user)
            void loadCurriculumFromServer()
          }}
          onLogoutAdmin={handleLogout}
          onExitAdminPortal={() => navigateAdminPortal(false)}
          onCurriculumChanged={() => {
            void loadCurriculumFromServer()
          }}
        />
      </Suspense>
    )
  }

  // =========================================================================
  // GROUPED LEARNER NAVIGATION (CLEAN HIERARCHY, MOBILE BOTTOM NAV <= 5)
  // =========================================================================
  const navGroups: {
    groupLabel: string
    items: { id: AppTab; label: string; icon: typeof Map; badge?: string }[]
  }[] = [
    {
      groupLabel: t.navGroups.learn,
      items: [
        { id: 'roadmap', label: t.nav.roadmap, icon: Map },
        { id: 'flashcards', label: t.nav.flashcards, icon: BookOpen },
        { id: 'grammar', label: t.nav.grammar, icon: GraduationCap },
      ],
    },
    {
      groupLabel: t.navGroups.compete,
      items: [
        { id: 'pvp', label: t.nav.pvp, icon: Swords, badge: '∞' },
        { id: 'leaderboard', label: t.nav.leaderboard, icon: Trophy },
      ],
    },
    {
      groupLabel: t.navGroups.personal,
      items: [
        { id: 'garden', label: t.nav.garden, icon: Sprout },
        { id: 'stats', label: t.nav.stats, icon: BarChart3 },
        { id: 'settings', label: t.nav.settings, icon: Settings },
      ],
    },
  ]

  // Strictly 5 core items on Mobile Bottom Bar (ui-ux-pro-max Priority #9)
  const mobileBottomItems: { id: AppTab; label: string; icon: typeof Map }[] = [
    { id: 'roadmap', label: tText(lang, 'Lộ trình', 'Map'), icon: Map },
    { id: 'flashcards', label: tText(lang, 'Từ vựng', 'Vocab'), icon: BookOpen },
    { id: 'pvp', label: tText(lang, 'Đấu 1v1', '1v1'), icon: Swords },
    { id: 'leaderboard', label: tText(lang, 'Xếp hạng', 'Ranks'), icon: Trophy },
    { id: 'settings', label: tText(lang, 'Cá nhân', 'Account'), icon: Settings },
  ]

  return (
    <div className="tech-grid-bg min-h-screen text-slate-900 transition-colors dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="glass-panel sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between overflow-y-auto border-r p-5 lg:flex">
          <div className="space-y-6">
            {/* Brand Logo */}
            <div
              onClick={() => setActiveTab('roadmap')}
              className="flex cursor-pointer items-center gap-3 px-1"
            >
              <LexiArenaLogo size={42} />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="neon-text font-hud text-lg font-extrabold tracking-tight">
                    LexiArena
                  </span>
                  <span className="font-hud rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    IELTS 9.0+
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {tText(lang, 'Học viện Từ vựng & Đấu trường 1v1', 'Academic Lexicon & 1v1 Arena')}
                </p>
              </div>
            </div>

            {/* Grouped Navigation */}
            <nav className="space-y-4" aria-label="Main navigation">
              {navGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-1">
                  <div className="px-3 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                    {group.groupLabel}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isActive = activeTab === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`btn-tactile flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-bold ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/75'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </nav>
          </div>

          {/* Interactive Mochi Companion Widget */}
          <MochiCompanionWidget
            lang={lang}
            streak={state.stats.streak}
            studiedToday={studiedToday}
            dailyGoal={state.profile.dailyGoalCards}
            affection={state.mochiAffection}
            onPetMochi={() =>
              setState((prev) => ({ ...prev, mochiAffection: prev.mochiAffection + 1 }))
            }
          />
        </aside>

        {/* Main Content Column */}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col pb-24 lg:pb-10">
          {/* Top Header Bar */}
          <header className="glass-panel sticky top-0 z-30 border-b px-4 py-3 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              {/* Mobile Logo */}
              <div
                onClick={() => setActiveTab('roadmap')}
                className="flex cursor-pointer items-center gap-2 lg:hidden"
              >
                <LexiArenaLogo size={34} />
                <span className="neon-text font-hud text-base font-extrabold">
                  LexiArena
                </span>
              </div>

              {/* Desktop Tagline + Mobile Secondary Quick Access */}
              <div className="hidden text-xs font-bold text-slate-500 dark:text-slate-400 lg:block">
                {t.appTagline}
              </div>

              {/* Gamification Pills, Auth Pill & Quick Controls */}
              <div className="flex items-center gap-2">
                {authUser?.role === 'ADMIN' && (
                  <button
                    type="button"
                    onClick={() => navigateAdminPortal(true)}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-extrabold text-amber-300 hover:bg-slate-800 dark:bg-amber-500/20 dark:text-amber-300"
                    title="Mở Cổng Quản trị (/admin)"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">/admin</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  title={t.statsBar.streak}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold tabular-nums text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <Flame className="h-3.5 w-3.5 fill-current text-amber-500" aria-hidden="true" />
                  <span>{state.stats.streak}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  title={t.statsBar.xp}
                  className="hidden items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold tabular-nums text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 sm:inline-flex"
                >
                  <Zap className="h-3.5 w-3.5 fill-current text-emerald-500" aria-hidden="true" />
                  <span>{state.stats.xp.toLocaleString()} XP</span>
                </button>

                {authUser ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="btn-tactile inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 py-1 pr-2.5 pl-1.5 text-xs font-extrabold text-slate-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-white"
                  >
                    <AvatarBadge avatar={authUser.avatarEmoji} size="sm" />
                    <span className="hidden max-w-[110px] truncate sm:inline">{authUser.fullName}</span>
                    <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-black tabular-nums text-white">
                      {authUser.eloRating}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('login')}
                    className="btn-neon inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tText(lang, 'Đăng nhập', 'Sign In')}</span>
                  </button>
                )}

                {/* Quick VI / EN Switch */}
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        language: prev.settings.language === 'vi' ? 'en' : 'vi',
                      },
                    }))
                  }
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  aria-label={tText(lang, 'Đổi ngôn ngữ VI/EN', 'Toggle VI/EN')}
                >
                  {lang === 'vi' ? 'VI' : 'EN'}
                </button>

                {/* Quick Light / Dark Toggle */}
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
                      },
                    }))
                  }
                  className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  aria-label={tText(lang, 'Chế độ Sáng/Tối', 'Toggle Dark Mode')}
                >
                  {state.settings.theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Page Body */}
          <main className="flex-1 px-4 py-6 sm:px-7">
            <Suspense
              fallback={
                <div className="flex h-48 items-center justify-center rounded-3xl border border-slate-200/70 bg-white/70 text-xs font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-900/70">
                  {tText(lang, 'Đang tải phân hệ học tập...', 'Loading module...')}
                </div>
              }
            >
              {activeTab === 'roadmap' && (
                <RoadmapView
                  state={state}
                  authUser={authUser}
                  stages={stages}
                  serverDecks={serverDecks}
                  serverCards={serverCards}
                  onOpenDeck={(deckId) => {
                    setPendingDeckId(deckId)
                    setActiveTab('flashcards')
                  }}
                  onOpenGrammar={(lessonId) => {
                    setPendingLessonId(lessonId)
                    setActiveTab('grammar')
                  }}
                  onOpenGarden={() => setActiveTab('garden')}
                  onOpenPvpBand={(band, stageOrder) => {
                    setPendingPvpBand(band)
                    setPendingPvpStage(stageOrder ?? null)
                    setActiveTab('pvp')
                  }}
                  onOpenDailyBlitz={() => {
                    setPendingDailyBlitz(true)
                    setActiveTab('pvp')
                  }}
                  onClaimChest={handleClaimChest}
                  onFinishPlacement={handleFinishPlacement}
                />
              )}

              {activeTab === 'flashcards' && (
                <FlashcardsView
                  state={state}
                  serverDecks={serverDecks}
                  serverCards={serverCards}
                  initialDeckId={pendingDeckId}
                  onClearInitialDeck={() => setPendingDeckId(null)}
                  onRateCard={handleRateCard}
                  onToggleStar={handleToggleStar}
                  onCompleteSession={handleCompleteFlashcardSession}
                  onSaveCustomDeck={handleSaveCustomDeck}
                  onDeleteCustomDeck={handleDeleteCustomDeck}
                  onDeleteCustomCard={handleDeleteCustomCard}
                />
              )}

              {activeTab === 'grammar' && (
                <GrammarView
                  state={state}
                  initialLessonId={pendingLessonId}
                  onClearInitialLesson={() => setPendingLessonId(null)}
                  onCompleteGrammar={handleCompleteGrammar}
                />
              )}

              {activeTab === 'pvp' && (
                <PvpArenaView
                  lang={lang}
                  accentVoice={state.settings.accentVoice}
                  authUser={authUser}
                  guestName={state.profile.name}
                  learnedScope={learnedScope}
                  initialBandFilter={pendingPvpBand}
                  initialStageOrder={pendingPvpStage}
                  autoStartDailyBlitz={pendingDailyBlitz}
                  incomingChallenge={incomingChallenge}
                  onClearDailyBlitz={() => setPendingDailyBlitz(false)}
                  onClearChallenge={() => {
                    setIncomingChallenge(null)
                    if (typeof window !== 'undefined' && window.location.search) {
                      window.history.replaceState({}, '', window.location.pathname)
                    }
                  }}
                  onClearInitialFilter={() => {
                    setPendingPvpBand(null)
                    setPendingPvpStage(null)
                  }}
                  onRequireAuth={() => setAuthModalMode('login')}
                  onRefreshUser={() => {
                    void refreshMe()
                  }}
                />
              )}

              {activeTab === 'leaderboard' && (
                <LeaderboardView
                  lang={lang}
                  authUser={authUser}
                  onGoPvp={() => setActiveTab('pvp')}
                />
              )}

              {activeTab === 'garden' && (
                <GardenView
                  state={state}
                  onPlantSeed={handlePlantSeed}
                  onWaterPlant={handleWaterPlant}
                  onHarvestReplant={handleHarvestReplant}
                />
              )}

              {activeTab === 'stats' && <StatsView state={state} serverCards={serverCards} />}

              {activeTab === 'settings' && (
                <SettingsView
                  state={state}
                  authUser={authUser}
                  onOpenAuthModal={(m) => setAuthModalMode(m)}
                  onLogout={handleLogout}
                  onRefreshAuthUser={(u) => setAuthUser(u)}
                  onUpdateProfile={(patch) =>
                    setState((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, ...patch },
                    }))
                  }
                  onUpdateSettings={(patch) =>
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, ...patch },
                    }))
                  }
                  onImportState={(imported) => setState(imported)}
                  onResetState={() => setState(createDefaultUserState())}
                />
              )}
            </Suspense>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation — Strictly 5 Core Tabs with Safe Touch Targets */}
      <nav
        aria-label="Mobile bottom navigation"
        className="glass-panel safe-bottom-nav fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t px-1.5 pt-1.5 lg:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-extrabold transition ${
                isActive
                  ? 'bg-emerald-50/90 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Authentication Modal */}
      {authModalMode && (
        <AuthModal
          lang={lang}
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={(user) => {
            hydrateUserIntoLocalState(user)
            void loadCurriculumFromServer()
          }}
        />
      )}
    </div>
  )
}

export default App
