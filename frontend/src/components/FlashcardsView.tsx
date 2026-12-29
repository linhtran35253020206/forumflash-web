import confetti from 'canvas-confetti'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Droplets,
  Edit3,
  Grid,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Mic,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Sprout,
  Star,
  Trash2,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { tText } from '../data/i18n'
import { BUILTIN_CARDS, BUILTIN_DECKS } from '../data/vocabData'
import type {
  CardProgress,
  CefrLevel,
  MemoryRating,
  UserState,
  VocabCard,
  VocabDeck,
} from '../types'
import {
  checkPronunciationWithMic,
  isSpeechRecognitionSupported,
  speakText,
} from '../utils/speech'
import { computeNextCardProgress, isCardDue, previewNextIntervalLabel } from '../utils/srs'
import { CustomDeckModal } from './CustomDeckModal'

type StudyMode = 'explore' | 'flashcard' | 'quiz' | 'match' | 'spelling' | 'summary'

interface FlashcardsViewProps {
  state: UserState
  serverDecks?: VocabDeck[]
  serverCards?: VocabCard[]
  initialDeckId?: string | null
  onClearInitialDeck?: () => void
  onRateCard: (cardId: string, rating: MemoryRating) => void
  onToggleStar: (cardId: string) => void
  onCompleteSession: (payload: {
    xp: number
    seeds: number
    water: number
    cardsStudied: number
    titleVi: string
    titleEn: string
  }) => void
  onSaveCustomDeck: (deck: VocabDeck, newCards: VocabCard[]) => void
  onDeleteCustomDeck: (deckId: string) => void
  onDeleteCustomCard: (cardId: string) => void
}

const LEVELS: ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']

const COLOR_BADGE: Record<VocabDeck['color'], string> = {
  emerald:
    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  sky: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  amber:
    'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  teal: 'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  violet:
    'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  rose: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
}

