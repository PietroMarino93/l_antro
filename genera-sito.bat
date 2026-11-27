@echo off
rem Genera il sito definitivo nella cartella _site (da pubblicare)
cd /d "%~dp0"
if not exist node_modules call npm install
if exist _site rmdir /s /q _site
call npx @11ty/eleventy
echo.
echo Sito generato nella cartella _site
pause
