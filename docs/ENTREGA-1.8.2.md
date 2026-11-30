# MGT 1.8.2 — vista previa Lottie corregida

Esta entrega incluye el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.8.2-portable/MGT.exe`.

Corrige el error `Failed to execute 'drawImage' ... canvas ... width or height of 0` al importar Lottie en una pista visual. El iframe del clip conserva dimensiones durante la preparación, aunque permanece invisible hasta que su primer fotograma está listo. Los demás tipos de clip mantienen su comportamiento previo.

La corrección se verificó en la interfaz con `lottie-prueba.json` y `fire.json`, comprobando que la animación produce píxeles visibles. Se conservan las funciones, el contrato y los prompts de la entrega anterior.
