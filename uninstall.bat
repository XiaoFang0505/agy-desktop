@echo off
setlocal

if defined AGY_DESKTOP_PLUGINS_DIR (
  set "PLUGINS_DIR=%AGY_DESKTOP_PLUGINS_DIR%"
) else (
  set "PLUGINS_DIR=%USERPROFILE%\.gemini\config\plugins"
)
set "DEST_DIR=%PLUGINS_DIR%\agy-desktop"
set "CONFIG_DIR=%USERPROFILE%\.gemini\config\agy-desktop"

if exist "%DEST_DIR%" (
  rmdir /s /q "%DEST_DIR%"
  echo [agy-desktop] Removed plugin from: %DEST_DIR%
) else (
  echo [agy-desktop] Plugin directory not found ^(already uninstalled^): %DEST_DIR%
)

if /I "%~1"=="--purge" (
  if exist "%CONFIG_DIR%" (
    rmdir /s /q "%CONFIG_DIR%"
    echo [agy-desktop] Purged settings directory: %CONFIG_DIR%
  )
) else (
  echo [agy-desktop] User settings kept at: %CONFIG_DIR% ^(pass --purge to remove^)
)

pause
exit /b 0
