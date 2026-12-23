@echo off
setlocal
cd /d "%~dp0"
set "FM_JAVA="
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" set "FM_JAVA=%JAVA_HOME%\bin\java.exe"
if not defined FM_JAVA for /d %%D in ("%USERPROFILE%\.jdks\*") do if exist "%%D\bin\java.exe" set "FM_JAVA=%%D\bin\java.exe"
if not defined FM_JAVA for /f "delims=" %%J in ('where java 2^>nul') do if not defined FM_JAVA set "FM_JAVA=%%J"
if not defined FM_JAVA (
  echo Kein Java gefunden. Bitte ein JDK ab Java 21 installieren oder das Projekt in IntelliJ starten.
  pause
  exit /b 1
)
echo Starter: %FM_JAVA%
"%FM_JAVA%" src\Start.java
if errorlevel 1 echo Start fehlgeschlagen. Pruefe Java-Version und ob das Spiel bereits laeuft.
pause
