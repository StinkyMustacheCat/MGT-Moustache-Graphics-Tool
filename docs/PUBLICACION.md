# Preparación de publicación — MGT 1.8.4

Este documento describe la distribución de la versión 1.8.4. El repositorio contiene el código y la documentación; la página de releases ofrece dos paquetes autocontenidos para Windows x64: **Editor portable** para usar MGT y **Engine autónomo** para integraciones propias.

## Alcance de la entrega

- Los ZIP del Editor y el Engine incluyen sus runtimes, avisos y manifiestos SHA-256 internos; cada descarga tiene además un sidecar SHA-256.
- El Editor se extrae completo y se abre con `MGT.exe` o `Iniciar MGT.cmd`. El Engine expone una API local y requiere que cada aplicación anfitriona implemente su propia integración.
- No se incluyen plugins ni adaptadores para DaVinci Resolve, Adobe Premiere Pro, Vegas Pro u otros NLE; no se declara compatibilidad con ellos.
- El repositorio fuente no incluye los runtimes, perfiles, archivos de configuración local ni datos personales de usuario. Los ejemplos y plantillas de demostración se distribuyen en el alcance indicado en `LICENSING.md`.
- Los fuentes exactos de FFmpeg 9.0.1, x264, dav1d y zlib, sus checksums, avisos y receta de construcción se conservan en `third-party/ffmpeg/`.

## Avisos y limitaciones

- Chromium incluido es la distribución comunitaria ungoogled-chromium 151.0.7922.173 para Windows x64. Las licencias y créditos incluidos, su origen y su SHA-256 constan en `COMPONENTES.json`. No es una compilación oficial ni una compilación reproducible garantizada.
- `MGT.exe` mantiene los metadatos FileVersion/ProductVersion `1.4.0.0`; no se reconstruyó porque el compilador de .NET Framework necesario no estaba disponible. La versión funcional del producto y de los paquetes es 1.8.4.
- Se ejecutaron 153 pruebas unitarias. También pasaron las comprobaciones smoke del Editor (servidor, interfaz, ayuda y biblioteca) y del Engine (inicio, JSON y proyecto, render, alfa, audio y cierre).
- Estas comprobaciones no equivalen a probar un equipo limpio, todas las versiones de Windows o todas las aplicaciones anfitrionas. La interoperabilidad depende del adaptador que desarrolle y valide cada anfitrión.
- El aviso de Chromium sobre `--no-sandbox` describe el aislamiento reducido del navegador; consulta `ARRANQUE.md` antes de decidir si continuar.

## Licencias

El código propio de MGT se distribuye bajo GPL-3.0-or-later. Los ejemplos originales identificados en `LICENSING.md` se ofrecen bajo CC0-1.0, y el texto documental conserva los avisos CC BY-SA 4.0 indicados allí. Las dependencias externas mantienen sus propias licencias, avisos y condiciones; no se presenta esta documentación como auditoría jurídica ni como certificación.
