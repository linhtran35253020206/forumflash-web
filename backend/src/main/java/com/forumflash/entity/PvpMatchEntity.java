package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

import java.time.LocalDateTime;

@Entity
@Table(name = "pvp_matches", indexes = {
        @Index(name = "idx_pvp_room_pin", columnList = "roomPin"),
        @Index(name = "idx_pvp_status", columnList = "status")
})
public class PvpMatchEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 16)
    private String roomPin;

    @Column(nullable = false, length = 20)
    private String status = "WAITING"; // WAITING | IN_PROGRESS | FINISHED | CANCELLED

    @Column(nullable = false, length = 32)
    private String mode = "MIXED"; // MIXED | VOCABULARY | GRAMMAR | LISTENING | WRITING

    @Nationalized
    @Column(nullable = false, length = 64)
    private String bandFilter = "ALL";

    @Column(length = 64)
    private String deckCode;

    @Nationalized
    @Column(length = 180)
    private String deckTitle;

    @Column(nullable = false)
    private int totalRounds = 6;

    @Column(nullable = false)
    private boolean matchmakingOpen = false;

    @Column(nullable = false)
    private Long player1Id;

    @Nationalized
    @Column(nullable = false, length = 120)
    private String player1Name;

    @Nationalized
    @Column(nullable = false, length = 24)
    private String player1Avatar = "OWL";

    @Column(nullable = false)
    private int player1EloBefore = 1000;

    @Column
    private Long player2Id; // null while WAITING, 0L if vsBot

    @Column(nullable = false)
    private boolean vsBot = false;

    @Nationalized
    @Column(length = 120)
    private String player2Name;

    @Nationalized
    @Column(length = 24)
    private String player2Avatar = "BOT";

    @Column(nullable = false)
    private int player2EloBefore = 1000;

    @Column(nullable = false)
    private int player1Score = 0;

    @Column(nullable = false)
    private int player2Score = 0;

    @Column(nullable = false)
    private int player1Correct = 0;

    @Column(nullable = false)
    private int player2Correct = 0;

    @Column(nullable = false)
    private int player1EloDelta = 0;

    @Column(nullable = false)
    private int player2EloDelta = 0;

    @Column
    private Long winnerUserId;

    @Nationalized
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String questionsSnapshotJson;

    @Nationalized
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String roundsStateJson;

    @Column
    private LocalDateTime startedAt;

    @Column
    private LocalDateTime finishedAt;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRoomPin() { return roomPin; }
    public void setRoomPin(String roomPin) { this.roomPin = roomPin; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }
    public String getBandFilter() { return bandFilter; }
    public void setBandFilter(String bandFilter) { this.bandFilter = bandFilter; }
    public String getDeckCode() { return deckCode; }
    public void setDeckCode(String deckCode) { this.deckCode = deckCode; }
    public String getDeckTitle() { return deckTitle; }
    public void setDeckTitle(String deckTitle) { this.deckTitle = deckTitle; }
    public int getTotalRounds() { return totalRounds; }
    public void setTotalRounds(int totalRounds) { this.totalRounds = totalRounds; }
    public boolean isMatchmakingOpen() { return matchmakingOpen; }
    public void setMatchmakingOpen(boolean matchmakingOpen) { this.matchmakingOpen = matchmakingOpen; }
    public Long getPlayer1Id() { return player1Id; }
    public void setPlayer1Id(Long player1Id) { this.player1Id = player1Id; }
    public String getPlayer1Name() { return player1Name; }
    public void setPlayer1Name(String player1Name) { this.player1Name = player1Name; }
    public String getPlayer1Avatar() { return player1Avatar; }
    public void setPlayer1Avatar(String player1Avatar) { this.player1Avatar = player1Avatar; }
    public int getPlayer1EloBefore() { return player1EloBefore; }
    public void setPlayer1EloBefore(int player1EloBefore) { this.player1EloBefore = player1EloBefore; }
    public Long getPlayer2Id() { return player2Id; }
    public void setPlayer2Id(Long player2Id) { this.player2Id = player2Id; }
    public boolean isVsBot() { return vsBot; }
    public void setVsBot(boolean vsBot) { this.vsBot = vsBot; }
    public String getPlayer2Name() { return player2Name; }
    public void setPlayer2Name(String player2Name) { this.player2Name = player2Name; }
    public String getPlayer2Avatar() { return player2Avatar; }
    public void setPlayer2Avatar(String player2Avatar) { this.player2Avatar = player2Avatar; }
    public int getPlayer2EloBefore() { return player2EloBefore; }
    public void setPlayer2EloBefore(int player2EloBefore) { this.player2EloBefore = player2EloBefore; }
    public int getPlayer1Score() { return player1Score; }
    public void setPlayer1Score(int player1Score) { this.player1Score = player1Score; }
    public int getPlayer2Score() { return player2Score; }
    public void setPlayer2Score(int player2Score) { this.player2Score = player2Score; }
    public int getPlayer1Correct() { return player1Correct; }
    public void setPlayer1Correct(int player1Correct) { this.player1Correct = player1Correct; }
    public int getPlayer2Correct() { return player2Correct; }
    public void setPlayer2Correct(int player2Correct) { this.player2Correct = player2Correct; }
    public int getPlayer1EloDelta() { return player1EloDelta; }
    public void setPlayer1EloDelta(int player1EloDelta) { this.player1EloDelta = player1EloDelta; }
    public int getPlayer2EloDelta() { return player2EloDelta; }
    public void setPlayer2EloDelta(int player2EloDelta) { this.player2EloDelta = player2EloDelta; }
    public Long getWinnerUserId() { return winnerUserId; }
    public void setWinnerUserId(Long winnerUserId) { this.winnerUserId = winnerUserId; }
    public String getQuestionsSnapshotJson() { return questionsSnapshotJson; }
    public void setQuestionsSnapshotJson(String questionsSnapshotJson) { this.questionsSnapshotJson = questionsSnapshotJson; }
    public String getRoundsStateJson() { return roundsStateJson; }
    public void setRoundsStateJson(String roundsStateJson) { this.roundsStateJson = roundsStateJson; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }
    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
