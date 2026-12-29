package com.forumflash.controller;

import com.forumflash.entity.AppUser;
import com.forumflash.repository.AppUserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final AppUserRepository userRepository;

    public LeaderboardController(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public record LeaderboardEntryDto(
            int rank,
            Long userId,
            String username,
            String fullName,
            String avatarEmoji,
            String currentBand,
            String targetBand,
            int eloRating,
            String rankTier,
            int pvpWins,
            int pvpLosses,
            int streak,
            int bestStreak,
            int xp,
            int totalWordsMastered
    ) {}

    @GetMapping
    public Map<String, Object> getLeaderboards() {
        List<AppUser> pvpUsers = userRepository.findTop50ByStatusOrderByEloRatingDescPvpWinsDesc("ACTIVE");
        List<AppUser> streakUsers = userRepository.findTop50ByStatusOrderByStreakDescBestStreakDescXpDesc("ACTIVE");
        List<AppUser> xpUsers = userRepository.findTop50ByStatusOrderByXpDescTotalWordsMasteredDesc("ACTIVE");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("pvp", mapEntries(pvpUsers));
        res.put("streak", mapEntries(streakUsers));
        res.put("xp", mapEntries(xpUsers));
        return res;
    }

    private List<LeaderboardEntryDto> mapEntries(List<AppUser> users) {
        List<AppUser> learners = users.stream()
                .filter(u -> !"ADMIN".equalsIgnoreCase(u.getRole()))
                .toList();
        return java.util.stream.IntStream.range(0, learners.size())
                .mapToObj(idx -> {
                    AppUser u = learners.get(idx);
                    return new LeaderboardEntryDto(
                            idx + 1,
                            u.getId(),
                            u.getUsername(),
                            u.getFullName(),
                            u.getAvatarEmoji(),
                            u.getCurrentBand(),
                            u.getTargetBand(),
                            u.getEloRating(),
                            computeTier(u.getEloRating()),
                            u.getPvpWins(),
                            u.getPvpLosses(),
                            u.getStreak(),
                            u.getBestStreak(),
                            u.getXp(),
                            u.getTotalWordsMastered()
                    );
                })
                .toList();
    }

    private String computeTier(int elo) {
        if (elo >= 1700) return "Challenger 9.0";
        if (elo >= 1500) return "Grandmaster";
        if (elo >= 1350) return "Diamond";
        if (elo >= 1180) return "Gold";
        if (elo >= 1020) return "Silver";
        return "Bronze";
    }
}
