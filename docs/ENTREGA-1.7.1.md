# MGT 1.7.1 — corrección de importación de vídeo

Esta entrega completa contiene el editor portable y el motor autónomo. Extrae el ZIP y abre `MGT-1.7.1-portable/MGT.exe`.

Corrige el error de `SubtleCrypto.digest` al importar o reemplazar un recurso de vídeo desde los parámetros de MGT. El preparador ahora entrega al control los bytes necesarios para calcular su identificador. Si la carga falla, el vídeo anterior sigue intacto.

Se conserva el contrato de transiciones A/B de 1.7.0. Prometheus no se modifica.
