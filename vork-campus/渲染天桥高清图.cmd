@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render.ps1" -View bridge
pause
