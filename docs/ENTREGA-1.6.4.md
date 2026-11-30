# MGT 1.6.4 — duración propia de MGT

Esta entrega incluye el editor portable y el motor autónomo. Extrae el ZIP completo; inicia el editor con `MGT.exe`. Prometheus todavía necesita su propio adaptador.

Al seleccionar un clip MGT hay ahora dos controles distintos: **duración visible en la pista** y **duración propia de la animación**. La segunda reescala el reloj interno del MGT sin cambiar el tramo visible. Por ejemplo, un MGT de 10 s con duración propia de 20 s y clip visible de 10 s muestra únicamente la primera mitad de la animación, a mitad de velocidad. Si se alarga el borde derecho a 20 s, se ve completa. Los recortes siguen siendo no destructivos y no cambian la velocidad.

La duración propia se guarda dentro del proyecto `.mgtproj`; no modifica el `.mgt.json` original. No afecta a clips de vídeo, imágenes ni audio. La vista previa y la exportación aplican el mismo cálculo de fotogramas. La animación debe estar vinculada al reloj MGT (`ctx.time`, `ctx.progress` o medios gestionados por MGT); las animaciones autónomas del navegador que no utilicen ese reloj no se reescalan.

En el ZIP, `MGT-1.6.4-portable/` es el editor completo y `MGT-1.6.4-engine/` es el motor sin interfaz. El contrato de integración vigente sigue siendo v2; esta entrega no añade controles de duración propia a la API de assets de Prometheus.
