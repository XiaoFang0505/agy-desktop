@echo off
setlocal
echo [agy-desktop] Scanning Desktop, Start Menu, and Taskbar shortcuts for Antigravity.exe...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$pattern = '(^|\s)--remote-debugging-port(=\S*)?(?=\s|$)';" ^
  "$shell = New-Object -ComObject WScript.Shell;" ^
  "$dirs = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('CommonDesktopDirectory'), [Environment]::GetFolderPath('StartMenu'), [Environment]::GetFolderPath('CommonStartMenu'), (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar'));" ^
  "$updated = 0; $already = 0; $failed = 0;" ^
  "foreach ($d in $dirs) {" ^
  "  if (-not $d -or -not (Test-Path $d)) { continue };" ^
  "  foreach ($f in (Get-ChildItem -Path $d -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue)) {" ^
  "    try { $lnk = $shell.CreateShortcut($f.FullName) } catch { continue };" ^
  "    if ($lnk.TargetPath -and ((Split-Path -Leaf $lnk.TargetPath) -ieq 'Antigravity.exe')) {" ^
  "      if ($lnk.Arguments -match $pattern) { $already++ }" ^
  "      else {" ^
  "        try {" ^
  "          $lnk.Arguments = (($lnk.Arguments + ' --remote-debugging-port=0').Trim());" ^
  "          $lnk.Save();" ^
  "          $updated++;" ^
  "          Write-Host ('[UPDATED] ' + $f.FullName)" ^
  "        } catch { $failed++; Write-Host ('[FAILED]  ' + $f.FullName) }" ^
  "      }" ^
  "    }" ^
  "  }" ^
  "}" ^
  "Write-Host ('Summary: updated=' + $updated + ', already_enabled=' + $already + ', failed=' + $failed)"

echo.
echo Quit Antigravity completely and reopen it from your shortcut for changes to take effect.
pause
exit /b 0
