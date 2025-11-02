@echo off
REM ===================================================
REM  Desinstalar Auto-Start do Windows
REM  Servicos Francieli
REM ===================================================

echo.
echo ╔════════════════════════════════════════════════╗
echo ║     DESINSTALAR AUTO-START DO WINDOWS          ║
echo ╚════════════════════════════════════════════════╝
echo.

set STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set SHORTCUT=%STARTUP_FOLDER%\Sistema Impressao Francieli.lnk

if exist "%SHORTCUT%" (
    del "%SHORTCUT%"
    echo.
    echo ✅ Auto-start removido com sucesso!
    echo.
) else (
    echo.
    echo ⚠️  Auto-start não estava instalado.
    echo.
)

pause
