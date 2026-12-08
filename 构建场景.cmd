@echo off
cd /d "%~dp0"
node tools\build.cjs
if errorlevel 1 pause
