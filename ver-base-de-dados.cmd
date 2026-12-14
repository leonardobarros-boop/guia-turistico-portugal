@echo off
chcp 65001 >nul
title Base de dados - Guia Turistico
setlocal EnableExtensions EnableDelayedExpansion

rem Abre a consola do MySQL ligada a base de dados do projeto.
rem Duplo clique para abrir de forma interativa.
rem Para uma consulta unica: ver-base-de-dados.cmd -e "SELECT * FROM destinos;"

set "ROOT=%~dp0"
set "DB_USER=root"
set "DB_PASSWORD="
set "DB_NAME=guia_turistico"

if exist "%ROOT%backend\.env" (
  for /f "usebackq tokens=1,* delims==" %%A in ("%ROOT%backend\.env") do (
    if /i "%%A"=="DB_USER" set "DB_USER=%%B"
    if /i "%%A"=="DB_PASSWORD" set "DB_PASSWORD=%%B"
    if /i "%%A"=="DB_NAME" set "DB_NAME=%%B"
  )
)

set "MYSQL="
if exist "%ProgramFiles%\MySQL" (
  for /d %%D in ("%ProgramFiles%\MySQL\MySQL Server *") do (
    if exist "%%D\bin\mysql.exe" set "MYSQL=%%D\bin\mysql.exe"
  )
)
if not defined MYSQL (
  for /d %%D in ("%LOCALAPPDATA%\Programs\mysql-*") do (
    if exist "%%D\bin\mysql.exe" set "MYSQL=%%D\bin\mysql.exe"
  )
)
if not defined MYSQL (
  where mysql.exe >nul 2>nul
  if not errorlevel 1 set "MYSQL=mysql.exe"
)

if not defined MYSQL (
  echo O cliente do MySQL nao foi encontrado.
  echo Execute primeiro o start.cmd para preparar o ambiente.
  echo.
  pause
  exit /b 1
)

set "MYSQL_PWD=%DB_PASSWORD%"

if "%~1"=="" (
  echo Base de dados: %DB_NAME% ^(utilizador: %DB_USER%^)
  echo.
  echo Sugestoes de comandos:
  echo   SHOW TABLES;
  echo   DESCRIBE destinos;
  echo   SELECT * FROM destinos\G
  echo   SELECT * FROM monumentos\G
  echo   exit
  echo.
  "%MYSQL%" --user=%DB_USER% --default-character-set=utf8mb4 %DB_NAME%
  echo.
  pause
  exit /b 0
)

"%MYSQL%" --user=%DB_USER% --default-character-set=utf8mb4 %DB_NAME% %*
