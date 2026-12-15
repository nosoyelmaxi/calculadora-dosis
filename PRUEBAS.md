# Pruebas realizadas — integración React (17-11-2026)

## Pruebas automáticas

`npm run test`: 7 suites con `node:test`, **7 pasadas**. Verifican:

- Números decimales chilenos y rechazo de entradas inválidas.
- Regla de tres con conversión mcg ↔ mg; rechazo de mezclas UI / mg.
- Macrogoteo, microgoteo y mL/h.
- mg/kg por día y por toma; comprobación de un límite configurado.
- Concentración y conversiones inversas en gammas y vasopresina.
- Índice de Garcés, Parkland y rechazo de superficie quemada mayor de 100 %.
- Ingresos, egresos y pérdidas insensibles del balance hídrico.

## Interfaz React en navegador

Se comprobó en Chromium (viewport 390–400 px) la renderización de todos los módulos, sus cambios de estado y navegación. Para esta verificación se utilizó un paquete temporal de QA generado localmente con Babel (no incluido en la entrega); se mantienen los componentes originales React y su CSS. Observaciones:

| Prueba | Salida React observada |
|---|---|
| Dosis: 20 mg en presentación 50 mg / 5 mL | 2 mL |
| Goteo: 3.000 mL en 24 h, 20 gotas/mL | 42 gotas/min y 125 mL/h |
| Por peso: 15 mg/kg, 70 kg | 1.050 mg |
| Gammas: 4 mg / 250 mL; 70 kg; 0,1 mcg/kg/min | 26,3 mL/h |
| Gammas inversas: 26,25 mL/h, misma mezcla | 0,1 mcg/kg/min |
| Garcés: 35 años; A=10, AB=15, B=5 % | 90 puntos |
| Parkland: peso 70 kg, 30 % y factor 4 | 8.400 mL |
| Balance: ingresos 2.500 mL, egresos 1.750 mL, PI=840 mL | −90 mL |
| Interacciones: ejemplo de cuatro medicamentos | 3 fichas en el catálogo demo |

## Comprobación de código

- ESLint: **sin errores**.
- Parseo de JSX de todos los componentes: **sin errores**.
- Renderización React desde servidor para cada uno de los seis módulos: **sin errores**.
- La versión clásica se mantiene como componente React original y accesible desde el menú de la nueva interfaz.

## Limitaciones conocidas

- **La compilación de producción `npm run build` no pudo ejecutarse en este contenedor:** las dependencias copiadas del ZIP del usuario tienen binarios nativos de Windows; faltan los binarios Linux de Rollup/Esbuild y no fue posible descargarlos aquí. Instalar las dependencias en Windows (`npm install`) y ejecutar `npm run build` antes de publicar.
- Las pruebas son **funcionales/matemáticas**, no sustituyen validación clínica ni revisión de formularios farmacológicos.
- El catálogo de interacciones de Claude es **solo demostrativo** y no debe utilizarse para decidir tratamientos.
