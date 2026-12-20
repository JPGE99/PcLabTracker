# F03 — Inicialización y entorno local reproducible

## Identificación y alcance

El equipo aprobó F02 y autorizó F03 en el chat. Inicio en `main` sobre `8ee5f59224c4d8d34866466d94fb034f31bd6790` con árbol limpio. Se revisaron las instrucciones del repositorio, el plan, el estado, la trazabilidad, las decisiones y los informes de fases. F03 prepara el esqueleto y la evidencia técnica de arranque. Los RF, RN y RNF de negocio conservan su estado técnico.

## Cambios y decisiones

| Área | Evidencia y resultado |
|---|---|
| Versiones | Node 26.13.0 y npm 11.20.0 en Windows. Angular 22.3.4, CLI y builder 22.3.2, TypeScript 6.0.3, RxJS 7.8.2 y Express 5.3.0, fijados en el manifiesto y el archivo de bloqueo. Compatible con la [matriz de Angular](https://angular.dev/reference/versions) y el [mínimo de Express 5](https://expressjs.com/en/starter/installing.html). |
| Angular | Proyecto TypeScript en `web/` con vista de diagnóstico y proxy de desarrollo. El build genera archivos estáticos que Express sirve desde el mismo origen que la API. |
| Express | Módulo ES en `server/`. `GET /api/v1/health` comprueba la versión del esquema desde SQLite y devuelve `503` genérico si la base no responde. F03 restringe la escucha al entorno local de loopback. |
| SQLite | Archivo configurable mediante `PCLAB_DB_PATH` y ausente de Git. Se activa WAL para el archivo y se prueban claves foráneas. Migración base numerada y aplicada en transacción, con identidad SQLite y registro de versión. No se han añadido tablas de usuarios, inventario o préstamos. |
| CI | Workflow de GitHub Actions para `push` y `pull_request` con permisos de lectura. Fija Node desde `.node-version` y ejecuta instalación limpia, pruebas, build y humo. [Documentación de GitHub Actions para Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs). |

El [README de instalación](../../README.md) incluye comandos, configuración y prueba manual. Se utilizó un solo manifiesto npm para compartir el archivo de bloqueo y evitar herramientas adicionales de monorepo. La comprobación de salud es auxiliar y queda documentada en el [contrato](../diseno/api.md).

## Pruebas y evidencias

| Comprobación | Ejecutado en Windows local | Resultado |
|---|---|---|
| Resolución e instalación | `npm view` y `npm install --cache .npm-cache` con acceso autorizado al registro | La consulta inicial en el entorno restringido obtuvo `ENOTFOUND`. La consulta autorizada verificó las versiones y la instalación generó `package-lock.json`. |
| Instalación reproducible | `npm ci --offline --cache .npm-cache --logs-max=0 --no-update-notifier --no-audit --no-fund` | Código 0 y 304 paquetes instalados de nuevo desde el archivo de bloqueo y la caché. npm informó avisos de una dependencia transitiva obsoleta y de scripts de instalación sin política explícita. La compilación y las pruebas funcionaron sin cambiar esa política. |
| Configuración, SQLite y HTTP | `npm test` | 7 pruebas pasaron. Incluyen rechazo de configuración inválida, reapertura con persistencia y migración idempotente, rollback con migración fallida, rechazo de archivo ajeno y esquema futuro, y respuestas HTTP 200, 404 y 503. |
| Compilación Angular | `npm run build` | Código 0. Se generaron HTML, JavaScript y CSS en `dist/pclabtracker/browser`. |
| Humo integrado | `npm run smoke` | Código 0. Express sirvió el HTML y los scripts compilados y devolvió el estado SQLite con versión de esquema `1`. Se usaron archivos temporales. |
| Punto de entrada real | `node --env-file-if-exists=.env server/start.js` como proceso hijo con SQLite temporal | Código 0. Se obtuvo HTTP 200 tanto para `/` como para `/api/v1/health` dentro del mismo entorno de ejecución. |
| Exclusión del repositorio | `git check-ignore` | Se comprobó que configuración privada, base, auxiliares, respaldos, cachés y compilación quedan ignorados. |
| Consistencia del cambio | `git diff --check HEAD`, revisión de archivos nuevos, enlaces y `package-lock.json` | Código 0 con avisos LF/CRLF. Los archivos nuevos carecen de espacios al final de línea. Se conservaron las 18 filas de requisitos y reglas y se verificaron 62 enlaces relativos. El bloqueo incluye las variantes de esbuild para Windows y Linux x64. |

## Revisión manual

1. En PowerShell y desde la raíz, instalar con `npm.cmd ci`, compilar con `npm.cmd run build` e iniciar con `npm.cmd start`.
2. Abrir [la vista](http://127.0.0.1:3000/) y [el endpoint de salud](http://127.0.0.1:3000/api/v1/health). Deben mostrar el servicio disponible y la versión de esquema 1.
3. Cerrar y volver a iniciar. El archivo SQLite persiste y su registro sigue con una sola migración. Ejecutar `npm.cmd test` y `npm.cmd run smoke` para reproducir los casos aislados.
4. Al publicar el commit de F03, revisar que GitHub Actions termine el job `smoke` y vincular la ejecución real a la aprobación.

## Riesgos y cierre humano

Durante la revisión, el equipo informó que PowerShell seleccionó `npm.ps1` y que la política de ejecución bloqueó ese archivo. Se comprobó que `npm.cmd` está disponible y devuelve npm 11.20.0. Las instrucciones para PowerShell se actualizaron para seleccionar ese iniciador de Windows y conservar la política vigente.

La cadena de CI se verificó localmente. Queda pendiente ejecutar GitHub Actions sobre el workflow publicado. El navegador integrado agotó el tiempo de espera al acceder al loopback del proceso, por lo que el renderizado interactivo queda por comprobar. La evidencia disponible es de compilación y tráfico HTTP. Integración institucional, sesiones, usuarios, concurrencia de negocio, recuperación y mediciones RNF corresponden a fases posteriores.

F03 queda en revisión humana y F04 sigue pendiente. `main` permanece en el commit de partida, con cinco documentos modificados y 25 archivos nuevos sin preparar para commit. El índice y las referencias de Git se conservaron.
