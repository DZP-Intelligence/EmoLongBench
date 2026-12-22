@echo off
setlocal
cd /d "%~dp0"
set "IMG=emolongbench-standalone:v1"
docker info >nul 2>&1
if errorlevel 1 (
  echo Start Docker Desktop in Linux container mode first.
  goto failed
)
docker image inspect %IMG% >nul 2>&1
if errorlevel 1 (
  docker load -i EmoLongBench-standalone-v1-linux-amd64.tar.gz
  if errorlevel 1 goto failed
)
if not exist outputs mkdir outputs
if /i "%~1"=="--smoke" goto smoke
if not exist .env (
  copy /y .env.example .env >nul
  echo Created .env. Fill in your API settings, save and run again.
  notepad .env
  goto end
)
docker run --rm --read-only --shm-size=128m --cap-drop ALL --security-opt no-new-privileges --env-file .env -v "%CD%\outputs:/outputs" %IMG% %*
if errorlevel 1 goto failed
goto end
:smoke
docker run --rm --network none --read-only --shm-size=128m --cap-drop ALL --security-opt no-new-privileges -v "%CD%\outputs:/outputs" %IMG% --smoke
if errorlevel 1 goto failed
:end
pause
exit /b 0
:failed
echo Failed. See the message above.
pause
exit /b 1
