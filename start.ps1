# ============================================================
# start.ps1 - arranca o Guia Turistico (MySQL + API + frontend)
#
# Uso:  .\start.ps1            (ou duplo clique em start.cmd)
#       .\start.ps1 -NoBrowser  (sem abrir o navegador)
#
# O script e seguro de correr varias vezes: os servicos que ja
# estiverem a responder sao apenas ignorados.
# ============================================================

param(
  [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$logs = Join-Path $root 'logs'

# MySQL portatil instalado fora do repositorio.
$mysqlHome = Join-Path $env:LOCALAPPDATA 'Programs\mysql-9.5.0-winx64'
$mysqlData = Join-Path $env:LOCALAPPDATA 'mysql-guia'

function Test-Porta {
  param([int]$Porta)
  # Testa IPv4 e IPv6: o Vite escuta em ::1 e o MySQL em 127.0.0.1.
  foreach ($hostName in @('127.0.0.1', '::1')) {
    try {
      $cliente = New-Object System.Net.Sockets.TcpClient
      $cliente.Connect($hostName, $Porta)
      $aberta = $cliente.Connected
      $cliente.Close()
      if ($aberta) { return $true }
    } catch {
      # tenta o proximo endereco
    }
  }
  return $false
}

function Wait-Porta {
  param([int]$Porta, [int]$Segundos = 30)
  for ($i = 0; $i -lt ($Segundos * 2); $i++) {
    if (Test-Porta $Porta) { return $true }
    Start-Sleep -Milliseconds 500
  }
  return $false
}

function Wait-Url {
  param([string]$Url, [int]$Segundos = 40)
  for ($i = 0; $i -lt ($Segundos * 2); $i++) {
    if (Test-Url $Url) { return $true }
    Start-Sleep -Milliseconds 500
  }
  return $false
}

function Test-Url {
  param([string]$Url)
  try {
    Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2 | Out-Null
    return $true
  } catch {
    return $false
  }
}

New-Item -ItemType Directory -Force -Path $logs | Out-Null

Write-Host ''
Write-Host '=== Guia Turistico de Portugal ===' -ForegroundColor Cyan

# ------------------------------------------------------------
# 1. MySQL
# ------------------------------------------------------------
if (Test-Porta 3306) {
  Write-Host '[OK]   MySQL ja esta a correr (porta 3306).' -ForegroundColor Green
} else {
  $mysqld = Join-Path $mysqlHome 'bin\mysqld.exe'
  $myIni = Join-Path $mysqlData 'my.ini'
  if (-not (Test-Path $mysqld) -or -not (Test-Path $myIni)) {
    throw "MySQL portatil nao encontrado em '$mysqlHome'. Instale-o ou ajuste `$mysqlHome no inicio do start.ps1."
  }

  Write-Host '[..]   A iniciar MySQL...' -ForegroundColor Yellow
  Start-Process -FilePath $mysqld `
    -ArgumentList "--defaults-file=$myIni" `
    -RedirectStandardOutput (Join-Path $logs 'mysql.out.log') `
    -RedirectStandardError (Join-Path $logs 'mysql.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Porta 3306 30)) {
    throw "MySQL nao respondeu na porta 3306. Ver logs\mysql.err.log."
  }
  Write-Host '[OK]   MySQL iniciado.' -ForegroundColor Green
}

# ------------------------------------------------------------
# 2. Backend (API Express)
# ------------------------------------------------------------
$envFile = Join-Path $root 'backend\.env'
if (-not (Test-Path $envFile)) {
  $segredo = -join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) })
  @"
PORT=3001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=guia_turistico
JWT_SECRET=$segredo
JWT_EXPIRES=8h
"@ | Set-Content $envFile -Encoding ASCII
  Write-Host '[OK]   backend\.env criado (JWT_SECRET aleatorio).' -ForegroundColor Green
}

if (Test-Url 'http://localhost:3001/api/ping') {
  Write-Host '[OK]   API ja esta a correr (porta 3001).' -ForegroundColor Green
} else {
  Write-Host '[..]   A iniciar API...' -ForegroundColor Yellow
  Start-Process -FilePath 'node' `
    -ArgumentList 'server.js' `
    -WorkingDirectory (Join-Path $root 'backend') `
    -RedirectStandardOutput (Join-Path $logs 'backend.out.log') `
    -RedirectStandardError (Join-Path $logs 'backend.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Url 'http://localhost:3001/api/ping' 30)) {
    throw "A API nao respondeu em http://localhost:3001. Ver logs\backend.err.log (a base de dados foi importada?)."
  }
  Write-Host '[OK]   API iniciada em http://localhost:3001' -ForegroundColor Green
}

# ------------------------------------------------------------
# 3. Frontend (Vite)
# ------------------------------------------------------------
if (Test-Url 'http://localhost:5173/') {
  Write-Host '[OK]   Frontend ja esta a correr (porta 5173).' -ForegroundColor Green
} else {
  Write-Host '[..]   A iniciar frontend...' -ForegroundColor Yellow
  Start-Process -FilePath 'cmd.exe' `
    -ArgumentList '/c npm.cmd run dev' `
    -WorkingDirectory (Join-Path $root 'frontend') `
    -RedirectStandardOutput (Join-Path $logs 'frontend.out.log') `
    -RedirectStandardError (Join-Path $logs 'frontend.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Url 'http://localhost:5173/' 60)) {
    throw "O frontend nao respondeu em http://localhost:5173. Ver logs\frontend.err.log."
  }
  Write-Host '[OK]   Frontend iniciado em http://localhost:5173' -ForegroundColor Green
}

# ------------------------------------------------------------
# 4. Navegador
# ------------------------------------------------------------
Write-Host ''
Write-Host 'Aplicacao pronta: http://localhost:5173' -ForegroundColor Cyan
Write-Host 'Conta de teste: demo@guia.pt / 123456' -ForegroundColor DarkGray
Write-Host 'Logs: ' -NoNewline; Write-Host $logs -ForegroundColor DarkGray
Write-Host ''

if (-not $NoBrowser) {
  Start-Process 'http://localhost:5173/'
}
