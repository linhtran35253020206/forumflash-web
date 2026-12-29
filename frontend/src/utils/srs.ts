import type { CardProgress, Language, MemoryRating } from '../types'

const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export function createInitialCardProgress(cardId: string): CardProgress {
  return {
    cardId,
    status: 'new',
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: 0,
    lastReviewedAt: 0,
    starred: false,
  }
}

export function computeNextCardProgress(
  existing: CardProgress | undefined,
  cardId: string,
  rating: MemoryRating,
  now: number = Date.now(),
): CardProgress {
  const prev = existing ?? createInitialCardProgress(cardId)
  let { ease, intervalDays, repetitions } = prev
  let status: CardProgress['status'] = prev.status
  let nextReviewAt = now

  if (rating === 'again') {
    repetitions = 0
    intervalDays = 0
    ease = Math.max(1.3, ease - 0.2)
    status = 'learning'
    nextReviewAt = now + 10 * MINUTE_MS
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions)
    intervalDays =
      prev.intervalDays <= 0
        ? 1
        : Math.max(prev.intervalDays + 1, Math.round(prev.intervalDays * 1.25))
    ease = Math.max(1.3, ease - 0.15)
    status = 'review'
    nextReviewAt = now + intervalDays * DAY_MS
  } else if (rating === 'good') {
    repetitions += 1
    if (repetitions === 1 || prev.intervalDays <= 0) {
      intervalDays = 3
    } else if (repetitions === 2) {
      intervalDays = Math.max(7, prev.intervalDays + 3)
    } else {
      const hardNext = Math.max(prev.intervalDays + 1, Math.round(prev.intervalDays * 1.25))
      intervalDays = Math.max(hardNext + 2, Math.round(prev.intervalDays * ease))
    }
    status = intervalDays >= 7 ? 'mastered' : 'review'
    nextReviewAt = now + intervalDays * DAY_MS
  } else {
    // easy
    repetitions += 1
    if (prev.intervalDays <= 0) {
      intervalDays = 7
    } else {
      const goodNext =
        repetitions === 2
          ? Math.max(7, prev.intervalDays + 3)
          : Math.max(prev.intervalDays + 3, Math.round(prev.intervalDays * ease))
      intervalDays = Math.max(goodNext + 4, Math.round(prev.intervalDays * ease * 1.4))
    }
    ease = Math.min(3.2, ease + 0.15)
    status = 'mastered'
    nextReviewAt = now + intervalDays * DAY_MS
  }

  return {
    ...prev,
    cardId,
    status,
    ease,
    intervalDays,
    repetitions,
    lastReviewedAt: now,
    nextReviewAt,
  }
}

export function previewNextIntervalLabel(
  existing: CardProgress | undefined,
  rating: MemoryRating,
  lang: Language,
): string {
  if (rating === 'again') {
    return lang === 'vi' ? '10 phút' : '10 min'
  }
  const simulated = computeNextCardProgress(existing, existing?.cardId ?? 'preview', rating, 0)
  const d = simulated.intervalDays
  if (lang === 'vi') {
    return `${d} ngày`
  }
  return d === 1 ? '1 day' : `${d} days`
}

export function isCardDue(progress: CardProgress | undefined, now: number = Date.now()): boolean {
  if (!progress || progress.status === 'new') return false
  return progress.nextReviewAt <= now
}
