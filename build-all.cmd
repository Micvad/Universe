@echo off
setlocal
cd /d "%~dp0"
set "BUILD_VERSION="
if not defined PUPPETEER_EXECUTABLE_PATH if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "PUPPETEER_EXECUTABLE_PATH=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if defined PUPPETEER_EXECUTABLE_PATH set "PUPPETEER_SKIP_DOWNLOAD=true"
for %%P in (Enhanced ADBlock Redirect) do (
    pushd "%%P" || exit /b 1
    if not exist "node_modules\.bin\rollup.cmd" (
        call npm ci --no-audit --no-fund || exit /b 1
    )
    call npm test || exit /b 1
    call npm run build || exit /b 1
    for %%F in (dist\*.yaml) do if %%~zF EQU 0 exit /b 1
    if not exist "dist\*.yaml" exit /b 1
    popd
)
echo Done. See Enhanced\dist, ADBlock\dist and Redirect\dist.
