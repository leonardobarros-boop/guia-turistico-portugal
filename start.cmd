@echo off
title Guia Turistico de Portugal
rem Arranca o Guia Turistico (Node.js + MySQL + API + frontend).
rem Duplo clique neste ficheiro ou corra: start.cmd
rem Sem abrir o navegador: start.cmd -NoBrowser
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
if errorlevel 1 (
  echo.
  echo O arranque falhou. Leia as mensagens acima e os ficheiros da pasta logs.
  echo Se necessario, ajuste o ficheiro backend\.env com os dados do seu MySQL.
  echo.
  pause
)
