package com.forumflash.repository;

import com.forumflash.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    Optional<AppUser> findByUsernameIgnoreCase(String username);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByUsernameIgnoreCase(String username);

    List<AppUser> findTop50ByStatusOrderByEloRatingDescPvpWinsDesc(String status);
    List<AppUser> findTop50ByStatusOrderByStreakDescBestStreakDescXpDesc(String status);
    List<AppUser> findTop50ByStatusOrderByXpDescTotalWordsMasteredDesc(String status);
}
