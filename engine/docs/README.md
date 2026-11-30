# MGT Engine 1.8.4

El Engine autónomo permite que una aplicación anfitriona inspeccione, preflight y renderice composiciones/proyectos MGT mediante una API local. No requiere abrir la interfaz del Editor. La aplicación anfitriona debe iniciar y cerrar el servidor de acuerdo con los contratos; el paquete no proporciona un adaptador para ningún NLE.

## Contratos

- [Assets v1](MGT-ASSET-CONTRACT.md): composición `.mgt.json`.
- [Assets v2](MGT-ASSET-CONTRACT-v2.md): composición o proyecto `.mgtproj`, parámetros declarados y preflight/render.
- [Transiciones visuales A/B v1](MGT-TRANSITION-CONTRACT-v1.md): entrega de fotogramas RGBA por el anfitrión y respuesta PNG de MGT.

El servidor escucha solo en loopback. Las llamadas requieren el origen local y el token de sesión que indica la API; no expongas el puerto ni el token a la red. Los contratos describen validación, límites y errores explícitos. Las muestras generales están en [`examples/`](../examples/); los fixtures de compatibilidad de assets v2, en [`motor/examples/asset-v2-compat/`](../motor/examples/asset-v2-compat/).

El Engine descargable incluye Node, Playwright Core, Chromium, FFmpeg y los avisos necesarios. Para versiones y hashes, consulta [COMPONENTES.json](COMPONENTES.json). El Engine no es un plugin instalable y cada aplicación anfitriona es responsable de desarrollar y validar su propio adaptador.
