# MGT 1.8.0 — primer soporte Lottie

Esta entrega incluye el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.8.0-portable/MGT.exe`.

En una pista visual, usa **Agregar medio → Lottie JSON** o arrastra un `.json` Lottie. MGT lo convierte en un clip MGT normal: puede recortarse, moverse y exportarse con transparencia. El JSON queda incrustado en la composición, sin depender de red ni de una ruta externa. En Propiedades puedes reemplazarlo, cambiar posición, tamaño, opacidad y escoger qué ocurre al terminar (mantener, repetir u ocultar). También puedes usar un recurso Lottie desde una composición MGT propia mediante un parámetro de tipo `lottie` y `ctx.lottie`.

**Alcance inicial:** JSON de formas, sólidos, nulos y precomposiciones internas; máximo 4 MB por archivo, dos recursos por composición, 2048 px por lado y 120 s. No se admiten aún imágenes, fuentes, texto, audio, expresiones ni referencias externas. Los archivos incompatibles se rechazan con un mensaje; no se convierten silenciosamente. Incluye `examples/lottie-prueba.json` para una prueba manual rápida.

La reproducción usa el reloj de MGT y se ha probado con búsquedas no secuenciales y alfa en Chromium. El contrato de transiciones v1 y Prometheus no se modifican. Se recomienda probar Lottie reales antes de la siguiente cota de estabilización conjunta.

Esta entrega completa incorpora la revisión de prompts **1.8.0-p1**: el prompt general y los especializados de motion graphics, imágenes, vídeo/recursos animados, 3D y subtítulos permiten describir composiciones mixtas desde un solo prompt. Incluyen el patrón de declaración de Lottie. El prompt de transiciones A/B conserva su contrato separado.
