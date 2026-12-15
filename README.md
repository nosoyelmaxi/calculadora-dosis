# Calculadora de Dosis — React + Vite + PWA

Integración de la app React original y los seis módulos del prototipo HTML de Claude, ahora **reescritos en React**. Ya no hay iframe ni archivo `modulos.html`.

## Inicio

- Instala Node.js 20.19+ o 22.12+.
- En Windows ejecuta `INICIAR.bat` (o abre una terminal en la carpeta y usa `npm install` seguido de `npm run dev`).
- En Linux/macOS ejecuta `./INICIAR.sh` o `npm install && npm run dev`.
- Abre la dirección que indique Vite, habitualmente `http://localhost:5173`.

## Herramientas y navegación

En el menú de hamburguesa se encuentran seis módulos: Dosis y goteo, Dosis por peso, Gammas y vasoactivas, Gran quemado, Balance hídrico e Interacciones y fichas farmacológicas (datos documentales del equipo). También se preserva la **calculadora clásica**, con sus opciones de insulina U-100 y heparina. El menú mantiene modo oscuro, reseñas y donaciones.

Los módulos comparten el peso del paciente, conservan los campos al navegar y permiten reiniciar solo el módulo activo. La pestaña activa se representa en la URL como `/#gammas`, por ejemplo. La clásica se abre en `/?vista=clasica`.

## Comandos

- `npm run dev` servidor de desarrollo
- `npm run build` compilación PWA
- `npm run preview` revisar el build
- `npm run test` pruebas matemáticas automáticas
- `npm run lint` comprobación ESLint

## Importante: seguridad y limitaciones

Esta app es un **prototipo educativo sin validación clínica**. Las concentraciones, rangos, cálculos de quemaduras y factores de balance deben contrastarse con protocolos y profesionales antes de uso real. Los pares documentales se extrajeron automáticamente de textos de fichas CIMA y **no están validados como interacciones clínicas ni clasificados por gravedad**; que un par no aparezca nunca implica que la combinación sea segura. La base no dispone del apartado específico de efectos adversos. No se almacenan pacientes ni cálculos en un servidor.

La calculadora original está disponible para conservar las funciones previas, no como doble implementación de los nuevos módulos. Se recomienda revisión clínica formal y pruebas con profesionales antes de distribuirla para atención de pacientes.


## Bases farmacológicas del equipo

El módulo **Interacciones y efectos adversos** incluye el catálogo del equipo (1.373 presentaciones y 825 principios activos) y 4.385 pares detectados automáticamente a partir de extractos de fichas CIMA. Se cargan al abrir el módulo; las fichas de consulta se presentan por medicamento y presentación. Incluye 30 nombres adicionales de la tabla de pares sin presentación propia. **Los archivos no contienen efectos adversos estructurados**, por lo que se facilita un enlace para revisar la sección 4.8 de la ficha técnica. Los pares no son una clasificación médica de riesgos.

Consulta `DATOS_FARMACOLOGICOS.md` para la descripción de datos, limitaciones, arquitectura de caché/offline y advertencias de seguridad. Para pruebas automáticas: `npm test`.
