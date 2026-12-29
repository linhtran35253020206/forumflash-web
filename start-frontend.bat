@echo off
chcp 65001 >nul
title LexiArena Frontend (React + TypeScript + Vite)
cd /d "%~dp0frontend"
if not exist "node_modules" (
    call npm.cmd install
)
call npm.cmd run dev
