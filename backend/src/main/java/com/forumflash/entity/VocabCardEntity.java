package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

@Entity
@Table(name = "vocab_cards", indexes = {
        @Index(name = "idx_vocab_cards_deck", columnList = "deckId")
})
public class VocabCardEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long deckId;

    @Nationalized
    @Column(nullable = false, length = 140)
    private String word;

    @Nationalized
    @Column(nullable = false, length = 30)
    private String pos;

    @Nationalized
    @Column(nullable = false, length = 140)
    private String ipa;

    @Nationalized
    @Column(nullable = false, length = 500)
    private String meaningVi;

    @Nationalized
    @Column(nullable = false, length = 500)
    private String meaningEn;

    @Nationalized
    @Column(nullable = false, length = 700)
    private String exampleEn;

    @Nationalized
    @Column(nullable = false, length = 700)
    private String exampleVi;

    @Nationalized
    @Column(length = 500)
    private String collocations; // Pipe-separated: "a | b | c"

    @Nationalized
    @Column(length = 400)
    private String paraphraseChain; // e.g. "reduce -> alleviate -> mitigate (Band 8.0+)"

    @Column(nullable = false, length = 10)
    private String level; // A1..C2

    @Nationalized
    @Column(length = 30)
    private String bandTag; // e.g. "IELTS 7.5+"

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getDeckId() { return deckId; }
    public void setDeckId(Long deckId) { this.deckId = deckId; }
    public String getWord() { return word; }
    public void setWord(String word) { this.word = word; }
    public String getPos() { return pos; }
    public void setPos(String pos) { this.pos = pos; }
    public String getIpa() { return ipa; }
    public void setIpa(String ipa) { this.ipa = ipa; }
    public String getMeaningVi() { return meaningVi; }
    public void setMeaningVi(String meaningVi) { this.meaningVi = meaningVi; }
    public String getMeaningEn() { return meaningEn; }
    public void setMeaningEn(String meaningEn) { this.meaningEn = meaningEn; }
    public String getExampleEn() { return exampleEn; }
    public void setExampleEn(String exampleEn) { this.exampleEn = exampleEn; }
    public String getExampleVi() { return exampleVi; }
    public void setExampleVi(String exampleVi) { this.exampleVi = exampleVi; }
    public String getCollocations() { return collocations; }
    public void setCollocations(String collocations) { this.collocations = collocations; }
    public String getParaphraseChain() { return paraphraseChain; }
    public void setParaphraseChain(String paraphraseChain) { this.paraphraseChain = paraphraseChain; }
    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }
    public String getBandTag() { return bandTag; }
    public void setBandTag(String bandTag) { this.bandTag = bandTag; }
}
