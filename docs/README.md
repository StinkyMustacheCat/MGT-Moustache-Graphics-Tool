# Moustache Graphics Tool (MGT) 1.8.4

Este repositorio contiene el código fuente del Editor portable y del Engine autónomo para Windows x64. La vista **Escenario + Código** muestra la composición junto al editor JSON; el Engine ofrece contratos locales de assets y transiciones para integraciones propias.

## Desarrollo local

Requiere Node.js 24, Playwright Core 1.62.1, un navegador compatible y FFmpeg con libx264, dav1d (para AV1), zlib (para PNG) y ffprobe. Consulta [COMPONENTES.json](COMPONENTES.json) para versiones, checksums y avisos. Copia `config.example.json` a `config.json` y ajusta las rutas locales; el archivo generado queda fuera de Git.

Ejecuta `node launcher.cjs` para abrir el Editor. Las pruebas unitarias se ejecutan con `node --test tests/*.test.cjs`; las pruebas de integración requieren las dependencias anteriores y se ejecutan individualmente desde `tests/`. La guía de construcción está en [BUILD.md](BUILD.md).

## Distribución y licencias

Los ZIP de Editor y Engine incluyen los runtimes y avisos necesarios; este repositorio conserva el código, las fuentes exactas de FFmpeg y sus bibliotecas, licencias, checksums y receta de construcción, pero no los binarios de runtime. El código propio de MGT se publica bajo GPL-3.0-or-later. Las dependencias externas mantienen sus propias licencias; consulta [LICENSING.md](LICENSING.md).

El `MGT.exe` incluido en la descarga identifica su FileVersion/ProductVersion como `1.4.0.0`; esa metadata del lanzador no se actualizó para esta entrega. La versión funcional del producto y de los paquetes es 1.8.4.
