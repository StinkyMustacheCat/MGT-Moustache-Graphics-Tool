# Parche incremental de prompts · MGT 1.8.0-p1

Este parche modifica únicamente seis textos de prompts. No cambia el motor, el formato MGT, el contrato de assets, la versión del ejecutable ni los proyectos guardados. El prompt de transición A/B permanece separado y sin cambios.

## Aplicación

1. Cierra MGT.
2. Conserva una copia de cualquier prompt que hayas personalizado.
3. Extrae el ZIP del parche. Copia su carpeta `MGT-1.8.0-portable` sobre la carpeta homónima de tu entrega 1.8.0, aceptando reemplazar solo los seis archivos `.txt` en `programa/public/prompts/`.
4. Si utilizas el motor autónomo, copia también `MGT-1.8.0-engine` sobre su carpeta homónima; reemplaza solo los seis `.txt` en `motor/public/prompts/`.
5. Abre MGT y vuelve a copiar un prompt desde el menú. El encabezado debe indicar `MGT 1.8.0-p1`.

El prompt general ahora incluye patrones concretos para imagen, vídeo, GIF, SVG animado, Lottie, GLB, subtítulos y 3D. Los especializados conservan sus detalles y aceptan composiciones mixtas. Todos piden un único JSON sin explicaciones externas ni recursos inventados. Los ejemplos con archivos faltantes requieren importarlos después desde Propiedades.

Comprobado con las pruebas de contrato de prompts y una prueba en Chromium del menú y portapapeles. Estas pruebas verifican el texto y su copia, no garantizan que cualquier IA produzca un JSON correcto para todas las solicitudes; conviene probar casos mixtos reales antes de considerar cerrada esta revisión.
