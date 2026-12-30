package com.forumflash.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.forumflash.entity.AppUser;
import com.forumflash.entity.PvpMatchEntity;
import com.forumflash.entity.PvpQuestionEntity;
import com.forumflash.repository.AppUserRepository;
import com.forumflash.repository.PvpMatchRepository;
import com.forumflash.repository.PvpQuestionRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/pvp")
public class PvpController {

    private final PvpQuestionRepository questionRepository;
    private final PvpMatchRepository matchRepository;
    private final AppUserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final SecureRandom random = new SecureRandom();

    public PvpController(
            PvpQuestionRepository questionRepository,
            PvpMatchRepository matchRepository,
            AppUserRepository userRepository,
            ObjectMapper objectMapper
    ) {
        this.questionRepository = questionRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    public record CreateMatchRequest(
            String mode, // MIXED | VOCABULARY | GRAMMAR | LISTENING | WRITING
            String bandFilter, // ALL | 0-3.5 | 3.5-4.5 | 4.5-5.5 | 6.0-6.5 | 7.0-7.5 | 8.0-8.5 | 9.0+
            String deckCode,
            String seed,
            Integer stageOrder,
            Integer scopeStage,
            Integer maxStage,
            List<String> focusWords,
            String questionTypeFilter,
            Integer totalRounds,
            Boolean vsBot,
            String botTier, // BAND_45 | BAND_65 | BAND_75 | BAND_90
            Boolean quickMatchmaking
    ) {}

    public record JoinPinRequest(String roomPin) {}

    public record SubmitAnswerRequest(
            int roundIndex,
            String answer,
            long elapsedMs
    ) {}

    public static class RoundAnswerState {
        public int roundIndex;
        public String p1Answer;
        public Boolean p1Correct;
        public int p1Points;
        public long p1TimeMs;

        public String p2Answer;
        public Boolean p2Correct;
        public int p2Points;
        public long p2TimeMs;
    }

    @GetMapping("/decks")
    public List<Map<String, Object>> listExamDecks() {
        List<PvpQuestionEntity> all = questionRepository.findAll();
        all.sort(Comparator.comparing(PvpQuestionEntity::getStageOrder).thenComparing(PvpQuestionEntity::getId));

        Map<String, List<PvpQuestionEntity>> byDeck = new LinkedHashMap<>();
        for (PvpQuestionEntity q : all) {
            String code = q.getDeckCode() != null ? q.getDeckCode() : "general";
            byDeck.computeIfAbsent(code, k -> new ArrayList<>()).add(q);
        }

        List<Map<String, Object>> out = new ArrayList<>();
        int idx = 1;
        for (Map.Entry<String, List<PvpQuestionEntity>> entry : byDeck.entrySet()) {
            List<PvpQuestionEntity> qs = entry.getValue();
            PvpQuestionEntity first = qs.get(0);
            Set<String> skills = new LinkedHashSet<>();
            Set<String> types = new LinkedHashSet<>();
            for (PvpQuestionEntity item : qs) {
                skills.add(item.getSkill());
                types.add(item.getQuestionType());
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("order", idx++);
            m.put("stageOrder", first.getStageOrder());
            m.put("bandLevel", first.getBandLevel());
            m.put("deckCode", entry.getKey());
            m.put("titleVi", first.getDeckTitleVi() != null ? first.getDeckTitleVi() : entry.getKey());
            m.put("titleEn", first.getDeckTitleEn() != null ? first.getDeckTitleEn() : entry.getKey());
            m.put("questionCount", qs.size());
            m.put("skills", skills);
            m.put("questionTypes", types);
            out.add(m);
        }
        return out;
    }

    @GetMapping("/practice-questions")
    public List<PvpQuestionEntity> practiceQuestions(
            @RequestParam(required = false) String deckCode,
            @RequestParam(required = false) Integer stageOrder
    ) {
        if (deckCode != null && !deckCode.isBlank() && !"ALL".equalsIgnoreCase(deckCode)) {
            return questionRepository.findByDeckCodeIgnoreCaseOrderByIdAsc(deckCode.trim());
        }
        if (stageOrder != null && stageOrder > 0) {
            return questionRepository.findByStageOrderOrderByIdAsc(stageOrder);
        }
        return questionRepository.findAll();
    }

    private int clampRoundsToAllowed(Integer raw) {
        if (raw == null) return 10;
        int[] allowed = {7, 10, 15, 30, 50};
        int best = 10;
        int bestDiff = Integer.MAX_VALUE;
        for (int candidate : allowed) {
            int diff = Math.abs(candidate - raw);
            if (diff < bestDiff) {
                bestDiff = diff;
                best = candidate;
            }
        }
        return best;
    }

    @PostMapping("/forge")
    public Map<String, Object> forgePracticeSet(@RequestBody CreateMatchRequest req) {
        String mode = req.mode() != null ? req.mode().toUpperCase() : "MIXED";
        int rounds = clampRoundsToAllowed(req.totalRounds());
        String seed = (req.seed() != null && !req.seed().isBlank())
                ? req.seed().trim().toUpperCase()
                : "LX-" + (100000 + random.nextInt(900000));
        Integer targetStage = req.scopeStage() != null ? req.scopeStage() : req.stageOrder();
        List<PvpQuestionEntity> questions = selectQuestions(
                mode, req.bandFilter(), null, targetStage, req.maxStage(), req.questionTypeFilter(), rounds);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("seed", seed);
        res.put("scopeLabel", targetStage != null ? ("Chặng " + targetStage) : ("Chặng 1–" + (req.maxStage() != null ? req.maxStage() : 7)));
        res.put("totalRounds", questions.size());
        res.put("questions", questions);
        return res;
    }

    @PostMapping("/create")
    @Transactional
    public Map<String, Object> createOrQueueMatch(
            @AuthenticationPrincipal AppUser user,
            @RequestBody CreateMatchRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");

        String mode = req.mode() != null ? req.mode().toUpperCase() : "MIXED";
        String bandFilter = req.bandFilter() != null ? req.bandFilter() : "ALL";
        String seed = req.seed() != null && !req.seed().isBlank()
                ? req.seed().trim().toUpperCase()
                : "LX-" + (100000 + random.nextInt(900000));
        int rounds = clampRoundsToAllowed(req.totalRounds());
        boolean vsBot = Boolean.TRUE.equals(req.vsBot());
        boolean quickQueue = Boolean.TRUE.equals(req.quickMatchmaking());

        // If quick matchmaking with real players, look for an existing WAITING room first!
        if (!vsBot && quickQueue) {
            Optional<PvpMatchEntity> openOpt = matchRepository
                    .findTopByStatusAndMatchmakingOpenTrueAndPlayer1IdNotOrderByCreatedAtAsc("WAITING", user.getId());
            if (openOpt.isPresent()) {
                PvpMatchEntity open = openOpt.get();
                open.setPlayer2Id(user.getId());
                open.setPlayer2Name(user.getFullName());
                open.setPlayer2Avatar(user.getAvatarEmoji());
                open.setPlayer2EloBefore(user.getEloRating());
                open.setStatus("IN_PROGRESS");
                open.setStartedAt(LocalDateTime.now());
                PvpMatchEntity joined = matchRepository.save(open);
                return buildMatchView(joined, user);
            }
        }

        Integer targetStage = req.scopeStage() != null ? req.scopeStage() : req.stageOrder();
        List<PvpQuestionEntity> selectedQuestions = selectQuestions(
                mode, bandFilter, null, targetStage, req.maxStage(), req.questionTypeFilter(), rounds);
        if (selectedQuestions.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa có câu hỏi phù hợp trong ngân hàng Kahoot PvP");
        }

        String scopeLabel = targetStage != null
                ? ("Chặng " + targetStage)
                : ("Chặng 1–" + (req.maxStage() != null ? Math.max(1, Math.min(7, req.maxStage())) : 7));

        PvpMatchEntity match = new PvpMatchEntity();
        match.setRoomPin(generateUniquePin());
        match.setMode(mode);
        match.setBandFilter(bandFilter);
        match.setDeckCode(seed);
        match.setDeckTitle("Đề " + seed + " · " + scopeLabel + " · " + selectedQuestions.size() + " câu");
        match.setTotalRounds(selectedQuestions.size());
        match.setMatchmakingOpen(quickQueue && !vsBot);
        match.setPlayer1Id(user.getId());
        match.setPlayer1Name(user.getFullName());
        match.setPlayer1Avatar(user.getAvatarEmoji());
        match.setPlayer1EloBefore(user.getEloRating());

        if (vsBot) {
            configureBotOpponent(match, req.botTier());
            match.setStatus("IN_PROGRESS");
            match.setStartedAt(LocalDateTime.now());
        } else {
            match.setStatus("WAITING");
        }

        List<RoundAnswerState> initialRounds = new ArrayList<>();
        for (int i = 0; i < selectedQuestions.size(); i++) {
            RoundAnswerState rs = new RoundAnswerState();
            rs.roundIndex = i;
            initialRounds.add(rs);
        }

        try {
            match.setQuestionsSnapshotJson(objectMapper.writeValueAsString(selectedQuestions));
            match.setRoundsStateJson(objectMapper.writeValueAsString(initialRounds));
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tạo phiên PvP");
        }

        PvpMatchEntity saved = matchRepository.save(match);
        return buildMatchView(saved, user);
    }

    @PostMapping("/join-pin")
    @Transactional
    public Map<String, Object> joinByPin(
            @AuthenticationPrincipal AppUser user,
            @RequestBody JoinPinRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        String pin = req.roomPin() != null ? req.roomPin().trim() : "";
        PvpMatchEntity match = matchRepository.findByRoomPin(pin)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy phòng đấu với mã PIN: " + pin));

        if (Objects.equals(match.getPlayer1Id(), user.getId())) {
            if ("IN_PROGRESS".equals(match.getStatus())) {
                return buildMatchView(match, user);
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Bạn chính là chủ phòng này! Hãy mở cửa sổ ẩn danh đăng nhập tài khoản thứ 2 để nhập mã PIN, hoặc bấm 'Đấu ngay với AI Rival' trong phòng chờ.");
        }

        if (!"WAITING".equals(match.getStatus())) {
            if (Objects.equals(match.getPlayer2Id(), user.getId())) {
                return buildMatchView(match, user);
            }
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phòng đấu này đã đủ người hoặc đã kết thúc!");
        }

        match.setPlayer2Id(user.getId());
        match.setPlayer2Name(user.getFullName());
        match.setPlayer2Avatar(user.getAvatarEmoji());
        match.setPlayer2EloBefore(user.getEloRating());
        match.setVsBot(false);
        match.setStatus("IN_PROGRESS");
        match.setStartedAt(LocalDateTime.now());

        PvpMatchEntity saved = matchRepository.save(match);
        return buildMatchView(saved, user);
    }

    @PostMapping("/matches/{matchId}/start-bot")
    @Transactional
    public Map<String, Object> convertWaitingRoomToBot(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long matchId,
            @RequestParam(defaultValue = "BAND_75") String botTier
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        PvpMatchEntity match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng đấu"));
        if (!Objects.equals(match.getPlayer1Id(), user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ chủ phòng mới có thể bắt đầu với AI");
        }
        if ("WAITING".equals(match.getStatus())) {
            configureBotOpponent(match, botTier);
            match.setStatus("IN_PROGRESS");
            match.setStartedAt(LocalDateTime.now());
            match = matchRepository.save(match);
        }
        return buildMatchView(match, user);
    }

    @GetMapping("/matches/{matchId}")
    public Map<String, Object> getMatch(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long matchId
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        PvpMatchEntity match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy trận đấu"));
        return buildMatchView(match, user);
    }

    @PostMapping("/matches/{matchId}/answer")
    @Transactional
    public synchronized Map<String, Object> submitAnswer(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long matchId,
            @RequestBody SubmitAnswerRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        PvpMatchEntity match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy trận đấu"));

        if (!"IN_PROGRESS".equals(match.getStatus())) {
            return buildMatchView(match, user);
        }

        boolean isP1 = Objects.equals(match.getPlayer1Id(), user.getId());
        boolean isP2 = !match.isVsBot() && Objects.equals(match.getPlayer2Id(), user.getId());
        if (!isP1 && !isP2) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không phải người chơi trong trận này");
        }

        List<PvpQuestionEntity> questions = parseQuestions(match.getQuestionsSnapshotJson());
        List<RoundAnswerState> rounds = parseRounds(match.getRoundsStateJson(), questions.size());

        int idx = req.roundIndex();
        if (idx < 0 || idx >= questions.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vòng đấu không hợp lệ");
        }

        PvpQuestionEntity q = questions.get(idx);
        RoundAnswerState rs = rounds.get(idx);
        String ans = req.answer() != null ? req.answer().trim() : "";
        long elapsedMs = Math.max(400L, Math.min(q.getTimeLimitSec() * 1000L, req.elapsedMs()));

        boolean correct = checkCorrect(q, ans);
        int streakBefore = countConsecutiveCorrectBefore(rounds, idx, isP1);
        int points = correct ? computeKahootPoints(q, elapsedMs, streakBefore) : 0;

        if (isP1 && rs.p1Answer == null) {
            rs.p1Answer = ans;
            rs.p1Correct = correct;
            rs.p1Points = points;
            rs.p1TimeMs = elapsedMs;
        } else if (isP2 && rs.p2Answer == null) {
            rs.p2Answer = ans;
            rs.p2Correct = correct;
            rs.p2Points = points;
            rs.p2TimeMs = elapsedMs;
        }

        // If playing vs AI Rival, simulate AI Rival's response for this round immediately!
        if (match.isVsBot() && rs.p2Answer == null) {
            simulateBotRound(match, q, rs, rounds, idx);
        }

        recalculateTotals(match, rounds);

        // Check if all rounds completed by both players
        boolean allDone = rounds.stream().allMatch(r -> r.p1Answer != null && r.p2Answer != null);
        if (allDone && !"FINISHED".equals(match.getStatus())) {
            finalizeMatchAndElo(match);
        }

        try {
            match.setRoundsStateJson(objectMapper.writeValueAsString(rounds));
        } catch (Exception ignored) {}

        PvpMatchEntity saved = matchRepository.save(match);
        return buildMatchView(saved, user);
    }

    @GetMapping("/history")
    public List<PvpMatchEntity> myHistory(@AuthenticationPrincipal AppUser user) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        return matchRepository.findTop20ByPlayer1IdOrPlayer2IdOrderByCreatedAtDesc(user.getId(), user.getId());
    }

    // =========================================================================
    // Helper Methods
    // =========================================================================

    private void configureBotOpponent(PvpMatchEntity match, String botTier) {
        match.setVsBot(true);
        match.setPlayer2Id(0L);
        String tier = botTier != null ? botTier : "BAND_75";
        switch (tier) {
            case "BAND_45" -> {
                match.setPlayer2Name("Mochi Khởi Động (Band 4.5)");
                match.setPlayer2Avatar("SPROUT");
                match.setPlayer2EloBefore(980);
            }
            case "BAND_65" -> {
                match.setPlayer2Name("Mochi Challenger (Band 6.5)");
                match.setPlayer2Avatar("FOX");
                match.setPlayer2EloBefore(1180);
            }
            case "BAND_90" -> {
                match.setPlayer2Name("Đại Kiện Tướng LexiArena (Band 9.0)");
                match.setPlayer2Avatar("EAGLE");
                match.setPlayer2EloBefore(1760);
            }
            default -> {
                match.setPlayer2Name("Học giả Học thuật (Band 7.5)");
                match.setPlayer2Avatar("OWL");
                match.setPlayer2EloBefore(1460);
            }
        }
    }

    private void simulateBotRound(
            PvpMatchEntity match,
            PvpQuestionEntity q,
            RoundAnswerState rs,
            List<RoundAnswerState> rounds,
            int idx
    ) {
        int elo = match.getPlayer2EloBefore();
        double accuracyChance = elo >= 1700 ? 0.87 : (elo >= 1400 ? 0.75 : (elo >= 1100 ? 0.62 : 0.48));
        boolean botCorrect = random.nextDouble() < accuracyChance;
        long minMs = elo >= 1700 ? 3200L : (elo >= 1400 ? 4800L : 6200L);
        long maxMs = Math.min(q.getTimeLimitSec() * 1000L - 1000L, elo >= 1700 ? 9500L : 15500L);
        long botTimeMs = minMs + (long) (random.nextDouble() * Math.max(1000L, maxMs - minMs));

        String botAns;
        if ("MCQ".equalsIgnoreCase(q.getQuestionType())) {
            if (botCorrect) {
                botAns = String.valueOf(q.getCorrectOptionIndex());
            } else {
                int wrong = (q.getCorrectOptionIndex() + 1 + random.nextInt(3)) % 4;
                botAns = String.valueOf(wrong);
            }
        } else if ("TRUE_FALSE".equalsIgnoreCase(q.getQuestionType())) {
            botAns = botCorrect
                    ? String.valueOf(q.getCorrectOptionIndex())
                    : String.valueOf(1 - Math.max(0, q.getCorrectOptionIndex()));
        } else {
            String firstAccepted = q.getAcceptedAnswers() != null ? q.getAcceptedAnswers().split("\\|")[0] : "";
            botAns = botCorrect ? firstAccepted : "__BOT_MISS__";
        }

        int botStreak = countConsecutiveCorrectBefore(rounds, idx, false);
        rs.p2Answer = botAns;
        rs.p2Correct = botCorrect;
        rs.p2TimeMs = botTimeMs;
        rs.p2Points = botCorrect ? computeKahootPoints(q, botTimeMs, botStreak) : 0;
    }

    private boolean checkCorrect(PvpQuestionEntity q, String userAnswer) {
        if (userAnswer == null || userAnswer.isBlank()
                || "__TIMEOUT__".equals(userAnswer) || "__BOT_MISS__".equals(userAnswer)) {
            return false;
        }
        if ("MCQ".equalsIgnoreCase(q.getQuestionType()) || "TRUE_FALSE".equalsIgnoreCase(q.getQuestionType())) {
            try {
                return Integer.parseInt(userAnswer.trim()) == q.getCorrectOptionIndex();
            } catch (NumberFormatException e) {
                return false;
            }
        } else {
            String normalizedUser = normalizeWord(userAnswer);
            String noAposUser = normalizedUser.replace("'", "");
            if (q.getAcceptedAnswers() == null) return false;
            for (String candidate : q.getAcceptedAnswers().split("\\|")) {
                String normCand = normalizeWord(candidate);
                if (normCand.equals(normalizedUser) || normCand.replace("'", "").equals(noAposUser)) {
                    return true;
                }
            }
            return false;
        }
    }

    private String normalizeWord(String s) {
        if (s == null) return "";
        return s.trim()
                .toLowerCase()
                .replace("’", "'")
                .replace("‘", "'")
                .replace("-", " ")
                .replaceAll("[^a-z0-9\\s']", "")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private int countConsecutiveCorrectBefore(List<RoundAnswerState> rounds, int currentIdx, boolean p1) {
        int streak = 0;
        for (int i = currentIdx - 1; i >= 0; i--) {
            Boolean c = p1 ? rounds.get(i).p1Correct : rounds.get(i).p2Correct;
            if (Boolean.TRUE.equals(c)) streak++;
            else break;
        }
        return streak;
    }

    private int computeKahootPoints(PvpQuestionEntity q, long elapsedMs, int streakBefore) {
        double limitMs = Math.max(5000.0, q.getTimeLimitSec() * 1000.0);
        double ratio = Math.min(1.0, Math.max(0.0, elapsedMs / limitMs));
        int speedPoints = (int) Math.round(q.getBasePoints() * (1.0 - ratio * 0.45));
        int comboBonus = streakBefore >= 3 ? 200 : (streakBefore >= 1 ? 100 : 0);
        return speedPoints + comboBonus;
    }

    private void recalculateTotals(PvpMatchEntity match, List<RoundAnswerState> rounds) {
        int p1S = 0, p2S = 0, p1C = 0, p2C = 0;
        for (RoundAnswerState r : rounds) {
            p1S += r.p1Points;
            p2S += r.p2Points;
            if (Boolean.TRUE.equals(r.p1Correct)) p1C++;
            if (Boolean.TRUE.equals(r.p2Correct)) p2C++;
        }
        match.setPlayer1Score(p1S);
        match.setPlayer2Score(p2S);
        match.setPlayer1Correct(p1C);
        match.setPlayer2Correct(p2C);
    }

    private void finalizeMatchAndElo(PvpMatchEntity match) {
        match.setStatus("FINISHED");
        match.setFinishedAt(LocalDateTime.now());

        double expectedP1 = 1.0 / (1.0 + Math.pow(10.0, (match.getPlayer2EloBefore() - match.getPlayer1EloBefore()) / 400.0));
        double actualP1;
        if (match.getPlayer1Score() > match.getPlayer2Score()) {
            actualP1 = 1.0;
            match.setWinnerUserId(match.getPlayer1Id());
        } else if (match.getPlayer1Score() < match.getPlayer2Score()) {
            actualP1 = 0.0;
            match.setWinnerUserId(match.isVsBot() ? 0L : match.getPlayer2Id());
        } else {
            actualP1 = 0.5;
            match.setWinnerUserId(null);
        }

        int kFactor = 32;
        int deltaP1 = (int) Math.round(kFactor * (actualP1 - expectedP1));
        if (actualP1 == 1.0 && deltaP1 < 12) deltaP1 = 12;
        if (actualP1 == 0.0 && deltaP1 > -8) deltaP1 = -8;
        int deltaP2 = -deltaP1;

        match.setPlayer1EloDelta(deltaP1);
        match.setPlayer2EloDelta(match.isVsBot() ? 0 : deltaP2);

        userRepository.findById(match.getPlayer1Id()).ifPresent(p1 -> {
            p1.setEloRating(Math.max(800, p1.getEloRating() + match.getPlayer1EloDelta()));
            if (actualP1 == 1.0) {
                p1.setPvpWins(p1.getPvpWins() + 1);
                p1.setXp(p1.getXp() + 65);
                p1.setSeeds(p1.getSeeds() + 3);
                p1.setWaterDrops(p1.getWaterDrops() + 2);
            } else if (actualP1 == 0.0) {
                p1.setPvpLosses(p1.getPvpLosses() + 1);
                p1.setXp(p1.getXp() + 25);
                p1.setSeeds(p1.getSeeds() + 1);
            } else {
                p1.setPvpDraws(p1.getPvpDraws() + 1);
                p1.setXp(p1.getXp() + 40);
                p1.setSeeds(p1.getSeeds() + 2);
            }
            userRepository.save(p1);
        });

        if (!match.isVsBot() && match.getPlayer2Id() != null && match.getPlayer2Id() > 0) {
            double actualP2 = 1.0 - actualP1;
            userRepository.findById(match.getPlayer2Id()).ifPresent(p2 -> {
                p2.setEloRating(Math.max(800, p2.getEloRating() + match.getPlayer2EloDelta()));
                if (actualP2 == 1.0) {
                    p2.setPvpWins(p2.getPvpWins() + 1);
                    p2.setXp(p2.getXp() + 65);
                    p2.setSeeds(p2.getSeeds() + 3);
                    p2.setWaterDrops(p2.getWaterDrops() + 2);
                } else if (actualP2 == 0.0) {
                    p2.setPvpLosses(p2.getPvpLosses() + 1);
                    p2.setXp(p2.getXp() + 25);
                    p2.setSeeds(p2.getSeeds() + 1);
                } else {
                    p2.setPvpDraws(p2.getPvpDraws() + 1);
                    p2.setXp(p2.getXp() + 40);
                    p2.setSeeds(p2.getSeeds() + 2);
                }
                userRepository.save(p2);
            });
        }
    }

    private List<PvpQuestionEntity> selectQuestions(
            String mode,
            String bandFilter,
            String deckCode,
            Integer stageOrder,
            Integer maxStage,
            String questionTypeFilter,
            int count
    ) {
        List<PvpQuestionEntity> all = new ArrayList<>(questionRepository.findAll());
        if (all.isEmpty()) return List.of();

        List<PvpQuestionEntity> pool = new ArrayList<>(all);
        if (stageOrder != null && stageOrder >= 1 && stageOrder <= 7) {
            List<PvpQuestionEntity> byStage = pool.stream().filter(q -> q.getStageOrder() == stageOrder).toList();
            if (!byStage.isEmpty()) pool = new ArrayList<>(byStage);
        } else if (maxStage != null && maxStage >= 1 && maxStage <= 7) {
            int clampedMax = Math.max(1, Math.min(7, maxStage));
            List<PvpQuestionEntity> byMax = pool.stream().filter(q -> q.getStageOrder() <= clampedMax).toList();
            if (!byMax.isEmpty()) pool = new ArrayList<>(byMax);
        } else if (bandFilter != null && !"ALL".equalsIgnoreCase(bandFilter)) {
            List<PvpQuestionEntity> byBand = pool.stream().filter(q -> {
                if ("8.0-9.0+".equalsIgnoreCase(bandFilter)) {
                    return "8.0-8.5".equalsIgnoreCase(q.getBandLevel())
                            || "9.0+".equalsIgnoreCase(q.getBandLevel())
                            || "8.0-9.0+".equalsIgnoreCase(q.getBandLevel());
                }
                return bandFilter.equalsIgnoreCase(q.getBandLevel());
            }).toList();
            if (!byBand.isEmpty()) pool = new ArrayList<>(byBand);
        }

        if (List.of("VOCABULARY", "GRAMMAR", "LISTENING", "WRITING").contains(mode.toUpperCase())) {
            List<PvpQuestionEntity> bySkill = pool.stream()
                    .filter(q -> mode.equalsIgnoreCase(q.getSkill()))
                    .toList();
            if (!bySkill.isEmpty()) pool = new ArrayList<>(bySkill);
        }

        if (questionTypeFilter != null && !"ALL".equalsIgnoreCase(questionTypeFilter)) {
            List<PvpQuestionEntity> byType = pool.stream()
                    .filter(q -> questionTypeFilter.equalsIgnoreCase(q.getQuestionType()))
                    .toList();
            if (!byType.isEmpty()) pool = new ArrayList<>(byType);
        }

        List<PvpQuestionEntity> result = new ArrayList<>(count);
        while (result.size() < count) {
            List<PvpQuestionEntity> batch = new ArrayList<>(pool);
            Collections.shuffle(batch, random);
            for (PvpQuestionEntity item : batch) {
                if (result.size() >= count) break;
                result.add(item);
            }
        }
        return result;
    }

    private String generateUniquePin() {
        for (int attempt = 0; attempt < 20; attempt++) {
            String pin = String.valueOf(100000 + random.nextInt(900000));
            if (matchRepository.findByRoomPin(pin).isEmpty()) {
                return pin;
            }
        }
        return String.valueOf(System.currentTimeMillis()).substring(7);
    }

    private List<PvpQuestionEntity> parseQuestions(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<RoundAnswerState> parseRounds(String json, int total) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            List<RoundAnswerState> fallback = new ArrayList<>();
            for (int i = 0; i < total; i++) {
                RoundAnswerState r = new RoundAnswerState();
                r.roundIndex = i;
                fallback.add(r);
            }
            return fallback;
        }
    }

    private Map<String, Object> buildMatchView(PvpMatchEntity match, AppUser viewer) {
        List<PvpQuestionEntity> questions = parseQuestions(match.getQuestionsSnapshotJson());
        List<RoundAnswerState> rounds = parseRounds(match.getRoundsStateJson(), questions.size());
        boolean isP1 = viewer != null && Objects.equals(match.getPlayer1Id(), viewer.getId());
        boolean finished = "FINISHED".equals(match.getStatus());

        List<Map<String, Object>> questionViews = new ArrayList<>();
        for (int i = 0; i < questions.size(); i++) {
            PvpQuestionEntity q = questions.get(i);
            RoundAnswerState r = rounds.get(i);
            boolean viewerAnswered = isP1 ? (r.p1Answer != null) : (r.p2Answer != null);
            boolean revealAnswer = viewerAnswered || finished;

            Map<String, Object> qm = new LinkedHashMap<>();
            qm.put("index", i);
            qm.put("id", q.getId());
            qm.put("stageOrder", q.getStageOrder());
            qm.put("deckCode", q.getDeckCode());
            qm.put("deckTitleVi", q.getDeckTitleVi());
            qm.put("deckTitleEn", q.getDeckTitleEn());
            qm.put("skill", q.getSkill());
            qm.put("questionType", q.getQuestionType());
            qm.put("bandLevel", q.getBandLevel());
            qm.put("promptVi", q.getPromptVi());
            qm.put("questionText", q.getQuestionText());
            qm.put("audioScript", q.getAudioScript());
            qm.put("optionsJson", q.getOptionsJson());
            qm.put("hintVi", q.getHintVi());
            qm.put("timeLimitSec", q.getTimeLimitSec());
            qm.put("basePoints", q.getBasePoints());
            if (revealAnswer) {
                qm.put("correctOptionIndex", q.getCorrectOptionIndex());
                qm.put("acceptedAnswers", q.getAcceptedAnswers());
                qm.put("explanationVi", q.getExplanationVi());
            }
            questionViews.add(qm);
        }

        Map<String, Object> view = new LinkedHashMap<>();
        view.put("id", match.getId());
        view.put("roomPin", match.getRoomPin());
        view.put("status", match.getStatus());
        view.put("mode", match.getMode());
        view.put("bandFilter", match.getBandFilter());
        view.put("deckCode", match.getDeckCode());
        view.put("deckTitle", match.getDeckTitle());
        view.put("totalRounds", match.getTotalRounds());
        view.put("vsBot", match.isVsBot());
        view.put("viewerRole", isP1 ? "P1" : "P2");

        view.put("player1Id", match.getPlayer1Id());
        view.put("player1Name", match.getPlayer1Name());
        view.put("player1Avatar", match.getPlayer1Avatar());
        view.put("player1EloBefore", match.getPlayer1EloBefore());
        view.put("player1Score", match.getPlayer1Score());
        view.put("player1Correct", match.getPlayer1Correct());
        view.put("player1EloDelta", match.getPlayer1EloDelta());

        view.put("player2Id", match.getPlayer2Id());
        view.put("player2Name", match.getPlayer2Name());
        view.put("player2Avatar", match.getPlayer2Avatar());
        view.put("player2EloBefore", match.getPlayer2EloBefore());
        view.put("player2Score", match.getPlayer2Score());
        view.put("player2Correct", match.getPlayer2Correct());
        view.put("player2EloDelta", match.getPlayer2EloDelta());

        view.put("winnerUserId", match.getWinnerUserId());
        view.put("questions", questionViews);
        view.put("rounds", rounds);
        return view;
    }
}
