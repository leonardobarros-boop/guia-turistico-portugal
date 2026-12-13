@echo off
rem Arranca o Guia Turistico (MySQL + API + frontend).
rem Duplo clique neste ficheiro ou corra: start.cmd
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
if errorlevel 1 (
  echo.
  echo O arranque falhou. Ve as mensagens acima e a pasta logs.
  pause
)
