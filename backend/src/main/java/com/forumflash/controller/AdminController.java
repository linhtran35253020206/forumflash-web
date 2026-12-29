package com.forumflash.controller;

import com.forumflash.dto.AuthDtos.UserDto;
import com.forumflash.entity.*;
import com.forumflash.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AppUserRepository userRepository;
    private final RoadmapStageRepository stageRepository;
    private final VocabDeckRepository deckRepository;
    private final VocabCardRepository cardRepository;
    private final PvpQuestionRepository pvpQuestionRepository;
    private final PvpMatchRepository pvpMatchRepository;
    private final SiteVisitRepository siteVisitRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(
            AppUserRepository userRepository,
            RoadmapStageRepository stageRepository,
            VocabDeckRepository deckRepository,
            VocabCardRepository cardRepository,
            PvpQuestionRepository pvpQuestionRepository,
            PvpMatchRepository pvpMatchRepository,
            SiteVisitRepository siteVisitRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.stageRepository = stageRepository;
        this.deckRepository = deckRepository;
        this.cardRepository = cardRepository;
        this.pvpQuestionRepository = pvpQuestionRepository;
        this.pvpMatchRepository = pvpMatchRepository;
        this.siteVisitRepository = siteVisitRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        List<AppUser> users = userRepository.findAll();
        long activeUsers = users.stream().filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus())).count();

        Map<String, Long> bandDist = new LinkedHashMap<>();
        for (AppUser u : users) {
            bandDist.merge(u.getCurrentBand(), 1L, Long::sum);
        }

        List<SiteVisitEntity> visits = siteVisitRepository.findTop500ByOrderByLastActiveAtDesc();
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalDateTime fiveMinAgo = java.time.LocalDateTime.now().minusMinutes(5);

        long onlineNow = visits.stream().filter(v -> v.getLastActiveAt() != null && !v.getLastActiveAt().isBefore(fiveMinAgo)).count();
        long todayUnique = visits.stream().filter(v -> today.equals(v.getVisitDate())).map(SiteVisitEntity::getVisitorId).distinct().count();
        long totalUnique = visits.stream().map(SiteVisitEntity::getVisitorId).distinct().count();
        long todayPageviews = visits.stream().filter(v -> today.equals(v.getVisitDate())).mapToLong(SiteVisitEntity::getPageviewsCount).sum();
        long totalPageviews = visits.stream().mapToLong(SiteVisitEntity::getPageviewsCount).sum();

        List<Map<String, Object>> dailyTraffic = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            java.time.LocalDate d = today.minusDays(i);
            long dv = visits.stream().filter(v -> d.equals(v.getVisitDate())).map(SiteVisitEntity::getVisitorId).distinct().count();
            long ds = visits.stream().filter(v -> d.equals(v.getVisitDate())).count();
            long dp = visits.stream().filter(v -> d.equals(v.getVisitDate())).mapToLong(SiteVisitEntity::getPageviewsCount).sum();
            dailyTraffic.add(Map.of(
                    "date", d.toString(),
                    "label", String.format("%02d/%02d", d.getDayOfMonth(), d.getMonthValue()),
                    "visitors", dv,
                    "sessions", ds,
                    "pageviews", dp
            ));
        }

        Map<String, Long> pageCounts = new HashMap<>();
        Map<String, Long> deviceCounts = new HashMap<>();
        Map<String, Long> browserCounts = new HashMap<>();
        for (SiteVisitEntity v : visits) {
            pageCounts.merge(v.getCurrentPage(), (long) Math.max(1, v.getPageviewsCount()), Long::sum);
            deviceCounts.merge(v.getDeviceType(), 1L, Long::sum);
            browserCounts.merge(v.getBrowser(), 1L, Long::sum);
        }

        List<Map<String, Object>> topPages = pageCounts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(8)
                .map(e -> Map.<String, Object>of("pagePath", e.getKey(), "views", e.getValue()))
                .toList();

        List<Map<String, Object>> deviceBreakdown = deviceCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("device", e.getKey(), "count", e.getValue()))
                .toList();

        List<Map<String, Object>> browserBreakdown = browserCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("browser", e.getKey(), "count", e.getValue()))
                .toList();

        List<Map<String, Object>> recentSessions = visits.stream().limit(25).map(v -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getId());
            m.put("sessionId", v.getSessionId());
            m.put("visitorId", v.getVisitorId());
            m.put("userLabel", v.getUserLabel());
            m.put("isOnline", v.getLastActiveAt() != null && !v.getLastActiveAt().isBefore(fiveMinAgo));
            m.put("currentPage", v.getCurrentPage());
            m.put("entryPage", v.getEntryPage());
            m.put("pageviewsCount", v.getPageviewsCount());
            m.put("deviceType", v.getDeviceType());
            m.put("browser", v.getBrowser());
            m.put("startedAt", v.getStartedAt() != null ? v.getStartedAt().toString() : null);
            m.put("lastActiveAt", v.getLastActiveAt() != null ? v.getLastActiveAt().toString() : null);
            return m;
        }).toList();

        Map<String, Object> traffic = new LinkedHashMap<>();
        traffic.put("onlineNow", onlineNow);
        traffic.put("todayUniqueVisitors", todayUnique);
        traffic.put("todaySessions", visits.stream().filter(v -> today.equals(v.getVisitDate())).count());
        traffic.put("todayPageviews", todayPageviews);
        traffic.put("totalUniqueVisitors", totalUnique);
        traffic.put("totalSessions", visits.size());
        traffic.put("totalPageviews", totalPageviews);
        traffic.put("authenticatedVisits", visits.stream().filter(v -> v.getUserId() != null).count());
        traffic.put("dailyTraffic", dailyTraffic);
        traffic.put("topPages", topPages);
        traffic.put("deviceBreakdown", deviceBreakdown);
        traffic.put("browserBreakdown", browserBreakdown);
        traffic.put("recentSessions", recentSessions);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("totalUsers", users.size());
        res.put("activeUsers", activeUsers);
        res.put("totalStages", stageRepository.count());
        res.put("totalDecks", deckRepository.count());
        res.put("totalCards", cardRepository.count());
        res.put("totalPvpQuestions", pvpQuestionRepository.count());
        res.put("totalPvpMatches", pvpMatchRepository.count());
        res.put("bandDistribution", bandDist);
        res.put("recentMatches", pvpMatchRepository.findTop30ByOrderByCreatedAtDesc());
        res.put("traffic", traffic);
        return res;
    }

    // =========================================================================
    // USER MANAGEMENT
    // =========================================================================
    @GetMapping("/users")
    public List<UserDto> listUsers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(AppUser::getId))
                .map(UserDto::from)
                .toList();
    }

    @PatchMapping("/users/{id}/status")
    public UserDto updateUserStatus(
            @AuthenticationPrincipal AppUser admin,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        AppUser target = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        if (Objects.equals(admin.getId(), id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể tự khóa tài khoản Admin đang đăng nhập!");
        }
        String status = body.getOrDefault("status", "ACTIVE").toUpperCase();
        target.setStatus("LOCKED".equals(status) ? "LOCKED" : "ACTIVE");
        return UserDto.from(userRepository.save(target));
    }

    @PatchMapping("/users/{id}/role")
    public UserDto updateUserRole(
            @AuthenticationPrincipal AppUser admin,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        AppUser target = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        if (Objects.equals(admin.getId(), id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể tự hạ quyền của chính mình!");
        }
        String role = body.getOrDefault("role", "USER").toUpperCase();
        target.setRole("ADMIN".equals(role) ? "ADMIN" : "USER");
        return UserDto.from(userRepository.save(target));
    }

    @PostMapping("/users/{id}/reset-password")
    public Map<String, Object> adminResetPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        AppUser target = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        String newPass = body.getOrDefault("newPassword", "").trim();
        if (newPass.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu tối thiểu 6 ký tự");
        }
        target.setPasswordHash(passwordEncoder.encode(newPass));
        userRepository.save(target);
        return Map.of("success", true, "message", "Đã đặt lại mật khẩu cho " + target.getUsername());
    }

    @DeleteMapping("/users/{id}")
    public Map<String, Object> deleteUser(@AuthenticationPrincipal AppUser admin, @PathVariable Long id) {
        if (Objects.equals(admin.getId(), id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể xóa chính tài khoản Admin đang dùng!");
        }
        userRepository.deleteById(id);
        return Map.of("success", true);
    }

    // =========================================================================
    // VOCABULARY DECKS & CARDS MANAGEMENT
    // =========================================================================
    @PostMapping("/decks")
    public VocabDeckEntity createSystemDeck(@RequestBody VocabDeckEntity req) {
        VocabDeckEntity deck = new VocabDeckEntity();
        deck.setSlug(req.getSlug() != null && !req.getSlug().isBlank()
                ? req.getSlug().trim()
                : "lx-deck-" + System.currentTimeMillis());
        deck.setStageId(req.getStageId());
        deck.setBandRange(req.getBandRange() != null ? req.getBandRange() : "6.0-6.5");
        deck.setLevel(req.getLevel() != null ? req.getLevel() : "B2");
        deck.setCategory(req.getCategory() != null ? req.getCategory() : "IELTS Core");
        deck.setTitleVi(req.getTitleVi());
        deck.setTitleEn(req.getTitleEn() != null && !req.getTitleEn().isBlank() ? req.getTitleEn() : req.getTitleVi());
        deck.setDescriptionVi(req.getDescriptionVi() != null ? req.getDescriptionVi() : "");
        deck.setDescriptionEn(req.getDescriptionEn() != null ? req.getDescriptionEn() : "");
        deck.setColor(req.getColor() != null ? req.getColor() : "emerald");
        deck.setSystemDeck(true);
        return deckRepository.save(deck);
    }

    @PutMapping("/decks/{id}")
    public VocabDeckEntity updateSystemDeck(@PathVariable Long id, @RequestBody VocabDeckEntity req) {
        VocabDeckEntity deck = deckRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bộ từ"));
        if (req.getTitleVi() != null) deck.setTitleVi(req.getTitleVi());
        if (req.getTitleEn() != null) deck.setTitleEn(req.getTitleEn());
        if (req.getDescriptionVi() != null) deck.setDescriptionVi(req.getDescriptionVi());
        if (req.getDescriptionEn() != null) deck.setDescriptionEn(req.getDescriptionEn());
        if (req.getBandRange() != null) deck.setBandRange(req.getBandRange());
        if (req.getLevel() != null) deck.setLevel(req.getLevel());
        if (req.getCategory() != null) deck.setCategory(req.getCategory());
        if (req.getColor() != null) deck.setColor(req.getColor());
        if (req.getStageId() != null) deck.setStageId(req.getStageId());
        return deckRepository.save(deck);
    }

    @DeleteMapping("/decks/{id}")
    @Transactional
    public Map<String, Object> deleteDeck(@PathVariable Long id) {
        cardRepository.deleteByDeckId(id);
        deckRepository.deleteById(id);
        return Map.of("success", true);
    }

    @PostMapping("/cards")
    public VocabCardEntity createCard(@RequestBody VocabCardEntity req) {
        if (req.getDeckId() == null || req.getWord() == null || req.getWord().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần chọn bộ thẻ và nhập từ vựng");
        }
        if (req.getPos() == null || req.getPos().isBlank()) req.setPos("n.");
        if (req.getIpa() == null) req.setIpa("");
        if (req.getMeaningEn() == null || req.getMeaningEn().isBlank()) req.setMeaningEn(req.getMeaningVi());
        if (req.getExampleEn() == null) req.setExampleEn("");
        if (req.getExampleVi() == null) req.setExampleVi("");
        if (req.getLevel() == null || req.getLevel().isBlank()) req.setLevel("B2");
        return cardRepository.save(req);
    }

    @PutMapping("/cards/{id}")
    public VocabCardEntity updateCard(@PathVariable Long id, @RequestBody VocabCardEntity req) {
        VocabCardEntity c = cardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thẻ từ"));
        if (req.getWord() != null) c.setWord(req.getWord());
        if (req.getPos() != null) c.setPos(req.getPos());
        if (req.getIpa() != null) c.setIpa(req.getIpa());
        if (req.getMeaningVi() != null) c.setMeaningVi(req.getMeaningVi());
        if (req.getMeaningEn() != null) c.setMeaningEn(req.getMeaningEn());
        if (req.getExampleEn() != null) c.setExampleEn(req.getExampleEn());
        if (req.getExampleVi() != null) c.setExampleVi(req.getExampleVi());
        if (req.getCollocations() != null) c.setCollocations(req.getCollocations());
        if (req.getParaphraseChain() != null) c.setParaphraseChain(req.getParaphraseChain());
        if (req.getLevel() != null) c.setLevel(req.getLevel());
        if (req.getBandTag() != null) c.setBandTag(req.getBandTag());
        if (req.getDeckId() != null) c.setDeckId(req.getDeckId());
        return cardRepository.save(c);
    }

    @DeleteMapping("/cards/{id}")
    public Map<String, Object> deleteCard(@PathVariable Long id) {
        cardRepository.deleteById(id);
        return Map.of("success", true);
    }

    // =========================================================================
    // PVP 1V1 QUESTION BANK MANAGEMENT
    // =========================================================================
    @GetMapping("/pvp-questions")
    public List<PvpQuestionEntity> listPvpQuestions() {
        return pvpQuestionRepository.findAll();
    }

    @PostMapping("/pvp-questions")
    public PvpQuestionEntity createPvpQuestion(@RequestBody PvpQuestionEntity req) {
        if (req.getStageOrder() <= 0) req.setStageOrder(4);
        if (req.getDeckCode() == null || req.getDeckCode().isBlank()) req.setDeckCode("custom-admin-pack");
        if (req.getDeckTitleVi() == null || req.getDeckTitleVi().isBlank()) {
            req.setDeckTitleVi("Đề bổ sung bởi Hội đồng Học thuật");
        }
        if (req.getDeckTitleEn() == null || req.getDeckTitleEn().isBlank()) {
            req.setDeckTitleEn(req.getDeckTitleVi());
        }
        if (req.getSkill() == null) req.setSkill("VOCABULARY");
        if (req.getQuestionType() == null) req.setQuestionType("MCQ");
        if (req.getBandLevel() == null) req.setBandLevel("6.0-6.5");
        if (req.getTimeLimitSec() <= 0) req.setTimeLimitSec(22);
        if (req.getBasePoints() <= 0) req.setBasePoints(1000);
        return pvpQuestionRepository.save(req);
    }

    @PutMapping("/pvp-questions/{id}")
    public PvpQuestionEntity updatePvpQuestion(@PathVariable Long id, @RequestBody PvpQuestionEntity req) {
        PvpQuestionEntity q = pvpQuestionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy câu hỏi PvP"));
        if (req.getStageOrder() > 0) q.setStageOrder(req.getStageOrder());
        if (req.getDeckCode() != null) q.setDeckCode(req.getDeckCode());
        if (req.getDeckTitleVi() != null) q.setDeckTitleVi(req.getDeckTitleVi());
        if (req.getDeckTitleEn() != null) q.setDeckTitleEn(req.getDeckTitleEn());
        q.setSkill(req.getSkill());
        q.setQuestionType(req.getQuestionType());
        q.setBandLevel(req.getBandLevel());
        q.setPromptVi(req.getPromptVi());
        q.setQuestionText(req.getQuestionText());
        q.setAudioScript(req.getAudioScript());
        q.setOptionsJson(req.getOptionsJson());
        q.setCorrectOptionIndex(req.getCorrectOptionIndex());
        q.setAcceptedAnswers(req.getAcceptedAnswers());
        q.setHintVi(req.getHintVi());
        q.setExplanationVi(req.getExplanationVi());
        if (req.getTimeLimitSec() > 0) q.setTimeLimitSec(req.getTimeLimitSec());
        return pvpQuestionRepository.save(q);
    }

    @DeleteMapping("/pvp-questions/{id}")
    public Map<String, Object> deletePvpQuestion(@PathVariable Long id) {
        pvpQuestionRepository.deleteById(id);
        return Map.of("success", true);
    }
}
