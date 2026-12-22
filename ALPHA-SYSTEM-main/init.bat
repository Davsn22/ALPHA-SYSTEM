@echo off
cd /d "C:\Users\Cli\Downloads\ALPHA-SYSTEM-main\ALPHA-SYSTEM-main"

start "" /min cmd /c "cd /d C:\Users\Cli\Downloads\ALPHA-SYSTEM-main\ALPHA-SYSTEM-main && python -m http.server 80"
timeout /t 3 >nul
start "" /min cmd /c "cd /d C:\Users\Cli\Downloads\ALPHA-SYSTEM-main\ALPHA-SYSTEM-main && ngrok start --all"