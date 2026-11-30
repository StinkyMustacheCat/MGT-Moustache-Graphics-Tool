# MGT 1.7.0 — contrato de transiciones A/B

La entrega contiene el editor `MGT-1.7.0-portable/` y el motor autónomo `MGT-1.7.0-engine/`. Extrae el ZIP completo. Para abrir el editor usa `MGT.exe`; para el motor, inicia `runtime/node/node.exe motor/server.cjs` desde la carpeta del motor con un `MGT_DATA_ROOT` propio.

La novedad es una API de transición visual por fotograma con dos entradas A/B. El contrato y sus límites están en `MGT-1.7.0-engine/documentacion/MGT-TRANSITION-CONTRACT-v1.md`; el esquema está en `motor/schemas/mgt-transition-v1.schema.json`; el ejemplo está en `ejemplos/transiciones/crossfade.mgt.json`. El menú «Copiar prompt» del editor incorpora «TRANSICIÓN MGT».

Las composiciones `.mgt.json` y proyectos `.mgtproj` antiguos conservan el contrato de assets v2 y su comportamiento. Las transiciones exigen `kind:"transition"`; no se convierten silenciosamente en clips normales. Prometheus todavía debe implementar su adaptador y su propia mezcla de audio. Esta entrega **no** modifica Prometheus ni añade edición de transiciones a la línea de tiempo interna de MGT.
