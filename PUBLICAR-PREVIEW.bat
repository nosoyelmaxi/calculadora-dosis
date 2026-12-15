@echo off
setlocal
cd /d "%~dp0"
title Calculadora de Dosis - Vista previa Vercel

echo ==============================================
echo CALCULADORA DE DOSIS - DESPLIEGUE DE PRUEBA
echo ==============================================
echo Se usara el proyecto existente: calculadora-dosis
echo Equipo: nosoyelmaxis-projects
echo No modificara la pagina publica.
echo.
where node >nul 2>&1
if errorlevel 1 goto NO_NODE
where npm >nul 2>&1
if errorlevel 1 goto NO_NODE

echo [1/5] Instalando dependencias...
call npm ci
if errorlevel 1 goto ERROR

echo [2/5] Ejecutando pruebas...
call npm test
if errorlevel 1 goto ERROR

echo [3/5] Compilando...
call npm run build
if errorlevel 1 goto ERROR

echo [4/5] Revisando inicio de sesion en Vercel...
call npx --yes vercel@latest whoami >nul 2>&1
if errorlevel 1 (
  echo Vercel abrira el navegador para iniciar sesion.
  call npx --yes vercel@latest login
  if errorlevel 1 goto ERROR
)

echo [5/5] Vinculando a Vercel y publicando una PREVIEW...
call npx --yes vercel@latest link --yes --project calculadora-dosis --scope nosoyelmaxis-projects
if errorlevel 1 goto ERROR
call npx --yes vercel@latest deploy --yes --scope nosoyelmaxis-projects
if errorlevel 1 goto ERROR

echo.
echo Listo. Arriba aparece la URL temporal de la vista previa.
echo La pagina publica NO fue actualizada.
pause
exit /b 0

:NO_NODE
echo ERROR: falta Node.js o npm. Instalar desde https://nodejs.org
pause
exit /b 1
:ERROR
echo.
echo ERROR: alguna etapa fallo. Revisa los mensajes anteriores.
pause
exit /b 1
