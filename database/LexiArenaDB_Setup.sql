/* ============================================================================
   LEXIARENA IELTS (0 TO 9.0+) - LOCAL DATABASE INITIALIZATION TEMPLATE
   Backend: Java 17 + Spring Boot 3.4 (JPA / Hibernate 6 auto-migrates tables)
   Note: Set DB_URL, DB_USERNAME, DB_PASSWORD, ADMIN_EMAIL, and ADMIN_PASSWORD
         via environment variables before starting in production.
   ============================================================================ */

IF DB_ID(N'LexiArenaDB') IS NULL
BEGIN
    CREATE DATABASE [LexiArenaDB];
END
GO

USE [LexiArenaDB];
GO

/* Hibernate (`spring.jpa.hibernate.ddl-auto=update`) automatically manages:
   - users
   - password_reset_tokens
   - roadmap_stages
   - vocab_decks
   - vocab_cards
   - user_card_progress
   - pvp_questions
   - pvp_matches
   - site_visits
*/
