@echo off
title Build AznixRemotion APK
cd /d "%~dp0"

echo [1/2] Sync Capacitor...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal sync Capacitor.
    pause
    exit /b 1
)

echo [2/2] Building Debug APK...
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "PATH=%JAVA_HOME%\bin;%PATH%"

cd /d "%~dp0android"
call gradlew.bat assembleDebug --no-daemon
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build APK gagal.
    pause
    exit /b 1
)

echo.
echo [SUKSES] APK berhasil dibuat di:
echo %~dp0android\app\build\outputs\apk\debug\app-debug.apk
pause
