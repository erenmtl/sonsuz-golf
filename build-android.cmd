@echo off
setlocal
set "PROJECT_ROOT=%~dp0"
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=apk"

if "%JAVA_HOME%"=="" (
  for /d %%D in ("%LOCALAPPDATA%\Programs\jdk-21\jdk*") do set "JAVA_HOME=%%D"
)
if "%ANDROID_HOME%"=="" (
  set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
)
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%"

cd /d "%PROJECT_ROOT%"
call npx.cmd cap sync android
if errorlevel 1 exit /b 1

cd /d "%PROJECT_ROOT%android"

if /i "%TARGET%"=="apk" (
  call gradlew.bat assembleDebug --no-daemon
  if errorlevel 1 exit /b 1
  copy /y "app\build\outputs\apk\debug\app-debug.apk" "%PROJECT_ROOT%SonsuzGolf-debug.apk" >nul
  echo.
  echo APK HAZIR: %PROJECT_ROOT%SonsuzGolf-debug.apk
  exit /b 0
)

if /i "%TARGET%"=="aab" (
  if not exist "keystore.properties" (
    echo UYARI: android\keystore.properties bulunamadi. Play Store'a yuklemek icin imzalama anahtarinizi ekleyin.
  )
  call gradlew.bat bundleRelease --no-daemon
  if errorlevel 1 exit /b 1
  echo.
  echo AAB HAZIR: %PROJECT_ROOT%android\app\build\outputs\bundle\release\app-release.aab
  exit /b 0
)

if /i "%TARGET%"=="install" (
  call gradlew.bat assembleDebug --no-daemon
  if errorlevel 1 exit /b 1
  adb install -r "app\build\outputs\apk\debug\app-debug.apk"
  adb shell monkey -p com.sonsuzgolf.game -c android.intent.category.LAUNCHER 1
  exit /b 0
)

echo Kullanim: build-android.cmd [apk ^| aab ^| install]
exit /b 1
