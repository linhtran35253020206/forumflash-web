// Pure TypeScript procedural Kahoot PvP Question Forge (no external imports, no enums/namespaces)
// Shared between Supabase Deno Edge Function and Node 24 test runner.

export interface ForgeCard {
  word: string;
  pos: string;
  meaningVi: string;
  meaningEn: string;
  exampleEn: string;
  exampleVi?: string;
  collocations: string;
  paraphraseChain: string;
  level: string;
  bandTag: string;
}

export interface ForgeGrammar {
  lessonId: string;
  stageOrder: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface ForgeBankQ {
  id: number;
  stageOrder: number;
  deckCode: string;
  deckTitleVi: string;
  deckTitleEn: string;
  skill: string;
  questionType: string;
  bandLevel: string;
  promptVi: string;
  questionText: string;
  audioScript: string | null;
  optionsJson: string | null;
  correctOptionIndex: number;
  acceptedAnswers: string | null;
  hintVi: string | null;
  explanationVi: string;
  timeLimitSec: number;
  basePoints: number;
}

export type ForgedQuestion = ForgeBankQ;

export type ForgeSkill = "MIXED" | "VOCABULARY" | "GRAMMAR" | "LISTENING" | "WRITING";

export interface ForgeOptions {
  seed: string;
  count: number;
  minStage: number;
  maxStage: number;
  skill: ForgeSkill;
  questionType?: string;
  focusWords?: string[];
}

export interface ForgeSources {
  cards: ForgeCard[];
  grammar: ForgeGrammar[];
  bank: ForgeBankQ[];
}

const STAGE_BAND_MAP: Record<number, string> = {
  1: "0-3.5",
  2: "3.5-4.5",
  3: "4.5-5.5",
  4: "6.0-6.5",
  5: "7.0-7.5",
  6: "8.0-8.5",
  7: "9.0+",
};

const TF_OPTIONS_JSON = JSON.stringify(["Đúng (Accurate)", "Sai (Incorrect)"]);
const SEED_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeSeed(raw: string | null | undefined): string {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "");
  return /^[A-Z0-9-]{4,16}$/.test(cleaned) ? cleaned : "";
}

