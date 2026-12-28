/* ============================================================================
   FORUMFLASH IELTS (0 TO 9.0+) - MICROSOFT SQL SERVER INITIALIZATION SCRIPT
   Backend: Java 17 + Spring Boot 3.4 (JPA / Hibernate 6 auto-migrates tables)
   Server:  localhost:1433 | Database: ForumFlashDB
   ============================================================================ */

IF DB_ID(N'ForumFlashDB') IS NULL
BEGIN
    CREATE DATABASE [ForumFlashDB];
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'forumflash_app')
BEGIN
    CREATE LOGIN [forumflash_app]
        WITH PASSWORD = N'ForumFlash@2026!',
             CHECK_POLICY = OFF,
             CHECK_EXPIRATION = OFF;
END
GO

USE [ForumFlashDB];
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'forumflash_app')
BEGIN
    CREATE USER [forumflash_app] FOR LOGIN [forumflash_app];
END
ALTER ROLE [db_owner] ADD MEMBER [forumflash_app];
GO

/* Note:
   When Spring Boot starts (`spring.jpa.hibernate.ddl-auto=update`), Hibernate
   automatically creates/updates the Unicode NVARCHAR tables:
     1. dbo.users                  (Accounts, Roles USER/ADMIN, Band, XP, Streak, ELO)
     2. dbo.password_reset_tokens  (6-digit OTP Forgot Password flow)
     3. dbo.roadmap_stages         (7-stage Huy Forum IELTS 0 -> 9.0+ Roadmap)
     4. dbo.vocab_decks            (14+ System IELTS Decks & Personal User Decks)
     5. dbo.vocab_cards            (112+ Flashcards with IPA, Collocations & Paraphrase Chains)
     6. dbo.user_card_progress     (Per-user Spaced Repetition SRS mastery synced to SQL Server)
     7. dbo.pvp_questions          (Kahoot-style PvP 1v1 Listening & Writing MCQ + Fill-in-Blank)
     8. dbo.pvp_matches            (Live 1v1 Room PIN / Matchmaking / AI Rival matches & ELO deltas)
   And `DatabaseSeeder` automatically populates initial Admin, Demo Learners,
   Roadmap Stages, Vocabulary Decks/Cards, and PvP Questions on first boot.
*/
