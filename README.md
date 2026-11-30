# Moustache Graphics Tool (MGT) 1.8.4

**Descargas para Windows x64**

- **Para usar MGT:** [Editor portable](https://github.com/StinkyMustacheCat/MGT-Moustache-Graphics-Tool/releases/download/v1.8.4/MGT-1.8.4-Editor-Windows-x64.zip) · [SHA-256](https://github.com/StinkyMustacheCat/MGT-Moustache-Graphics-Tool/releases/download/v1.8.4/MGT-1.8.4-Editor-Windows-x64.zip.sha256). Extrae el ZIP completo y abre `MGT.exe`.
- **Para integrar MGT en una aplicación:** [Engine autónomo](https://github.com/StinkyMustacheCat/MGT-Moustache-Graphics-Tool/releases/download/v1.8.4/MGT-1.8.4-Engine-Windows-x64.zip) · [SHA-256](https://github.com/StinkyMustacheCat/MGT-Moustache-Graphics-Tool/releases/download/v1.8.4/MGT-1.8.4-Engine-Windows-x64.zip.sha256). Incluye la API local y sus runtimes; la aplicación anfitriona debe implementar su propia integración.

El editor ofrece la vista **Escenario + Código**, edición multipista, proyectos portables y exportación. El engine expone contratos locales de assets v1/v2 y de transiciones visuales A/B v1. Consulta [la documentación del engine](engine/docs/README.md), sus [contratos](engine/docs/) y los [ejemplos](engine/examples/).

**No se incluyen plugins ni adaptadores para DaVinci Resolve, Adobe Premiere Pro, Vegas Pro ni otros NLE.** El engine no es un plugin instalable; cada aplicación anfitriona debe desarrollar y validar su propio adaptador.

## Desarrollo

Requiere Node.js 24, Playwright Core 1.62.1, un navegador compatible y FFmpeg con libx264, dav1d (para AV1), zlib (para PNG) y ffprobe. Las versiones y avisos figuran en [COMPONENTES.json](COMPONENTES.json). Copia `config.example.json` a `config.json` y ajusta las rutas locales; `config.json` no se publica.

Ejecuta `node launcher.cjs` para abrir el editor. Las pruebas unitarias se ejecutan con `node --test tests/*.test.cjs`; las pruebas de integración requieren las dependencias anteriores y se ejecutan individualmente desde `tests/`. Consulta [la guía de construcción](docs/BUILD.md) y la [bitácora](docs/CHANGELOG.md).

## Código y licencias

El código propio de MGT se publica bajo GPL-3.0-or-later; consulta [LICENSE](LICENSE) y [LICENSING.md](LICENSING.md). Las dependencias externas conservan sus propias licencias. El repositorio no incluye los binarios de Node, Chromium, Playwright Core ni FFmpeg; sí conserva las fuentes de FFmpeg, x264, dav1d y zlib, sus licencias, checksums y receta de construcción. Los ZIP de Editor y Engine incluyen los runtimes y avisos necesarios.

Los ejemplos de `examples/` están sujetos al alcance y las excepciones descritos en [LICENSING.md](LICENSING.md). No se incluyen perfiles ni datos personales de usuario.
