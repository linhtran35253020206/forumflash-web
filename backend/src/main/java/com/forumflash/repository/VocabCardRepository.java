package com.forumflash.repository;

import com.forumflash.entity.VocabCardEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VocabCardRepository extends JpaRepository<VocabCardEntity, Long> {
    List<VocabCardEntity> findByDeckIdOrderByIdAsc(Long deckId);
    List<VocabCardEntity> findByDeckIdInOrderByIdAsc(List<Long> deckIds);
    void deleteByDeckId(Long deckId);
}
