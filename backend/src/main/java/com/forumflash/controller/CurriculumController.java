package com.forumflash.controller;

import com.forumflash.entity.*;
import com.forumflash.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/curriculum")
public class CurriculumController {

    private final RoadmapStageRepository stageRepository;
    private final VocabDeckRepository deckRepository;
    private final VocabCardRepository cardRepository;
    private final UserCardProgressRepository progressRepository;
    private final AppUserRepository userRepository;

    public CurriculumController(
            RoadmapStageRepository stageRepository,
            VocabDeckRepository deckRepository,
            VocabCardRepository cardRepository,
            UserCardProgressRepository progressRepository,
            AppUserRepository userRepository
    ) {
        this.stageRepository = stageRepository;
        this.deckRepository = deckRepository;
        this.cardRepository = cardRepository;
        this.progressRepository = progressRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap(@AuthenticationPrincipal AppUser user) {
        List<RoadmapStage> stages = stageRepository.findAllByOrderByStageOrderAsc();
        List<VocabDeckEntity> systemDecks = deckRepository.findBySystemDeckTrueOrderByIdAsc();
        List<VocabDeckEntity> allDecks = new ArrayList<>(systemDecks);
        if (user != null) {
            allDecks.addAll(deckRepository.findByOwnerUserIdOrderByIdDesc(user.getId()));
        }

        List<Long> deckIds = allDecks.stream().map(VocabDeckEntity::getId).toList();
        List<VocabCardEntity> cards = deckIds.isEmpty()
                ? List.of()
                : cardRepository.findByDeckIdInOrderByIdAsc(deckIds);

        List<UserCardProgress> progress = user != null
                ? progressRepository.findByUserId(user.getId())
                : List.of();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("stages", stages);
        res.put("decks", allDecks);
        res.put("cards", cards);
        res.put("cardProgress", progress);
        return res;
    }

    public record CardProgressUpsertRequest(
            String cardKey,
            String status,
            double ease,
            int intervalDays,
            int repetitions,
            long nextReviewAt,
            long lastReviewedAt,
            boolean starred
    ) {}

    @PostMapping("/card-progress")
    public UserCardProgress upsertCardProgress(
            @AuthenticationPrincipal AppUser user,
            @RequestBody CardProgressUpsertRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        UserCardProgress prog = progressRepository.findByUserIdAndCardKey(user.getId(), req.cardKey())
                .orElseGet(() -> {
                    UserCardProgress p = new UserCardProgress();
                    p.setUserId(user.getId());
                    p.setCardKey(req.cardKey());
                    return p;
                });
        prog.setStatus(req.status());
        prog.setEase(req.ease());
        prog.setIntervalDays(req.intervalDays());
        prog.setRepetitions(req.repetitions());
        prog.setNextReviewAt(req.nextReviewAt());
        prog.setLastReviewedAt(req.lastReviewedAt());
        prog.setStarred(req.starred());
        UserCardProgress saved = progressRepository.save(prog);

        long masteredCount = progressRepository.countByUserIdAndStatus(user.getId(), "mastered");
        user.setTotalWordsMastered((int) masteredCount);
        userRepository.save(user);

        return saved;
    }

    public record CustomCardInput(
            String word,
            String pos,
            String ipa,
            String meaningVi,
            String meaningEn,
            String exampleEn,
            String exampleVi,
            String collocations,
            String level
    ) {}

    public record CustomDeckRequest(
            String titleVi,
            String titleEn,
            String descriptionVi,
            String descriptionEn,
            String level,
            String bandRange,
            String category,
            String color,
            List<CustomCardInput> cards
    ) {}

    @PostMapping("/custom-decks")
    @Transactional
    public Map<String, Object> createCustomDeck(
            @AuthenticationPrincipal AppUser user,
            @RequestBody CustomDeckRequest req
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        if (req.titleVi() == null || req.titleVi().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên bộ thẻ");
        }

        VocabDeckEntity deck = new VocabDeckEntity();
        deck.setSlug("user-" + user.getId() + "-" + System.currentTimeMillis());
        deck.setBandRange(req.bandRange() != null && !req.bandRange().isBlank() ? req.bandRange() : "6.0-6.5");
        deck.setLevel(req.level() != null && !req.level().isBlank() ? req.level() : "B2");
        deck.setCategory(req.category() != null && !req.category().isBlank() ? req.category() : "Personal Deck");
        deck.setTitleVi(req.titleVi().trim());
        deck.setTitleEn(req.titleEn() != null && !req.titleEn().isBlank() ? req.titleEn().trim() : req.titleVi().trim());
        deck.setDescriptionVi(req.descriptionVi() != null ? req.descriptionVi() : "Bộ từ vựng cá nhân lưu trên SQL Server");
        deck.setDescriptionEn(req.descriptionEn() != null ? req.descriptionEn() : "Personal vocabulary deck stored in SQL Server");
        deck.setColor(req.color() != null ? req.color() : "emerald");
        deck.setSystemDeck(false);
        deck.setOwnerUserId(user.getId());
        VocabDeckEntity savedDeck = deckRepository.save(deck);

        List<VocabCardEntity> savedCards = new ArrayList<>();
        if (req.cards() != null) {
            for (CustomCardInput ci : req.cards()) {
                if (ci.word() == null || ci.word().isBlank()) continue;
                VocabCardEntity c = new VocabCardEntity();
                c.setDeckId(savedDeck.getId());
                c.setWord(ci.word().trim());
                c.setPos(ci.pos() != null && !ci.pos().isBlank() ? ci.pos().trim() : "n.");
                c.setIpa(ci.ipa() != null ? ci.ipa().trim() : "");
                c.setMeaningVi(ci.meaningVi() != null ? ci.meaningVi().trim() : "");
                c.setMeaningEn(ci.meaningEn() != null && !ci.meaningEn().isBlank() ? ci.meaningEn().trim() : ci.meaningVi());
                c.setExampleEn(ci.exampleEn() != null ? ci.exampleEn().trim() : "");
                c.setExampleVi(ci.exampleVi() != null ? ci.exampleVi().trim() : "");
                c.setCollocations(ci.collocations());
                c.setLevel(ci.level() != null && !ci.level().isBlank() ? ci.level() : savedDeck.getLevel());
                c.setBandTag("Personal");
                savedCards.add(cardRepository.save(c));
            }
        }

        return Map.of("deck", savedDeck, "cards", savedCards);
    }

    @DeleteMapping("/custom-decks/{deckId}")
    @Transactional
    public Map<String, Object> deleteCustomDeck(
            @AuthenticationPrincipal AppUser user,
            @PathVariable Long deckId
    ) {
        if (user == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        VocabDeckEntity deck = deckRepository.findById(deckId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bộ thẻ"));
        if (deck.isSystemDeck() || !Objects.equals(deck.getOwnerUserId(), user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa bộ thẻ này");
        }
        cardRepository.deleteByDeckId(deckId);
        deckRepository.delete(deck);
        return Map.of("success", true);
    }
}
