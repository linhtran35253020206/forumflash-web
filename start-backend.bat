@echo off
chcp 65001 >nul
title ForumFlash Backend (Java 17 + Spring Boot 3 + SQL Server)
cd /d "%~dp0backend"

where mvn >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    mvn spring-boot:run
    goto :eof
)

for /f "delims=" %%i in ('dir /b /s "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do (
    set "MVN_CMD=%%i"
)

if defined MVN_CMD (
    echo [ForumFlash] Using Maven at "%MVN_CMD%"
    call "%MVN_CMD%" spring-boot:run
) else (
    echo [ERROR] Khong tim thay Apache Maven. Vui long cai dat Maven hoac mo bang IntelliJ IDEA.
    pause
)
