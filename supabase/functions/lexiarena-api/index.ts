import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import {
  forgeQuestions,
  normalizeSeed,
  randomSeed,
  type ForgeCard,
  type ForgeOptions,
  type ForgeSkill,
} from "./questionForge.ts";
import { GRAMMAR_BANK } from "./grammarBank.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const JWT_SECRET =
  Deno.env.get("APP_JWT_SECRET") ||
  "LexiArenaIelts9PlusCloudSigningKey_v2_" + SUPABASE_URL;

// Singleton client reused across concurrent invocations in warm isolate
const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

// ============================================================================
// IN-ISOLATE HOT CACHE FOR 100+ CONCURRENT USERS
// ============================================================================
let catalogCache: {
  expiresAt: number;
  stages: unknown[];
  systemDecks: unknown[];
  systemCards: unknown[];
} | null = null;

let leaderboardCache: {
  expiresAt: number;
  payload: unknown;
} | null = null;

let pvpQuestionsCache: {
  expiresAt: number;
  // deno-lint-ignore no-explicit-any
  questions: any[];
  // deno-lint-ignore no-explicit-any
  decks: any[];
} | null = null;

let forgeCardsCache: {
  expiresAt: number;
  cards: ForgeCard[];
} | null = null;

function invalidateCatalogCache() {
  catalogCache = null;
  forgeCardsCache = null;
}

function invalidateLeaderboardCache() {
  leaderboardCache = null;
}

function invalidatePvpCache() {
  pvpQuestionsCache = null;
}

// ============================================================================
// NATIVE WEB CRYPTO HS256 JWT (SUB-MILLISECOND, ZERO BLOCKING)
// ============================================================================
const encoder = new TextEncoder();
let cachedCryptoKey: CryptoKey | null = null;

async function getSigningKey(): Promise<CryptoKey> {
  if (cachedCryptoKey) return cachedCryptoKey;
  cachedCryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  return cachedCryptoKey;
}

function b64UrlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function signJwt(userId: number, email: string, role: string): Promise<string> {
  const header = b64UrlEncode(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = b64UrlEncode(
    encoder.encode(
      JSON.stringify({
        sub: String(userId),
        email,
        role,
        iat: nowSec,
        exp: nowSec + 7 * 24 * 3600,
      }),
    ),
  );
  const signingInput = `${header}.${payload}`;
  const key = await getSigningKey();
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  return `${signingInput}.${b64UrlEncode(new Uint8Array(sig))}`;
}

async function verifyJwt(token: string): Promise<{ userId: number; role: string } | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const key = await getSigningKey();
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      b64UrlDecode(parts[2]),
      encoder.encode(`${parts[0]}.${parts[1]}`),
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(b64UrlDecode(parts[1])));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { userId: Number(payload.sub), role: String(payload.role || "USER") };
  } catch {
    return null;
  }
}

// ============================================================================
// DTO MAPPERS (100% COMPATIBLE WITH JAVA SPRING BOOT & REACT FRONTEND)
// ============================================================================
// deno-lint-ignore no-explicit-any
function mapUserDto(u: any) {
  return {
    id: Number(u.id),
    username: u.username,
    email: u.email,
    fullName: u.full_name,
    avatarEmoji: u.avatar_emoji,
    role: u.role,
    status: u.status,
    currentBand: u.current_band,
    targetBand: u.target_band,
    cefrLevel: u.cefr_level,
    dailyGoalCards: u.daily_goal_cards,
    placementDone: Boolean(u.placement_done),
    xp: u.xp,
    streak: u.streak,
    bestStreak: u.best_streak,
    lastStudyDate: u.last_study_date,
    seeds: u.seeds,
    waterDrops: u.water_drops,
    mochiAffection: u.mochi_affection,
    eloRating: u.elo_rating,
    pvpWins: u.pvp_wins,
    pvpLosses: u.pvp_losses,
    pvpDraws: u.pvp_draws,
    totalWordsMastered: u.total_words_mastered,
    studyStateJson: u.study_state_json,
    createdAt: u.created_at,
  };
}

// deno-lint-ignore no-explicit-any
function mapStageDto(s: any) {
  return {
    id: Number(s.id),
    code: s.code,
    stageOrder: s.stage_order,
    bandRange: s.band_range,
    cefrMapping: s.cefr_mapping,
    titleVi: s.title_vi,
    titleEn: s.title_en,
    descriptionVi: s.description_vi,
    descriptionEn: s.description_en,
    strategyTipVi: s.strategy_tip_vi ?? s.huy_forum_tip_vi ?? "",
    milestonesVi: s.milestones_vi,
    accentGradient: s.accent_gradient,
    targetWordCount: s.target_word_count,
  };
}

// deno-lint-ignore no-explicit-any
function mapDeckDto(d: any) {
  return {
    id: Number(d.id),
    slug: d.slug,
    stageId: d.stage_id != null ? Number(d.stage_id) : null,
    bandRange: d.band_range,
    level: d.level,
    category: d.category,
    titleVi: d.title_vi,
    titleEn: d.title_en,
    descriptionVi: d.description_vi,
    descriptionEn: d.description_en,
    color: d.color,
    systemDeck: Boolean(d.system_deck),
    ownerUserId: d.owner_user_id != null ? Number(d.owner_user_id) : null,
  };
}

// deno-lint-ignore no-explicit-any
function mapCardDto(c: any) {
  return {
    id: Number(c.id),
    deckId: Number(c.deck_id),
    word: c.word,
    pos: c.pos,
    ipa: c.ipa,
    meaningVi: c.meaning_vi,
    meaningEn: c.meaning_en,
    exampleEn: c.example_en,
    exampleVi: c.example_vi,
    collocations: c.collocations,
    paraphraseChain: c.paraphrase_chain,
    level: c.level,
    bandTag: c.band_tag,
  };
}

// deno-lint-ignore no-explicit-any
function mapPvpQuestionDto(q: any) {
  return {
    id: Number(q.id),
    stageOrder: Number(q.stage_order || 1),
    deckCode: q.deck_code || "general",
    deckTitleVi: q.deck_title_vi || "Đề tổng hợp LexiArena",
    deckTitleEn: q.deck_title_en || "LexiArena General Pack",
    skill: q.skill,
    questionType: q.question_type,
    bandLevel: q.band_level,
    promptVi: q.prompt_vi,
    questionText: q.question_text,
    audioScript: q.audio_script,
    optionsJson: q.options_json,
    correctOptionIndex: q.correct_option_index,
    acceptedAnswers: q.accepted_answers,
    hintVi: q.hint_vi,
    explanationVi: q.explanation_vi,
    timeLimitSec: q.time_limit_sec,
    basePoints: q.base_points,
  };
}

// deno-lint-ignore no-explicit-any
function mapMatchHistoryDto(m: any) {
  return {
    id: Number(m.id),
    roomPin: m.room_pin,
    status: m.status,
    mode: m.mode,
    bandFilter: m.band_filter,
    deckCode: m.deck_code || null,
    deckTitle: m.deck_title || null,
    totalRounds: m.total_rounds,
    player1Id: Number(m.player1_id),
    player1Name: m.player1_name,
    player1Avatar: m.player1_avatar,
    player1Score: m.player1_score,
    player1EloDelta: m.player1_elo_delta,
    player2Id: m.player2_id != null ? Number(m.player2_id) : null,
    player2Name: m.player2_name,
    player2Avatar: m.player2_avatar,
    player2Score: m.player2_score,
    player2EloDelta: m.player2_elo_delta,
    winnerUserId: m.winner_user_id != null ? Number(m.winner_user_id) : null,
    vsBot: Boolean(m.vs_bot),
    createdAt: m.created_at,
  };
}

