@echo off
title Agencia IA OS
cd /d "%~dp0"
echo Iniciando base de datos local...
call npx prisma dev --name agencia-ia --detach >nul 2>&1
echo Abriendo http://localhost:3100 ...
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3100"
call npm run dev -- -p 3100
