# Publicar en el proyecto Vercel existente

Proyecto Vercel: `calculadora-dosis` (equipo `nosoyelmaxis-projects`).
Sitio de producción: https://calculadora-dosis.vercel.app
Repositorio conectado: https://github.com/nosoyelmaxi/calculadora-dosis (rama `main`).

## Vista previa sin tocar producción

**Windows:** extrae este ZIP y haz doble clic en `PUBLICAR-PREVIEW.bat`.

**macOS/Linux:** extrae el ZIP, abre una terminal dentro y ejecuta `bash PUBLICAR-PREVIEW.sh`.

Se necesitan Node.js y conexión a internet. Inicia sesión con la misma cuenta de Vercel del proyecto cuando se solicite. El script instala dependencias, realiza 15 pruebas automáticas, compila y publica una URL de **Preview**, sin sustituir la URL pública. Se requiere acceso al equipo Vercel para efectuar el despliegue.

## Después de revisar la preview: mantener GitHub sincronizado (recomendado)

**Importante:** el script de preview despliega desde esta carpeta, pero **no actualiza el repositorio GitHub**. Si después se realiza un push de la rama `main` con contenido antiguo, Vercel volverá a desplegar esa versión.

Para actualizar de forma definitiva el proyecto existente:

1. Clona https://github.com/nosoyelmaxi/calculadora-dosis usando GitHub Desktop o `git clone`.
2. Copia los archivos de este ZIP **sobre la copia clonada**, sin eliminar ni reemplazar la carpeta `.git`, y nunca copies `node_modules` ni `.vercel`.
3. Crea una rama, por ejemplo `integracion-farmacos`, y publica esa rama. Vercel generará una Preview de ese cambio.
4. Compara la Preview, revisa el módulo de medicamentos, confirma que carguen ambos JSON.
5. Cuando el equipo apruebe el contenido **y la validación clínica sea adecuada**, fusiona la rama en `main`. Vercel desplegará producción manteniendo la misma URL.

Se recomienda usar GitHub como fuente de verdad para evitar despliegues efímeros que luego se pierdan.

## Limitaciones de seguridad clínica

Este es un **prototipo educativo** sin validación clínica. El módulo de interacciones usa pares extraídos automáticamente de fichas técnicas, no interacciones confirmadas ni clasificadas por gravedad. La ausencia de un par NO demuestra seguridad. No debe presentarse como recurso clínico validado antes de la revisión de profesionales.

Las bases farmacológicas se publican en fragmentos de texto bajo `public/data/`. El módulo React recompone los JSON originales a partir de `manifest.json`. El Service Worker precarga también los archivos `.txt` para consulta sin conexión una vez instalada la PWA.
