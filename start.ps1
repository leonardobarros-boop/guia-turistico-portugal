# ============================================================
# start.ps1 - arranca o Guia Turistico de Portugal
#
# Uso:  .\start.ps1            (ou duplo clique em start.cmd)
#       .\start.ps1 -NoBrowser  (sem abrir o navegador)
#
# O script prepara tudo o que faltar na maquina:
#   1. Node.js            (instala com o winget, se nao existir)
#   2. dependencias npm   (backend e frontend)
#   3. MySQL              (usa o que estiver a correr; senao
#                          descarrega uma versao portatil)
#   4. backend\.env       (com um JWT_SECRET aleatorio)
#   5. base de dados      (importa o schema na primeira vez)
#   6. API e frontend     (portas 3001 e 5173)
#
# E seguro correr varias vezes: o que ja estiver a responder
# e aproveitado em vez de ser iniciado outra vez.
# ============================================================

param(
  [switch]$NoBrowser,
  [string]$DbHost = '',
  [int]$DbPort = 0,
  [string]$DbUser = '',
  [string]$DbPassword = '',
  [string]$DbName = ''
)

$ErrorActionPreference = 'Stop'

# Acrescenta ao PATH as entradas instaladas pelo Node/winget.
$env:Path = $env:Path + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

$root = $PSScriptRoot
$logs = Join-Path $root 'logs'
$mysqlData = Join-Path $env:LOCALAPPDATA 'mysql-guia'
$mysqlPortableRoot = Join-Path $env:LOCALAPPDATA 'Programs'
$mysqlZipUrl = 'https://cdn.mysql.com/Downloads/MySQL-9.5/mysql-9.5.0-winx64.zip'

New-Item -ItemType Directory -Force -Path $logs | Out-Null

function Write-Passo { param([string]$Texto) Write-Host "[..]   $Texto" -ForegroundColor Yellow }
function Write-Ok { param([string]$Texto) Write-Host "[OK]   $Texto" -ForegroundColor Green }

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

function Test-Url {
  param([string]$Url)
  try {
    Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 2 | Out-Null
    return $true
  } catch {
    return $false
  }
}

function Wait-Url {
  param([string]$Url, [int]$Segundos = 40)
  for ($i = 0; $i -lt ($Segundos * 2); $i++) {
    if (Test-Url $Url) { return $true }
    Start-Sleep -Milliseconds 500
  }
  return $false
}

# Executa um programa externo mostrando a saida e devolve o codigo de saida.
# O ErrorActionPreference e relaxado porque ferramentas como o npm e o winget
# escrevem avisos no stderr, o que faria o 'Stop' terminar o script.
function Invoke-Nativo {
  param([string]$Exe, [string[]]$Argumentos, [string]$Diretorio = '')
  $antigo = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $origem = Get-Location
  if ($Diretorio) { Set-Location $Diretorio }
  try {
    & $Exe @Argumentos 2>&1 | Out-Host
    return $LASTEXITCODE
  } finally {
    if ($Diretorio) { Set-Location $origem }
    $ErrorActionPreference = $antigo
  }
}

