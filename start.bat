@echo off
title TalentPrism AI - Expo Mobile App (Global Tunnel)
cd /d "%~dp0"
echo ========================================================
echo   TalentPrism AI - Native Mobile Engine (Expo Tunnel)
echo ========================================================
echo.
echo Launching Expo Metro Bundler in Global Tunnel Mode...
echo Anyone in the world with Expo Go can scan the QR code!
echo.
call npx expo start --tunnel
pause
