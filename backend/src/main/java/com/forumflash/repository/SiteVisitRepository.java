package com.forumflash.repository;

import com.forumflash.entity.SiteVisitEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SiteVisitRepository extends JpaRepository<SiteVisitEntity, Long> {
    Optional<SiteVisitEntity> findBySessionId(String sessionId);
    List<SiteVisitEntity> findTop500ByOrderByLastActiveAtDesc();
}
