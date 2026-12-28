package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

@Entity
@Table(name = "pvp_questions")
public class PvpQuestionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String skill; // LISTENING | WRITING

    @Column(nullable = false, length = 20)
    private String questionType; // MCQ | FILL_BLANK

    @Nationalized
    @Column(nullable = false, length = 30)
    private String bandLevel; // "4.5-5.5", "6.0-6.5", "7.0-7.5", "8.0-9.0+"

    @Nationalized
    @Column(nullable = false, length = 400)
    private String promptVi;

    @Nationalized
    @Column(nullable = false, length = 900)
    private String questionText;

    @Nationalized
    @Column(length = 900)
    private String audioScript; // Spoken via TTS for LISTENING challenges

    @Nationalized
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String optionsJson; // JSON array of 4 choices for MCQ

    @Column(nullable = false)
    private int correctOptionIndex = -1; // 0..3 for MCQ, -1 for FILL_BLANK

    @Nationalized
    @Column(length = 400)
    private String acceptedAnswers; // Pipe-separated accepted answers for FILL_BLANK

    @Nationalized
    @Column(length = 300)
    private String hintVi;

    @Nationalized
    @Column(nullable = false, length = 900)
    private String explanationVi;

    @Column(nullable = false)
    private int timeLimitSec = 20;

    @Column(nullable = false)
    private int basePoints = 1000;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSkill() { return skill; }
    public void setSkill(String skill) { this.skill = skill; }
    public String getQuestionType() { return questionType; }
    public void setQuestionType(String questionType) { this.questionType = questionType; }
    public String getBandLevel() { return bandLevel; }
    public void setBandLevel(String bandLevel) { this.bandLevel = bandLevel; }
    public String getPromptVi() { return promptVi; }
    public void setPromptVi(String promptVi) { this.promptVi = promptVi; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public String getAudioScript() { return audioScript; }
    public void setAudioScript(String audioScript) { this.audioScript = audioScript; }
    public String getOptionsJson() { return optionsJson; }
    public void setOptionsJson(String optionsJson) { this.optionsJson = optionsJson; }
    public int getCorrectOptionIndex() { return correctOptionIndex; }
    public void setCorrectOptionIndex(int correctOptionIndex) { this.correctOptionIndex = correctOptionIndex; }
    public String getAcceptedAnswers() { return acceptedAnswers; }
    public void setAcceptedAnswers(String acceptedAnswers) { this.acceptedAnswers = acceptedAnswers; }
    public String getHintVi() { return hintVi; }
    public void setHintVi(String hintVi) { this.hintVi = hintVi; }
    public String getExplanationVi() { return explanationVi; }
    public void setExplanationVi(String explanationVi) { this.explanationVi = explanationVi; }
    public int getTimeLimitSec() { return timeLimitSec; }
    public void setTimeLimitSec(int timeLimitSec) { this.timeLimitSec = timeLimitSec; }
    public int getBasePoints() { return basePoints; }
    public void setBasePoints(int basePoints) { this.basePoints = basePoints; }
}
