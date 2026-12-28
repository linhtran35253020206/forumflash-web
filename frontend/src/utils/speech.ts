export function speakText(text: string, accent: 'en-US' | 'en-GB' = 'en-US'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = accent
    utterance.rate = 0.94
    const voices = window.speechSynthesis.getVoices()
    const exactVoice =
      voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en'))
    if (exactVoice) {
      utterance.voice = exactVoice
    }
    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore speech synthesis errors on unsupported devices
  }
}

interface SpeechRecognitionAlternativeLike {
  transcript: string
  confidence: number
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<SpeechRecognitionAlternativeLike>>
}

interface SpeechRecognitionInstance {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null
  onerror: ((ev: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  const win = window as unknown as Record<string, unknown>
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition)
}

export function checkPronunciationWithMic(
  targetWord: string,
  accent: 'en-US' | 'en-GB',
  onResult: (result: { transcript: string; isMatch: boolean; score: number }) => void,
  onError: (message: string) => void,
): (() => void) | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition
  if (!Ctor) {
    onError('unsupported')
    return null
  }

  const recognition = new Ctor()
  recognition.lang = accent
  recognition.interimResults = false
  recognition.maxAlternatives = 3

  let handled = false

  recognition.onresult = (event) => {
    handled = true
    const firstResult = event.results[0]
    const cleanTarget = targetWord.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '')
    let bestTranscript = ''
    let bestScore = 0

    for (let i = 0; i < firstResult.length; i++) {
      const spoken = firstResult[i].transcript.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '')
      if (!bestTranscript) bestTranscript = firstResult[i].transcript.trim()
      const sim = computeWordSimilarity(cleanTarget, spoken)
      if (sim > bestScore) {
        bestScore = sim
        bestTranscript = firstResult[i].transcript.trim()
      }
    }

    onResult({
      transcript: bestTranscript,
      isMatch: bestScore >= 0.75,
      score: Math.round(bestScore * 100),
    })
  }

  recognition.onerror = (ev) => {
    if (!handled) {
      handled = true
      onError(ev.error ?? 'mic-error')
    }
  }

  recognition.onend = () => {
    if (!handled) {
      handled = true
      onError('no-speech')
    }
  }

  try {
    recognition.start()
    return () => {
      try {
        recognition.stop()
      } catch {
        // ignore
      }
    }
  } catch {
    onError('start-failed')
    return null
  }
}

function computeWordSimilarity(a: string, b: string): number {
  if (!a || !b) return 0
  if (a === b || b.split(/\s+/).includes(a)) return 1
  const dist = levenshtein(a, b)
  const maxLen = Math.max(a.length, b.length)
  return Math.max(0, 1 - dist / maxLen)
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  )
  for (let i = 0; i <= a.length; i++) dp[i][0] = i
  for (let j = 0; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[a.length][b.length]
}
