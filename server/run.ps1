# Start backend (downloads portable Maven on first run)
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ServerDir = $PSScriptRoot
$ToolsDir = Join-Path $ServerDir ".tools"
$MavenZip = Join-Path $ToolsDir "maven.zip"

$MavenCandidates = @(
    @{
        Url = "https://mirrors.tuna.tsinghua.edu.cn/apache/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip"
        Home = "apache-maven-3.9.9"
    },
    @{
        Url = "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
        Home = "apache-maven-3.9.6"
    },
    @{
        Url = "https://downloads.apache.org/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip"
        Home = "apache-maven-3.9.9"
    }
)

function Find-MavenHome {
    foreach ($c in $MavenCandidates) {
        $mavenDir = Join-Path $ToolsDir $c.Home
        if (Test-Path (Join-Path $mavenDir "bin\mvn.cmd")) {
            return $mavenDir
        }
    }
    return $null
}

$MavenHome = Find-MavenHome

if (-not $MavenHome) {
    Write-Host "Downloading Maven (first time only)..."
    New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
    if (Test-Path $MavenZip) { Remove-Item $MavenZip -Force -ErrorAction SilentlyContinue }

    $ok = $false
    foreach ($c in $MavenCandidates) {
        Write-Host "Try: $($c.Url)"
        try {
            Invoke-WebRequest -Uri $c.Url -OutFile $MavenZip -UseBasicParsing -TimeoutSec 120
            if ((Test-Path $MavenZip) -and ((Get-Item $MavenZip).Length -gt 5000000)) {
                Expand-Archive -Path $MavenZip -DestinationPath $ToolsDir -Force
                $candidateHome = Join-Path $ToolsDir $c.Home
                if (Test-Path (Join-Path $candidateHome "bin\mvn.cmd")) {
                    $MavenHome = $candidateHome
                    $ok = $true
                    Write-Host "Maven ready: $MavenHome"
                    break
                }
            }
        } catch {
            Write-Host "Failed: $($_.Exception.Message)"
        }
        if (Test-Path $MavenZip) { Remove-Item $MavenZip -Force -ErrorAction SilentlyContinue }
    }

    if (-not $ok) {
        Write-Host ""
        Write-Host "Maven download failed. Please install manually:"
        Write-Host "  1. https://maven.apache.org/download.cgi"
        Write-Host "  2. Extract and add bin to PATH"
        Write-Host "  3. Run: mvn spring-boot:run"
        exit 1
    }
}

$Mvn = Join-Path $MavenHome "bin\mvn.cmd"
if (-not (Test-Path $Mvn)) {
    Write-Host "mvn.cmd not found: $Mvn"
    exit 1
}

$JavaHome = $env:JAVA_HOME
if (-not $JavaHome -or -not (Test-Path (Join-Path $JavaHome "bin\java.exe"))) {
    $javaCandidates = @(
        "C:\Program Files\Java\jdk-1.8",
        "C:\Program Files\Java\jdk-11",
        "C:\Program Files\Java\jdk1.8.0_451",
        "D:\java\jdk1.8",
        "E:\java\jdk1.8"
    )
    $JavaHome = $null
    foreach ($candidate in $javaCandidates) {
        if (Test-Path (Join-Path $candidate "bin\java.exe")) {
            $JavaHome = $candidate
            break
        }
    }
}
if ($JavaHome) {
    $env:JAVA_HOME = $JavaHome
    $env:Path = "$JavaHome\bin;" + $env:Path
    Write-Host "JAVA_HOME=$JavaHome"
} else {
    Write-Host "Warning: JAVA_HOME not set, using system java"
}

# 端口占用检查：被别的软件占用时给出可执行的修改建议
$Port = 8080
if ($env:SERVER_PORT) { $Port = [int]$env:SERVER_PORT }
$listener = $null
try {
    $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop |
        Select-Object -First 1
} catch {
    $listener = $null
}
if ($listener) {
    $owner = (Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue).ProcessName
    Write-Host ""
    Write-Host "Warning: port $Port is already in use by '$owner'." -ForegroundColor Yellow
    Write-Host "  Option 1: stop that program and run again." -ForegroundColor Yellow
    Write-Host "  Option 2: use another port:" -ForegroundColor Yellow
    Write-Host '    $env:SERVER_PORT="8081"' -ForegroundColor Yellow
    Write-Host "  Then update miniprogram/config/api.ts API_BASE_URL to http://127.0.0.1:8081" -ForegroundColor Yellow
    Write-Host ""
}

Set-Location $ServerDir
Write-Host "Starting Spring Boot on port $Port ..."
& $Mvn spring-boot:run

