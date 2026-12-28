package com.forumflash.config;

import com.forumflash.config.CurriculumSeedData.CardSeed;
import com.forumflash.config.CurriculumSeedData.DeckSeed;
import com.forumflash.entity.*;
import com.forumflash.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    private final AppUserRepository userRepository;
    private final RoadmapStageRepository stageRepository;
    private final VocabDeckRepository deckRepository;
    private final VocabCardRepository cardRepository;
    private final PvpQuestionRepository pvpQuestionRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(
            AppUserRepository userRepository,
            RoadmapStageRepository stageRepository,
            VocabDeckRepository deckRepository,
            VocabCardRepository cardRepository,
            PvpQuestionRepository pvpQuestionRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.stageRepository = stageRepository;
        this.deckRepository = deckRepository;
        this.cardRepository = cardRepository;
        this.pvpQuestionRepository = pvpQuestionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        Map<String, Long> stageIds = seedRoadmapStages();
        seedVocabulary(stageIds);
        seedPvpQuestions();
    }

    private void seedUsers() {
        if (!userRepository.existsByUsernameIgnoreCase("admin")) {
            AppUser admin = createUser(
                    "admin", "admin@forumflash.vn", "Admin@123",
                    "Quản trị viên ForumFlash", "👑", "ADMIN",
                    "9.0+", "9.0", "C2",
                    12850, 90, 90, 1850, 52, 6, 112
            );
            userRepository.save(admin);
            log.info("Seeded default ADMIN account: admin@forumflash.vn / Admin@123");
        }

        if (userRepository.count() <= 1) {
            userRepository.saveAll(List.of(
                    createUser("hocvien", "hocvien@forumflash.vn", "User@123",
                            "Học viên Mochi", "🍡", "USER",
                            "6.0-6.5", "7.5", "B2",
                            2450, 9, 14, 1210, 11, 5, 38),
                    createUser("hoangnam_90", "hoangnam@forumflash.vn", "User@123",
                            "Nguyễn Hoàng Nam (9.0 Target)", "🦅", "USER",
                            "9.0+", "9.0", "C2",
                            11420, 68, 68, 1785, 48, 7, 108),
                    createUser("minhanh_ueh", "minhanh@ueh.edu.vn", "User@123",
                            "Trần Minh Anh", "🦉", "USER",
                            "8.0-8.5", "8.5", "C1",
                            8940, 45, 45, 1645, 36, 9, 94),
                    createUser("thaole_writing", "thaole@ueh.edu.vn", "User@123",
                            "Lê Phương Thảo", "🦊", "USER",
                            "7.0-7.5", "8.0", "C1",
                            6320, 31, 35, 1495, 25, 10, 76),
                    createUser("giakhang_listen", "giakhang@gmail.com", "User@123",
                            "Phạm Gia Khang", "🐼", "USER",
                            "7.0-7.5", "8.0", "C1",
                            5180, 22, 24, 1420, 19, 8, 64),
                    createUser("linhchi_study", "linhchi@gmail.com", "User@123",
                            "Đặng Linh Chi", "🌱", "USER",
                            "6.0-6.5", "7.5", "B2",
                            4120, 34, 34, 1310, 15, 9, 52),
                    createUser("quocbao_starter", "quocbao@gmail.com", "User@123",
                            "Võ Quốc Bảo", "🚀", "USER",
                            "4.5-5.5", "7.0", "B1",
                            1890, 14, 14, 1135, 8, 6, 29)
            ));
            log.info("Seeded vibrant IELTS learner accounts for Leaderboards.");
        }
    }

    private AppUser createUser(
            String username, String email, String rawPass, String fullName, String emoji, String role,
            String currentBand, String targetBand, String cefr,
            int xp, int streak, int bestStreak, int elo, int wins, int losses, int wordsMastered
    ) {
        AppUser u = new AppUser();
        u.setUsername(username);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setFullName(fullName);
        u.setAvatarEmoji(emoji);
        u.setRole(role);
        u.setStatus("ACTIVE");
        u.setCurrentBand(currentBand);
        u.setTargetBand(targetBand);
        u.setCefrLevel(cefr);
        u.setXp(xp);
        u.setStreak(streak);
        u.setBestStreak(bestStreak);
        u.setLastStudyDate(LocalDate.now().toString());
        u.setSeeds(15);
        u.setWaterDrops(12);
        u.setEloRating(elo);
        u.setPvpWins(wins);
        u.setPvpLosses(losses);
        u.setTotalWordsMastered(wordsMastered);
        u.setPlacementDone(true);
        return u;
    }

    private Map<String, Long> seedRoadmapStages() {
        if (stageRepository.count() == 0) {
            stageRepository.saveAll(CurriculumSeedData.buildStages());
            log.info("Seeded 7 Huy Forum IELTS 0 -> 9.0+ Roadmap Stages.");
        }
        Map<String, Long> map = new HashMap<>();
        for (RoadmapStage s : stageRepository.findAll()) {
            map.put(s.getCode(), s.getId());
        }
        return map;
    }

    private void seedVocabulary(Map<String, Long> stageIds) {
        if (deckRepository.count() > 0) return;

        List<DeckSeed> deckSeeds = CurriculumSeedData.buildDecks();
        int totalCards = 0;
        for (DeckSeed ds : deckSeeds) {
            VocabDeckEntity deck = new VocabDeckEntity();
            deck.setSlug(ds.slug());
            deck.setStageId(stageIds.get(ds.stageCode()));
            deck.setBandRange(ds.bandRange());
            deck.setLevel(ds.level());
            deck.setCategory(ds.category());
            deck.setTitleVi(ds.titleVi());
            deck.setTitleEn(ds.titleEn());
            deck.setDescriptionVi(ds.descVi());
            deck.setDescriptionEn(ds.descEn());
            deck.setColor(ds.color());
            deck.setSystemDeck(true);
            VocabDeckEntity savedDeck = deckRepository.save(deck);

            for (CardSeed cs : ds.cards()) {
                VocabCardEntity card = new VocabCardEntity();
                card.setDeckId(savedDeck.getId());
                card.setWord(cs.word());
                card.setPos(cs.pos());
                card.setIpa(cs.ipa());
                card.setMeaningVi(cs.meaningVi());
                card.setMeaningEn(cs.meaningEn());
                card.setExampleEn(cs.exampleEn());
                card.setExampleVi(cs.exampleVi());
                card.setCollocations(cs.collocations());
                card.setParaphraseChain(cs.paraphraseChain());
                card.setLevel(cs.level());
                card.setBandTag(cs.bandTag());
                cardRepository.save(card);
                totalCards++;
            }
        }
        log.info("Seeded {} ForumFlash IELTS Decks and {} Academic Cards into SQL Server.", deckSeeds.size(), totalCards);
    }

    private void seedPvpQuestions() {
        if (pvpQuestionRepository.count() == 0) {
            List<PvpQuestionEntity> questions = PvpSeedData.buildQuestions();
            pvpQuestionRepository.saveAll(questions);
            log.info("Seeded {} Kahoot-style PvP 1v1 Listening & Writing Questions.", questions.size());
        }
    }
}
