# Qué cambió respecto a la integración anterior

La demo HTML en iframe fue sustituida por componentes React reales. La aplicación contiene:

1. `src/AdvancedApp.jsx`: navegación, menú, tema, peso del paciente, restablecimiento y enlaces originales.
2. `src/advanced/{Dosis,Peso,Gammas,Quemado,Balance,Interacciones}.jsx`: seis módulos, entradas controladas, ejemplo y cálculos reactivos.
3. `src/advanced/logic.js`: fórmulas y validación numérica puras, separadas del renderizado, con `logic.test.js`.
4. `src/advanced/demoData.js`: registros ilustrativos extraídos del HTML de Claude, sin aval clínico.
5. `src/advanced/advanced.css`: diseño móvil de Claude, aislado para no alterar el diseño clásico.
6. `src/ClassicApp.jsx`: calculadora React anterior, conservada íntegra con insulina/heparina, reseñas y donaciones.

No se requiere internet durante la ejecución si la PWA se instala correctamente tras la primera visita, con excepción de enlaces externos como formularios y donaciones. Para desarrollar/compilar se requieren dependencias Node instaladas.
