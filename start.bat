@echo off
echo.
echo  Metron Matrix -- Metrea Demo
echo  ================================
echo.
echo  Installing dependencies...
call npm install
echo.
echo  Starting server...
node server.js
pause
