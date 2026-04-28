@echo off
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3999 ^| findstr LISTENING') do (
  taskkill /F /PID %%a >nul 2>nul
)
npx netlify dev --functions-port 3998
