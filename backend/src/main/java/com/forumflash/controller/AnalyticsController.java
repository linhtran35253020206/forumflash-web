package com.forumflash.controller;

import com.forumflash.entity.AppUser;
import com.forumflash.entity.SiteVisitEntity;
import com.forumflash.repository.SiteVisitRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final SiteVisitRepository visitRepository;

    public AnalyticsController(SiteVisitRepository visitRepository) {
        this.visitRepository = visitRepository;
    }

    public record HeartbeatRequest(
            String sessionId,
            String visitorId,
            String pagePath,
            Boolean isNewPageview,
            String deviceType,
            String browser,
            String referrer
    ) {}

    @PostMapping("/heartbeat")
    public Map<String, Object> heartbeat(
            @AuthenticationPrincipal AppUser user,
            @RequestBody HeartbeatRequest req
    ) {
        if (req.sessionId() == null || req.sessionId().isBlank()) {
            return Map.of("ok", false);
        }
        String sid = req.sessionId().trim();
        String vid = (req.visitorId() != null && !req.visitorId().isBlank()) ? req.visitorId().trim() : sid;
        String page = (req.pagePath() != null && !req.pagePath().isBlank()) ? req.pagePath().trim() : "roadmap";
        boolean newPv = Boolean.TRUE.equals(req.isNewPageview());

        SiteVisitEntity visit = visitRepository.findBySessionId(sid).orElseGet(() -> {
            SiteVisitEntity v = new SiteVisitEntity();
            v.setSessionId(sid);
            v.setVisitorId(vid);
            v.setEntryPage(page);
            v.setCurrentPage(page);
            v.setPageviewsCount(0);
            v.setDeviceType(req.deviceType() != null ? req.deviceType() : "Desktop");
            v.setBrowser(req.browser() != null ? req.browser() : "Chrome");
            v.setReferrer(req.referrer());
            v.setVisitDate(LocalDate.now());
            v.setStartedAt(LocalDateTime.now());
            return v;
        });

        visit.setCurrentPage(page);
        visit.setLastActiveAt(LocalDateTime.now());
        if (newPv || visit.getPageviewsCount() == 0) {
            visit.setPageviewsCount(visit.getPageviewsCount() + 1);
        }
        if (user != null) {
            visit.setUserId(user.getId());
            visit.setUserLabel(user.getFullName() + " (@" + user.getUsername() + ")");
        }
        visitRepository.save(visit);
        return Map.of("ok", true);
    }
}
