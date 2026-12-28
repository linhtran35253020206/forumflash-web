@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================================
echo   Dang khoi dong ForumFlash Study...
echo   Trinh duyet se tu dong mo khi may chu san sang!
echo   Nhan Ctrl + C de dung may chu khi khong dung nua.
echo ======================================================
call npm.cmd run dev -- --host 127.0.0.1 --port 5173 --open
pause
