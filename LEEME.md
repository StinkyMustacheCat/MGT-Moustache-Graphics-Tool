# MGT 1.8.4 · Windows x64

Para usar MGT, descarga el **Editor portable** desde la [página de releases](https://github.com/StinkyMustacheCat/MGT-Moustache-Graphics-Tool/releases/tag/v1.8.4), extrae el ZIP completo en una carpeta y abre `MGT.exe` o `Iniciar MGT.cmd`. No ejecutes el programa dentro del ZIP.

La vista **Escenario + Código** permite editar la composición y su JSON en paralelo. MGT incluye una línea de tiempo de pistas visuales y de audio, proyectos `.mgtproj` portables y exportación de vídeo. Consulta `docs/ARRANQUE.md` si necesitas resolver problemas de inicio.

El **Engine autónomo** es una descarga distinta, destinada a integradores. Expone contratos locales para assets y transiciones, pero no instala plugins ni incluye adaptadores para NLE; cada aplicación anfitriona debe desarrollar y validar su propia integración. Consulta `engine/docs/README.md`.

Para detener MGT, usa `Detener MGT.cmd`. Las versiones y avisos de componentes están en [COMPONENTES.json](COMPONENTES.json); el código y los binarios se distribuyen bajo sus licencias correspondientes.
