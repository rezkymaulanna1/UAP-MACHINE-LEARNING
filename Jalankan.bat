@echo off
setlocal
cd /d "%~dp0"
title CrossLight AI
if exist "%LOCALAPPDATA%\CrossLightAI\env\Scripts\python.exe" (
  "%LOCALAPPDATA%\CrossLightAI\env\Scripts\python.exe" mulai.py
  goto selesai
)
where py >nul 2>nul
if not errorlevel 1 (
  py -3 mulai.py
  goto selesai
)
where python >nul 2>nul
if not errorlevel 1 (
  python mulai.py
  goto selesai
)
echo Python belum tersedia. Pasang Python 3.13 versi 64-bit lalu jalankan lagi.
pause
exit /b 1
:selesai
if errorlevel 1 (
  echo Periksa langkah pada README.md sebelum mencoba lagi.
  pause
  exit /b 1
)
exit /b 0