function jsonResp(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function errResp(status: number, message: string): Response {
  return jsonResp({ status, message, timestamp: new Date().toISOString() }, status);
}

// deno-lint-ignore no-explicit-any
async function getAuthenticatedUser(req: Request): Promise<any | null> {
  const auth = req.headers.get("Authorization");
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const parsed = await verifyJwt(auth.slice(7).trim());
  if (!parsed) return null;
  const { data } = await sb.from("users").select("*").eq("id", parsed.userId).maybeSingle();
  if (!data || data.status === "LOCKED") return null;
  return data;
}

function computeTier(elo: number): string {
  if (elo >= 1700) return "Challenger 9.0";
  if (elo >= 1500) return "Grandmaster";
  if (elo >= 1350) return "Diamond";
  if (elo >= 1180) return "Gold";
  if (elo >= 1020) return "Silver";
  return "Bronze";
}

// ============================================================================
// PVP HELPERS
// ============================================================================
interface RoundState {
  roundIndex: number;
  p1Answer: string | null;
  p1Correct: boolean | null;
  p1Points: number;
  p1TimeMs: number;
  p2Answer: string | null;
  p2Correct: boolean | null;
  p2Points: number;
  p2TimeMs: number;
}

function getBotProfile(tier?: string) {
  switch (tier) {
    case "BAND_45":
      return { name: "Mochi Khởi Động (Band 4.5)", avatar: "SPROUT", elo: 980 };
    case "BAND_65":
      return { name: "Mochi Challenger (Band 6.5)", avatar: "FOX", elo: 1180 };
    case "BAND_90":
      return { name: "Đại Kiện Tướng LexiArena (Band 9.0)", avatar: "EAGLE", elo: 1760 };
    default:
      return { name: "Học giả Học thuật (Band 7.5)", avatar: "OWL", elo: 1460 };
  }
}

function normalizeAnswer(s: string | null | undefined): string {
  return (s || "")
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/-/g, " ")
    .replace(/[^a-z0-9\s']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// deno-lint-ignore no-explicit-any
function checkPvpCorrect(q: any, ans: string): boolean {
  if (!ans || !ans.trim() || ans === "__TIMEOUT__" || ans === "__BOT_MISS__") return false;
  const qType = String(q.questionType || "").toUpperCase();
  if (qType === "MCQ" || qType === "TRUE_FALSE") {
    const n = Number(ans.trim());
    return !Number.isNaN(n) && n === Number(q.correctOptionIndex);
  }
  const normUser = normalizeAnswer(ans);
  const normUserNoApos = normUser.replace(/'/g, "");
  if (!q.acceptedAnswers) return false;
  return String(q.acceptedAnswers)
    .split("|")
    .some((cand) => {
      const normCand = normalizeAnswer(cand);
      return normCand === normUser || normCand.replace(/'/g, "") === normUserNoApos;
    });
}

async function getPvpBankCached() {
  if (pvpQuestionsCache && pvpQuestionsCache.expiresAt > Date.now()) {
    return pvpQuestionsCache;
  }
  const { data } = await sb.from("pvp_questions").select("*").order("id", { ascending: true });
  const questions = (data || []).map(mapPvpQuestionDto);

  // Aggregate Named Kahoot Exam Decks
  const deckMap = new Map<
    string,
    {
      order: number;
      stageOrder: number;
      bandLevel: string;
      deckCode: string;
      titleVi: string;
      titleEn: string;
      questionCount: number;
      skillsSet: Set<string>;
      typesSet: Set<string>;
    }
  >();

  for (const q of questions) {
    const code = q.deckCode || "general";
    if (!deckMap.has(code)) {
      deckMap.set(code, {
        order: deckMap.size + 1,
        stageOrder: q.stageOrder || 1,
        bandLevel: q.bandLevel,
        deckCode: code,
        titleVi: q.deckTitleVi || code,
        titleEn: q.deckTitleEn || q.deckTitleVi || code,
        questionCount: 0,
        skillsSet: new Set(),
        typesSet: new Set(),
      });
    }
    const entry = deckMap.get(code)!;
    entry.questionCount++;
    entry.skillsSet.add(q.skill);
    entry.typesSet.add(q.questionType);
  }

  const decks = Array.from(deckMap.values())
    .sort((a, b) => a.stageOrder - b.stageOrder || a.order - b.order)
    .map((d, idx) => ({
      order: idx + 1,
      stageOrder: d.stageOrder,
      bandLevel: d.bandLevel,
      deckCode: d.deckCode,
      titleVi: d.titleVi,
      titleEn: d.titleEn,
      questionCount: d.questionCount,
      skills: Array.from(d.skillsSet),
      questionTypes: Array.from(d.typesSet),
    }));

  pvpQuestionsCache = {
    expiresAt: Date.now() + 60_000,
    questions,
    decks,
  };
  return pvpQuestionsCache;
}

async function getForgeCardsCached(): Promise<ForgeCard[]> {
  if (forgeCardsCache && forgeCardsCache.expiresAt > Date.now()) {
    return forgeCardsCache.cards;
  }
  const { data: sysDecks } = await sb
    .from("vocab_decks")
    .select("id")
    .eq("system_deck", true);
  // deno-lint-ignore no-explicit-any
  const deckIds = (sysDecks || []).map((d: any) => d.id);
  // deno-lint-ignore no-explicit-any
  let rows: any[] = [];
  if (deckIds.length > 0) {
    const { data } = await sb
      .from("vocab_cards")
      .select("*")
      .in("deck_id", deckIds)
      .order("id", { ascending: true });
    rows = data || [];
  }
  const cards: ForgeCard[] = rows.map(mapCardDto);
  forgeCardsCache = {
    expiresAt: Date.now() + 300_000,
    cards,
  };
  return cards;
}

const ALLOWED_FORGE_COUNTS = new Set([7, 10, 15, 30, 50]);
const VALID_FORGE_SKILLS = new Set(["MIXED", "VOCABULARY", "GRAMMAR", "LISTENING", "WRITING"]);
const VALID_FORGE_TYPES = new Set([
  "ALL",
  "MCQ",
  "TRUE_FALSE",
  "FILL_BLANK",
  "SENTENCE_ORDER",
  "WORD_UPGRADE",
]);

// deno-lint-ignore no-explicit-any
function buildForgeOptions(b: any): { options: ForgeOptions; scopeLabel: string } {
  const rawCount = Number(b?.count ?? b?.totalRounds ?? 10);
  const count = ALLOWED_FORGE_COUNTS.has(rawCount) ? rawCount : 10;

  const rawScope = Number(b?.scopeStage);
  let minStage = 1;
  let maxStage = 7;
  let scopeLabel = "Chặng 1–7";
  if (Number.isFinite(rawScope) && rawScope >= 1 && rawScope <= 7) {
    const s = Math.round(rawScope);
    minStage = s;
    maxStage = s;
    scopeLabel = `Chặng ${s}`;
  } else {
    const rawMax = Number(b?.maxStage ?? 7);
    maxStage = Number.isFinite(rawMax) ? Math.max(1, Math.min(7, Math.round(rawMax))) : 7;
    scopeLabel = maxStage === 1 ? "Chặng 1" : `Chặng 1–${maxStage}`;
  }

  const rawMode = String(b?.mode ?? b?.skill ?? "MIXED").toUpperCase();
  const skill = (VALID_FORGE_SKILLS.has(rawMode) ? rawMode : "MIXED") as ForgeSkill;

  const rawType = String(b?.questionTypeFilter ?? b?.questionType ?? "ALL").toUpperCase();
  const questionType = VALID_FORGE_TYPES.has(rawType) ? rawType : "ALL";

  const focusWords: string[] = Array.isArray(b?.focusWords)
    ? b.focusWords
        .slice(0, 300)
        .map((w: unknown) => String(w ?? "").trim().slice(0, 40))
        .filter((w: string) => w.length > 0)
    : [];

  const seed = normalizeSeed(b?.seed) || randomSeed();

  return {
    options: {
      seed,
      count,
      minStage,
      maxStage,
      skill,
      questionType,
      focusWords,
    },
    scopeLabel,
  };
}

function countStreakBefore(rounds: RoundState[], idx: number, isP1: boolean): number {
  let st = 0;
  for (let i = idx - 1; i >= 0; i--) {
    const ok = isP1 ? rounds[i].p1Correct : rounds[i].p2Correct;
    if (ok) st++;
    else break;
  }
  return st;
}

// deno-lint-ignore no-explicit-any
function calcKahootPoints(q: any, elapsedMs: number, streakBefore: number): number {
  const limitMs = Math.max(5000, Number(q.timeLimitSec || 20) * 1000);
  const ratio = Math.min(1, Math.max(0, elapsedMs / limitMs));
  const speedPts = Math.round(Number(q.basePoints || 1000) * (1 - ratio * 0.45));
  const bonus = streakBefore >= 3 ? 200 : streakBefore >= 1 ? 100 : 0;
  return speedPts + bonus;
}

// deno-lint-ignore no-explicit-any
function buildMatchView(m: any, viewerId: number) {
  const questions = JSON.parse(m.questions_snapshot_json || "[]");
  const rounds: RoundState[] = JSON.parse(m.rounds_state_json || "[]");
  const isP1 = Number(m.player1_id) === Number(viewerId);
  const finished = m.status === "FINISHED";

  // deno-lint-ignore no-explicit-any
  const qViews = questions.map((q: any, i: number) => {
    const r = rounds[i] || {};
    const viewerAnswered = isP1 ? r.p1Answer != null : r.p2Answer != null;
    const reveal = viewerAnswered || finished;
    // deno-lint-ignore no-explicit-any
    const out: Record<string, any> = {
      index: i,
      id: q.id,
      stageOrder: q.stageOrder || 1,
      deckCode: q.deckCode || "general",
      deckTitleVi: q.deckTitleVi || null,
      deckTitleEn: q.deckTitleEn || null,
      skill: q.skill,
      questionType: q.questionType,
      bandLevel: q.bandLevel,
      promptVi: q.promptVi,
      questionText: q.questionText,
      audioScript: q.audioScript,
      optionsJson: q.optionsJson,
      hintVi: q.hintVi,
      timeLimitSec: q.timeLimitSec,
      basePoints: q.basePoints,
    };
    if (reveal) {
      out.correctOptionIndex = q.correctOptionIndex;
      out.acceptedAnswers = q.acceptedAnswers;
      out.explanationVi = q.explanationVi;
    }
    return out;
  });

  return {
    id: Number(m.id),
    roomPin: m.room_pin,
    status: m.status,
    mode: m.mode,
    bandFilter: m.band_filter,
    deckCode: m.deck_code || null,
    deckTitle: m.deck_title || null,
    totalRounds: m.total_rounds,
    vsBot: Boolean(m.vs_bot),
    viewerRole: isP1 ? "P1" : "P2",
    player1Id: Number(m.player1_id),
    player1Name: m.player1_name,
    player1Avatar: m.player1_avatar,
    player1EloBefore: m.player1_elo_before,
    player1Score: m.player1_score,
    player1Correct: m.player1_correct,
    player1EloDelta: m.player1_elo_delta,
    player2Id: m.player2_id != null ? Number(m.player2_id) : null,
    player2Name: m.player2_name,
    player2Avatar: m.player2_avatar,
    player2EloBefore: m.player2_elo_before,
    player2Score: m.player2_score,
    player2Correct: m.player2_correct,
    player2EloDelta: m.player2_elo_delta,
    winnerUserId: m.winner_user_id != null ? Number(m.winner_user_id) : null,
    questions: qViews,
    rounds,
  };
}

// ============================================================================
// VISITOR TRAFFIC ANALYTICS AGGREGATION HELPER
// ============================================================================
async function computeTrafficAnalytics() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const fiveMinAgoIso = new Date(now.getTime() - 5 * 60 * 1000).toISOString();
  const fourteenDaysAgo = new Date(now.getTime() - 13 * 86400 * 1000);
  const sinceDateStr = fourteenDaysAgo.toISOString().slice(0, 10);

  const [{ data: visitsRaw }, { data: pageHitsRaw }] = await Promise.all([
    sb
      .from("site_visits")
      .select("*")
      .order("last_active_at", { ascending: false })
      .limit(2000),
    sb
      .from("site_page_hits")
      .select("*")
      .gte("hit_date", sinceDateStr),
  ]);

  const visits = visitsRaw || [];
  const pageHits = pageHitsRaw || [];

  const allVisitorIds = new Set<string>();
  const todayVisitorIds = new Set<string>();
  let onlineNow = 0;
  let todaySessions = 0;
  let authenticatedVisits = 0;

  const deviceCounts: Record<string, number> = {};
  const browserCounts: Record<string, number> = {};
  const visitorsByDate: Record<string, Set<string>> = {};
  const sessionsByDate: Record<string, number> = {};

  for (const v of visits) {
    allVisitorIds.add(v.visitor_id);
    if (v.user_id != null) authenticatedVisits++;
    if (v.last_active_at >= fiveMinAgoIso) onlineNow++;

    const vDate = String(v.visit_date || String(v.last_active_at || "").slice(0, 10));
    const activeDate = String(v.last_active_at || "").slice(0, 10);
    if (vDate === todayStr || activeDate === todayStr) {
      todayVisitorIds.add(v.visitor_id);
      todaySessions++;
    }

    if (!visitorsByDate[vDate]) visitorsByDate[vDate] = new Set();
    visitorsByDate[vDate].add(v.visitor_id);
    sessionsByDate[vDate] = (sessionsByDate[vDate] || 0) + 1;

    const dev = v.device_type || "Desktop";
    deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;

    const br = v.browser || "Other";
    browserCounts[br] = (browserCounts[br] || 0) + 1;
  }

  let totalPageviews = 0;
  let todayPageviews = 0;
  const pageTotals: Record<string, number> = {};
  const pageviewsByDate: Record<string, number> = {};

  for (const ph of pageHits) {
    const cnt = Number(ph.views_count || 0);
    const dKey = String(ph.hit_date);
    totalPageviews += cnt;
    if (dKey === todayStr) todayPageviews += cnt;
    pageviewsByDate[dKey] = (pageviewsByDate[dKey] || 0) + cnt;
    pageTotals[ph.page_path] = (pageTotals[ph.page_path] || 0) + cnt;
  }

  // Fallback if page_hits sum is lower than session pageviews_count total
  const sumVisitPageviews = visits.reduce((acc, v) => acc + Number(v.pageviews_count || 1), 0);
  if (sumVisitPageviews > totalPageviews) {
    totalPageviews = sumVisitPageviews;
  }

  const dailyTraffic = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    dailyTraffic.push({
      date: key,
      label,
      visitors: visitorsByDate[key] ? visitorsByDate[key].size : 0,
      sessions: sessionsByDate[key] || 0,
      pageviews: pageviewsByDate[key] || 0,
    });
  }

  const topPages = Object.entries(pageTotals)
    .map(([pagePath, views]) => ({ pagePath, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  const deviceBreakdown = Object.entries(deviceCounts)
    .map(([device, count]) => ({ device, count }))
    .sort((a, b) => b.count - a.count);

  const browserBreakdown = Object.entries(browserCounts)
    .map(([browser, count]) => ({ browser, count }))
    .sort((a, b) => b.count - a.count);

  const recentSessions = visits.slice(0, 25).map((v) => ({
    id: Number(v.id),
    sessionId: v.session_id,
    visitorId: v.visitor_id,
    userId: v.user_id != null ? Number(v.user_id) : null,
    userLabel: v.user_label || "Khách truy cập",
    isOnline: v.last_active_at >= fiveMinAgoIso,
    currentPage: v.current_page,
    entryPage: v.entry_page,
    pageviewsCount: Number(v.pageviews_count || 1),
    deviceType: v.device_type || "Desktop",
    browser: v.browser || "Chrome",
    referrer: v.referrer || "Trực tiếp",
    startedAt: v.started_at,
    lastActiveAt: v.last_active_at,
  }));

  return {
    onlineNow,
    todayUniqueVisitors: todayVisitorIds.size,
    todaySessions,
    todayPageviews: Math.max(todayPageviews, todaySessions),
    totalUniqueVisitors: allVisitorIds.size,
    totalSessions: visits.length,
    totalPageviews,
    authenticatedVisits,
    dailyTraffic,
    topPages,
    deviceBreakdown,
    browserBreakdown,
    recentSessions,
  };
}

// ============================================================================
// MAIN HTTP ROUTER
// ============================================================================
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(req.url);
    let path = url.pathname
      .replace(/^\/functions\/v1\/lexiarena-api/, "")
      .replace(/^\/lexiarena-api/, "")
      .replace(/^\/functions\/v1\/forumflash-api/, "")
      .replace(/^\/forumflash-api/, "");
    if (!path.startsWith("/")) path = "/" + path;
    const method = req.method.toUpperCase();

    // 1. HEALTH CHECK
    if (method === "GET" && (path === "/api/health" || path === "/")) {
      const { count: usersCount } = await sb
        .from("users")
        .select("id", { count: "exact", head: true });
      return jsonResp({
        service: "LexiArena Cloud API",
        version: "5.0.0",
        status: "UP",
        database: "Supabase PostgreSQL (ap-southeast-1 Singapore)",
        usersCount: usersCount ?? 0,
        serverTime: new Date().toISOString(),
      });
    }

    // ========================================================================
    // 1B. PUBLIC REAL-TIME VISITOR HEARTBEAT & PAGEVIEW TRACKER
    // ========================================================================
    if (method === "POST" && path === "/api/analytics/heartbeat") {
      const b = await req.json().catch(() => ({}));
      const sessionId = String(b.sessionId || "").trim().slice(0, 64);
      const visitorId = String(b.visitorId || sessionId || "").trim().slice(0, 64);
      if (!sessionId || !visitorId) {
        return jsonResp({ ok: false });
      }

      const pagePath = String(b.pagePath || "roadmap").trim().slice(0, 100);
      const isNewPageview = Boolean(b.isNewPageview);
      const deviceType = String(b.deviceType || "Desktop").trim().slice(0, 24);
      const browser = String(b.browser || "Chrome").trim().slice(0, 48);
      const referrer = b.referrer ? String(b.referrer).trim().slice(0, 240) : null;

      const user = await getAuthenticatedUser(req);
      const nowIso = new Date().toISOString();
      const todayStr = nowIso.slice(0, 10);

      const { data: existing } = await sb
        .from("site_visits")
        .select("id, pageviews_count, user_id, user_label")
        .eq("session_id", sessionId)
        .maybeSingle();

      if (existing) {
        const nextViews = Number(existing.pageviews_count || 1) + (isNewPageview ? 1 : 0);
        // deno-lint-ignore no-explicit-any
        const patch: Record<string, any> = {
          current_page: pagePath,
          last_active_at: nowIso,
          pageviews_count: nextViews,
        };
        if (user) {
          patch.user_id = user.id;
          patch.user_label = `${user.full_name} (@${user.username})`;
        }
        await sb.from("site_visits").update(patch).eq("id", existing.id);
      } else {
        await sb.from("site_visits").insert({
          session_id: sessionId,
          visitor_id: visitorId,
          user_id: user ? user.id : null,
          user_label: user ? `${user.full_name} (@${user.username})` : "Khách truy cập",
          current_page: pagePath,
          entry_page: pagePath,
          pageviews_count: 1,
          device_type: deviceType,
          browser,
          referrer,
          visit_date: todayStr,
          started_at: nowIso,
          last_active_at: nowIso,
        });
      }

      if (isNewPageview || !existing) {
        const { data: hitRow } = await sb
          .from("site_page_hits")
          .select("id, views_count")
          .eq("hit_date", todayStr)
          .eq("page_path", pagePath)
          .maybeSingle();

        if (hitRow) {
          await sb
            .from("site_page_hits")
            .update({ views_count: Number(hitRow.views_count || 0) + 1 })
            .eq("id", hitRow.id);
        } else {
          await sb.from("site_page_hits").insert({
            hit_date: todayStr,
            page_path: pagePath,
            views_count: 1,
          });
        }
      }

      return jsonResp({ ok: true });
    }

    // ========================================================================
    // 2. AUTHENTICATION ROUTES
    // ========================================================================
    if (method === "POST" && path === "/api/auth/register") {
      const body = await req.json();
      const username = String(body.username || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const fullName = String(body.fullName || "").trim();
      if (username.length < 3 || !email.includes("@") || password.length < 6 || !fullName) {
        return errResp(400, "Vui lòng điền đầy đủ thông tin hợp lệ (mật khẩu tối thiểu 6 ký tự).");
      }

      const [{ data: exUser }, { data: exEmail }] = await Promise.all([
        sb.from("users").select("id").ilike("username", username).limit(1),
        sb.from("users").select("id").ilike("email", email).limit(1),
      ]);
      if ((exUser && exUser.length > 0) || (exEmail && exEmail.length > 0)) {
        return errResp(409, "Tên đăng nhập hoặc Email này đã được sử dụng!");
      }

      const { data: pwHash, error: hashErr } = await sb.rpc("app_hash_password", { p_raw: password });
      if (hashErr || !pwHash) return errResp(500, "Không thể mã hóa mật khẩu");

      const today = new Date().toISOString().slice(0, 10);
      const { data: inserted, error: insErr } = await sb
        .from("users")
        .insert({
          username,
          email,
          password_hash: pwHash,
          full_name: fullName,
          avatar_emoji: body.avatarEmoji || "OWL",
          target_band: body.targetBand || "7.5",
          current_band: "0-3.5",
          cefr_level: "A1",
          role: "USER",
          status: "ACTIVE",
          last_study_date: today,
          xp: 50,
          seeds: 8,
          water_drops: 6,
          elo_rating: 1000,
        })
        .select("*")
        .single();

      if (insErr || !inserted) return errResp(500, insErr?.message || "Không thể tạo tài khoản");
      invalidateLeaderboardCache();
      const token = await signJwt(Number(inserted.id), inserted.email, inserted.role);
      return jsonResp({ token, user: mapUserDto(inserted) });
    }

    if (method === "POST" && path === "/api/auth/login") {
      const body = await req.json();
      const idf = String(body.identifier || "").trim();
      const password = String(body.password || "");

      let { data: user } = await sb
        .from("users")
        .select("*")
        .ilike("email", idf)
        .limit(1)
        .maybeSingle();
      if (!user) {
        const byName = await sb
          .from("users")
          .select("*")
          .ilike("username", idf)
          .limit(1)
          .maybeSingle();
        user = byName.data;
      }

      if (!user) return errResp(401, "Tài khoản hoặc mật khẩu không chính xác!");
      if (user.status === "LOCKED") {
        return errResp(403, "Tài khoản của bạn đã bị khóa bởi Quản trị viên!");
      }

      const { data: matched } = await sb.rpc("app_check_password", {
        p_raw: password,
        p_hash: user.password_hash,
      });
      if (!matched) return errResp(401, "Tài khoản hoặc mật khẩu không chính xác!");

      const token = await signJwt(Number(user.id), user.email, user.role);
      return jsonResp({ token, user: mapUserDto(user) });
    }

    if (method === "GET" && path === "/api/auth/me") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      return jsonResp(mapUserDto(user));
    }

    if (method === "PUT" && path === "/api/auth/profile") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const body = await req.json();
      // deno-lint-ignore no-explicit-any
      const patch: Record<string, any> = { updated_at: new Date().toISOString() };
      if (body.fullName) patch.full_name = String(body.fullName).trim();
      if (body.avatarEmoji) patch.avatar_emoji = String(body.avatarEmoji).trim();
      if (body.currentBand) patch.current_band = String(body.currentBand).trim();
      if (body.targetBand) patch.target_band = String(body.targetBand).trim();
      if (body.cefrLevel) patch.cefr_level = String(body.cefrLevel).trim();
      if (body.dailyGoalCards > 0) patch.daily_goal_cards = Number(body.dailyGoalCards);
      if (typeof body.placementDone === "boolean") patch.placement_done = body.placementDone;

      const { data: updated } = await sb
        .from("users")
        .update(patch)
        .eq("id", user.id)
        .select("*")
        .single();
      invalidateLeaderboardCache();
      return jsonResp(mapUserDto(updated || user));
    }

    if (method === "PUT" && path === "/api/auth/sync-state") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const body = await req.json();
      // deno-lint-ignore no-explicit-any
      const patch: Record<string, any> = { updated_at: new Date().toISOString() };
      if (body.xp != null) patch.xp = Math.max(Number(user.xp), Number(body.xp));
      if (body.streak != null) patch.streak = Number(body.streak);
      if (body.bestStreak != null) patch.best_streak = Math.max(Number(user.best_streak), Number(body.bestStreak));
      if (body.lastStudyDate != null) patch.last_study_date = body.lastStudyDate;
      if (body.seeds != null) patch.seeds = Number(body.seeds);
      if (body.waterDrops != null) patch.water_drops = Number(body.waterDrops);
      if (body.mochiAffection != null) patch.mochi_affection = Number(body.mochiAffection);
      if (body.totalWordsMastered != null) patch.total_words_mastered = Number(body.totalWordsMastered);
      if (body.cefrLevel) patch.cefr_level = body.cefrLevel;
      if (body.currentBand) patch.current_band = body.currentBand;
      if (typeof body.placementDone === "boolean") patch.placement_done = body.placementDone;
      if (body.studyStateJson != null) patch.study_state_json = body.studyStateJson;

      const { data: updated } = await sb
        .from("users")
        .update(patch)
        .eq("id", user.id)
        .select("*")
        .single();
      return jsonResp(mapUserDto(updated || user));
    }

    if (method === "POST" && path === "/api/auth/change-password") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const body = await req.json();
      const { data: matched } = await sb.rpc("app_check_password", {
        p_raw: String(body.currentPassword || ""),
        p_hash: user.password_hash,
      });
      if (!matched) return errResp(400, "Mật khẩu hiện tại không đúng!");
      if (!body.newPassword || String(body.newPassword).length < 6) {
        return errResp(400, "Mật khẩu mới cần ít nhất 6 ký tự");
      }
      const { data: newHash } = await sb.rpc("app_hash_password", { p_raw: String(body.newPassword) });
      await sb.from("users").update({ password_hash: newHash, updated_at: new Date().toISOString() }).eq("id", user.id);
      return jsonResp({ success: true, message: "Đổi mật khẩu thành công!" });
    }

    if (method === "POST" && path === "/api/auth/forgot-password") {
      const body = await req.json();
      const email = String(body.email || "").trim().toLowerCase();
      const { data: user } = await sb.from("users").select("id, full_name, email").ilike("email", email).maybeSingle();
      if (!user) return errResp(404, "Không tìm thấy tài khoản nào đăng ký với email này!");

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await sb.from("password_reset_tokens").insert({
        user_id: user.id,
        email,
        otp_code: otp,
        expires_at: expiresAt,
        used: false,
      });

      return jsonResp({
        success: true,
        emailSent: false,
        message: "Đã tạo mã xác thực OTP 6 chữ số (hiệu lực 15 phút).",
        devOtpCode: otp,
      });
    }

    if (method === "POST" && path === "/api/auth/reset-password") {
      const body = await req.json();
      const email = String(body.email || "").trim().toLowerCase();
      const otpCode = String(body.otpCode || "").trim();
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 6) return errResp(400, "Mật khẩu mới tối thiểu 6 ký tự");

      const { data: tokenRow } = await sb
        .from("password_reset_tokens")
        .select("*")
        .ilike("email", email)
        .eq("otp_code", otpCode)
        .eq("used", false)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!tokenRow) return errResp(400, "Mã OTP không chính xác hoặc đã được sử dụng!");
      if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
        return errResp(400, "Mã OTP đã hết hạn (quá 15 phút). Vui lòng yêu cầu mã mới!");
      }

      const { data: newHash } = await sb.rpc("app_hash_password", { p_raw: newPassword });
      await Promise.all([
        sb.from("users").update({ password_hash: newHash, updated_at: new Date().toISOString() }).eq("id", tokenRow.user_id),
        sb.from("password_reset_tokens").update({ used: true }).eq("id", tokenRow.id),
      ]);

      return jsonResp({
        success: true,
        message: "Đặt lại mật khẩu mới thành công! Bạn có thể đăng nhập ngay.",
      });
    }

    // ========================================================================
    // 3. CURRICULUM & SRS PROGRESS (HOT-CACHED FOR 100+ CONCURRENT USERS)
    // ========================================================================
    if (method === "GET" && path === "/api/curriculum/bootstrap") {
      const user = await getAuthenticatedUser(req);

      if (!catalogCache || catalogCache.expiresAt < Date.now()) {
        const [{ data: stagesRaw }, { data: decksRaw }, { data: cardsRaw }] = await Promise.all([
          sb.from("roadmap_stages").select("*").order("stage_order", { ascending: true }),
          sb.from("vocab_decks").select("*").eq("system_deck", true).order("id", { ascending: true }),
          sb.from("vocab_cards").select("*").order("id", { ascending: true }),
        ]);
        catalogCache = {
          expiresAt: Date.now() + 45_000,
          stages: (stagesRaw || []).map(mapStageDto),
          systemDecks: (decksRaw || []).map(mapDeckDto),
          systemCards: (cardsRaw || []).map(mapCardDto),
        };
      }

      if (!user) {
        return jsonResp(
          {
            stages: catalogCache.stages,
            decks: catalogCache.systemDecks,
            cards: catalogCache.systemCards,
            cardProgress: [],
          },
          200,
          { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
        );
      }

      const [{ data: userDecksRaw }, { data: progressRaw }] = await Promise.all([
        sb.from("vocab_decks").select("*").eq("owner_user_id", user.id).order("id", { ascending: false }),
        sb.from("user_card_progress").select("*").eq("user_id", user.id),
      ]);

      const userDecks = (userDecksRaw || []).map(mapDeckDto);
      let extraCards: unknown[] = [];
      if (userDecks.length > 0) {
        const ids = userDecks.map((d) => d.id);
        const { data: uCards } = await sb.from("vocab_cards").select("*").in("deck_id", ids);
        extraCards = (uCards || []).map(mapCardDto);
      }

      const cardProgress = (progressRaw || []).map((p) => ({
        cardKey: p.card_key,
        status: p.status,
        ease: p.ease,
        intervalDays: p.interval_days,
        repetitions: p.repetitions,
        nextReviewAt: p.next_review_at,
        lastReviewedAt: p.last_reviewed_at,
        starred: Boolean(p.starred),
      }));

      return jsonResp({
        stages: catalogCache.stages,
        decks: [...catalogCache.systemDecks, ...userDecks],
        cards: [...catalogCache.systemCards, ...extraCards],
        cardProgress,
      });
    }

    if (method === "POST" && path === "/api/curriculum/card-progress") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const b = await req.json();

      await sb.from("user_card_progress").upsert(
        {
          user_id: user.id,
          card_key: b.cardKey,
          status: b.status,
          ease: b.ease,
          interval_days: b.intervalDays,
          repetitions: b.repetitions,
          next_review_at: b.nextReviewAt,
          last_reviewed_at: b.lastReviewedAt,
          starred: Boolean(b.starred),
        },
        { onConflict: "user_id,card_key" },
      );

      const { count } = await sb
        .from("user_card_progress")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "mastered");
      await sb.from("users").update({ total_words_mastered: count ?? 0 }).eq("id", user.id);

      return jsonResp({ success: true });
    }

    // ========================================================================
    // 4. LEADERBOARDS (HOT-CACHED + EDGE CDN HEADER FOR 100+ CONCURRENT USERS)
    // ========================================================================
    if (method === "GET" && path === "/api/leaderboard") {
      if (!leaderboardCache || leaderboardCache.expiresAt < Date.now()) {
        const [{ data: pvpU }, { data: streakU }, { data: xpU }] = await Promise.all([
          sb
            .from("users")
            .select("*")
            .eq("status", "ACTIVE")
            .neq("role", "ADMIN")
            .order("elo_rating", { ascending: false })
            .order("pvp_wins", { ascending: false })
            .limit(50),
          sb
            .from("users")
            .select("*")
            .eq("status", "ACTIVE")
            .neq("role", "ADMIN")
            .order("streak", { ascending: false })
            .order("best_streak", { ascending: false })
            .order("xp", { ascending: false })
            .limit(50),
          sb
            .from("users")
            .select("*")
            .eq("status", "ACTIVE")
            .neq("role", "ADMIN")
            .order("xp", { ascending: false })
            .order("total_words_mastered", { ascending: false })
            .limit(50),
        ]);

        // deno-lint-ignore no-explicit-any
        const mapBoard = (arr: any[]) =>
          arr.map((u, idx) => ({
            rank: idx + 1,
            userId: Number(u.id),
            username: u.username,
            fullName: u.full_name,
            avatarEmoji: u.avatar_emoji,
            currentBand: u.current_band,
            targetBand: u.target_band,
            eloRating: u.elo_rating,
            rankTier: computeTier(u.elo_rating),
            pvpWins: u.pvp_wins,
            pvpLosses: u.pvp_losses,
            streak: u.streak,
            bestStreak: u.best_streak,
            xp: u.xp,
            totalWordsMastered: u.total_words_mastered,
          }));

        leaderboardCache = {
          expiresAt: Date.now() + 30_000,
          payload: {
            pvp: mapBoard(pvpU || []),
            streak: mapBoard(streakU || []),
            xp: mapBoard(xpU || []),
          },
        };
      }

      return jsonResp(leaderboardCache.payload, 200, {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      });
    }

    // ========================================================================
    // 5. KAHOOT-STYLE PVP 1v1 ARENA (4 SKILLS x 5 MECHANICS x 21 EXAM DECKS)
    // ========================================================================
    if (method === "GET" && path === "/api/pvp/decks") {
      const bank = await getPvpBankCached();
      return jsonResp(bank.decks, 200, {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
      });
    }

    if (method === "GET" && path === "/api/pvp/practice-questions") {
      const bank = await getPvpBankCached();
      const deckFilter = url.searchParams.get("deckCode");
      const stageFilter = url.searchParams.get("stageOrder");
      let list = bank.questions;
      if (deckFilter && deckFilter !== "ALL") {
        list = list.filter((q) => q.deckCode === deckFilter);
      } else if (stageFilter && Number(stageFilter) > 0) {
        list = list.filter((q) => Number(q.stageOrder) === Number(stageFilter));
      }
      return jsonResp(list, 200, {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
      });
    }

    // Public Infinite Seeded Question Forge (Guest AI Practice)
    if (method === "POST" && path === "/api/pvp/forge") {
      const b = await req.json().catch(() => ({}));
      const { options, scopeLabel } = buildForgeOptions(b);
      const [cards, bank] = await Promise.all([
        getForgeCardsCached(),
        getPvpBankCached(),
      ]);
      const questions = forgeQuestions(
        { cards, grammar: GRAMMAR_BANK, bank: bank.questions },
        options,
      );
      return jsonResp({
        seed: options.seed,
        scopeLabel,
        totalRounds: questions.length,
        questions,
      });
    }

    if (method === "POST" && path === "/api/pvp/create") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const b = await req.json();
      const { options, scopeLabel } = buildForgeOptions(b);
      const vsBot = Boolean(b.vsBot);
      const quickQueue = Boolean(b.quickMatchmaking);

      if (!vsBot && quickQueue) {
        const { data: openMatch } = await sb
          .from("pvp_matches")
          .select("*")
          .eq("status", "WAITING")
          .eq("matchmaking_open", true)
          .neq("player1_id", user.id)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (openMatch) {
          const { data: joined } = await sb
            .from("pvp_matches")
            .update({
              player2_id: user.id,
              player2_name: user.full_name,
              player2_avatar: user.avatar_emoji,
              player2_elo_before: user.elo_rating,
              status: "IN_PROGRESS",
              started_at: new Date().toISOString(),
            })
            .eq("id", openMatch.id)
            .eq("status", "WAITING")
            .select("*")
            .maybeSingle();
          if (joined) return jsonResp(buildMatchView(joined, user.id));
        }
      }

      const [cards, bank] = await Promise.all([
        getForgeCardsCached(),
        getPvpBankCached(),
      ]);
      const selected = forgeQuestions(
        { cards, grammar: GRAMMAR_BANK, bank: bank.questions },
        options,
      );
      if (selected.length === 0) return errResp(400, "Chưa thể khởi tạo bộ đề Kahoot PvP");

      const pin = String(Math.floor(100000 + Math.random() * 900000));
      const initialRounds: RoundState[] = selected.map((_, i) => ({
        roundIndex: i,
        p1Answer: null,
        p1Correct: null,
        p1Points: 0,
        p1TimeMs: 0,
        p2Answer: null,
        p2Correct: null,
        p2Points: 0,
        p2TimeMs: 0,
      }));

      const bot = vsBot ? getBotProfile(b.botTier) : null;
      const bandFilter =
        options.minStage === options.maxStage
          ? `STAGE_${options.minStage}`
          : `UP_TO_${options.maxStage}`;
      const { data: created, error: createErr } = await sb
        .from("pvp_matches")
        .insert({
          room_pin: pin,
          status: vsBot ? "IN_PROGRESS" : "WAITING",
          mode: options.skill,
          band_filter: bandFilter,
          deck_code: options.seed,
          deck_title: `Đề ${options.seed} · ${scopeLabel} · ${options.count} câu`,
          total_rounds: selected.length,
          matchmaking_open: quickQueue && !vsBot,
          player1_id: user.id,
          player1_name: user.full_name,
          player1_avatar: user.avatar_emoji,
          player1_elo_before: user.elo_rating,
          vs_bot: vsBot,
          player2_id: vsBot ? 0 : null,
          player2_name: bot ? bot.name : null,
          player2_avatar: bot ? bot.avatar : "BOT",
          player2_elo_before: bot ? bot.elo : 1000,
          questions_snapshot_json: JSON.stringify(selected),
          rounds_state_json: JSON.stringify(initialRounds),
          started_at: vsBot ? new Date().toISOString() : null,
        })
        .select("*")
        .single();

      if (createErr || !created) return errResp(500, createErr?.message || "Lỗi tạo phòng Kahoot PvP");
      return jsonResp(buildMatchView(created, user.id));
    }

    if (method === "POST" && path === "/api/pvp/join-pin") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const b = await req.json();
      const pin = String(b.roomPin || "").trim();
      const { data: match } = await sb.from("pvp_matches").select("*").eq("room_pin", pin).maybeSingle();
      if (!match) return errResp(404, `Không tìm thấy phòng đấu với mã PIN: ${pin}`);

      if (Number(match.player1_id) === Number(user.id)) {
        if (match.status === "IN_PROGRESS") return jsonResp(buildMatchView(match, user.id));
        return errResp(
          400,
          "Bạn đang là chủ phòng này! Hãy gửi mã PIN cho đối thủ hoặc bấm 'Đấu ngay với AI Rival' trong phòng chờ.",
        );
      }

      if (match.status !== "WAITING") {
        if (Number(match.player2_id) === Number(user.id)) {
          return jsonResp(buildMatchView(match, user.id));
        }
        return errResp(409, "Phòng đấu này đã đủ người hoặc đã kết thúc!");
      }

      const { data: updated } = await sb
        .from("pvp_matches")
        .update({
          player2_id: user.id,
          player2_name: user.full_name,
          player2_avatar: user.avatar_emoji,
          player2_elo_before: user.elo_rating,
          vs_bot: false,
          status: "IN_PROGRESS",
          started_at: new Date().toISOString(),
        })
        .eq("id", match.id)
        .select("*")
        .single();

      return jsonResp(buildMatchView(updated || match, user.id));
    }

    const startBotMatch = path.match(/^\/api\/pvp\/matches\/(\d+)\/start-bot$/);
    if (method === "POST" && startBotMatch) {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const matchId = Number(startBotMatch[1]);
      const botTier = url.searchParams.get("botTier") || "BAND_75";
      const { data: match } = await sb.from("pvp_matches").select("*").eq("id", matchId).maybeSingle();
      if (!match) return errResp(404, "Không tìm thấy phòng đấu");
      if (Number(match.player1_id) !== Number(user.id)) return errResp(403, "Chỉ chủ phòng mới có quyền này");

      if (match.status === "WAITING") {
        const bot = getBotProfile(botTier);
        const { data: updated } = await sb
          .from("pvp_matches")
          .update({
            vs_bot: true,
            player2_id: 0,
            player2_name: bot.name,
            player2_avatar: bot.avatar,
            player2_elo_before: bot.elo,
            status: "IN_PROGRESS",
            started_at: new Date().toISOString(),
          })
          .eq("id", matchId)
          .select("*")
          .single();
        return jsonResp(buildMatchView(updated || match, user.id));
      }
      return jsonResp(buildMatchView(match, user.id));
    }

    const getMatchRoute = path.match(/^\/api\/pvp\/matches\/(\d+)$/);
    if (method === "GET" && getMatchRoute) {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const matchId = Number(getMatchRoute[1]);
      const { data: match } = await sb.from("pvp_matches").select("*").eq("id", matchId).maybeSingle();
      if (!match) return errResp(404, "Không tìm thấy trận đấu");
      return jsonResp(buildMatchView(match, user.id));
    }

    const answerMatchRoute = path.match(/^\/api\/pvp\/matches\/(\d+)\/answer$/);
    if (method === "POST" && answerMatchRoute) {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const matchId = Number(answerMatchRoute[1]);
      const b = await req.json();

      const { data: match } = await sb.from("pvp_matches").select("*").eq("id", matchId).maybeSingle();
      if (!match) return errResp(404, "Không tìm thấy trận đấu");
      if (match.status !== "IN_PROGRESS") return jsonResp(buildMatchView(match, user.id));

      const isP1 = Number(match.player1_id) === Number(user.id);
      const isP2 = !match.vs_bot && Number(match.player2_id) === Number(user.id);
      if (!isP1 && !isP2) return errResp(403, "Bạn không phải người chơi trong trận này");

      const questions = JSON.parse(match.questions_snapshot_json || "[]");
      const rounds: RoundState[] = JSON.parse(match.rounds_state_json || "[]");
      const idx = Number(b.roundIndex);
      if (idx < 0 || idx >= questions.length) return errResp(400, "Vòng đấu không hợp lệ");

      const q = questions[idx];
      const rs = rounds[idx];
      const ans = String(b.answer ?? "").trim();
      const elapsedMs = Math.max(400, Math.min(Number(q.timeLimitSec || 20) * 1000, Number(b.elapsedMs || 5000)));
      const correct = checkPvpCorrect(q, ans);
      const streakBefore = countStreakBefore(rounds, idx, isP1);
      const pts = correct ? calcKahootPoints(q, elapsedMs, streakBefore) : 0;

      if (isP1 && rs.p1Answer == null) {
        rs.p1Answer = ans;
        rs.p1Correct = correct;
        rs.p1Points = pts;
        rs.p1TimeMs = elapsedMs;
      } else if (isP2 && rs.p2Answer == null) {
        rs.p2Answer = ans;
        rs.p2Correct = correct;
        rs.p2Points = pts;
        rs.p2TimeMs = elapsedMs;
      }

      if (match.vs_bot && rs.p2Answer == null) {
        const botElo = Number(match.player2_elo_before || 1460);
        const acc = botElo >= 1700 ? 0.87 : botElo >= 1400 ? 0.75 : botElo >= 1100 ? 0.62 : 0.48;
        const botOk = Math.random() < acc;
        const minMs = botElo >= 1700 ? 3200 : botElo >= 1400 ? 4800 : 6200;
        const maxMs = Math.min(Number(q.timeLimitSec || 20) * 1000 - 1000, botElo >= 1700 ? 9500 : 15500);
        const botMs = Math.round(minMs + Math.random() * Math.max(1000, maxMs - minMs));
        let botAns = "0";
        const qType = String(q.questionType || "").toUpperCase();
        if (qType === "MCQ") {
          botAns = botOk
            ? String(q.correctOptionIndex)
            : String((Number(q.correctOptionIndex) + 1 + Math.floor(Math.random() * 3)) % 4);
        } else if (qType === "TRUE_FALSE") {
          botAns = botOk ? String(q.correctOptionIndex) : String(1 - Number(q.correctOptionIndex || 0));
        } else {
          const first = String(q.acceptedAnswers || "answer").split("|")[0];
          botAns = botOk ? first : "__BOT_MISS__";
        }
        const botSt = countStreakBefore(rounds, idx, false);
        rs.p2Answer = botAns;
        rs.p2Correct = botOk;
        rs.p2TimeMs = botMs;
        rs.p2Points = botOk ? calcKahootPoints(q, botMs, botSt) : 0;
      }

      let p1S = 0, p2S = 0, p1C = 0, p2C = 0;
      for (const r of rounds) {
        p1S += r.p1Points || 0;
        p2S += r.p2Points || 0;
        if (r.p1Correct) p1C++;
        if (r.p2Correct) p2C++;
      }

      // deno-lint-ignore no-explicit-any
      const updatePayload: Record<string, any> = {
        player1_score: p1S,
        player2_score: p2S,
        player1_correct: p1C,
        player2_correct: p2C,
        rounds_state_json: JSON.stringify(rounds),
      };

      const allDone = rounds.every((r) => r.p1Answer != null && r.p2Answer != null);
      if (allDone) {
        updatePayload.status = "FINISHED";
        updatePayload.finished_at = new Date().toISOString();

        const expP1 =
          1 / (1 + Math.pow(10, (Number(match.player2_elo_before) - Number(match.player1_elo_before)) / 400));
        let actP1 = 0.5;
        if (p1S > p2S) {
          actP1 = 1;
          updatePayload.winner_user_id = match.player1_id;
        } else if (p1S < p2S) {
          actP1 = 0;
          updatePayload.winner_user_id = match.vs_bot ? 0 : match.player2_id;
        } else {
          updatePayload.winner_user_id = null;
        }

        let d1 = Math.round(32 * (actP1 - expP1));
        if (actP1 === 1 && d1 < 12) d1 = 12;
        if (actP1 === 0 && d1 > -8) d1 = -8;
        const d2 = match.vs_bot ? 0 : -d1;

        updatePayload.player1_elo_delta = d1;
        updatePayload.player2_elo_delta = d2;

        const { data: u1 } = await sb.from("users").select("*").eq("id", match.player1_id).maybeSingle();
        if (u1) {
          await sb
            .from("users")
            .update({
              elo_rating: Math.max(800, Number(u1.elo_rating) + d1),
              pvp_wins: Number(u1.pvp_wins) + (actP1 === 1 ? 1 : 0),
              pvp_losses: Number(u1.pvp_losses) + (actP1 === 0 ? 1 : 0),
              pvp_draws: Number(u1.pvp_draws) + (actP1 === 0.5 ? 1 : 0),
              xp: Number(u1.xp) + (actP1 === 1 ? 65 : actP1 === 0.5 ? 40 : 25),
              seeds: Number(u1.seeds) + (actP1 === 1 ? 3 : actP1 === 0.5 ? 2 : 1),
              water_drops: Number(u1.water_drops) + (actP1 === 1 ? 2 : 0),
            })
            .eq("id", u1.id);
        }

        if (!match.vs_bot && match.player2_id && Number(match.player2_id) > 0) {
          const actP2 = 1 - actP1;
          const { data: u2 } = await sb.from("users").select("*").eq("id", match.player2_id).maybeSingle();
          if (u2) {
            await sb
              .from("users")
              .update({
                elo_rating: Math.max(800, Number(u2.elo_rating) + d2),
                pvp_wins: Number(u2.pvp_wins) + (actP2 === 1 ? 1 : 0),
                pvp_losses: Number(u2.pvp_losses) + (actP2 === 0 ? 1 : 0),
                pvp_draws: Number(u2.pvp_draws) + (actP2 === 0.5 ? 1 : 0),
                xp: Number(u2.xp) + (actP2 === 1 ? 65 : actP2 === 0.5 ? 40 : 25),
                seeds: Number(u2.seeds) + (actP2 === 1 ? 3 : actP2 === 0.5 ? 2 : 1),
                water_drops: Number(u2.water_drops) + (actP2 === 1 ? 2 : 0),
              })
              .eq("id", u2.id);
          }
        }
        invalidateLeaderboardCache();
      }

      const { data: saved } = await sb
        .from("pvp_matches")
        .update(updatePayload)
        .eq("id", matchId)
        .select("*")
        .single();

      return jsonResp(buildMatchView(saved || match, user.id));
    }

    if (method === "GET" && path === "/api/pvp/history") {
      const user = await getAuthenticatedUser(req);
      if (!user) return errResp(401, "Vui lòng đăng nhập");
      const { data } = await sb
        .from("pvp_matches")
        .select("*")
        .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(20);
      return jsonResp((data || []).map(mapMatchHistoryDto));
    }

    // ========================================================================
    // 6. DEDICATED ADMIN PORTAL & TRAFFIC ANALYTICS ENDPOINTS (ROLE_ADMIN ONLY)
    // ========================================================================
    if (path.startsWith("/api/admin")) {
      const admin = await getAuthenticatedUser(req);
      if (!admin || admin.role !== "ADMIN") {
        return errResp(403, "Yêu cầu quyền Quản trị viên (ADMIN)!");
      }

      if (method === "GET" && path === "/api/admin/overview") {
        const [
          { data: allUsers },
          { count: totalStages },
          { count: totalDecks },
          { count: totalCards },
          { count: totalPvpQuestions },
          { count: totalPvpMatches },
          { data: recentMatches },
          traffic,
        ] = await Promise.all([
          sb.from("users").select("status, current_band"),
          sb.from("roadmap_stages").select("id", { count: "exact", head: true }),
          sb.from("vocab_decks").select("id", { count: "exact", head: true }),
          sb.from("vocab_cards").select("id", { count: "exact", head: true }),
          sb.from("pvp_questions").select("id", { count: "exact", head: true }),
          sb.from("pvp_matches").select("id", { count: "exact", head: true }),
          sb.from("pvp_matches").select("*").order("created_at", { ascending: false }).limit(20),
          computeTrafficAnalytics(),
        ]);

        const usersList = allUsers || [];
        const activeUsers = usersList.filter((u) => u.status === "ACTIVE").length;
        const bandDist: Record<string, number> = {};
        for (const u of usersList) {
          const b = u.current_band || "0-3.5";
          bandDist[b] = (bandDist[b] || 0) + 1;
        }

        return jsonResp({
          totalUsers: usersList.length,
          activeUsers,
          totalStages: totalStages ?? 0,
          totalDecks: totalDecks ?? 0,
          totalCards: totalCards ?? 0,
          totalPvpQuestions: totalPvpQuestions ?? 0,
          totalPvpMatches: totalPvpMatches ?? 0,
          bandDistribution: bandDist,
          recentMatches: (recentMatches || []).map(mapMatchHistoryDto),
          traffic,
        });
      }

      if (method === "GET" && path === "/api/admin/users") {
        const { data } = await sb.from("users").select("*").order("id", { ascending: true });
        return jsonResp((data || []).map(mapUserDto));
      }

      const userStatusMatch = path.match(/^\/api\/admin\/users\/(\d+)\/status$/);
      if (method === "PATCH" && userStatusMatch) {
        const targetId = Number(userStatusMatch[1]);
        if (targetId === Number(admin.id)) return errResp(400, "Không thể tự khóa tài khoản Admin đang dùng!");
        const b = await req.json();
        const st = String(b.status || "ACTIVE").toUpperCase() === "LOCKED" ? "LOCKED" : "ACTIVE";
        const { data } = await sb.from("users").update({ status: st }).eq("id", targetId).select("*").single();
        invalidateLeaderboardCache();
        return jsonResp(mapUserDto(data));
      }

      const userRoleMatch = path.match(/^\/api\/admin\/users\/(\d+)\/role$/);
      if (method === "PATCH" && userRoleMatch) {
        const targetId = Number(userRoleMatch[1]);
        if (targetId === Number(admin.id)) return errResp(400, "Không thể tự hạ quyền của chính mình!");
        const b = await req.json();
        const rl = String(b.role || "USER").toUpperCase() === "ADMIN" ? "ADMIN" : "USER";
        const { data } = await sb.from("users").update({ role: rl }).eq("id", targetId).select("*").single();
        return jsonResp(mapUserDto(data));
      }

      const userResetPwMatch = path.match(/^\/api\/admin\/users\/(\d+)\/reset-password$/);
      if (method === "POST" && userResetPwMatch) {
        const targetId = Number(userResetPwMatch[1]);
        const b = await req.json();
        const np = String(b.newPassword || "").trim();
        if (np.length < 6) return errResp(400, "Mật khẩu mới cần tối thiểu 6 ký tự");
        const { data: hash } = await sb.rpc("app_hash_password", { p_raw: np });
        await sb.from("users").update({ password_hash: hash }).eq("id", targetId);
        return jsonResp({ success: true, message: "Đã đặt lại mật khẩu thành công!" });
      }

      const userDelMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
      if (method === "DELETE" && userDelMatch) {
        const targetId = Number(userDelMatch[1]);
        if (targetId === Number(admin.id)) return errResp(400, "Không thể xóa chính tài khoản Admin đang dùng!");
        await sb.from("users").delete().eq("id", targetId);
        invalidateLeaderboardCache();
        return jsonResp({ success: true });
      }

      if (method === "POST" && path === "/api/admin/decks") {
        const b = await req.json();
        const { data } = await sb
          .from("vocab_decks")
          .insert({
            slug: b.slug || `lx-deck-${Date.now()}`,
            stage_id: b.stageId ?? null,
            band_range: b.bandRange || "6.0-6.5",
            level: b.level || "B2",
            category: b.category || "IELTS Core",
            title_vi: b.titleVi,
            title_en: b.titleEn || b.titleVi,
            description_vi: b.descriptionVi || "",
            description_en: b.descriptionEn || b.descriptionVi || "",
            color: b.color || "emerald",
            system_deck: true,
          })
          .select("*")
          .single();
        invalidateCatalogCache();
        return jsonResp(mapDeckDto(data));
      }

      const deckDelMatch = path.match(/^\/api\/admin\/decks\/(\d+)$/);
      if (method === "DELETE" && deckDelMatch) {
        await sb.from("vocab_decks").delete().eq("id", Number(deckDelMatch[1]));
        invalidateCatalogCache();
        return jsonResp({ success: true });
      }

      if (method === "POST" && path === "/api/admin/cards") {
        const b = await req.json();
        const { data } = await sb
          .from("vocab_cards")
          .insert({
            deck_id: b.deckId,
            word: b.word,
            pos: b.pos || "n.",
            ipa: b.ipa || "",
            meaning_vi: b.meaningVi,
            meaning_en: b.meaningEn || b.meaningVi,
            example_en: b.exampleEn || "",
            example_vi: b.exampleVi || "",
            collocations: b.collocations ?? null,
            paraphrase_chain: b.paraphraseChain ?? null,
            level: b.level || "B2",
            band_tag: b.bandTag || "Band 6.5+",
          })
          .select("*")
          .single();
        invalidateCatalogCache();
        return jsonResp(mapCardDto(data));
      }

      const cardDelMatch = path.match(/^\/api\/admin\/cards\/(\d+)$/);
      if (method === "DELETE" && cardDelMatch) {
        await sb.from("vocab_cards").delete().eq("id", Number(cardDelMatch[1]));
        invalidateCatalogCache();
        return jsonResp({ success: true });
      }

      if (method === "GET" && path === "/api/admin/pvp-questions") {
        const { data } = await sb.from("pvp_questions").select("*").order("id", { ascending: true });
        return jsonResp((data || []).map(mapPvpQuestionDto));
      }

      if (method === "POST" && path === "/api/admin/pvp-questions") {
        const b = await req.json();
        const { data } = await sb
          .from("pvp_questions")
          .insert({
            stage_order: Number(b.stageOrder || 4),
            deck_code: b.deckCode || "custom-admin-pack",
            deck_title_vi: b.deckTitleVi || "Đề bổ sung bởi Hội đồng Học thuật",
            deck_title_en: b.deckTitleEn || b.deckTitleVi || "Academic Council Custom Pack",
            skill: b.skill || "VOCABULARY",
            question_type: b.questionType || "MCQ",
            band_level: b.bandLevel || "6.0-6.5",
            prompt_vi: b.promptVi,
            question_text: b.questionText,
            audio_script: b.audioScript ?? null,
            options_json: b.optionsJson ?? null,
            correct_option_index: b.correctOptionIndex ?? -1,
            accepted_answers: b.acceptedAnswers ?? null,
            hint_vi: b.hintVi ?? null,
            explanation_vi: b.explanationVi || "",
            time_limit_sec: b.timeLimitSec || 22,
            base_points: b.basePoints || 1000,
          })
          .select("*")
          .single();
        invalidatePvpCache();
        return jsonResp(mapPvpQuestionDto(data));
      }

      const pvpDelMatch = path.match(/^\/api\/admin\/pvp-questions\/(\d+)$/);
      if (method === "DELETE" && pvpDelMatch) {
        await sb.from("pvp_questions").delete().eq("id", Number(pvpDelMatch[1]));
        invalidatePvpCache();
        return jsonResp({ success: true });
      }
    }

    return errResp(404, `Không tìm thấy API route: ${method} ${path}`);
  } catch (err) {
    return errResp(500, err instanceof Error ? err.message : "Lỗi máy chủ Cloud");
  }
});
