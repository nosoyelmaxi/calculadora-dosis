@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Calculadora de Dosis - Inicio
color 0F

echo ===================================================
echo    CALCULADORA DE DOSIS - REACT + VITE
echo ===================================================
echo.
echo [1/3] Revisando carpeta y herramientas...

pushd "%~dp0" 2>nul
if errorlevel 1 goto :bad_directory
if not exist "package.json" goto :missing_project
if not exist "src\App.jsx" goto :missing_project

where.exe node.exe >nul 2>nul
if errorlevel 1 goto :missing_node
where.exe npm.cmd >nul 2>nul
if errorlevel 1 goto :missing_npm

node -e "const [major,minor]=process.versions.node.split('.').map(Number); process.exit(major>22 || (major===22 && minor>=12) || (major===20 && minor>=19) ? 0 : 1)"
if errorlevel 1 goto :old_node

echo Node:
node --version
echo NPM:
call npm.cmd --version
if errorlevel 1 goto :missing_npm
echo.

if exist "node_modules\.bin\vite.cmd" goto :dependencies_ready

echo [2/3] Instalando dependencias (solo la primera vez).
echo Esto puede tardar varios minutos, segun tu conexion.
echo La ventana quedara abierta durante la instalacion.
echo.
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto :install_error

goto :launch

:dependencies_ready
echo [2/3] Dependencias encontradas. No hace falta instalarlas.
echo.

:launch
echo [3/3] Iniciando la aplicacion...
echo Se abrira automaticamente tu navegador cuando Vite este listo.
echo Mantiene esta ventana abierta mientras uses la aplicacion.
echo Para detener el servidor, pulsa Ctrl+C aqui.
echo.
call npm.cmd run dev -- --host 127.0.0.1 --open
if errorlevel 1 goto :start_error
echo.
echo El servidor se ha detenido.
goto :done

:bad_directory
echo [ERROR] Windows no pudo abrir la carpeta del proyecto.
goto :help

:missing_project
echo [ERROR] Faltan package.json o src\App.jsx.
echo Debes extraer TODO el ZIP a una carpeta y ejecutar INICIAR.bat desde alli.
echo No ejecutes el archivo dentro de la vista previa de un ZIP.
goto :help

:missing_node
echo [ERROR] No esta instalado Node.js, o no esta en el PATH de Windows.
echo Instala una version LTS de https://nodejs.org/ y abre de nuevo este archivo.
goto :help

:missing_npm
echo [ERROR] Windows no encuentra npm.cmd.
echo Reinstala Node.js LTS con npm y vuelve a abrir este archivo.
goto :help

:old_node
echo [ERROR] Tu version de Node.js es demasiado antigua para Vite 7.
echo Se necesita Node.js 20.19 o superior en la rama 20,
echo o Node.js 22.12 o superior en la rama 22 (o 24+).
echo Actualiza desde https://nodejs.org/.
echo Version detectada:
node --version
goto :help

:install_error
echo [ERROR] npm no pudo instalar las dependencias.
echo Comprueba la conexion a internet y el mensaje de error anterior.
echo Puedes ejecutar: npm.cmd ci --no-audit --no-fund
goto :help

:start_error
echo [ERROR] Vite no pudo iniciar la aplicacion.
echo Revisa el mensaje mostrado arriba.
goto :help

:help
echo.
echo Para diagnosticar: abre CMD en esta carpeta y ejecuta INICIAR.bat.
echo Si vuelve a fallar, copia o fotografia el error de esta ventana.
echo.
pause
exit /b 1

:done
echo.
pause
exit /b 0
