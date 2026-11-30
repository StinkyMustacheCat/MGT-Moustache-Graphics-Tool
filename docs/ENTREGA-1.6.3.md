# MGT 1.6.3 — entrega única

Esta entrega contiene dos carpetas independientes:

- `MGT-1.6.3-portable/`: editor de MGT completo. Extrae la carpeta y abre `MGT.exe`.
- `MGT-1.6.3-engine/`: motor autónomo para Prometheus. No incluye `MGT.exe` ni necesita abrir la interfaz. El desarrollador de Prometheus debe iniciar `runtime/node/node.exe motor/server.cjs` con ventana oculta y `MGT_DATA_ROOT` propio.

El contrato de integración está en `MGT-1.6.3-engine/documentacion/MGT-ASSET-CONTRACT-v2.md`; el contrato v1 continúa en el mismo directorio. Los ejemplos de petición, respuesta, `.mgt.json` y `.mgtproj` están en `MGT-1.6.3-engine/ejemplos/`.

MGT ya entrega el motor y la API, pero **Prometheus todavía debe implementar su adaptador**. No se han añadido transiciones MGT, Web Bridge ni edición de parámetros de audio desde Prometheus.
