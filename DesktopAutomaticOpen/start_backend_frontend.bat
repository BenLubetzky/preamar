@echo off
start "Preamar backend" /min /D "C:\Users\b0508\Desktop\Preamar\backend" cmd /k ".venv\Scripts\python.exe -m uvicorn app.main:app --reload"
start "Preamar frontend" /min /D "C:\Users\b0508\Desktop\Preamar\frontend" cmd /k "npm run dev"

:wait
curl -s -o nul http://localhost:3000 || (timeout /t 1 /nobreak >nul & goto wait)
start msedge --app=http://localhost:3000