package com.forumflash.controller;

import com.forumflash.repository.AppUserRepository;
import com.forumflash.repository.VocabCardRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final AppUserRepository userRepository;
    private final VocabCardRepository cardRepository;

    public HealthController(AppUserRepository userRepository, VocabCardRepository cardRepository) {
        this.userRepository = userRepository;
        this.cardRepository = cardRepository;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "database", "LexiArena Cloud / SQL Database",
                "usersCount", userRepository.count(),
                "cardsCount", cardRepository.count(),
                "serverTime", LocalDateTime.now().toString()
        );
    }
}
