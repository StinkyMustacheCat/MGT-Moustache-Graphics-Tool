# MGT 1.8.1 — corrección de carga de Lottie

Esta entrega incluye el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.8.1-portable/MGT.exe`.

Corrige el error `Cannot read properties of undefined (reading 'validate')`: el servidor ahora entrega los cuatro archivos de Lottie que necesita el editor. Se mantienen las funciones y los prompts de 1.8.0-p1.

Para probarlo, usa **Agregar medio → Lottie JSON** y selecciona `programa/examples/lottie-prueba.json`. También puedes pegar una composición MGT completa en **Código → Agregar a pista**. Si su parámetro Lottie está vacío, añádele el archivo desde las propiedades del clip; pegar solo el JSON Lottie sin envolver no corresponde a esa entrada.
