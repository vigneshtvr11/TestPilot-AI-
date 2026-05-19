@echo off
REM This file is a SCRIPT to RUN, not a folder to "cd" into.
REM WRONG: cd C:\...\AI_automation.\run_api.cmd   (no dot before \ ; do not cd into .cmd files)
REM RIGHT:  cd C:\...\AI_automation
REM          run_api.cmd
REM Or from anywhere:  full path to run_api.cmd
cd /d "%~dp0"
echo.
echo === AI Test Assistant - API server ===
echo Folder: %CD%
echo.
if not exist ".venv\Scripts\python.exe" (
  echo Missing .venv - create it: python -m venv .venv
  echo Then: .venv\Scripts\pip install -r requirements.txt
  pause
  exit /b 1
)
if "%API_PORT%"=="" set API_PORT=12777
echo API: http://127.0.0.1:%API_PORT%/   Docs: http://127.0.0.1:%API_PORT%/docs
".venv\Scripts\python.exe" -m uvicorn ai_test_assistant.web_api:app --reload --host 127.0.0.1 --port %API_PORT%
