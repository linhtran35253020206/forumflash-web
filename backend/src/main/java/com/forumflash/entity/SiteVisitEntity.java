package com.forumflash.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "site_visits")
public class SiteVisitEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String sessionId;

    @Column(nullable = false, length = 64)
    private String visitorId;

    private Long userId;

    @Nationalized
    @Column(nullable = false, length = 120)
    private String userLabel = "Khách truy cập";

    @Column(nullable = false, length = 120)
    private String currentPage = "roadmap";

    @Column(nullable = false, length = 120)
    private String entryPage = "roadmap";

    @Column(nullable = false)
    private int pageviewsCount = 1;

    @Column(nullable = false, length = 24)
    private String deviceType = "Desktop";

    @Column(nullable = false, length = 48)
    private String browser = "Chrome";

    @Column(length = 255)
    private String referrer;

    @Column(nullable = false)
    private LocalDate visitDate = LocalDate.now();

    @Column(nullable = false)
    private LocalDateTime startedAt = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime lastActiveAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getVisitorId() { return visitorId; }
    public void setVisitorId(String visitorId) { this.visitorId = visitorId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserLabel() { return userLabel; }
    public void setUserLabel(String userLabel) { this.userLabel = userLabel; }
    public String getCurrentPage() { return currentPage; }
    public void setCurrentPage(String currentPage) { this.currentPage = currentPage; }
    public String getEntryPage() { return entryPage; }
    public void setEntryPage(String entryPage) { this.entryPage = entryPage; }
    public int getPageviewsCount() { return pageviewsCount; }
    public void setPageviewsCount(int pageviewsCount) { this.pageviewsCount = pageviewsCount; }
    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }
    public String getBrowser() { return browser; }
    public void setBrowser(String browser) { this.browser = browser; }
    public String getReferrer() { return referrer; }
    public void setReferrer(String referrer) { this.referrer = referrer; }
    public LocalDate getVisitDate() { return visitDate; }
    public void setVisitDate(LocalDate visitDate) { this.visitDate = visitDate; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }
    public LocalDateTime getLastActiveAt() { return lastActiveAt; }
    public void setLastActiveAt(LocalDateTime lastActiveAt) { this.lastActiveAt = lastActiveAt; }
}
