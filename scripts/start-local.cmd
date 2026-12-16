@echo off
rem Starts the Top Marketer Toolkit in the background (no window) at
rem http://localhost:3777, this computer only. Does nothing if it's already
rem running. Output goes to .data\server.log. Stop it with stop-local.cmd.
cd /d "%~dp0.."
powershell -NoProfile -WindowStyle Hidden -Command "$r = (Get-Location).Path; if (-not (Get-NetTCPConnection -LocalPort 3777 -State Listen -ErrorAction SilentlyContinue)) { New-Item -ItemType Directory -Force (Join-Path $r '.data') | Out-Null; Start-Process -FilePath 'npm.cmd' -ArgumentList 'run','local:start' -WorkingDirectory $r -WindowStyle Hidden -RedirectStandardOutput (Join-Path $r '.data\server.log') -RedirectStandardError (Join-Path $r '.data\server-errors.log') }"