# ------------------------------------------------------------
# Node.js
# ------------------------------------------------------------
function Find-Node {
  $comando = Get-Command node.exe -ErrorAction SilentlyContinue
  if ($comando) { return $comando.Source }

  $candidatos = @(
    (Join-Path $env:ProgramFiles 'nodejs\node.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'nodejs\node.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe')
  )
  foreach ($candidato in $candidatos) {
    if ($candidato -and (Test-Path $candidato)) { return $candidato }
  }
  return $null
}

function Ensure-Node {
  $node = Find-Node
  if ($node) { return $node }

  $winget = Get-Command winget.exe -ErrorAction SilentlyContinue
  if (-not $winget) {
    throw 'O Node.js nao esta instalado e o winget nao foi encontrado. Instale o Node.js LTS a partir de https://nodejs.org e volte a executar o start.cmd.'
  }

  Write-Passo 'Node.js nao encontrado. A instalar o Node.js LTS com o winget (pode pedir autorizacao)...'
  Invoke-Nativo -Exe $winget.Source -Argumentos @('install', '-e', '--id', 'OpenJS.NodeJS.LTS', '--silent', '--accept-package-agreements', '--accept-source-agreements', '--disable-interactivity') | Out-Null
  $env:Path = $env:Path + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')

  $node = Find-Node
  if (-not $node) {
    throw 'Nao foi possivel instalar o Node.js automaticamente. Instale o Node.js LTS a partir de https://nodejs.org e volte a executar o start.cmd.'
  }
  Write-Ok "Node.js instalado em $node."
  return $node
}

# ------------------------------------------------------------
# Dependencias npm
# ------------------------------------------------------------
function Ensure-Dependencias {
  param([string]$NodeExe)
  $npm = Join-Path (Split-Path $NodeExe) 'npm.cmd'
  if (-not (Test-Path $npm)) {
    throw "O npm nao foi encontrado em $npm. Reinstale o Node.js LTS (https://nodejs.org)."
  }

  foreach ($nome in @('backend', 'frontend')) {
    $dir = Join-Path $root $nome
    if (Test-Path (Join-Path $dir 'node_modules')) { continue }

    Write-Passo "A instalar as dependencias do $nome (npm install)..."
    $codigo = Invoke-Nativo -Exe $npm -Argumentos @('install', '--no-fund', '--no-audit') -Diretorio $dir
    if ($codigo -ne 0) { throw "O npm install falhou em $dir." }
    Write-Ok "Dependencias do $nome instaladas."
  }
}

# ------------------------------------------------------------
# MySQL
# ------------------------------------------------------------
function Find-PortableMySql {
  $raizes = @($mysqlPortableRoot, $env:LOCALAPPDATA, $env:ProgramFiles, ${env:ProgramFiles(x86)})
  foreach ($raiz in $raizes) {
    if (-not $raiz -or -not (Test-Path $raiz)) { continue }
    $pastas = Get-ChildItem -Path $raiz -Directory -Filter 'mysql-*' -ErrorAction SilentlyContinue
    foreach ($pasta in $pastas) {
      if (Test-Path (Join-Path $pasta.FullName 'bin\mysqld.exe')) { return $pasta.FullName }
    }
  }
  return $null
}

function Install-PortableMySql {
  $zip = Join-Path $env:TEMP 'mysql-9.5.0-winx64.zip'
  Write-Passo 'MySQL nao encontrado. A descarregar o MySQL 9.5 portatil (aprox. 289 MB, so na primeira vez)...'
  $progresso = $ProgressPreference
  $ProgressPreference = 'SilentlyContinue'
  try {
    Invoke-WebRequest -Uri $mysqlZipUrl -OutFile $zip -UseBasicParsing -TimeoutSec 1800
  } finally {
    $ProgressPreference = $progresso
  }

  Write-Passo 'A extrair o MySQL...'
  Expand-Archive -Path $zip -DestinationPath $mysqlPortableRoot -Force
  $mysqlHome = Join-Path $mysqlPortableRoot 'mysql-9.5.0-winx64'
  if (-not (Test-Path (Join-Path $mysqlHome 'bin\mysqld.exe'))) {
    throw 'Nao foi possivel extrair o MySQL portatil.'
  }

  Remove-Item $zip -Force -ErrorAction SilentlyContinue
  Write-Ok "MySQL portatil instalado em $mysqlHome."
  return $mysqlHome
}

function Ensure-MySqlIni {
  param([string]$MySqlHome, [int]$Porta)
  $ini = Join-Path $mysqlData 'my.ini'
  if (Test-Path $ini) { return $ini }

  New-Item -ItemType Directory -Force -Path $mysqlData | Out-Null
  $basedir = $MySqlHome.Replace('\', '/')
  $datadir = (Join-Path $mysqlData 'data').Replace('\', '/')
  @"
[mysqld]
basedir=$basedir
datadir=$datadir
port=$Porta
bind-address=127.0.0.1
character-set-server=utf8mb4
collation-server=utf8mb4_unicode_ci

[client]
port=$Porta
default-character-set=utf8mb4
"@ | Set-Content $ini -Encoding ASCII
  return $ini
}

function Iniciar-MySqlPortatil {
  param([string]$MySqlHome, [int]$Porta)
  $ini = Ensure-MySqlIni -MySqlHome $MySqlHome -Porta $Porta
  $datadir = Join-Path $mysqlData 'data'

  if (-not (Test-Path $datadir)) {
    Write-Passo 'A preparar a pasta de dados do MySQL (primeira execucao)...'
    $codigo = Invoke-Nativo -Exe (Join-Path $MySqlHome 'bin\mysqld.exe') -Argumentos @("--defaults-file=$ini", '--initialize-insecure')
    if ($codigo -ne 0 -or -not (Test-Path $datadir)) {
      throw 'Nao foi possivel inicializar a base de dados do MySQL.'
    }
  }

  Write-Passo 'A iniciar o MySQL...'
  Start-Process -FilePath (Join-Path $MySqlHome 'bin\mysqld.exe') `
    -ArgumentList "--defaults-file=`"$ini`"" `
    -RedirectStandardOutput (Join-Path $logs 'mysql.out.log') `
    -RedirectStandardError (Join-Path $logs 'mysql.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Porta $Porta 45)) {
    $logErro = Join-Path $logs 'mysql.err.log'
    $detalhe = ''
    if (Test-Path $logErro) { $detalhe = (Get-Content $logErro -Tail 8) -join [Environment]::NewLine }
    throw "O MySQL nao respondeu na porta $Porta. Consulte $logErro.`n$detalhe"
  }
}

function Ensure-MySql {
  param([int]$Porta)
  if (Test-Porta $Porta) {
    Write-Ok "MySQL ja esta a correr (porta $Porta)."
    return
  }

  # 1. Servico do Windows (MySQL/MariaDB instalados normalmente).
  $servico = Get-Service -Name 'MySQL*', 'MariaDB*' -ErrorAction SilentlyContinue |
    Where-Object { $_.Status -eq 'Stopped' } | Select-Object -First 1
  if ($servico) {
    Write-Passo "A iniciar o servico do Windows '$($servico.Name)'..."
    try { Start-Service $servico -ErrorAction Stop } catch { Write-Passo $_.Exception.Message }
    if (Wait-Porta $Porta 45) {
      Write-Ok "MySQL iniciado (servico $($servico.Name))."
      return
    }
  }

  # 2. Instalacao portatil (descarregada automaticamente na primeira vez).
  $mysqlHome = Find-PortableMySql
  if (-not $mysqlHome) { $mysqlHome = Install-PortableMySql }
  Iniciar-MySqlPortatil -MySqlHome $mysqlHome -Porta $Porta
  Write-Ok "MySQL iniciado (portatil: $mysqlHome)."
}

# ------------------------------------------------------------
# Configuracao (.env) e base de dados
# ------------------------------------------------------------
function Read-EnvFile {
  param([string]$Caminho)
  $mapa = @{}
  Get-Content $Caminho | ForEach-Object {
    $linha = $_.Trim()
    if ($linha -and -not $linha.StartsWith('#') -and $linha.Contains('=')) {
      $posicao = $linha.IndexOf('=')
      $chave = $linha.Substring(0, $posicao).Trim()
      $valor = $linha.Substring($posicao + 1).Trim().Trim('"')
      $mapa[$chave] = $valor
    }
  }
  return $mapa
}

function Ensure-EnvFile {
  $envFile = Join-Path $root 'backend\.env'
  if (Test-Path $envFile) { return $envFile }

  $segredo = -join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) })
  $usuario = 'root'
  if ($DbUser) { $usuario = $DbUser }
  $servidor = '127.0.0.1'
  if ($DbHost) { $servidor = $DbHost }
  $porta = 3306
  if ($DbPort) { $porta = $DbPort }
  $nome = 'guia_turistico'
  if ($DbName) { $nome = $DbName }

  @"
