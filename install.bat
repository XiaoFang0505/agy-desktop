@echo off
setlocal enabledelayedexpansion

set "SCRIPT_DIR=%~dp0"
set "SRC_DIR=%SCRIPT_DIR%plugin"
if defined AGY_DESKTOP_PLUGINS_DIR (
  set "PLUGINS_DIR=%AGY_DESKTOP_PLUGINS_DIR%"
) else (
  set "PLUGINS_DIR=%USERPROFILE%\.gemini\config\plugins"
)
set "DEST_DIR=%PLUGINS_DIR%\agy-desktop"
set "CONFIG_DIR=%USERPROFILE%\.gemini\config\agy-desktop"
set "MARKER=%DEST_DIR%\.update-in-progress"

if not exist "%SRC_DIR%\plugin.json" (
  echo [agy-desktop] Error: plugin\plugin.json not found in %SCRIPT_DIR%
  exit /b 1
)

if not exist "%PLUGINS_DIR%" mkdir "%PLUGINS_DIR%"
if not exist "%CONFIG_DIR%" mkdir "%CONFIG_DIR%"

if exist "%DEST_DIR%" (
  echo updating > "%MARKER%"
)

robocopy "%SRC_DIR%" "%DEST_DIR%" /MIR /NFL /NDL /NJH /NJS /NP /XF ".update-in-progress" ".DS_Store" "Thumbs.db" "config.json"
set "RC=%errorlevel%"
if exist "%MARKER%" del /f /q "%MARKER%" >nul 2>&1

if %RC% GEQ 8 (
  echo [agy-desktop] Install failed ^(robocopy exit code %RC%^).
  exit /b %RC%
)

echo.
echo [agy-desktop] Installed to: %DEST_DIR%
echo [agy-desktop] User settings preserved in: %CONFIG_DIR%
echo.
echo Next steps:
echo   1. Run enable-cdp.bat once to add --remote-debugging-port=0 to your Antigravity shortcut.
echo   2. Quit Antigravity completely and reopen it from your shortcut.
echo   3. Open Plugins in Antigravity to verify "agy-desktop" is enabled.
echo.
pause
exit /b 0
