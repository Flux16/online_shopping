@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "Online Shopping Server" cmd /k "py -m http.server 8000"
) else (
  start "Online Shopping Server" cmd /k "python -m http.server 8000"
)
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000"
