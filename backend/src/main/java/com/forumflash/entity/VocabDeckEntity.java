package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

@Entity
@Table(name = "vocab_decks")
public class VocabDeckEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String slug;

    @Column
    private Long stageId;

    @Nationalized
    @Column(nullable = false, length = 30)
    private String bandRange; // "0-3.5" .. "9.0+"

    @Column(nullable = false, length = 10)
    private String level; // A1..C2

    @Nationalized
    @Column(nullable = false, length = 80)
    private String category;

    @Nationalized
    @Column(nullable = false, length = 200)
    private String titleVi;

    @Nationalized
    @Column(nullable = false, length = 200)
    private String titleEn;

    @Nationalized
    @Column(nullable = false, length = 500)
    private String descriptionVi;

    @Nationalized
    @Column(nullable = false, length = 500)
    private String descriptionEn;

    @Column(nullable = false, length = 24)
    private String color = "emerald";

    @Column(nullable = false)
    private boolean systemDeck = true;

    @Column
    private Long ownerUserId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public Long getStageId() { return stageId; }
    public void setStageId(Long stageId) { this.stageId = stageId; }
    public String getBandRange() { return bandRange; }
    public void setBandRange(String bandRange) { this.bandRange = bandRange; }
    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitleVi() { return titleVi; }
    public void setTitleVi(String titleVi) { this.titleVi = titleVi; }
    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String titleEn) { this.titleEn = titleEn; }
    public String getDescriptionVi() { return descriptionVi; }
    public void setDescriptionVi(String descriptionVi) { this.descriptionVi = descriptionVi; }
    public String getDescriptionEn() { return descriptionEn; }
    public void setDescriptionEn(String descriptionEn) { this.descriptionEn = descriptionEn; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public boolean isSystemDeck() { return systemDeck; }
    public void setSystemDeck(boolean systemDeck) { this.systemDeck = systemDeck; }
    public Long getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
}
