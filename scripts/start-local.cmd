@echo off
rem Starts the Top Marketer Toolkit on this computer only (http://localhost:3777)
rem in a minimized window. Close that window to stop it.
cd /d "%~dp0.."
start "Top Marketer Toolkit server" /min cmd /c "npm run local:start"
