@echo off
rem Stops the Top Marketer Toolkit running in the background on port 3777.
powershell -NoProfile -Command "$c = Get-NetTCPConnection -LocalPort 3777 -State Listen -ErrorAction SilentlyContinue; if ($c) { $c | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }; 'Stopped.' } else { 'It was not running.' }"
pause
