# MGT Engine 1.8.4

Este directorio contiene el código fuente del Engine autónomo. `motor/` incluye el servidor local y el código de render compartido con el Editor; el repositorio no incluye los binarios de Node, Chromium, Playwright ni FFmpeg.

El Engine expone contratos locales de assets v1/v2 y de transiciones visuales A/B v1. Consulta [la guía de integración](docs/README.md), [assets v1](docs/MGT-ASSET-CONTRACT.md), [assets v2](docs/MGT-ASSET-CONTRACT-v2.md) y [transiciones](docs/MGT-TRANSITION-CONTRACT-v1.md). Los ejemplos están en `examples/` y las muestras de compatibilidad v2 en `motor/examples/asset-v2-compat/`.

El ZIP descargable del Engine incluye los runtimes y avisos correspondientes. Es una API local, no un plugin: no se incluyen adaptadores para DaVinci Resolve, Adobe Premiere Pro, Vegas Pro ni otros NLE, ni se declara compatibilidad con ellos.
