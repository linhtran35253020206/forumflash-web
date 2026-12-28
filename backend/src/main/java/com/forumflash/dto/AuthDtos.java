package com.forumflash.dto;

import com.forumflash.entity.AppUser;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 50) String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank String fullName,
            String targetBand,
            String avatarEmoji
    ) {}

    public record LoginRequest(
            @NotBlank String identifier, // email or username
            @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank @Email String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank @Email String email,
            @NotBlank String otpCode,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    public record UpdateProfileRequest(
            String fullName,
            String avatarEmoji,
            String currentBand,
            String targetBand,
            String cefrLevel,
            Integer dailyGoalCards,
            Boolean placementDone
    ) {}

    public record SyncStudyStateRequest(
            Integer xp,
            Integer streak,
            Integer bestStreak,
            String lastStudyDate,
            Integer seeds,
            Integer waterDrops,
            Integer mochiAffection,
            Integer totalWordsMastered,
            String cefrLevel,
            String currentBand,
            Boolean placementDone,
            String studyStateJson
    ) {}

    public record UserDto(
            Long id,
            String username,
            String email,
            String fullName,
            String avatarEmoji,
            String role,
            String status,
            String currentBand,
            String targetBand,
            String cefrLevel,
            int dailyGoalCards,
            boolean placementDone,
            int xp,
            int streak,
            int bestStreak,
            String lastStudyDate,
            int seeds,
            int waterDrops,
            int mochiAffection,
            int eloRating,
            int pvpWins,
            int pvpLosses,
            int pvpDraws,
            int totalWordsMastered,
            String studyStateJson,
            String createdAt
    ) {
        public static UserDto from(AppUser u) {
            return new UserDto(
                    u.getId(),
                    u.getUsername(),
                    u.getEmail(),
                    u.getFullName(),
                    u.getAvatarEmoji(),
                    u.getRole(),
                    u.getStatus(),
                    u.getCurrentBand(),
                    u.getTargetBand(),
                    u.getCefrLevel(),
                    u.getDailyGoalCards(),
                    u.isPlacementDone(),
                    u.getXp(),
                    u.getStreak(),
                    u.getBestStreak(),
                    u.getLastStudyDate(),
                    u.getSeeds(),
                    u.getWaterDrops(),
                    u.getMochiAffection(),
                    u.getEloRating(),
                    u.getPvpWins(),
                    u.getPvpLosses(),
                    u.getPvpDraws(),
                    u.getTotalWordsMastered(),
                    u.getStudyStateJson(),
                    u.getCreatedAt() != null ? u.getCreatedAt().toString() : null
            );
        }
    }

    public record AuthResponse(
            String token,
            UserDto user
    ) {}
}