PORT=3001
DB_HOST=$servidor
DB_PORT=$porta
DB_USER=$usuario
DB_PASSWORD=$DbPassword
DB_NAME=$nome
JWT_SECRET=$segredo
JWT_EXPIRES=8h
"@ | Set-Content $envFile -Encoding ASCII

  Write-Ok 'backend\.env criado (JWT_SECRET aleatorio).'
  return $envFile
}

function Find-MySqlClient {
  $comando = Get-Command mysql.exe -ErrorAction SilentlyContinue
  if ($comando) { return $comando.Source }

  $portatil = Find-PortableMySql
  if ($portatil) {
    $exe = Join-Path $portatil 'bin\mysql.exe'
    if (Test-Path $exe) { return $exe }
  }

  $pastas = Get-ChildItem -Path (Join-Path $env:ProgramFiles 'MySQL') -Directory -ErrorAction SilentlyContinue
  foreach ($pasta in $pastas) {
    $exe = Join-Path $pasta.FullName 'bin\mysql.exe'
    if (Test-Path $exe) { return $exe }
  }
  return $null
}

function Invoke-MySqlQuery {
  param([string]$Exe, [string]$Password, [string[]]$Argumentos)
  $antigo = $env:MYSQL_PWD
  $antigoEap = $ErrorActionPreference
  $env:MYSQL_PWD = $Password
  $ErrorActionPreference = 'Continue'
  try {
    $saida = & $Exe @Argumentos 2>&1
    return @{ Codigo = $LASTEXITCODE; Saida = @($saida) }
  } catch {
    return @{ Codigo = 1; Saida = @($_.Exception.Message) }
  } finally {
    $ErrorActionPreference = $antigoEap
    if ($null -eq $antigo) {
      Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
    } else {
      $env:MYSQL_PWD = $antigo
    }
  }
}

