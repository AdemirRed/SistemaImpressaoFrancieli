@echo off
REM ===================================================
REM  Instalador de Auto-Start no Windows
REM  Servicos Francieli
REM ===================================================

echo.
echo ╔════════════════════════════════════════════════╗
echo ║      INSTALAR AUTO-START NO WINDOWS            ║
echo ╚════════════════════════════════════════════════╝
echo.
echo Este script irá configurar o sistema para iniciar
echo automaticamente com o Windows.
echo.
pause

REM Criar atalho na pasta de inicialização
set STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set TARGET=%~dp0INICIAR_SILENCIOSO.vbs
set SHORTCUT=%STARTUP_FOLDER%\Sistema Impressao Francieli.lnk

echo.
echo Criando atalho em: %STARTUP_FOLDER%
echo.

powershell -Command "$WScriptShell = New-Object -ComObject WScript.Shell; $Shortcut = $WScriptShell.CreateShortcut('%SHORTCUT%'); $Shortcut.TargetPath = '%TARGET%'; $Shortcut.WorkingDirectory = '%~dp0'; $Shortcut.Description = 'Sistema de Impressao - Servicos Francieli'; $Shortcut.Save()"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ╔════════════════════════════════════════════════╗
    echo ║          INSTALACAO CONCLUIDA!                 ║
    echo ╚════════════════════════════════════════════════╝
    echo.
    echo ✅ O sistema irá iniciar automaticamente quando
    echo    você ligar o computador.
    echo.
    echo 📁 Atalho criado em:
    echo    %STARTUP_FOLDER%
    echo.
) else (
    echo.
    echo ❌ ERRO ao criar atalho!
    echo.
)

pause
