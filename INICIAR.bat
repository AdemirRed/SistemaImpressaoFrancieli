@echo off
REM ===================================================
REM  Sistema de Impressão - Servicos Francieli
REM  Auto-start no Windows
REM ===================================================

title Sistema de Impressao - Servicos Francieli

echo.
echo ╔════════════════════════════════════════════════╗
echo ║   SISTEMA DE IMPRESSAO - SERVICOS FRANCIELI     ║
echo ╚════════════════════════════════════════════════╝
echo.
echo Iniciando servidor...
echo.

cd /d "%~dp0"
node servidor.js

pause
