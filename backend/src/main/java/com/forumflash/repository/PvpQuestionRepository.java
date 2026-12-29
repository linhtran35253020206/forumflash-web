package com.forumflash.repository;

import com.forumflash.entity.PvpQuestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PvpQuestionRepository extends JpaRepository<PvpQuestionEntity, Long> {
    List<PvpQuestionEntity> findBySkillIgnoreCase(String skill);
    List<PvpQuestionEntity> findByDeckCodeIgnoreCaseOrderByIdAsc(String deckCode);
    List<PvpQuestionEntity> findByStageOrderOrderByIdAsc(int stageOrder);
}
