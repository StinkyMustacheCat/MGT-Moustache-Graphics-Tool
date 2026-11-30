# MGT 1.8.4 — Escenario + Código

Esta entrega completa incluye el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.8.4-portable/MGT.exe`.

La vista **Escenario + Código** muestra juntos la composición y su editor JSON. El divisor se puede arrastrar para cambiar la anchura y recuerda el ajuste. En ventanas estrechas los paneles se apilan. La línea de tiempo y el transporte permanecen a la vista.

Seleccionar un clip MGT muestra su código con los parámetros actuales; **Actualizar este MGT** valida y reemplaza únicamente su composición, conservando su posición y recorte. Si el código no es válido, el clip anterior permanece intacto. Al seleccionar un espacio vacío se muestra el borrador para **Agregar a pista**. Los borradores sin aplicar se conservan por selección durante la sesión; no se guardan dentro del proyecto hasta aplicarlos.

Se conservan los controles de propiedades, el menú contextual, el flujo de importación y las correcciones de Lottie y exportación MOV de 1.8.3.

La entrega se publica en dos paquetes independientes para Windows x64: **Editor portable** para usar MGT y **Engine autónomo** para integraciones propias. El Engine incluye los contratos de assets v1/v2 y de transiciones A/B v1; no incluye plugins ni adaptadores para aplicaciones anfitrionas o NLE.

El ejecutable `MGT.exe` conserva la metadata FileVersion/ProductVersion `1.4.0.0`. El compilador de .NET Framework requerido para reconstruirlo no estaba disponible, así que el binario no se modificó ni se le atribuyó una versión que no tiene. La versión funcional del producto y de los paquetes es 1.8.4.
