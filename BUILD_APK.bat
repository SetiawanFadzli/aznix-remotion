@echo off
title Build AznixRemotion Standalone APK
cd /d "%~dp0"

echo [1/3] Build Next.js Static Web Bundle...
call node scripts/build-standalone-web.mjs
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal build static Next.js.
    pause
    exit /b 1
)

echo [2/3] Sync Capacitor...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal sync Capacitor.
    pause
    exit /b 1
)

echo [3/3] Building Debug APK...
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
echo [SUKSES] Standalone APK berhasil dibuat di:
echo %~dp0android\app\build\outputs\apk\debug\app-debug.apk
pause
