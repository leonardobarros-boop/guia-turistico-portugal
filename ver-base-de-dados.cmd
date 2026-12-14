@echo off
setlocal
chcp 65001 >nul

rem Abre o HeidiSQL ligado a base de dados local do projeto.
rem Credenciais da instalacao portatil criada pelo start.cmd: root sem palavra-passe.

set "HEIDI=%LOCALAPPDATA%\Programs\HeidiSQL\heidisql.exe"

if not exist "%HEIDI%" (
  echo HeidiSQL nao encontrado.
  echo Instale com: winget install HeidiSQL.HeidiSQL
  pause
  exit /b 1
)

reg query "HKCU\Software\HeidiSQL\Servers\Guia Turistico" >nul 2>&1
if errorlevel 1 (
  start "" "%HEIDI%" -h="127.0.0.1" -u=root -P=3306
) else (
  start "" "%HEIDI%" -d="Guia Turistico"
)
