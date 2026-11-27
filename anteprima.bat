@echo off
rem Anteprima del sito con aggiornamento automatico: apre http://localhost:8080
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:8080
call npx @11ty/eleventy --serve
