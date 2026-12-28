package com.forumflash.repository;

import com.forumflash.entity.UserCardProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserCardProgressRepository extends JpaRepository<UserCardProgress, Long> {
    List<UserCardProgress> findByUserId(Long userId);
    Optional<UserCardProgress> findByUserIdAndCardKey(Long userId, String cardKey);
    long countByUserIdAndStatus(Long userId, String status);
}