export function randomSeed(): string {
  let body = "";
  for (let i = 0; i < 6; i++) {
    body += SEED_ALPHABET[Math.floor(Math.random() * SEED_ALPHABET.length)];
  }
  return `LX-${body}`;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cardToStage(card: ForgeCard): number {
  const lvl = String(card.level || "").trim().toUpperCase();
  if (lvl === "A1") return 1;
  if (lvl === "A2") return 2;
  if (lvl === "B1") return 3;
  if (lvl === "B2") return 4;
  if (lvl === "C2") return 7;
  if (lvl === "C1") {
    const m = String(card.bandTag || "").match(/\d+(?:\.\d+)?/);
    const num = m ? parseFloat(m[0]) : 7.0;
    return num < 8 ? 5 : 6;
  }
  return 4;
}

function stageToBand(stage: number): string {
  const clamped = Math.max(1, Math.min(7, Math.round(stage || 1)));
  return STAGE_BAND_MAP[clamped] || "6.0-6.5";
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function buildSentenceChunks(sentence: string, rng: () => number): string[] | null {
  const clean = sentence.trim().replace(/\s+/g, " ");
  const words = clean.split(" ").filter(Boolean);
  if (words.length < 3) return null;

  let chunks: string[];
  if (words.length <= 5) {
    chunks = [...words];
  } else {
    // Target between 4 and 8 chunks, keeping 1-3 words per chunk
    const targetChunks = Math.min(8, Math.max(4, Math.ceil(words.length / 2.2)));
    chunks = [];
    const baseSize = Math.floor(words.length / targetChunks);
    const remainder = words.length % targetChunks;
    let cursor = 0;
    for (let i = 0; i < targetChunks; i++) {
      const size = baseSize + (i < remainder ? 1 : 0);
      chunks.push(words.slice(cursor, cursor + size).join(" "));
      cursor += size;
    }
  }

  if (chunks.length < 3 || chunks.length > 8) return null;

  // Scramble until order differs from original
  let scrambled = shuffleWithRng(chunks, rng);
  let tries = 0;
  while (tries < 10 && scrambled.every((c, idx) => c === chunks[idx])) {
    scrambled = shuffleWithRng(chunks, rng);
    tries++;
  }
  if (scrambled.every((c, idx) => c === chunks[idx])) {
    const tmp = scrambled[0];
    scrambled[0] = scrambled[1];
    scrambled[1] = tmp;
  }
  return scrambled;
}

function pickDistractorCards(
  target: ForgeCard,
  targetStage: number,
  allCards: ForgeCard[],
  count: number,
  rng: () => number,
  predicate?: (c: ForgeCard) => boolean,
): ForgeCard[] {
  const sameStage: ForgeCard[] = [];
  const otherStage: ForgeCard[] = [];
  const targetWordLow = target.word.trim().toLowerCase();
  const targetMeaningLow = target.meaningVi.trim().toLowerCase();

  for (const c of allCards) {
    if (c.word.trim().toLowerCase() === targetWordLow) continue;
    if (c.meaningVi.trim().toLowerCase() === targetMeaningLow) continue;
    if (predicate && !predicate(c)) continue;
    if (cardToStage(c) === targetStage) sameStage.push(c);
    else otherStage.push(c);
  }

  const ordered = [...shuffleWithRng(sameStage, rng), ...shuffleWithRng(otherStage, rng)];
  const picked: ForgeCard[] = [];
  const seenWords = new Set<string>([targetWordLow]);
  const seenMeanings = new Set<string>([targetMeaningLow]);

  for (const c of ordered) {
    const w = c.word.trim().toLowerCase();
    const m = c.meaningVi.trim().toLowerCase();
    if (seenWords.has(w) || seenMeanings.has(m)) continue;
    seenWords.add(w);
    seenMeanings.add(m);
    picked.push(c);
    if (picked.length >= count) break;
  }
  return picked;
}

function buildShuffledMcq(
  correctOption: string,
  wrongOptions: string[],
  rng: () => number,
): { optionsJson: string; correctOptionIndex: number } {
  const tagged = [
    { text: correctOption, isCorrect: true },
    ...wrongOptions.slice(0, 3).map((text) => ({ text, isCorrect: false })),
  ];
  const shuffled = shuffleWithRng(tagged, rng);
  const correctOptionIndex = shuffled.findIndex((o) => o.isCorrect);
  return {
    optionsJson: JSON.stringify(shuffled.map((o) => o.text)),
    correctOptionIndex,
  };
}

function dedupePipe(items: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out.join("|");
}

function cardExplanation(card: ForgeCard): string {
  return `"${card.word}" (${card.pos}): ${card.meaningVi}. Ví dụ: ${card.exampleEn}`;
}

interface CandidateSpec {
  sourceKey: string;
  templateId: string;
  stageOrder: number;
  skill: string;
  questionType: string;
  isFocus: boolean;
  build: (rng: () => number, seed: string) => ForgedQuestion | null;
}

function buildCardCandidates(
  cards: ForgeCard[],
  focusSet: Set<string>,
): CandidateSpec[] {
  const specs: CandidateSpec[] = [];

  for (const card of cards) {
    const word = (card.word || "").trim();
    const meaningVi = (card.meaningVi || "").trim();
    const exampleEn = (card.exampleEn || "").trim();
    const pos = (card.pos || "n.").trim();
    if (!word || !meaningVi) continue;

    const stage = cardToStage(card);
    const band = stageToBand(stage);
    const sourceKey = `card:${word.toLowerCase()}`;
    const isFocus = focusSet.has(word.toLowerCase());
    const wordRegex = new RegExp(`\\b${escapeRegex(word)}\\w*`, "i");
    const exampleMatch = exampleEn ? exampleEn.match(wordRegex) : null;
    const baseExp = cardExplanation(card);

    // 1. VOCAB MCQ meaning
    specs.push({
      sourceKey,
      templateId: "card_vocab_mcq_meaning",
      stageOrder: stage,
      skill: "VOCABULARY",
      questionType: "MCQ",
      isFocus,
      build: (rng, seed) => {
        const dist = pickDistractorCards(card, stage, cards, 3, rng);
        if (dist.length < 3) return null;
        const { optionsJson, correctOptionIndex } = buildShuffledMcq(
          meaningVi,
          dist.map((d) => d.meaningVi),
          rng,
        );
        return {
          id: 0,
          stageOrder: stage,
          deckCode: seed,
          deckTitleVi: `Đề ${seed}`,
          deckTitleEn: `Deck ${seed}`,
          skill: "VOCABULARY",
          questionType: "MCQ",
          bandLevel: band,
          promptVi: "Chọn nghĩa đúng của từ:",
          questionText: `"${word}" (${pos})`,
          audioScript: null,
          optionsJson,
          correctOptionIndex,
          acceptedAnswers: null,
          hintVi: null,
          explanationVi: baseExp,
          timeLimitSec: 20,
          basePoints: 1000,
        };
      },
    });

    // 2. VOCAB MCQ reverse
    specs.push({
      sourceKey,
      templateId: "card_vocab_mcq_reverse",
      stageOrder: stage,
      skill: "VOCABULARY",
      questionType: "MCQ",
      isFocus,
      build: (rng, seed) => {
        const dist = pickDistractorCards(card, stage, cards, 3, rng);
        if (dist.length < 3) return null;
        const { optionsJson, correctOptionIndex } = buildShuffledMcq(
          word,
          dist.map((d) => d.word),
          rng,
        );
        return {
          id: 0,
          stageOrder: stage,
          deckCode: seed,
          deckTitleVi: `Đề ${seed}`,
          deckTitleEn: `Deck ${seed}`,
          skill: "VOCABULARY",
          questionType: "MCQ",
          bandLevel: band,
          promptVi: "Chọn từ tiếng Anh phù hợp với nghĩa sau:",
          questionText: meaningVi,
          audioScript: null,
          optionsJson,
          correctOptionIndex,
          acceptedAnswers: null,
          hintVi: null,
          explanationVi: baseExp,
          timeLimitSec: 20,
          basePoints: 1000,
        };
      },
    });

    // 3. VOCAB MCQ collocation
    const matchingCollocs = String(card.collocations || "")
      .split("|")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && wordRegex.test(s));
    if (matchingCollocs.length > 0) {
      specs.push({
        sourceKey,
        templateId: "card_vocab_mcq_collocation",
        stageOrder: stage,
        skill: "VOCABULARY",
        questionType: "MCQ",
        isFocus,
        build: (rng, seed) => {
          const dist = pickDistractorCards(card, stage, cards, 3, rng);
          if (dist.length < 3) return null;
          const chosenColloc = matchingCollocs[Math.floor(rng() * matchingCollocs.length)];
          const blanked = chosenColloc.replace(wordRegex, "______");
          const { optionsJson, correctOptionIndex } = buildShuffledMcq(
            word,
            dist.map((d) => d.word),
            rng,
          );
          return {
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "VOCABULARY",
            questionType: "MCQ",
            bandLevel: band,
            promptVi: "Chọn từ học thuật phù hợp để hoàn thiện cụm Collocation:",
            questionText: blanked,
            audioScript: null,
            optionsJson,
            correctOptionIndex,
            acceptedAnswers: null,
            hintVi: null,
            explanationVi: baseExp,
            timeLimitSec: 20,
            basePoints: 1000,
          };
        },
      });
    }

    // 4. VOCAB TRUE_FALSE
    specs.push({
      sourceKey,
      templateId: "card_vocab_tf",
      stageOrder: stage,
      skill: "VOCABULARY",
      questionType: "TRUE_FALSE",
      isFocus,
      build: (rng, seed) => {
        const isTrue = rng() < 0.5;
        let shownMeaning = meaningVi;
        if (!isTrue) {
          const dist = pickDistractorCards(card, stage, cards, 1, rng);
          if (dist.length < 1) return null;
          shownMeaning = dist[0].meaningVi;
        }
        return {
          id: 0,
          stageOrder: stage,
          deckCode: seed,
          deckTitleVi: `Đề ${seed}`,
          deckTitleEn: `Deck ${seed}`,
          skill: "VOCABULARY",
          questionType: "TRUE_FALSE",
          bandLevel: band,
          promptVi: "Phán đoán nhanh Đúng hay Sai về nghĩa của từ sau:",
          questionText: `"${word}" nghĩa là: ${shownMeaning}`,
          audioScript: null,
          optionsJson: TF_OPTIONS_JSON,
          correctOptionIndex: isTrue ? 0 : 1,
          acceptedAnswers: null,
          hintVi: null,
          explanationVi: baseExp,
          timeLimitSec: 16,
          basePoints: 1000,
        };
      },
    });

    if (exampleEn && exampleMatch) {
      const matchedForm = exampleMatch[0];
      const blankedExample = exampleEn.replace(wordRegex, "______");
      const acceptedFill = dedupePipe([matchedForm, word]);
      const hintFill = `${pos} (${word[0]}___ — ${meaningVi})`;

      // 5. VOCAB FILL_BLANK
      specs.push({
        sourceKey,
        templateId: "card_vocab_fill",
        stageOrder: stage,
        skill: "VOCABULARY",
        questionType: "FILL_BLANK",
        isFocus,
        build: (_rng, seed) => ({
          id: 0,
          stageOrder: stage,
          deckCode: seed,
          deckTitleVi: `Đề ${seed}`,
          deckTitleEn: `Deck ${seed}`,
          skill: "VOCABULARY",
          questionType: "FILL_BLANK",
          bandLevel: band,
          promptVi: "Điền từ vựng học thuật còn thiếu vào chỗ trống:",
          questionText: blankedExample,
          audioScript: null,
          optionsJson: null,
          correctOptionIndex: -1,
          acceptedAnswers: acceptedFill,
          hintVi: hintFill,
          explanationVi: baseExp,
          timeLimitSec: 24,
          basePoints: 1050,
        }),
      });

      // 6. LISTENING FILL_BLANK (dictation)
      specs.push({
        sourceKey,
        templateId: "card_listen_fill",
        stageOrder: stage,
        skill: "LISTENING",
        questionType: "FILL_BLANK",
        isFocus,
        build: (_rng, seed) => ({
          id: 0,
          stageOrder: stage,
          deckCode: seed,
          deckTitleVi: `Đề ${seed}`,
          deckTitleEn: `Deck ${seed}`,
          skill: "LISTENING",
          questionType: "FILL_BLANK",
          bandLevel: band,
          promptVi: "Nghe và điền từ còn thiếu:",
          questionText: blankedExample,
          audioScript: exampleEn,
          optionsJson: null,
          correctOptionIndex: -1,
          acceptedAnswers: acceptedFill,
          hintVi: hintFill,
          explanationVi: baseExp,
          timeLimitSec: 24,
          basePoints: 1050,
        }),
      });

      // 7. LISTENING MCQ
      specs.push({
        sourceKey,
        templateId: "card_listen_mcq",
        stageOrder: stage,
        skill: "LISTENING",
        questionType: "MCQ",
        isFocus,
        build: (rng, seed) => {
          const exLow = exampleEn.toLowerCase();
          const dist = pickDistractorCards(
            card,
            stage,
            cards,
            3,
            rng,
            (c) => !exLow.includes(c.word.trim().toLowerCase()),
          );
          if (dist.length < 3) return null;
          const { optionsJson, correctOptionIndex } = buildShuffledMcq(
            word,
            dist.map((d) => d.word),
            rng,
          );
          return {
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "LISTENING",
            questionType: "MCQ",
            bandLevel: band,
            promptVi: "Nghe câu sau và nhận diện từ khóa học thuật xuất hiện trong băng:",
            questionText: "Từ khóa học thuật nào xuất hiện trong câu bạn vừa nghe?",
            audioScript: exampleEn,
            optionsJson,
            correctOptionIndex,
            acceptedAnswers: null,
            hintVi: null,
            explanationVi: baseExp,
            timeLimitSec: 20,
            basePoints: 1000,
          };
        },
      });

      // 8. LISTENING TRUE_FALSE
      specs.push({
        sourceKey,
        templateId: "card_listen_tf",
        stageOrder: stage,
        skill: "LISTENING",
        questionType: "TRUE_FALSE",
        isFocus,
        build: (rng, seed) => {
          const isTrue = rng() < 0.5;
          let targetWord = word;
          if (!isTrue) {
            const exLow = exampleEn.toLowerCase();
            const dist = pickDistractorCards(
              card,
              stage,
              cards,
              1,
              rng,
              (c) => !exLow.includes(c.word.trim().toLowerCase()),
            );
            if (dist.length < 1) return null;
            targetWord = dist[0].word;
          }
          return {
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "LISTENING",
            questionType: "TRUE_FALSE",
            bandLevel: band,
            promptVi: "Nghe câu ghi âm và xác nhận thông tin dưới đây Đúng hay Sai:",
            questionText: `Câu bạn nghe có chứa từ "${targetWord}".`,
            audioScript: exampleEn,
            optionsJson: TF_OPTIONS_JSON,
            correctOptionIndex: isTrue ? 0 : 1,
            acceptedAnswers: null,
            hintVi: null,
            explanationVi: baseExp,
            timeLimitSec: 16,
            basePoints: 1000,
          };
        },
      });

      // 10. WRITING WORD_UPGRADE
      const chainParts = String(card.paraphraseChain || "")
        .split("->")
        .map((s) => s.trim())
        .filter(Boolean);
      if (chainParts.length >= 2 && chainParts[0].toLowerCase() !== word.toLowerCase()) {
        const upgradePromptSentence = exampleEn.replace(wordRegex, `[${chainParts[0]}]`);
        const acceptedUpgrade = dedupePipe([matchedForm, word, ...chainParts.slice(1)]);
        specs.push({
          sourceKey,
          templateId: "card_write_upgrade",
          stageOrder: stage,
          skill: "WRITING",
          questionType: "WORD_UPGRADE",
          isFocus,
          build: (_rng, seed) => ({
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "WRITING",
            questionType: "WORD_UPGRADE",
            bandLevel: band,
            promptVi: "Nâng cấp từ trong [ ] lên từ vựng học thuật (Band cao hơn):",
            questionText: upgradePromptSentence,
            audioScript: null,
            optionsJson: null,
            correctOptionIndex: -1,
            acceptedAnswers: acceptedUpgrade,
            hintVi: hintFill,
            explanationVi: `${baseExp} | Chuỗi Paraphrase: ${card.paraphraseChain}`,
            timeLimitSec: 26,
            basePoints: 1100,
          }),
        });
      }
    }

    // 9. WRITING SENTENCE_ORDER from exampleEn
    if (exampleEn && exampleEn.trim().split(/\s+/).length >= 4) {
      specs.push({
        sourceKey,
        templateId: "card_write_order",
        stageOrder: stage,
        skill: "WRITING",
        questionType: "SENTENCE_ORDER",
        isFocus,
        build: (rng, seed) => {
          const chunks = buildSentenceChunks(exampleEn, rng);
          if (!chunks) return null;
          return {
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "WRITING",
            questionType: "SENTENCE_ORDER",
            bandLevel: band,
            promptVi: "Ghép các cụm từ xáo trộn thành câu học thuật chuẩn IELTS:",
            questionText: "Sắp xếp thành câu hoàn chỉnh:",
            audioScript: null,
            optionsJson: JSON.stringify(chunks),
            correctOptionIndex: -1,
            acceptedAnswers: exampleEn.trim().replace(/\s+/g, " "),
            hintVi: `Ghép đủ ${chunks.length} mảnh từ theo đúng cấu trúc ngữ pháp`,
            explanationVi: baseExp,
            timeLimitSec: 28,
            basePoints: 1100,
          };
        },
      });
    }
  }

  return specs;
}

function buildGrammarCandidates(grammar: ForgeGrammar[]): CandidateSpec[] {
  const specs: CandidateSpec[] = [];

  for (let idx = 0; idx < grammar.length; idx++) {
    const g = grammar[idx];
    if (!g.question || !Array.isArray(g.options) || g.options.length < 2) continue;
    const stage = Math.max(1, Math.min(7, Number(g.stageOrder || 1)));
    const band = stageToBand(stage);
    const sourceKey = `gram:${g.lessonId}:${idx}`;

    // 1. GRAMMAR MCQ (shuffle options + remap correctIndex)
    if (g.options.length === 4 && g.correctIndex >= 0 && g.correctIndex < 4) {
      specs.push({
        sourceKey,
        templateId: "gram_mcq",
        stageOrder: stage,
        skill: "GRAMMAR",
        questionType: "MCQ",
        isFocus: false,
        build: (rng, seed) => {
          const correctOpt = g.options[g.correctIndex];
          const wrongs = g.options.filter((_, i) => i !== g.correctIndex);
          const { optionsJson, correctOptionIndex } = buildShuffledMcq(correctOpt, wrongs, rng);
          return {
            id: 0,
            stageOrder: stage,
            deckCode: seed,
            deckTitleVi: `Đề ${seed}`,
            deckTitleEn: `Deck ${seed}`,
            skill: "GRAMMAR",
            questionType: "MCQ",
            bandLevel: band,
            promptVi: "Chọn cấu trúc ngữ pháp chính xác để hoàn thiện câu sau:",
            questionText: g.question,
            audioScript: null,
            optionsJson,
            correctOptionIndex,
            acceptedAnswers: null,
            hintVi: null,
            explanationVi: g.explanationVi,
            timeLimitSec: 20,
            basePoints: 1000,
          };
        },
      });
    }

    const blankMatches = g.question.match(/_{3,}/g) || [];
    const correctOpt = g.options[g.correctIndex] || "";

    // 2. GRAMMAR TRUE_FALSE
    if (blankMatches.length >= 1) {
      const canFill = (opt: string): string | null => {
        if (blankMatches.length === 1 && !opt.includes(" / ")) {
          return g.question.replace(/_{3,}/, opt);
        }
        const parts = opt.split(" / ").map((p) => p.trim());
        if (parts.length === blankMatches.length) {
          let i = 0;
          return g.question.replace(/_{3,}/g, () => parts[i++] || "");
        }
        return null;
      };

      const validWrongOpts = g.options
        .filter((_, i) => i !== g.correctIndex)
        .map((opt) => canFill(opt))
        .filter((s): s is string => Boolean(s));
      const validRight = canFill(correctOpt);

      if (validRight && validWrongOpts.length > 0) {
        specs.push({
          sourceKey,
          templateId: "gram_tf",
          stageOrder: stage,
          skill: "GRAMMAR",
          questionType: "TRUE_FALSE",
          isFocus: false,
          build: (rng, seed) => {
            const isTrue = rng() < 0.5;
            const sentence = isTrue
              ? validRight
              : validWrongOpts[Math.floor(rng() * validWrongOpts.length)];
            return {
              id: 0,
              stageOrder: stage,
              deckCode: seed,
              deckTitleVi: `Đề ${seed}`,
              deckTitleEn: `Deck ${seed}`,
              skill: "GRAMMAR",
              questionType: "TRUE_FALSE",
              bandLevel: band,
              promptVi: "Phán đoán nhanh cấu trúc ngữ pháp của câu sau:",
              questionText: `Câu sau đúng ngữ pháp: "${sentence}"`,
              audioScript: null,
              optionsJson: TF_OPTIONS_JSON,
              correctOptionIndex: isTrue ? 0 : 1,
              acceptedAnswers: null,
              hintVi: null,
              explanationVi: g.explanationVi,
              timeLimitSec: 16,
              basePoints: 1000,
            };
          },
        });
      }
    }

    // 3. WRITING SENTENCE_ORDER (single blank & no ' / ')
    if (blankMatches.length === 1 && correctOpt && !correctOpt.includes(" / ")) {
      const filled = g.question.replace(/_{3,}/, correctOpt).trim().replace(/\s+/g, " ");
      if (filled.split(" ").length >= 4) {
        specs.push({
          sourceKey,
          templateId: "gram_write_order",
          stageOrder: stage,
          skill: "WRITING",
          questionType: "SENTENCE_ORDER",
          isFocus: false,
          build: (rng, seed) => {
            const chunks = buildSentenceChunks(filled, rng);
            if (!chunks) return null;
            return {
              id: 0,
              stageOrder: stage,
              deckCode: seed,
              deckTitleVi: `Đề ${seed}`,
              deckTitleEn: `Deck ${seed}`,
              skill: "WRITING",
              questionType: "SENTENCE_ORDER",
              bandLevel: band,
              promptVi: "Ghép các cụm từ thành câu đúng ngữ pháp hoàn chỉnh:",
              questionText: "Sắp xếp thành câu hoàn chỉnh:",
              audioScript: null,
              optionsJson: JSON.stringify(chunks),
              correctOptionIndex: -1,
              acceptedAnswers: filled,
              hintVi: `Ghép đủ ${chunks.length} mảnh từ theo đúng cấu trúc ngữ pháp`,
              explanationVi: g.explanationVi,
              timeLimitSec: 28,
              basePoints: 1100,
            };
          },
        });
      }
    }
  }

  return specs;
}

function buildBankCandidates(bank: ForgeBankQ[], focusSet: Set<string>): CandidateSpec[] {
  const specs: CandidateSpec[] = [];

  for (const q of bank) {
    const stage = Math.max(1, Math.min(7, Number(q.stageOrder || 1)));
    const sourceKey = `bank:${q.id}`;
    const qTextLow = `${q.questionText || ""} ${q.acceptedAnswers || ""}`.toLowerCase();
    let isFocus = false;
    if (focusSet.size > 0) {
      for (const fw of focusSet) {
        if (fw.length >= 4 && qTextLow.includes(fw)) {
          isFocus = true;
          break;
        }
      }
    }

    specs.push({
      sourceKey,
      templateId: "bank_item",
      stageOrder: stage,
      skill: String(q.skill || "VOCABULARY").toUpperCase(),
      questionType: String(q.questionType || "MCQ").toUpperCase(),
      isFocus,
      build: (_rng, seed) => ({
        ...q,
        stageOrder: stage,
        bandLevel: q.bandLevel || stageToBand(stage),
        deckCode: seed,
        deckTitleVi: `Đề ${seed}`,
        deckTitleEn: `Deck ${seed}`,
      }),
    });
  }

  return specs;
}

export function forgeQuestions(
  src: ForgeSources,
  opts: ForgeOptions,
): ForgedQuestion[] {
  const seed = normalizeSeed(opts.seed) || randomSeed();
  const count = Math.max(1, Math.min(100, Math.round(Number(opts.count) || 10)));
  const minStage = Math.max(1, Math.min(7, Math.round(Number(opts.minStage) || 1)));
  const maxStage = Math.max(minStage, Math.min(7, Math.round(Number(opts.maxStage) || 7)));
  const skill = String(opts.skill || "MIXED").toUpperCase() as ForgeSkill;
  const questionType = String(opts.questionType || "ALL").toUpperCase();

  const focusSet = new Set<string>(
    (opts.focusWords || [])
      .map((w) => String(w || "").trim().toLowerCase())
      .filter((w) => w.length > 0),
  );

  const hashKey = `${seed}|${minStage}|${maxStage}|${skill}|${questionType}|${count}`;
  const rng = mulberry32(cyrb53(hashKey));

  const allCandidates: CandidateSpec[] = [
    ...buildCardCandidates(src.cards || [], focusSet),
    ...buildGrammarCandidates(src.grammar || []),
    ...buildBankCandidates(src.bank || [], focusSet),
  ];

  // Filter relaxation stages: strict -> drop type -> drop skill -> widen stage 1..7
  const filterTiers: Array<(c: CandidateSpec) => boolean> = [
    (c) =>
      c.stageOrder >= minStage &&
      c.stageOrder <= maxStage &&
      (skill === "MIXED" || c.skill === skill) &&
      (questionType === "ALL" || c.questionType === questionType),
    (c) =>
      c.stageOrder >= minStage &&
      c.stageOrder <= maxStage &&
      (skill === "MIXED" || c.skill === skill),
    (c) => c.stageOrder >= minStage && c.stageOrder <= maxStage,
    () => true,
  ];

  const focusQuota = focusSet.size > 0 ? Math.round(count * 0.6) : 0;
  let focusPicked = 0;

  interface PickedItem {
    q: ForgedQuestion;
    sourceKey: string;
    templateId: string;
  }

  const picked: PickedItem[] = [];
  const usedSources = new Set<string>();
  const usedSourceTemplates = new Set<string>();

  const tryPickFromList = (list: CandidateSpec[], allowSameSourceDiffTemplate: boolean) => {
    const shuffled = shuffleWithRng(list, rng);
    const focusList = focusSet.size > 0 ? shuffled.filter((c) => c.isFocus) : [];
    const restList = focusSet.size > 0 ? shuffled.filter((c) => !c.isFocus) : shuffled;

    // 1. Prioritize focus words up to ~60% of slots
    if (focusList.length > 0 && focusPicked < focusQuota && picked.length < count) {
      for (const cand of focusList) {
        if (picked.length >= count || focusPicked >= focusQuota) break;
        const stKey = `${cand.sourceKey}|${cand.templateId}`;
        if (!allowSameSourceDiffTemplate && usedSources.has(cand.sourceKey)) continue;
        if (usedSourceTemplates.has(stKey)) continue;
        const built = cand.build(rng, seed);
        if (!built) continue;
        picked.push({ q: built, sourceKey: cand.sourceKey, templateId: cand.templateId });
        usedSources.add(cand.sourceKey);
        usedSourceTemplates.add(stKey);
        focusPicked++;
      }
    }

    // 2. Fill remaining from non-focus first, then overflow focus if needed
    const combined = [...restList, ...focusList];
    for (const cand of combined) {
      if (picked.length >= count) break;
      const stKey = `${cand.sourceKey}|${cand.templateId}`;
      if (!allowSameSourceDiffTemplate && usedSources.has(cand.sourceKey)) continue;
      if (usedSourceTemplates.has(stKey)) continue;
      const built = cand.build(rng, seed);
      if (!built) continue;
      picked.push({ q: built, sourceKey: cand.sourceKey, templateId: cand.templateId });
      usedSources.add(cand.sourceKey);
      usedSourceTemplates.add(stKey);
      if (cand.isFocus) focusPicked++;
    }
  };

  // Pass 1: Strict unique sources across relaxation tiers
  for (const predicate of filterTiers) {
    if (picked.length >= count) break;
    tryPickFromList(allCandidates.filter(predicate), false);
  }

  // Pass 2: Allow same source with a different template if still short
  if (picked.length < count) {
    for (const predicate of filterTiers) {
      if (picked.length >= count) break;
      tryPickFromList(allCandidates.filter(predicate), true);
    }
  }

  // Pass 3: Absolute safety fallback — re-build with fresh RNG draws until exact count
  let safetyLoop = 0;
  while (picked.length < count && allCandidates.length > 0 && safetyLoop < 5) {
    safetyLoop++;
    const shuffled = shuffleWithRng(allCandidates, rng);
    for (const cand of shuffled) {
      if (picked.length >= count) break;
      const built = cand.build(rng, seed);
      if (!built) continue;
      picked.push({
        q: built,
        sourceKey: `${cand.sourceKey}#r${safetyLoop}`,
        templateId: cand.templateId,
      });
    }
  }

  // Distribute focus & non-focus questions naturally across the match
  const finalOrdered = shuffleWithRng(picked.slice(0, count), rng);

  // Assign deterministic unique IDs in range [900_000_000 .. 989_999_999]
  const usedIds = new Set<number>();
  return finalOrdered.map((entry, idx) => {
    let id = 900_000_000 + (cyrb53(`${seed}|${idx}|${entry.sourceKey}|${entry.templateId}`) % 90_000_000);
    while (usedIds.has(id)) {
      id = 900_000_000 + ((id - 900_000_000 + 1) % 90_000_000);
    }
    usedIds.add(id);
    return {
      ...entry.q,
      id,
      deckCode: seed,
      deckTitleVi: `Đề ${seed}`,
      deckTitleEn: `Deck ${seed}`,
    };
  });
}