function Import-Schema {
  param([string]$Exe, [string]$Password, [string]$Servidor, [int]$Porta, [string]$Utilizador, [string]$Schema)

  # Envia o ficheiro SQL como bytes no stdin: preserva o UTF-8 e evita
  # problemas de quoting do cmd.exe quando os caminhos tem espacos.
  $info = New-Object System.Diagnostics.ProcessStartInfo
  $info.FileName = $Exe
  $info.Arguments = "--host=$Servidor --port=$Porta --user=$Utilizador --default-character-set=utf8mb4"
  $info.UseShellExecute = $false
  $info.RedirectStandardInput = $true
  $info.RedirectStandardOutput = $true
  $info.RedirectStandardError = $true
  $info.EnvironmentVariables['MYSQL_PWD'] = $Password

  $processo = [System.Diagnostics.Process]::Start($info)
  $bytes = [System.IO.File]::ReadAllBytes($Schema)
  $processo.StandardInput.BaseStream.Write($bytes, 0, $bytes.Length)
  $processo.StandardInput.BaseStream.Close()
  $stdout = $processo.StandardOutput.ReadToEnd()
  $stderr = $processo.StandardError.ReadToEnd()
  $processo.WaitForExit()

  if ($processo.ExitCode -ne 0) {
    throw "A importacao de $Schema falhou.`n$stdout`n$stderr"
  }
}

function Ensure-Database {
  param([string]$Exe, [string]$Password, [string]$Servidor, [int]$Porta, [string]$Utilizador, [string]$Nome)

  $base = @("--host=$Servidor", "--port=$Porta", "--user=$Utilizador", "--connect-timeout=5", "-N", "-B")

  $teste = Invoke-MySqlQuery -Exe $Exe -Password $Password -Argumentos ($base + @('-e', 'SELECT 1'))
  if ($teste.Codigo -ne 0) {
    throw "Nao foi possivel ligar ao MySQL com os dados de backend\.env. Confirme DB_HOST, DB_PORT, DB_USER e DB_PASSWORD (ver README).`n$($teste.Saida -join [Environment]::NewLine)"
  }

  $tabelasSql = "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$Nome' AND table_name IN ('utilizadores','destinos','monumentos')"
  $consulta = Invoke-MySqlQuery -Exe $Exe -Password $Password -Argumentos ($base + @('-e', $tabelasSql))
  if ($consulta.Codigo -ne 0) {
    throw "Nao foi possivel consultar a base de dados '$Nome'.`n$($consulta.Saida -join [Environment]::NewLine)"
  }

  $tabelas = 0
  if ($consulta.Saida.Count -gt 0) { [void][int]::TryParse(([string]$consulta.Saida[0]).Trim(), [ref]$tabelas) }

  if ($tabelas -ge 3) {
    Write-Ok "Base de dados '$Nome' pronta."
    return
  }

  if ($tabelas -gt 0) {
    Write-Passo "A base de dados '$Nome' esta incompleta (faltam tabelas). Nao foi alterada para nao apagar dados; para a recriar corra backend\sql\schema.sql."
    return
  }

  $schema = Join-Path $root 'backend\sql\schema.sql'
  Write-Passo "A criar a base de dados '$Nome' e a importar os dados de exemplo..."
  Import-Schema -Exe $Exe -Password $Password -Servidor $Servidor -Porta $Porta -Utilizador $Utilizador -Schema $schema
  Write-Ok "Base de dados '$Nome' criada (2 utilizadores, 6 destinos e 8 monumentos)."
}

