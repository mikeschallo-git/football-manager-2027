@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  start "" "http://127.0.0.1:8765/"
  py -3 -m http.server 8765 --bind 127.0.0.1 --directory web
  pause
  exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
  start "" "http://127.0.0.1:8765/"
  python -m http.server 8765 --bind 127.0.0.1 --directory web
  pause
  exit /b
)
echo Kein Python gefunden. Bitte Start-Windows.bat nutzen oder das Projekt in IntelliJ starten.
pause
