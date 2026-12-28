@echo off
chcp 65001 >nul
echo ===============================================================
echo   KHOI DONG HE THONG FORUMFLASH IELTS (0 - 9.0+) FULL-STACK
echo   - Backend : Java 17 + Spring Boot 3 + SQL Server (Port 8080)
echo   - Frontend: React 19 + Vite + TailwindCSS       (Port 5173)
echo ===============================================================

start "ForumFlash Java Backend (:8080)" cmd /k "%~dp0start-backend.bat"
timeout /t 4 /nobreak >nul
start "ForumFlash React Frontend (:5173)" cmd /k "%~dp0start-frontend.bat"
timeout /t 3 /nobreak >nul
start http://localhost:5173
