@echo off
chcp 65001 >nul
echo Windows Ustasi platformasi ishga tushmoqda...
start "" "http://localhost:8080"
python server.py
pause
