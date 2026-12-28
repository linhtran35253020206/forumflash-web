package com.forumflash.repository;

import com.forumflash.entity.VocabDeckEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VocabDeckRepository extends JpaRepository<VocabDeckEntity, Long> {
    List<VocabDeckEntity> findBySystemDeckTrueOrderByIdAsc();
    List<VocabDeckEntity> findByOwnerUserIdOrderByIdDesc(Long ownerUserId);
    Optional<VocabDeckEntity> findBySlug(String slug);
}
