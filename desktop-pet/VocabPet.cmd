@echo off
if not exist "%~dp0pet.ps1" (
  echo Hay giai nen toan bo file zip truoc, roi mo lai VocabPet.cmd.
  pause
  exit /b 1
)
start "" powershell -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%~dp0pet.ps1"
