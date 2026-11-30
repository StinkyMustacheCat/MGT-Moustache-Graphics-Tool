# MGT 1.8.3 — guardado MOV/MP4 coherente

Esta entrega incluye el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.8.3-portable/MGT.exe`.

El cuadro **Guardar video** ahora propone QuickTime MOV (`.mov`) cuando el trabajo generado es MOV ProRes 4444, y MP4 (`.mp4`) cuando es H.264. Antes siempre proponía MP4, aunque el archivo generado fuera MOV. El tipo se toma del resultado ya exportado, no de una selección posterior del panel.

La exportación MOV con alfa del motor se conserva sin cambios. Para obtener un fondo transparente, la composición no debe pintar un fondo opaco sobre el lienzo.
