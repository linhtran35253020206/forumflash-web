package com.forumflash.repository;

import com.forumflash.entity.PvpMatchEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PvpMatchRepository extends JpaRepository<PvpMatchEntity, Long> {
    Optional<PvpMatchEntity> findByRoomPin(String roomPin);
    Optional<PvpMatchEntity> findTopByStatusAndMatchmakingOpenTrueAndPlayer1IdNotOrderByCreatedAtAsc(String status, Long player1Id);
    List<PvpMatchEntity> findTop20ByPlayer1IdOrPlayer2IdOrderByCreatedAtDesc(Long player1Id, Long player2Id);
    List<PvpMatchEntity> findTop30ByOrderByCreatedAtDesc();
}
