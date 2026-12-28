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
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AuthModal } from './components/AuthModal'
import { MochiCompanionWidget, MochiSvg } from './components/MochiMascot'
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
import { tText, translations } from './data/i18n'
import type {
  AppTab,
  AuthUser,
  CardProgress,
  CefrLevel,
  GrammarLesson,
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
  apiUpsertCardProgress,
  getAuthToken,
  setAuthToken,
} from './utils/api'
import { computeNextCardProgress, createInitialCardProgress } from './utils/srs'
import {
  applyStudyReward,
  createDefaultUserState,
  getDateKey,
  loadUserState,
  saveUserState,
} from './utils/storage'

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState())
  const [activeTab, setActiveTab] = useState<AppTab>('roadmap')
  const [pendingDeckId, setPendingDeckId] = useState<string | null>(null)
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null)
  const [pendingPvpBand, setPendingPvpBand] = useState<string | null>(null)

  // Full-stack SQL Server State
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | null>(null)
  const [stages, setStages] = useState<RoadmapStageDto[]>([])
  const [serverDecks, setServerDecks] = useState<VocabDeck[]>([])
  const [serverCards, setServerCards] = useState<VocabCard[]>([])
  const [rawDecks, setRawDecks] = useState<ServerDeckRaw[]>([])
  const [rawCards, setRawCards] = useState<ServerCardRaw[]>([])

  const syncTimerRef = useRef<number | null>(null)

  const lang = state.settings.language
  const t = translations[lang]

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
      // Backend offline -> gracefully falls back to built-in decks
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
    init()
  }, [hydrateUserIntoLocalState, loadCurriculumFromServer])

  // Sync theme, font size, localStorage, and debounced SQL Server Cloud Sync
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
    if (activeTab === 'admin') setActiveTab('roadmap')
  }

  const navItems: { id: AppTab; label: string; icon: typeof Map; badge?: string }[] = [
    { id: 'roadmap', label: t.nav.roadmap, icon: Map },
    { id: 'flashcards', label: t.nav.flashcards, icon: BookOpen },
    { id: 'grammar', label: t.nav.grammar, icon: GraduationCap },
    { id: 'pvp', label: t.nav.pvp, icon: Swords, badge: '1v1' },
    { id: 'leaderboard', label: t.nav.leaderboard, icon: Trophy },
    { id: 'garden', label: t.nav.garden, icon: Sprout },
    { id: 'stats', label: t.nav.stats, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
    ...(authUser?.role === 'ADMIN'
      ? [{ id: 'admin' as AppTab, label: t.nav.admin, icon: ShieldCheck, badge: 'SQL' }]
      : []),
  ]

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between overflow-y-auto border-r border-slate-200/80 bg-white/90 p-5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:flex">
          <div className="space-y-5">
            {/* Brand Logo */}
            <div
              onClick={() => setActiveTab('roadmap')}
              className="flex cursor-pointer items-center gap-3 px-1"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm">
                <MochiSvg mood="happy" size={38} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    ForumFlash
                  </span>
                  <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    IELTS 9.0+
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {tText(lang, 'Lộ trình Huy Forum & PvP 1v1', 'Huy Forum Map & 1v1 Arena')}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5" />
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
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              {/* Mobile Logo */}
              <div
                onClick={() => setActiveTab('roadmap')}
                className="flex cursor-pointer items-center gap-2 lg:hidden"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
                  <MochiSvg mood="happy" size={30} />
                </div>
                <span className="text-base font-extrabold text-slate-900 dark:text-white">
                  ForumFlash
                </span>
              </div>

              {/* Desktop Active Section Label */}
              <div className="hidden text-xs font-bold text-slate-500 dark:text-slate-400 lg:block">
                {t.appTagline}
              </div>

              {/* Gamification Pills, Auth Pill & Quick Controls */}
              <div className="flex items-center gap-2">
                <div
                  title={t.statsBar.streak}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <Flame className="h-3.5 w-3.5 fill-current text-amber-500" />
                  <span>{state.stats.streak}</span>
                </div>

                <div
                  title={t.statsBar.xp}
                  className="hidden items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:inline-flex"
                >
                  <Zap className="h-3.5 w-3.5 fill-current text-emerald-500" />
                  <span>{state.stats.xp} XP</span>
                </div>

                {authUser ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab(authUser.role === 'ADMIN' ? 'admin' : 'settings')}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-white"
                  >
                    <span>{authUser.avatarEmoji}</span>
                    <span className="max-w-[110px] truncate">{authUser.fullName}</span>
                    <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                      {authUser.eloRating} ELO
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('login')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    <LogIn className="h-3.5 w-3.5" />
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
                  title={tText(lang, 'Đổi ngôn ngữ VI/EN', 'Toggle VI/EN')}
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
                  title={tText(lang, 'Chế độ Sáng/Tối', 'Toggle Dark Mode')}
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
                  ⚡ Đang tải phân hệ...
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
                onOpenPvpBand={(band) => {
                  setPendingPvpBand(band)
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
                initialBandFilter={pendingPvpBand}
                onRequireAuth={() => setAuthModalMode('login')}
                onRefreshUser={() => {
                  refreshMe()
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

            {activeTab === 'admin' && (
              <AdminView
                authUser={authUser}
                stages={stages}
                rawDecks={rawDecks}
                rawCards={rawCards}
                onCurriculumChanged={() => {
                  loadCurriculumFromServer()
                }}
              />
            )}
            </Suspense>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around overflow-x-auto border-t border-slate-200 bg-white/95 px-1 py-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-bold transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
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
            loadCurriculumFromServer()
          }}
        />
      )}
    </div>
  )
}

export default App
