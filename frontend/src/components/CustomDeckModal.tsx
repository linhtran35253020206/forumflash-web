import { FileText, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { tText } from '../data/i18n'
import type { CefrLevel, Language, VocabCard, VocabDeck } from '../types'

interface CustomDeckModalProps {
  lang: Language
  existingDeck?: VocabDeck
  existingCards?: VocabCard[]
  onClose: () => void
  onSaveDeck: (deck: VocabDeck, newCards: VocabCard[]) => void
  onDeleteCard?: (cardId: string) => void
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const COLORS: VocabDeck['color'][] = ['emerald', 'sky', 'amber', 'teal', 'violet', 'rose']

export function CustomDeckModal({
  lang,
  existingDeck,
  existingCards = [],
  onClose,
  onSaveDeck,
  onDeleteCard,
}: CustomDeckModalProps) {
  const [title, setTitle] = useState(existingDeck ? existingDeck.titleVi : '')
  const [desc, setDesc] = useState(existingDeck ? existingDeck.descriptionVi : '')
  const [level, setLevel] = useState<CefrLevel>(existingDeck?.level ?? 'B1')
  const [color, setColor] = useState<VocabDeck['color']>(existingDeck?.color ?? 'emerald')

  const [mode, setMode] = useState<'single' | 'bulk'>('single')
  const [word, setWord] = useState('')
  const [pos, setPos] = useState('n.')
  const [ipa, setIpa] = useState('')
  const [meaningVi, setMeaningVi] = useState('')
  const [exampleEn, setExampleEn] = useState('')
  const [bulkText, setBulkText] = useState('')

  const [stagedCards, setStagedCards] = useState<Omit<VocabCard, 'id' | 'deckId'>[]>([])

  const handleAddSingle = () => {
    if (!word.trim() || !meaningVi.trim()) return
    setStagedCards((prev) => [
      ...prev,
      {
        word: word.trim(),
        pos: pos.trim() || 'n.',
        ipa: ipa.trim() || '/.../',
        meaningVi: meaningVi.trim(),
        meaningEn: meaningVi.trim(),
        exampleEn: exampleEn.trim() || `Let’s use "${word.trim()}" in a sentence today.`,
        exampleVi: meaningVi.trim(),
        level,
        isCustom: true,
      },
    ])
    setWord('')
    setIpa('')
    setMeaningVi('')
    setExampleEn('')
  }

  const handleParseBulk = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    const parsed: Omit<VocabCard, 'id' | 'deckId'>[] = []
    for (const line of lines) {
      // Supports: word | meaning | example   OR   word \t meaning \t example   OR   word - meaning
      const parts = line.includes('|')
        ? line.split('|').map((s) => s.trim())
        : line.includes('\t')
          ? line.split('\t').map((s) => s.trim())
          : line.split(/\s+-\s+|\s*:\s*/).map((s) => s.trim())

      if (parts.length >= 2 && parts[0] && parts[1]) {
        parsed.push({
          word: parts[0],
          pos: 'vocab',
          ipa: parts.length >= 4 ? parts[1] : '/.../',
          meaningVi: parts.length >= 4 ? parts[2] : parts[1],
          meaningEn: parts.length >= 4 ? parts[2] : parts[1],
          exampleEn:
            parts.length >= 4
              ? parts[3]
              : parts[2] || `Practice using "${parts[0]}" in daily conversation.`,
          exampleVi: parts.length >= 4 ? parts[2] : parts[1],
          level,
          isCustom: true,
        })
      }
    }
    if (parsed.length > 0) {
      setStagedCards((prev) => [...prev, ...parsed])
      setBulkText('')
    }
  }

  const handleSubmit = () => {
    const finalTitle = title.trim() || tText(lang, 'Bộ từ vựng cá nhân', 'My Custom Deck')
    const deckId = existingDeck?.id ?? `custom-deck-${Date.now()}`
    const deck: VocabDeck = {
      id: deckId,
      titleVi: finalTitle,
      titleEn: finalTitle,
      descriptionVi:
        desc.trim() ||
        tText(lang, 'Bộ thẻ tự tạo để ôn tập theo nhu cầu riêng.', 'Personal flashcard deck tailored for your goals.'),
      descriptionEn:
        desc.trim() ||
        tText(lang, 'Bộ thẻ tự tạo để ôn tập theo nhu cầu riêng.', 'Personal flashcard deck tailored for your goals.'),
      level,
      category: 'Custom',
      color,
      isCustom: true,
    }

    const cardsToCreate: VocabCard[] = stagedCards.map((c, idx) => ({
      ...c,
      id: `custom-card-${Date.now()}-${idx}`,
      deckId,
      level,
    }))

    onSaveDeck(deck, cardsToCreate)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {existingDeck
                  ? tText(lang, 'Chỉnh sửa & Thêm thẻ vào bộ từ', 'Edit & Add Cards to Deck')
                  : tText(lang, 'Tạo hoặc Import Bộ Thẻ Riêng', 'Create or Import Custom Deck')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tText(
                  lang,
                  'Lưu trực tiếp trên trình duyệt, hỗ trợ nhập nhanh hàng loạt từ Excel / Quizlet',
                  'Saved locally in browser; supports fast bulk paste from Excel / Quizlet',
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Tên bộ thẻ *', 'Deck Title *')}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tText(lang, 'VD: IELTS Reading Band 7.5', 'e.g. IELTS Reading Band 7.5')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Cấp độ CEFR & Màu sắc', 'CEFR Level & Theme')}
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as CefrLevel)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5 pl-1">
                  {COLORS.map((c) => {
                    const bgMap: Record<VocabDeck['color'], string> = {
                      emerald: 'bg-emerald-500',
                      sky: 'bg-sky-500',
                      amber: 'bg-amber-500',
                      teal: 'bg-teal-500',
                      violet: 'bg-violet-500',
                      rose: 'bg-rose-500',
                    }
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`h-6 w-6 rounded-full ${bgMap[c]} transition-transform ${
                          color === c ? 'scale-115 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : 'opacity-65 hover:opacity-100'
                        }`}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              {tText(lang, 'Mô tả ngắn', 'Short Description')}
            </label>
            <input
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={tText(lang, 'Ghi chú chủ đề hoặc mục tiêu ôn tập...', 'Topic notes or study goal...')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Add Card Tabs */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'single'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                {tText(lang, 'Thêm từng thẻ', 'Add Single Card')}
              </button>
              <button
                type="button"
                onClick={() => setMode('bulk')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'bulk'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                {tText(lang, 'Import hàng loạt (Copy/Paste)', 'Bulk Import (Copy/Paste)')}
              </button>
            </div>

            {mode === 'single' ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    placeholder={tText(lang, 'Từ tiếng Anh (VD: resilient)', 'English word')}
                    className="col-span-6 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={pos}
                    onChange={(e) => setPos(e.target.value)}
                    placeholder="adj."
                    className="col-span-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={ipa}
                    onChange={(e) => setIpa(e.target.value)}
                    placeholder="/rɪˈzɪl.jənt/"
                    className="col-span-4 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono-ipa dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={meaningVi}
                    onChange={(e) => setMeaningVi(e.target.value)}
                    placeholder={tText(lang, 'Nghĩa tiếng Việt *', 'Meaning *')}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={exampleEn}
                    onChange={(e) => setExampleEn(e.target.value)}
                    placeholder={tText(lang, 'Câu ví dụ tiếng Anh (tùy chọn)', 'Example sentence (optional)')}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddSingle}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tText(lang, 'Đưa vào danh sách chờ', 'Stage Card')}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tText(
                    lang,
                    'Mỗi dòng 1 thẻ theo cú pháp: từ - nghĩa  HOẶC  từ | nghĩa | câu ví dụ',
                    'One card per line: word - meaning  OR  word | meaning | example sentence',
                  )}
                </p>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`resilient | kiên cường, bền bỉ | Children are remarkably resilient learners.\nserendipity - cơ duyên tình cờ may mắn`}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-mono-ipa dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleParseBulk}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {tText(lang, 'Phân tích & Thêm thẻ', 'Parse & Add Cards')}
                </button>
              </div>
            )}
          </div>

          {/* Staged or existing cards preview */}
          {(stagedCards.length > 0 || existingCards.length > 0) && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {tText(
                  lang,
                  `Danh sách thẻ (${existingCards.length + stagedCards.length} thẻ)`,
                  `Cards in Deck (${existingCards.length + stagedCards.length})`,
                )}
              </div>
              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {stagedCards.map((card, i) => (
                  <div
                    key={`staged-${i}`}
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{card.word}</span>{' '}
                      <span className="text-emerald-600 dark:text-emerald-400">(Mới)</span> —{' '}
                      <span className="text-slate-600 dark:text-slate-300">{card.meaningVi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStagedCards((prev) => prev.filter((_, idx) => idx !== i))}
                      className="text-rose-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {existingCards.map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{card.word}</span> —{' '}
                      <span className="text-slate-600 dark:text-slate-300">{card.meaningVi}</span>
                    </div>
                    {onDeleteCard && (
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {tText(lang, 'Hủy', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-500"
          >
            {existingDeck
              ? tText(lang, 'Lưu cập nhật bộ thẻ', 'Save Deck Changes')
              : tText(lang, 'Tạo bộ thẻ ngay', 'Create Deck')}
          </button>
        </div>
      </div>
    </div>
  )
}