export function FlashcardsView({
  state,
  serverDecks = [],
  serverCards = [],
  initialDeckId,
  onClearInitialDeck,
  onRateCard,
  onToggleStar,
  onCompleteSession,
  onSaveCustomDeck,
  onDeleteCustomDeck,
  onDeleteCustomCard,
}: FlashcardsViewProps) {
  const lang = state.settings.language
  const accent = state.settings.accentVoice

  const allDecks = useMemo(
    () => [
      ...(serverDecks.length > 0 ? serverDecks : BUILTIN_DECKS),
      ...state.customDecks,
    ],
    [serverDecks, state.customDecks],
  )
  const allCards = useMemo(
    () => [
      ...(serverCards.length > 0 ? serverCards : BUILTIN_CARDS),
      ...state.customCards,
    ],
    [serverCards, state.customCards],
  )

  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [editingDeck, setEditingDeck] = useState<VocabDeck | undefined>(undefined)

  // Active study session state
  const [mode, setMode] = useState<StudyMode>('explore')
  const [sessionTitle, setSessionTitle] = useState('')
  const [sessionCards, setSessionCards] = useState<VocabCard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0, xp: 0, seeds: 0, water: 0 })

  // Mic speech check state
  const [isListening, setIsListening] = useState(false)
  const [micFeedback, setMicFeedback] = useState<{
    transcript: string
    isMatch: boolean
    score: number
  } | null>(null)
  const [micError, setMicError] = useState<string | null>(null)

  // Quiz state
  const [quizOptions, setQuizOptions] = useState<VocabCard[]>([])
  const [quizSelectedId, setQuizSelectedId] = useState<string | null>(null)

  // Match game state
  const [matchTiles, setMatchTiles] = useState<
    { tileId: string; cardId: string; text: string; kind: 'word' | 'meaning' }[]
  >([])
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null)
  const [matchedCardIds, setMatchedCardIds] = useState<string[]>([])
  const [wrongPairIds, setWrongPairIds] = useState<string[]>([])
  const [matchMoves, setMatchMoves] = useState(0)

  // Spelling state
  const [spellingInput, setSpellingInput] = useState('')
  const [spellingSubmitted, setSpellingSubmitted] = useState(false)
  const [hintCount, setHintCount] = useState(0)

  const dueCards = useMemo(
    () => allCards.filter((c) => isCardDue(state.cardProgress[c.id])),
    [allCards, state.cardProgress],
  )

  const starredCards = useMemo(
    () => allCards.filter((c) => state.cardProgress[c.id]?.starred),
    [allCards, state.cardProgress],
  )

  const masteredCount = useMemo(
    () =>
      allCards.filter((c) => state.cardProgress[c.id]?.status === 'mastered').length,
    [allCards, state.cardProgress],
  )

  const prepareQuizQuestion = useCallback(
    (card: VocabCard, pool: VocabCard[]) => {
      const distractors = pool
        .filter((c) => c.id !== card.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
      const combined = [...distractors, card].sort(() => Math.random() - 0.5)
      setQuizOptions(combined)
      setQuizSelectedId(null)
    },
    [],
  )

  const startSession = useCallback(
    (cards: VocabCard[], title: string, targetMode: 'flashcard' | 'quiz' | 'match' | 'spelling') => {
      if (cards.length === 0) return
      setSessionCards(cards)
      setSessionTitle(title)
      setCurrentIndex(0)
      setIsFlipped(false)
      setMicFeedback(null)
      setMicError(null)
      setMode(targetMode)

      if (targetMode === 'flashcard' && state.settings.autoPlayAudio) {
        speakText(cards[0].word, accent)
      }

      if (targetMode === 'quiz') {
        prepareQuizQuestion(cards[0], allCards)
      }

      if (targetMode === 'match') {
        const subset = [...cards].sort(() => Math.random() - 0.5).slice(0, 6)
        const tiles = subset
          .flatMap((c) => [
            { tileId: `w-${c.id}`, cardId: c.id, text: c.word, kind: 'word' as const },
            {
              tileId: `m-${c.id}`,
              cardId: c.id,
              text: lang === 'vi' ? c.meaningVi : c.meaningEn,
              kind: 'meaning' as const,
            },
          ])
          .sort(() => Math.random() - 0.5)
        setMatchTiles(tiles)
        setSelectedTileId(null)
        setMatchedCardIds([])
        setWrongPairIds([])
        setMatchMoves(0)
        setSessionCards(subset)
      }

      if (targetMode === 'spelling') {
        setSpellingInput('')
        setSpellingSubmitted(false)
        setHintCount(0)
        if (state.settings.autoPlayAudio) {
          speakText(cards[0].word, accent)
        }
      }
    },
    [accent, allCards, lang, prepareQuizQuestion, state.settings.autoPlayAudio],
  )

  // Auto-open deck when navigated from Roadmap
  useEffect(() => {
    if (initialDeckId) {
      const targetDeck = allDecks.find((d) => d.id === initialDeckId)
      const deckCards = allCards.filter((c) => c.deckId === initialDeckId)
      if (targetDeck && deckCards.length > 0) {
        startSession(
          deckCards,
          tText(lang, targetDeck.titleVi, targetDeck.titleEn),
          'flashcard',
        )
      }
      onClearInitialDeck?.()
    }
  }, [initialDeckId, allDecks, allCards, lang, onClearInitialDeck, startSession])

  const finishSession = useCallback(
    (correctCount: number, totalCount: number, modeLabelVi: string, modeLabelEn: string) => {
      const xp = Math.max(15, correctCount * 8 + totalCount * 2)
      const seeds = Math.max(1, Math.round(totalCount / 3))
      const water = Math.max(1, Math.round(correctCount / 3))
      setSessionStats({ correct: correctCount, total: totalCount, xp, seeds, water })
      setMode('summary')
      onCompleteSession({
        xp,
        seeds,
        water,
        cardsStudied: totalCount,
        titleVi: `${modeLabelVi}: ${sessionTitle} (${correctCount}/${totalCount})`,
        titleEn: `${modeLabelEn}: ${sessionTitle} (${correctCount}/${totalCount})`,
      })
      try {
        void confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } })
      } catch {
        // ignore confetti error
      }
    },
    [onCompleteSession, sessionTitle],
  )

  const currentCard = sessionCards[currentIndex]

  const handleFlashcardRate = useCallback(
    (rating: MemoryRating) => {
      if (!currentCard) return
      onRateCard(currentCard.id, rating)
      const goodCount = rating === 'again' ? 0 : 1

      if (currentIndex + 1 < sessionCards.length) {
        const nextIdx = currentIndex + 1
        setCurrentIndex(nextIdx)
        setIsFlipped(false)
        setMicFeedback(null)
        setMicError(null)
        setSessionStats((prev) => ({
          ...prev,
          correct: prev.correct + goodCount,
        }))
        if (state.settings.autoPlayAudio) {
          speakText(sessionCards[nextIdx].word, accent)
        }
      } else {
        finishSession(
          sessionStats.correct + goodCount,
          sessionCards.length,
          'Hoàn thành Flashcard',
          'Completed Flashcards',
        )
      }
    },
    [
      accent,
      currentCard,
      currentIndex,
      finishSession,
      onRateCard,
      sessionCards,
      sessionStats.correct,
      state.settings.autoPlayAudio,
    ],
  )

  // Keyboard shortcuts during 3D Flashcard study
  useEffect(() => {
    if (mode !== 'flashcard' || !currentCard) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code === 'Space') {
        e.preventDefault()
        setIsFlipped((f) => !f)
      } else if (e.key.toLowerCase() === 'a') {
        speakText(currentCard.word, accent)
      } else if (isFlipped) {
        if (e.key === '1') handleFlashcardRate('again')
        if (e.key === '2') handleFlashcardRate('hard')
        if (e.key === '3') handleFlashcardRate('good')
        if (e.key === '4') handleFlashcardRate('easy')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [accent, currentCard, handleFlashcardRate, isFlipped, mode])

  const handleStartMic = () => {
    if (!currentCard || isListening) return
    setMicFeedback(null)
    setMicError(null)
    setIsListening(true)
    const stop = checkPronunciationWithMic(
      currentCard.word,
      accent,
      (res) => {
        setIsListening(false)
        setMicFeedback(res)
      },
      (err) => {
        setIsListening(false)
        setMicError(err)
      },
    )
    if (!stop) {
      setIsListening(false)
    }
  }

  // Match tile click
  const handleMatchTileClick = (tileId: string, cardId: string) => {
    if (matchedCardIds.includes(cardId)) return
    if (!selectedTileId) {
      setSelectedTileId(tileId)
      return
    }
    if (selectedTileId === tileId) {
      setSelectedTileId(null)
      return
    }
    const firstTile = matchTiles.find((t) => t.tileId === selectedTileId)
    if (!firstTile) return

    setMatchMoves((m) => m + 1)
    if (firstTile.cardId === cardId && firstTile.kind !== matchTiles.find((t) => t.tileId === tileId)?.kind) {
      const nextMatched = [...matchedCardIds, cardId]
      setMatchedCardIds(nextMatched)
      setSelectedTileId(null)
      const matchedWord = sessionCards.find((c) => c.id === cardId)
      if (matchedWord) {
        speakText(matchedWord.word, accent)
        onRateCard(cardId, 'good')
      }
      if (nextMatched.length === sessionCards.length) {
        setTimeout(() => {
          finishSession(
            sessionCards.length,
            sessionCards.length,
            'Chiến thắng Ghép thẻ',
            'Won Card Match',
          )
        }, 450)
      }
    } else {
      setWrongPairIds([selectedTileId, tileId])
      setSelectedTileId(null)
      setTimeout(() => setWrongPairIds([]), 550)
    }
  }

  // Filtered decks and live search
  const filteredDecks = useMemo(
    () =>
      allDecks.filter((d) => (levelFilter === 'ALL' ? true : d.level === levelFilter)),
    [allDecks, levelFilter],
  )

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return allCards.filter(
      (c) =>
        c.word.toLowerCase().includes(q) ||
        c.meaningVi.toLowerCase().includes(q) ||
        c.meaningEn.toLowerCase().includes(q),
    )
  }, [allCards, searchQuery])

  // === RENDER SUMMARY ===
  if (mode === 'summary') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-lg dark:border-emerald-500/30 dark:bg-slate-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
          <Trophy className="h-9 w-9" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Tuyệt vời! Mochi rất tự hào về bạn!', 'Awesome! Mochi is so proud of you!')}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sessionTitle}</p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-amber-50 p-3.5 dark:bg-amber-500/10">
            <div className="inline-flex items-center gap-1 text-xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
              <Zap className="h-4 w-4" aria-hidden="true" />+{sessionStats.xp} XP
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {tText(lang, 'Kinh nghiệm', 'Experience')}
            </div>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-500/10">
            <div className="inline-flex items-center gap-1 text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              <Sprout className="h-4 w-4" aria-hidden="true" />+{sessionStats.seeds}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {tText(lang, 'Hạt giống', 'Seeds')}
            </div>
          </div>
          <div className="rounded-2xl bg-sky-50 p-3.5 dark:bg-sky-500/10">
            <div className="inline-flex items-center gap-1 text-xl font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
              <Droplets className="h-4 w-4" aria-hidden="true" />+{sessionStats.water}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {tText(lang, 'Giọt sương', 'Dewdrops')}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSessionStats({ correct: 0, total: 0, xp: 0, seeds: 0, water: 0 })
              startSession(sessionCards, sessionTitle, 'flashcard')
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            {tText(lang, 'Học lại bộ này', 'Practice Again')}
          </button>
          <button
            type="button"
            onClick={() => {
              setSessionStats({ correct: 0, total: 0, xp: 0, seeds: 0, water: 0 })
              setMode('explore')
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-500"
          >
            {tText(lang, 'Quay về Kho Từ Vựng', 'Back to Decks')}
          </button>
        </div>
      </div>
    )
  }

  // === RENDER 3D FLASHCARD MODE ===
  if (mode === 'flashcard' && currentCard) {
    const cardProg: CardProgress | undefined = state.cardProgress[currentCard.id]
    const isStarred = Boolean(cardProg?.starred)

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('explore')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {tText(lang, 'Danh sách bộ thẻ', 'All Decks')}
          </button>
          <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {sessionTitle} •{' '}
            <span className="text-emerald-600 dark:text-emerald-400">
              {currentIndex + 1}/{sessionCards.length}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / sessionCards.length) * 100}%` }}
          />
        </div>

        {/* 3D Flip Card */}
        <div
          onClick={() => setIsFlipped((f) => !f)}
          className="perspective-1000 cursor-pointer select-none"
        >
          <div
            className={`transform-style-3d relative min-h-[340px] w-full transition-transform duration-500 ${
              isFlipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* FRONT */}
            <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    {currentCard.level}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {currentCard.pos}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => speakText(currentCard.word, accent)}
                    title={tText(lang, 'Nghe phát âm (Phím A)', 'Play Audio (Key A)')}
                    className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleStartMic}
                    title={tText(lang, 'Luyện đọc qua Micro', 'Practice speaking with Mic')}
                    className={`rounded-xl p-2.5 transition ${
                      isListening
                        ? 'animate-pulse bg-rose-500 text-white'
                        : 'bg-sky-50 text-sky-600 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300'
                    }`}
                  >
                    <Mic className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStar(currentCard.id)}
                    title={tText(lang, 'Lưu thẻ yêu thích', 'Bookmark card')}
                    className={`rounded-xl p-2.5 transition ${
                      isStarred
                        ? 'bg-amber-100 text-amber-500 dark:bg-amber-500/20'
                        : 'bg-slate-100 text-slate-400 hover:text-amber-500 dark:bg-slate-800'
                    }`}
                  >
                    <Star className={`h-5 w-5 ${isStarred ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="my-auto py-6 text-center">
                <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                  {currentCard.word}
                </h2>
                <p className="mt-2.5 text-base font-mono-ipa text-slate-500 dark:text-slate-400">
                  {currentCard.ipa}
                </p>

                {/* Mic Pronunciation Result Pill */}
                {isListening && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    <span className="h-2 w-2 animate-ping rounded-full bg-rose-500" />
                    {tText(lang, 'Đang lắng nghe bạn đọc...', 'Listening to your pronunciation...')}
                  </div>
                )}
                {micFeedback && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`mt-4 inline-flex items-center gap-2 rounded-2xl px-4 py-1.5 text-xs font-semibold ${
                      micFeedback.isMatch
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    }`}
                  >
                    {micFeedback.isMatch ? '🎯 ' : '🎙️ '}
                    {tText(
                      lang,
                      `Bạn đọc: "${micFeedback.transcript}" (${micFeedback.score}% khớp)`,
                      `Heard: "${micFeedback.transcript}" (${micFeedback.score}% match)`,
                    )}
                  </div>
                )}
                {micError && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 inline-block rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {!isSpeechRecognitionSupported()
                      ? tText(
                          lang,
                          'Trình duyệt hiện tại chưa hỗ trợ Web Speech Mic (hãy mở trên Chrome/Edge).',
                          'Speech Recognition requires Chrome or Edge browser.',
                        )
                      : tText(
                          lang,
                          'Không nghe rõ âm thanh — hãy bấm biểu tượng Micro để thử lại nhé!',
                          'Could not catch audio—tap the Mic icon to try again!',
                        )}
                  </div>
                )}
              </div>

              <div className="text-center text-xs font-medium text-slate-400 dark:text-slate-500">
                {tText(
                  lang,
                  'Chạm vào thẻ hoặc nhấn phím Space để lật xem nghĩa & ví dụ',
                  'Click card or press Space to flip for meaning & example',
                )}
              </div>
            </div>

            {/* BACK */}
            <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-emerald-200 bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/40 p-7 shadow-lg dark:border-emerald-500/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {currentCard.word}
                  </span>{' '}
                  <span className="text-sm font-mono-ipa text-slate-500 dark:text-slate-400">
                    {currentCard.ipa}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    speakText(currentCard.exampleEn, accent)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {tText(lang, 'Nghe câu ví dụ', 'Hear Example')}
                </button>
              </div>

              <div className="space-y-3.5 my-auto py-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {tText(lang, 'Nghĩa cốt lõi', 'Core Meaning')}
                  </div>
                  <div className="mt-0.5 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {currentCard.meaningVi}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {currentCard.meaningEn}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/70">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    “{currentCard.exampleEn}”
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    → {currentCard.exampleVi}
                  </p>
                </div>

                {currentCard.collocations && currentCard.collocations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Collocations:
                    </span>
                    {currentCard.collocations.map((col) => (
                      <span
                        key={col}
                        className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                )}

                {currentCard.paraphraseChain && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3 py-2 text-xs font-bold text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {tText(lang, 'Chuỗi Paraphrase nâng Band:', 'Paraphrasing Chain:')}{' '}
                      {currentCard.paraphraseChain}
                    </span>
                  </div>
                )}
              </div>

              <div className="text-center text-xs text-slate-400">
                {tText(lang, 'Chọn mức độ ghi nhớ bên dưới (Phím 1 – 4)', 'Rate your recall below (Keys 1 – 4)')}
              </div>
            </div>
          </div>
        </div>

        {/* SRS Memory Rating Bar — Revealed ONLY After Flipping the Card */}
        {!isFlipped ? (
          <button
            type="button"
            onClick={() => setIsFlipped(true)}
            className="btn-tactile flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            <span>
              {tText(
                lang,
                'Lật thẻ xem nghĩa & đánh giá mức độ nhớ (Phím Space)',
                'Flip Card to Reveal Meaning & Rate Recall (Space)',
              )}
            </span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(
              [
                {
                  rating: 'again' as const,
                  keyHint: '1',
                  labelVi: 'Quên',
                  labelEn: 'Again',
                  cls: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                  rating: 'hard' as const,
                  keyHint: '2',
                  labelVi: 'Hơi khó',
                  labelEn: 'Hard',
                  cls: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
                },
                {
                  rating: 'good' as const,
                  keyHint: '3',
                  labelVi: 'Nhớ tốt',
                  labelEn: 'Good',
                  cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                  rating: 'easy' as const,
                  keyHint: '4',
                  labelVi: 'Rất dễ',
                  labelEn: 'Easy',
                  cls: 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
                },
              ] as const
            ).map((btn) => (
              <button
                key={btn.rating}
                type="button"
                onClick={() => handleFlashcardRate(btn.rating)}
                className={`btn-tactile flex flex-col items-center rounded-2xl border px-3 py-3 ${btn.cls}`}
              >
                <span className="text-sm font-extrabold">
                  {tText(lang, btn.labelVi, btn.labelEn)}
                </span>
                <span className="mt-0.5 text-[11px] font-semibold tabular-nums opacity-85">
                  {previewNextIntervalLabel(cardProg, btn.rating, lang)} • [{btn.keyHint}]
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // === RENDER QUIZ MODE ===
  if (mode === 'quiz' && currentCard) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('explore')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {tText(lang, 'Thoát trắc nghiệm', 'Exit Quiz')}
          </button>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {currentIndex + 1} / {sessionCards.length}
          </span>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              {tText(lang, 'Chọn nghĩa đúng nhất', 'Choose the Best Meaning')}
            </span>
            <button
              type="button"
              onClick={() => speakText(currentCard.word, accent)}
              className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
            {currentCard.word}{' '}
            <span className="text-base font-normal font-mono-ipa text-slate-400">
              {currentCard.ipa}
            </span>
          </h3>
          <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">
            “{currentCard.exampleEn.replace(new RegExp(currentCard.word, 'ig'), '______')}”
          </p>

          <div className="mt-6 space-y-2.5">
            {quizOptions.map((opt) => {
              const isChosen = quizSelectedId === opt.id
              const isCorrect = opt.id === currentCard.id
              let style =
                'border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-slate-800/70'
              if (quizSelectedId) {
                if (isCorrect) {
                  style =
                    'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                } else if (isChosen) {
                  style =
                    'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                } else {
                  style = 'border-slate-200 opacity-55 dark:border-slate-800'
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(quizSelectedId)}
                  onClick={() => {
                    setQuizSelectedId(opt.id)
                    speakText(currentCard.word, accent)
                    const ok = opt.id === currentCard.id
                    onRateCard(currentCard.id, ok ? 'good' : 'again')
                    if (ok) {
                      setSessionStats((s) => ({ ...s, correct: s.correct + 1 }))
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition ${style}`}
                >
                  <span>{lang === 'vi' ? opt.meaningVi : opt.meaningEn}</span>
                  {quizSelectedId && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                </button>
              )
            })}
          </div>

          {quizSelectedId && (
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold text-slate-900 dark:text-white">
                  {currentCard.word}:
                </span>{' '}
                {currentCard.exampleVi}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (currentIndex + 1 < sessionCards.length) {
                    const nextIdx = currentIndex + 1
                    setCurrentIndex(nextIdx)
                    prepareQuizQuestion(sessionCards[nextIdx], allCards)
                  } else {
                    finishSession(
                      sessionStats.correct,
                      sessionCards.length,
                      'Trắc nghiệm từ vựng',
                      'Vocabulary Quiz',
                    )
                  }
                }}
                className="ml-3 shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                {currentIndex + 1 < sessionCards.length
                  ? tText(lang, 'Câu tiếp theo →', 'Next →')
                  : tText(lang, 'Xem kết quả', 'Finish')}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // === RENDER MATCHING GAME MODE ===
  if (mode === 'match') {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('explore')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {tText(lang, 'Quay lại', 'Back')}
          </button>
          <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {tText(lang, 'Đã ghép:', 'Matched:')} {matchedCardIds.length}/{sessionCards.length} •{' '}
            {tText(lang, 'Lượt lật:', 'Moves:')} {matchMoves}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {matchTiles.map((tile) => {
            const isMatched = matchedCardIds.includes(tile.cardId)
            const isSelected = selectedTileId === tile.tileId
            const isWrong = wrongPairIds.includes(tile.tileId)

            return (
              <button
                key={tile.tileId}
                type="button"
                disabled={isMatched}
                onClick={() => handleMatchTileClick(tile.tileId, tile.cardId)}
                className={`flex min-h-[100px] items-center justify-center rounded-2xl border p-3.5 text-center text-sm font-semibold transition-all ${
                  isMatched
                    ? 'scale-95 border-emerald-300 bg-emerald-50/50 text-emerald-600 opacity-45 dark:border-emerald-500/20 dark:bg-emerald-500/10'
                    : isWrong
                      ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200'
                      : isSelected
                        ? 'scale-[1.03] border-emerald-500 bg-emerald-50 text-emerald-800 shadow-md dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                }`}
              >
                <span>{tile.text}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // === RENDER SPELLING / TYPING MODE ===
  if (mode === 'spelling' && currentCard) {
    const cleanExpected = currentCard.word.trim().toLowerCase()
    const isSpellingCorrect = spellingInput.trim().toLowerCase() === cleanExpected

    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMode('explore')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {tText(lang, 'Quay lại', 'Back')}
          </button>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {currentIndex + 1} / {sessionCards.length}
          </span>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
              {tText(lang, 'Nghe & Gõ chính xác từ vựng', 'Listen & Type the Exact Word')}
            </span>
            <button
              type="button"
              onClick={() => speakText(currentCard.word, accent)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Volume2 className="h-4 w-4" />
              {tText(lang, 'Nghe lại', 'Replay Audio')}
            </button>
          </div>

          <div className="mt-5">
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {currentCard.meaningVi}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              ({currentCard.pos}) {currentCard.meaningEn}
            </div>
            {hintCount > 0 && (
              <div className="mt-2 text-xs font-mono-ipa font-semibold text-emerald-600 dark:text-emerald-400">
                {tText(lang, 'Gợi ý:', 'Hint:')}{' '}
                {currentCard.word.slice(0, hintCount)}
                {'_'.repeat(Math.max(0, currentCard.word.length - hintCount))} ({currentCard.word.length}{' '}
                {tText(lang, 'ký tự', 'letters')})
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!spellingSubmitted) {
                setSpellingSubmitted(true)
                const ok = spellingInput.trim().toLowerCase() === cleanExpected
                onRateCard(currentCard.id, ok ? 'easy' : 'again')
                if (ok) {
                  setSessionStats((s) => ({ ...s, correct: s.correct + 1 }))
                }
                speakText(currentCard.word, accent)
              } else if (currentIndex + 1 < sessionCards.length) {
                const nextIdx = currentIndex + 1
                setCurrentIndex(nextIdx)
                setSpellingInput('')
                setSpellingSubmitted(false)
                setHintCount(0)
                if (state.settings.autoPlayAudio) {
                  speakText(sessionCards[nextIdx].word, accent)
                }
              } else {
                finishSession(
                  sessionStats.correct,
                  sessionCards.length,
                  'Luyện chính tả từ vựng',
                  'Spelling Practice',
                )
              }
            }}
            className="mt-5 space-y-3"
          >
            <input
              type="text"
              autoFocus
              value={spellingInput}
              disabled={spellingSubmitted}
              onChange={(e) => setSpellingInput(e.target.value)}
              placeholder={tText(lang, 'Nhập từ tiếng Anh tại đây...', 'Type the English word...')}
              className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-base font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={spellingSubmitted}
                onClick={() => setHintCount((h) => Math.min(currentCard.word.length, h + 1))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-600 dark:text-slate-400"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{tText(lang, 'Mở gợi ý chữ cái', 'Reveal Hint Letter')}</span>
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
              >
                {!spellingSubmitted
                  ? tText(lang, 'Kiểm tra', 'Check')
                  : currentIndex + 1 < sessionCards.length
                    ? tText(lang, 'Từ tiếp theo →', 'Next Word →')
                    : tText(lang, 'Hoàn thành', 'Finish')}
              </button>
            </div>
          </form>

          {spellingSubmitted && (
            <div
              className={`mt-4 rounded-2xl p-4 text-sm ${
                isSpellingCorrect
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'
              }`}
            >
              <div className="font-extrabold">
                {isSpellingCorrect
                  ? tText(lang, 'Chính xác tuyệt đối!', 'Spot on!')
                  : `${tText(lang, 'Đáp án đúng:', 'Correct answer:')} ${currentCard.word} (${currentCard.ipa})`}
              </div>
              <div className="mt-1 text-xs opacity-90">“{currentCard.exampleEn}”</div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // === RENDER DECK EXPLORER ===
  return (
    <div className="space-y-6">
      {/* Header & Smart Review Banner */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-md lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                <Clock className="h-3.5 w-3.5" />
                Spaced Repetition (SRS)
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold">
                {dueCards.length > 0
                  ? tText(
                      lang,
                      `Bạn có ${dueCards.length} thẻ từ đến hạn cần ôn hôm nay!`,
                      `You have ${dueCards.length} flashcards due for review today!`,
                    )
                  : tText(
                      lang,
                      'Kho từ vựng Flashcard chuẩn CEFR A1 – C2',
                      'CEFR A1 – C2 Smart Flashcard Library',
                    )}
              </h2>
              <p className="mt-1 text-sm text-emerald-50/90">
                {tText(
                  lang,
                  `Đã thành thạo ${masteredCount}/${allCards.length} từ • Lật thẻ 3D, nghe phát âm bản xứ & luyện nói qua Micro.`,
                  `Mastered ${masteredCount}/${allCards.length} words • 3D flip cards, native TTS & mic pronunciation check.`,
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {dueCards.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startSession(
                      dueCards,
                      tText(lang, 'Ôn tập thẻ đến hạn', 'Due SRS Review'),
                      'flashcard',
                    )
                  }
                  className="rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
                >
                  {tText(lang, `Ôn ngay (${dueCards.length})`, `Review Due (${dueCards.length})`)}
                </button>
              )}
              {starredCards.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startSession(
                      starredCards,
                      tText(lang, 'Từ vựng đánh dấu sao', 'Starred Vocabulary'),
                      'flashcard',
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400/95 px-4 py-2.5 text-sm font-extrabold text-slate-900 shadow-sm transition hover:bg-amber-300"
                >
                  <Star className="h-4 w-4 fill-current" />
                  {starredCards.length}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Create Custom Deck Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6 dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <Plus className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Bộ thẻ cá nhân của riêng bạn', 'Your Personal Flashcard Decks')}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {tText(
                lang,
                'Tự thêm từ mới hoặc copy/paste hàng loạt từ danh sách IELTS, SAT, chuyên ngành.',
                'Create custom cards or bulk-import word lists from IELTS, SAT, or work.',
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingDeck(undefined)
              setShowCustomModal(true)
            }}
            className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Tạo hoặc Nhập Bộ Thẻ Mới', 'Create or Import Deck')}</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevelFilter(lv)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                levelFilter === lv
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {lv === 'ALL' ? tText(lang, 'Tất cả', 'All') : lv}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText(lang, 'Tra nhanh từ vựng hoặc nghĩa...', 'Search any word or meaning...')}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Instant Dictionary Search Results */}
      {searchQuery.trim() && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 text-xs font-bold text-slate-500">
            {tText(
              lang,
              `Kết quả tra cứu (${searchResults.length} thẻ)`,
              `Search Results (${searchResults.length} cards)`,
            )}
          </div>
          {searchResults.length === 0 ? (
            <p className="text-sm text-slate-500">
              {tText(lang, 'Không tìm thấy từ phù hợp.', 'No matching vocabulary found.')}
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {searchResults.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {card.word}
                      </span>
                      <span className="text-xs font-mono-ipa text-slate-400">{card.ipa}</span>
                      <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        {card.level}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {card.meaningVi}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakText(card.word, accent)}
                      className="rounded-xl p-2 text-emerald-600 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-slate-700"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStar(card.id)}
                      className="rounded-xl p-2 text-amber-500 hover:bg-amber-50 dark:hover:bg-slate-700"
                    >
                      <Star
                        className={`h-4 w-4 ${state.cardProgress[card.id]?.starred ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Deck Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredDecks.map((deck) => {
          const deckCards = allCards.filter((c) => c.deckId === deck.id)
          const mastered = deckCards.filter(
            (c) => state.cardProgress[c.id]?.status === 'mastered',
          ).length
          const learning = deckCards.filter((c) => {
            const st = state.cardProgress[c.id]?.status
            return st === 'learning' || st === 'review'
          }).length
          const pct = deckCards.length > 0 ? Math.round((mastered / deckCards.length) * 100) : 0
          const title = tText(lang, deck.titleVi, deck.titleEn)

          return (
            <div
              key={deck.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold ${COLOR_BADGE[deck.color]}`}
                  >
                    CEFR {deck.level} • {deck.category}
                  </span>
                  <div className="flex items-center gap-1">
                    {deck.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeck(deck)
                            setShowCustomModal(true)
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                          title={tText(lang, 'Sửa / Thêm thẻ', 'Edit / Add Cards')}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomDeck(deck.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-slate-800"
                          title={tText(lang, 'Xóa bộ thẻ', 'Delete Deck')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <span className="text-xs font-semibold text-slate-400">
                      {deckCards.length} {tText(lang, 'thẻ', 'cards')}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {tText(lang, deck.descriptionVi, deck.descriptionEn)}
                </p>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-[11px] font-semibold">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {mastered} {tText(lang, 'thành thạo', 'mastered')}
                      {learning > 0
                        ? ` • ${learning} ${tText(lang, 'đang ôn', 'reviewing')}`
                        : ''}
                    </span>
                    <span className="text-slate-400">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 4 Practice Mode Buttons */}
              <div className="mt-5 space-y-2 pt-2">
                <button
                  type="button"
                  disabled={deckCards.length === 0}
                  onClick={() => startSession(deckCards, title, 'flashcard')}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-40"
                >
                  <BookOpen className="h-4 w-4" />
                  {tText(lang, 'Học Flashcard 3D', 'Study 3D Flashcards')}
                </button>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={deckCards.length < 2}
                    onClick={() => startSession(deckCards, title, 'quiz')}
                    className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>{tText(lang, 'Trắc nghiệm', 'Quiz')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={deckCards.length < 2}
                    onClick={() => startSession(deckCards, title, 'match')}
                    className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <Grid className="h-3.5 w-3.5 text-sky-500" />
                    {tText(lang, 'Ghép thẻ', 'Match')}
                  </button>
                  <button
                    type="button"
                    disabled={deckCards.length === 0}
                    onClick={() => startSession(deckCards, title, 'spelling')}
                    className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    <Keyboard className="h-3.5 w-3.5 text-violet-500" />
                    {tText(lang, 'Điền từ', 'Spell')}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showCustomModal && (
        <CustomDeckModal
          lang={lang}
          existingDeck={editingDeck}
          existingCards={
            editingDeck ? state.customCards.filter((c) => c.deckId === editingDeck.id) : []
          }
          onClose={() => setShowCustomModal(false)}
          onSaveDeck={onSaveCustomDeck}
          onDeleteCard={onDeleteCustomCard}
        />
      )}
    </div>
  )
}

export { computeNextCardProgress }
