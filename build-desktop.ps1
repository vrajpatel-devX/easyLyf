# easyLyf - Windows desktop installer build script
#
# NOTE: is file ko ASCII-only rakho. Windows PowerShell 5.1 BOM-less UTF-8 ko ANSI
# ki tarah padhta hai, jisse em-dash / box-drawing characters parser ko tod dete hain.
#
# Usage:
#   .\build-desktop.ps1               # poora build (frontend + backend + installer)
#   .\build-desktop.ps1 -SkipBackend  # backend .exe pehle se bana ho
#   .\build-desktop.ps1 -SkipFrontend
#   .\build-desktop.ps1 -SkipInstaller
#
# Output: desktop\release\easyLyf Setup 1.0.0.exe

param(
    [switch]$SkipFrontend,
    [switch]$SkipBackend,
    [switch]$SkipInstaller
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

function Step($msg) {
    Write-Host ""
    Write-Host "------------------------------------------------" -ForegroundColor DarkCyan
    Write-Host "  $msg" -ForegroundColor Cyan
    Write-Host "------------------------------------------------" -ForegroundColor DarkCyan
}

# ---- 1. Frontend static export --------------------------------
if (-not $SkipFrontend) {
    Step "1/3  Frontend build (Next.js static export)"
    Push-Location "$root\frontend"
    if (-not (Test-Path "node_modules")) {
        Write-Host "node_modules nahi mila, npm install chala rahe hain..." -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) { Pop-Location; throw "npm install fail hua" }
    }
    npm run build
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "Frontend build fail hua" }
    Pop-Location

    if (-not (Test-Path "$root\frontend\out\index.html")) {
        throw "frontend\out\index.html nahi bana - next.config.ts me output export check karo"
    }
    Write-Host "OK  frontend\out ready" -ForegroundColor Green
}

# ---- 2. Backend .exe (PyInstaller) ----------------------------
if (-not $SkipBackend) {
    Step "2/3  Backend build (PyInstaller)"
    Push-Location "$root\backend"

    python -c "import PyInstaller" 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "PyInstaller install kar rahe hain..." -ForegroundColor Yellow
        python -m pip install pyinstaller
        if ($LASTEXITCODE -ne 0) { Pop-Location; throw "PyInstaller install fail hua" }
    }

    python -m PyInstaller easylyf-backend.spec --noconfirm
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "Backend build fail hua" }
    Pop-Location

    $exe = "$root\backend\dist\easylyf-backend\easylyf-backend.exe"
    if (-not (Test-Path $exe)) { throw "Backend exe nahi bana: $exe" }
    Write-Host "OK  $exe" -ForegroundColor Green
}

# ---- 3. Electron installer ------------------------------------
if (-not $SkipInstaller) {
    Step "3/3  Electron installer (electron-builder)"

    if (-not (Test-Path "$root\backend\.env")) {
        Write-Host "WARNING: backend\.env nahi mila - packaged app me API keys missing hongi" -ForegroundColor Yellow
    }

    Push-Location "$root\desktop"
    if (-not (Test-Path "node_modules")) {
        Write-Host "desktop\node_modules nahi mila, npm install chala rahe hain..." -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) { Pop-Location; throw "npm install fail hua" }
    }

    # electron-builder ka winCodeSign package macOS symlinks rakhta hai. Windows par bina
    # admin / Developer Mode ke wo extract nahi hote aur 7za exit code 2 deta hai, jisse
    # build ruk jaati hai. Windows build ko un symlinks ki zarurat nahi hai, isliye 7za ko
    # ek wrapper se chalate hain jo exit code 0 lautaata hai.
    $realSevenZip = "$root\desktop\node_modules\7zip-bin\win\x64\7za.exe"
    if (Test-Path $realSevenZip) {
        $wrapperDir = Join-Path $env:TEMP "easylyf-7za"
        New-Item -ItemType Directory -Force $wrapperDir | Out-Null
        $wrapper = Join-Path $wrapperDir "7za.cmd"
        $lines = @('@echo off', ('"' + $realSevenZip + '" %*'), 'exit /b 0')
        Set-Content -Path $wrapper -Value $lines -Encoding ascii
        $env:SZA_PATH = $wrapper
        Write-Host "7za wrapper set (winCodeSign symlink workaround)" -ForegroundColor DarkGray
    }

    # VS Code ka extension host ye env var set karta hai; iske hote hue electron plain
    # Node ki tarah chalta hai aur build/app dono toot jaate hain.
    Remove-Item Env:\ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

    npm run dist
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "electron-builder fail hua" }
    Pop-Location

    Write-Host ""
    Write-Host "DONE - installer yahan hai:" -ForegroundColor Green
    Get-ChildItem "$root\desktop\release\*.exe" | ForEach-Object {
        Write-Host ("  " + $_.FullName) -ForegroundColor Green
    }
}
