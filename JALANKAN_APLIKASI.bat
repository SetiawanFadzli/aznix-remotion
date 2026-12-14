@echo off
title AznixRemotion Studio
cd /d "%~dp0"

:: Cek apakah runtime Node.js portabel tersedia di folder proyek
if exist "%~dp0runtime\node.exe" (
    set "NODE_CMD=%~dp0runtime\node.exe"
    set "PATH=%~dp0runtime;%PATH%"
) else (
    set "NODE_CMD=node"
)

:: Jalankan aplikasi via launcher portabel
"%NODE_CMD%" "%~dp0launcher.mjs"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Terjadi kesalahan saat menjalankan aplikasi.
    pause
)
