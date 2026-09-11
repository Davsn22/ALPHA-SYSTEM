@echo off
cd /d "C:\ALPHA-SYSTEM-main"

start "" /min cmd /c "cd /d C:\ALPHA-SYSTEM-main && python -m http.server 80"
timeout /t 3 >nul
start "" /min cmd /c "cd /d C:\ALPHA-SYSTEM-main && ngrok http 80"
timeout /t 3 >nul
start "" /min cmd /c "cd /d C:\impressos && node server.js"
exit