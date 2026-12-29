@echo off
chcp 65001 >nul
cd /d "%~dp0"
title LexiArena Study - Local Public Server
node scripts/share.mjs
pause
