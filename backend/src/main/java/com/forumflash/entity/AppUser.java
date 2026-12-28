package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

import java.time.LocalDateTime;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_elo", columnList = "eloRating DESC"),
        @Index(name = "idx_users_streak", columnList = "streak DESC"),
        @Index(name = "idx_users_xp", columnList = "xp DESC")
})
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Nationalized
    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @Nationalized
    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(nullable = false, length = 255)
    private String passwordHash;

    @Nationalized
    @Column(nullable = false, length = 120)
    private String fullName;

    @Nationalized
    @Column(nullable = false, length = 24)
    private String avatarEmoji = "🍡";

    @Column(nullable = false, length = 20)
    private String role = "USER"; // USER | ADMIN

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE"; // ACTIVE | LOCKED

    @Nationalized
    @Column(nullable = false, length = 30)
    private String currentBand = "0-3.5";

    @Nationalized
    @Column(nullable = false, length = 20)
    private String targetBand = "7.5";

    @Column(nullable = false, length = 10)
    private String cefrLevel = "A1";

    @Column(nullable = false)
    private int dailyGoalCards = 15;

    @Column(nullable = false)
    private boolean placementDone = false;

    @Column(nullable = false)
    private int xp = 50;

    @Column(nullable = false)
    private int streak = 1;

    @Column(nullable = false)
    private int bestStreak = 1;

    @Column(length = 20)
    private String lastStudyDate;

    @Column(nullable = false)
    private int seeds = 8;

    @Column(nullable = false)
    private int waterDrops = 6;

    @Column(nullable = false)
    private int mochiAffection = 3;

    @Column(nullable = false)
    private int eloRating = 1000;

    @Column(nullable = false)
    private int pvpWins = 0;

    @Column(nullable = false)
    private int pvpLosses = 0;

    @Column(nullable = false)
    private int pvpDraws = 0;

    @Column(nullable = false)
    private int totalWordsMastered = 0;

    @Nationalized
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String studyStateJson;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getAvatarEmoji() { return avatarEmoji; }
    public void setAvatarEmoji(String avatarEmoji) { this.avatarEmoji = avatarEmoji; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCurrentBand() { return currentBand; }
    public void setCurrentBand(String currentBand) { this.currentBand = currentBand; }
    public String getTargetBand() { return targetBand; }
    public void setTargetBand(String targetBand) { this.targetBand = targetBand; }
    public String getCefrLevel() { return cefrLevel; }
    public void setCefrLevel(String cefrLevel) { this.cefrLevel = cefrLevel; }
    public int getDailyGoalCards() { return dailyGoalCards; }
    public void setDailyGoalCards(int dailyGoalCards) { this.dailyGoalCards = dailyGoalCards; }
    public boolean isPlacementDone() { return placementDone; }
    public void setPlacementDone(boolean placementDone) { this.placementDone = placementDone; }
    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }
    public int getStreak() { return streak; }
    public void setStreak(int streak) { this.streak = streak; }
    public int getBestStreak() { return bestStreak; }
    public void setBestStreak(int bestStreak) { this.bestStreak = bestStreak; }
    public String getLastStudyDate() { return lastStudyDate; }
    public void setLastStudyDate(String lastStudyDate) { this.lastStudyDate = lastStudyDate; }
    public int getSeeds() { return seeds; }
    public void setSeeds(int seeds) { this.seeds = seeds; }
    public int getWaterDrops() { return waterDrops; }
    public void setWaterDrops(int waterDrops) { this.waterDrops = waterDrops; }
    public int getMochiAffection() { return mochiAffection; }
    public void setMochiAffection(int mochiAffection) { this.mochiAffection = mochiAffection; }
    public int getEloRating() { return eloRating; }
    public void setEloRating(int eloRating) { this.eloRating = eloRating; }
    public int getPvpWins() { return pvpWins; }
    public void setPvpWins(int pvpWins) { this.pvpWins = pvpWins; }
    public int getPvpLosses() { return pvpLosses; }
    public void setPvpLosses(int pvpLosses) { this.pvpLosses = pvpLosses; }
    public int getPvpDraws() { return pvpDraws; }
    public void setPvpDraws(int pvpDraws) { this.pvpDraws = pvpDraws; }
    public int getTotalWordsMastered() { return totalWordsMastered; }
    public void setTotalWordsMastered(int totalWordsMastered) { this.totalWordsMastered = totalWordsMastered; }
    public String getStudyStateJson() { return studyStateJson; }
    public void setStudyStateJson(String studyStateJson) { this.studyStateJson = studyStateJson; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
