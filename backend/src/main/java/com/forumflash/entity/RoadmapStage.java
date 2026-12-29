package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

@Entity
@Table(name = "roadmap_stages")
public class RoadmapStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String code;

    @Column(nullable = false)
    private int stageOrder;

    @Nationalized
    @Column(nullable = false, length = 40)
    private String bandRange; // "0-3.5", "3.5-4.5", "4.5-5.5", "6.0-6.5", "7.0-7.5", "8.0-8.5", "9.0+"

    @Column(nullable = false, length = 16)
    private String cefrMapping; // A1, A2, B1, B2, C1, C1+, C2

    @Nationalized
    @Column(nullable = false, length = 200)
    private String titleVi;

    @Nationalized
    @Column(nullable = false, length = 200)
    private String titleEn;

    @Nationalized
    @Column(nullable = false, length = 400)
    private String descriptionVi;

    @Nationalized
    @Column(nullable = false, length = 400)
    private String descriptionEn;

    @Nationalized
    @Column(name = "strategy_tip_vi", columnDefinition = "NVARCHAR(MAX)")
    private String strategyTipVi;

    @Nationalized
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String milestonesVi; // Pipe-separated milestones

    @Column(nullable = false, length = 80)
    private String accentGradient = "from-emerald-500 to-teal-600";

    @Column(nullable = false)
    private int targetWordCount = 300;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public int getStageOrder() { return stageOrder; }
    public void setStageOrder(int stageOrder) { this.stageOrder = stageOrder; }
    public String getBandRange() { return bandRange; }
    public void setBandRange(String bandRange) { this.bandRange = bandRange; }
    public String getCefrMapping() { return cefrMapping; }
    public void setCefrMapping(String cefrMapping) { this.cefrMapping = cefrMapping; }
    public String getTitleVi() { return titleVi; }
    public void setTitleVi(String titleVi) { this.titleVi = titleVi; }
    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String titleEn) { this.titleEn = titleEn; }
    public String getDescriptionVi() { return descriptionVi; }
    public void setDescriptionVi(String descriptionVi) { this.descriptionVi = descriptionVi; }
    public String getDescriptionEn() { return descriptionEn; }
    public void setDescriptionEn(String descriptionEn) { this.descriptionEn = descriptionEn; }
    public String getStrategyTipVi() { return strategyTipVi; }
    public void setStrategyTipVi(String strategyTipVi) { this.strategyTipVi = strategyTipVi; }
    public String getMilestonesVi() { return milestonesVi; }
    public void setMilestonesVi(String milestonesVi) { this.milestonesVi = milestonesVi; }
    public String getAccentGradient() { return accentGradient; }
    public void setAccentGradient(String accentGradient) { this.accentGradient = accentGradient; }
    public int getTargetWordCount() { return targetWordCount; }
    public void setTargetWordCount(int targetWordCount) { this.targetWordCount = targetWordCount; }
}
