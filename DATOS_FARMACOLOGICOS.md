# Integración del catálogo farmacológico (noviembre de 2026)

Este proyecto integra los archivos proporcionados por el equipo:
- `public/data/base_datos_app.json`: **1.373 presentaciones**, **825 principios activos** con datos de presentación. Incluye el campo `datos_clinicos` con vía, contraindicaciones, texto de interacciones, URL de ficha técnica y fuente. Parte de los registros contiene campos vacíos.
- `public/data/interacciones.json`: **4.385 pares detectados automáticamente** en textos de fichas de CIMA (AEMPS, España), con extractos y URLs. Contiene además **30 nombres** que solo aparecen en el índice de pares, sin ficha en el catálogo de presentaciones.

**Proveniencia:** datos entregados por el equipo y atribuidos a CIMA (AEMPS). No son un catálogo actualizado mediante API en tiempo real. Las presentaciones nombradas «Chile» y sus fichas de España pueden no ser equivalentes; verifique siempre la formulación específica, el registro local y la vigencia de la ficha. No se ha realizado auditoría clínica de los registros.

## Funcionalidad incorporada

En la pestaña `Interacciones y efectos adversos` se ofrecen dos modos:

1. **Comparar medicamentos:** búsqueda tolerante a tildes, selección de hasta 12 nombres, consulta de pares detectados automáticamente, extractos procedentes de las fichas y enlaces a CIMA. Las coincidencias de formulaciones combinadas se revisan también mediante componentes cuando todos los componentes se encuentran en el catálogo. Cada hallazgo indica cuando procede de un componente. Los nombres solo presentes en el índice pueden utilizarse como comparables, pero no tienen presentación propia.
2. **Fichas y efectos:** presenta las distintas presentaciones, vías, contraindicaciones, texto de interacciones y enlace a la ficha que declara la base. El campo de **efectos adversos no existe** en el JSON recibido; la interfaz evita inventar una lista de reacciones y dirige a consultar la sección 4.8 de la ficha técnica enlazada.

El modo de comparación no atribuye niveles de gravedad ni certifica compatibilidad, y no evalúa duplicidades terapéuticas, dosificaciones individuales, interacciones por clases que no estén incluidas, comorbilidades ni contraindicaciones específicas del paciente.

## Advertencias sobre las menciones automáticas

- `posible_sin_interaccion` es un **indicador de extracción**, no una evaluación farmacológica. Incluso cuando es `true`, debe consultarse el texto y la fuente.
- Una coincidencia de términos no demuestra una interacción verdadera. Por ejemplo, pueden aparecer nombres genéricos como «Acetato», o menciones que aludan a otros medicamentos en el mismo párrafo.
- **«Sin par detectado» no equivale a «sin interacción».** El índice explícitamente no cubre las relaciones descritas solo por grupo terapéutico. No se deben usar estos resultados para decisiones asistenciales.
- Los datos no contienen un campo estructurado `efectos_adversos`, nivel de gravedad, mecanismo validado, recomendación aprobada ni fecha de actualización por registro.

## Arquitectura / PWA

- Ambos archivos JSON permanecen en `public/data/` para trazabilidad. No se modificaron sus contenidos.
- El módulo carga ambos archivos **únicamente al abrir la sección**, para no penalizar otras calculadoras. La aplicación usa caché en memoria durante la sesión.
- La compilación de producción mediante `vite-plugin-pwa` incluye los archivos JSON en el precache de Workbox para consultar el catálogo sin conexión una vez completada la instalación/caché de la PWA. El primer acceso requiere conexión para descargar los datos.
- La interfaz no envía las listas de medicamentos seleccionados a un servidor. Los enlaces a CIMA se abren solo por acción de quien utiliza la app.

## Pruebas

`npm test` ejecuta 15 pruebas automatizadas, incluyendo integridad/recuentos, búsqueda sin acentos, pares simétricos, nombres exclusivos del índice, ausencia de pares, clasificación conservadora y URLs de fuente, además de las fórmulas existentes.

**Pendiente antes de uso clínico:** validación con profesionales de salud, revisión de calidad por fila/presentación, verificación con fuentes regulatorias vigentes (idealmente ISP Chile), identificación fiable de fármacos compuestos, y agregar por fuente autorizada el apartado 4.8 de efectos adversos. También se requieren pruebas de experiencia de usuario y en dispositivos móviles reales.

## Publicación de las bases

En GitHub/Vercel las dos bases se almacenan como fragmentos `.txt` en `public/data/` y se reconstruyen automáticamente en el navegador a partir de `manifest.json`. **El contenido del JSON recuperado es idéntico al recibido**; las pruebas verifican la huella SHA-256 de cada base. Si se reemplazan las bases, ejecuta `node scripts/generar-partes.mjs <base_datos_app.json> <interacciones.json>` antes de publicar.