# ------------------------------------------------------------
# API e frontend
# ------------------------------------------------------------
function Ensure-Api {
  param([string]$NodeExe, [int]$Porta)
  $url = "http://localhost:$Porta/api/ping"
  if (Test-Url $url) {
    Write-Ok "API ja esta a correr (porta $Porta)."
    return
  }

  Write-Passo 'A iniciar a API...'
  Start-Process -FilePath $NodeExe `
    -ArgumentList 'server.js' `
    -WorkingDirectory (Join-Path $root 'backend') `
    -RedirectStandardOutput (Join-Path $logs 'backend.out.log') `
    -RedirectStandardError (Join-Path $logs 'backend.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Url $url 40)) {
    $logErro = Join-Path $logs 'backend.err.log'
    $detalhe = ''
    if (Test-Path $logErro) { $detalhe = (Get-Content $logErro -Tail 10) -join [Environment]::NewLine }
    throw "A API nao respondeu em $url. Consulte $logErro.`n$detalhe"
  }
  Write-Ok "API iniciada em http://localhost:$Porta"
}

function Ensure-Frontend {
  if (Test-Url 'http://localhost:5173/') {
    Write-Ok 'Frontend ja esta a correr (porta 5173).'
    return
  }

  Write-Passo 'A iniciar o frontend...'
  Start-Process -FilePath 'cmd.exe' `
    -ArgumentList '/c', 'npm.cmd run dev' `
    -WorkingDirectory (Join-Path $root 'frontend') `
    -RedirectStandardOutput (Join-Path $logs 'frontend.out.log') `
    -RedirectStandardError (Join-Path $logs 'frontend.err.log') `
    -WindowStyle Hidden

  if (-not (Wait-Url 'http://localhost:5173/' 90)) {
    $logErro = Join-Path $logs 'frontend.err.log'
    $detalhe = ''
    if (Test-Path $logErro) { $detalhe = (Get-Content $logErro -Tail 10) -join [Environment]::NewLine }
    throw "O frontend nao respondeu em http://localhost:5173. Consulte $logErro.`n$detalhe"
  }
  Write-Ok 'Frontend iniciado em http://localhost:5173'
}

# ============================================================
# Execucao
# ============================================================
Write-Host ''
Write-Host '=== Guia Turistico de Portugal ===' -ForegroundColor Cyan

$node = Ensure-Node
Write-Ok "Node.js: $node"

# Garante que o npm/node estao no PATH dos processos que vamos criar.
$nodeDir = Split-Path $node
if (($env:Path -split ';') -notcontains $nodeDir) { $env:Path = $nodeDir + ';' + $env:Path }

Ensure-Dependencias -NodeExe $node

$envFile = Ensure-EnvFile
$config = Read-EnvFile $envFile

$dbServidor = '127.0.0.1'
if ($config['DB_HOST']) { $dbServidor = $config['DB_HOST'] }
$dbPorta = 3306
if ($config['DB_PORT']) { $dbPorta = [int]$config['DB_PORT'] }
$dbUtilizador = 'root'
if ($config['DB_USER']) { $dbUtilizador = $config['DB_USER'] }
$dbPassword = ''
if ($null -ne $config['DB_PASSWORD']) { $dbPassword = $config['DB_PASSWORD'] }
$dbNome = 'guia_turistico'
if ($config['DB_NAME']) { $dbNome = $config['DB_NAME'] }
$apiPorta = 3001
if ($config['PORT']) { $apiPorta = [int]$config['PORT'] }

Ensure-MySql -Porta $dbPorta

$mysqlCli = Find-MySqlClient
if ($mysqlCli) {
  if ($dbServidor -eq '127.0.0.1' -or $dbServidor -eq 'localhost') {
    Ensure-Database -Exe $mysqlCli -Password $dbPassword -Servidor $dbServidor -Porta $dbPorta -Utilizador $dbUtilizador -Nome $dbNome
  } else {
    Write-Passo "DB_HOST=${dbServidor}: a verificacao automatica da base de dados e ignorada (o servidor nao e local)."
  }
} else {
  Write-Passo 'Cliente mysql nao encontrado; a verificacao da base de dados e ignorada.'
}

Ensure-Api -NodeExe $node -Porta $apiPorta
Ensure-Frontend

Write-Host ''
Write-Host 'Aplicacao pronta: http://localhost:5173' -ForegroundColor Cyan
Write-Host 'Conta de teste: demo@guia.pt / 123456' -ForegroundColor DarkGray
Write-Host 'Logs: ' -NoNewline; Write-Host $logs -ForegroundColor DarkGray
Write-Host ''

if (-not $NoBrowser) {
  Start-Process 'http://localhost:5173/'
}

