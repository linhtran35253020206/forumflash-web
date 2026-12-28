package com.forumflash.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_card_progress", uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_card", columnNames = {"userId", "cardKey"})
}, indexes = {
        @Index(name = "idx_ucp_user", columnList = "userId")
})
public class UserCardProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 80)
    private String cardKey;

    @Column(nullable = false, length = 20)
    private String status = "new"; // new | learning | review | mastered

    @Column(nullable = false)
    private double ease = 2.5;

    @Column(nullable = false)
    private int intervalDays = 0;

    @Column(nullable = false)
    private int repetitions = 0;

    @Column(nullable = false)
    private long nextReviewAt = 0L;

    @Column(nullable = false)
    private long lastReviewedAt = 0L;

    @Column(nullable = false)
    private boolean starred = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getCardKey() { return cardKey; }
    public void setCardKey(String cardKey) { this.cardKey = cardKey; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public double getEase() { return ease; }
    public void setEase(double ease) { this.ease = ease; }
    public int getIntervalDays() { return intervalDays; }
    public void setIntervalDays(int intervalDays) { this.intervalDays = intervalDays; }
    public int getRepetitions() { return repetitions; }
    public void setRepetitions(int repetitions) { this.repetitions = repetitions; }
    public long getNextReviewAt() { return nextReviewAt; }
    public void setNextReviewAt(long nextReviewAt) { this.nextReviewAt = nextReviewAt; }
    public long getLastReviewedAt() { return lastReviewedAt; }
    public void setLastReviewedAt(long lastReviewedAt) { this.lastReviewedAt = lastReviewedAt; }
    public boolean isStarred() { return starred; }
    public void setStarred(boolean starred) { this.starred = starred; }
}
