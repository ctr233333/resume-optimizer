@echo off
title ResumeAI - Local Server
echo ======================================
echo   ResumeAI - Local Server
echo ======================================
echo.
echo   Open in browser: http://localhost:3456
echo   Press Ctrl+C to stop
echo ======================================
cd /d "%~dp0\frontend\dist"
npx serve . -p 3456 --no-clipboard
pause
