package com.forumflash.repository;

import com.forumflash.entity.RoadmapStage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoadmapStageRepository extends JpaRepository<RoadmapStage, Long> {
    List<RoadmapStage> findAllByOrderByStageOrderAsc();
    Optional<RoadmapStage> findByCode(String code);
}
