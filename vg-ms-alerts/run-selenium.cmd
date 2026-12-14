@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0ci\run-selenium.ps1"
exit /b %ERRORLEVEL%
