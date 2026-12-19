# F00 — Auditoría inicial y registro documental F00.2

## Identificación y alcance

18 de diciembre de 2026. Codex Desktop, PowerShell 7.7.0. Revisión y aprobación a cargo del equipo. Repositorio JPGE99/PcLabTracker, rama `main`, commit auditado `2c7616f80cfd7887ef3174c5fd4444f69fa67150`. La carpeta de trabajo coincidió con la raíz Git. Se omiten rutas personales. Esfuerzo no medido.

F00 fue de solo lectura. F00.2 autoriza únicamente registrar evidencia y actualizar la tecnología. Los 10 RF, 3 RN, 5 RNF y HU-01…08 siguen pendientes de implementación y comprobación. Ver [trazabilidad](../TRAZABILIDAD.md).

## Auditoría inicial de Codex

**Desviación de procedimiento.** Al abrir el encargo se adelantaron consultas de Git y estructura antes de terminar la lectura obligatoria. Después se completó la lectura y se repitieron las verificaciones pertinentes.

Se revisaron AGENTS.md, docs/README.md, PLAN_MAESTRO.md, ESTADO.md, TRAZABILIDAD.md, DECISIONES.md y fases/PLANTILLA.md. Eran los únicos siete archivos versionados. No había código, dependencias, manifiestos, configuración del prototipo, SQL, migraciones, pruebas, workflows, informes previos, README raíz ni .gitignore. Era el estado esperado antes de F03. ESTADO aún indicaba que faltaba identificar el repositorio.

### Evidencias E-01 a E-35

Comandos agrupados y rutas abreviadas. Se indican códigos individuales solo cuando se registraron. La ausencia de una herramienta es un resultado de inventario.

| ID | Comprobación y comandos | Resultado observado |
|---|---|---|
| E-01…03 | `Get-Content -Encoding UTF8` sobre los siete documentos, `Get-Location`, `git rev-parse --show-toplevel` | Lectura completa y raíz correcta. |
| E-04…08 | `git status -sb`, `git rev-parse HEAD`, `git rev-parse HEAD origin/main`, `git remote`, `git remote get-url origin` con filtro | `## main...origin/main`. HEAD y referencia local coincidentes. Remoto sanitizado github.com/JPGE99/PcLabTracker. |
| E-09…13 | `git ls-files`, `Get-ChildItem -Force -Name`, `Get-ChildItem docs -Force -Recurse -Name`, `git --no-optional-locks status -sb -uall --ignored`, comparación del SHA por `-ceq` | Siete archivos, sin cambios, nuevos ni ignorados detectados. Comparación True. |
| E-14…19 | `[Environment]::OSVersion`, `$PSVersionTable.PSVersion`, `Get-CimInstance Win32_ComputerSystem`, `Get-CimInstance Win32_OperatingSystem`, `Get-ItemProperty` de CurrentVersion | Windows 11 Pro 64 bits, 26H2, 10.0.26300, ASUS System Product Name. Ejecución local restringida. Virtualización subyacente indeterminada. |
| E-20…23 | `Get-Command git,node,npm,npm.cmd,ng,ng.cmd,mysql,mysqld,code,mysqldump`, `git --version`, `node -p "process.version+' '+process.release.lts+' '+process.arch"`, `npm.cmd --logs-max=0 --no-update-notifier --version` | Git 2.56.0.windows.4, Node v26.13.0 Lithium LTS x64 y npm 11.20.0 operativos, salida 0 en las tres versiones. Code localizado. |
| E-24…28 | `Test-Path "$env:APPDATA\npm\node_modules\@angular\cli\package.json"`, `Get-Item` en rutas convencionales, `Get-ItemProperty` en registros de desinstalación HKLM/HKCU, `Get-Command ng,mysql,mysqld,mysqldump` | False para paquete global. Sin Angular CLI, MySQL Server, cliente ni mysqldump detectados. Sin registros coincidentes de MariaDB o XAMPP. |
| E-29…32 | `Get-Service -Name '*mysql*'`, `Get-CimInstance Win32_Service` filtrado por nombre, descripción visible o ruta de mysqld.exe, `Get-Process mysqld,Code -ErrorAction SilentlyContinue` | Cero servicios coincidentes, sin proceso mysqld. Code activo. |
| E-33…35 | `Get-Item` de Code.exe, `Get-Content` y `ConvertFrom-Json` del paquete del editor, `Get-Process Code` con ProductVersion | Registro y paquete 1.151.1, ejecutable y proceso 1.149.1. Impacto bajo, causa sin confirmar. |

El aislamiento denegó inicialmente CIM, servicios y parte del registro y redirigió AppData. Las consultas autorizadas sobre Windows permitieron recuperar los datos. No se descartaron rutas personalizadas, instalaciones portátiles o servidores externos. No se identificó una herramienta instalada únicamente fuera de PATH.

El cierre original con `git --no-optional-locks status --porcelain=v1 -uall` devolvió salida vacía y código 0. Rama y SHA sin cambios, árbol limpio al inicio y al final. No hubo commit ni cambios de configuración.

### Compatibilidad y límites

Node satisfacía el rango ^26.0.0 de [Angular 22.x](https://angular.dev/reference/versions) y el mínimo de Node 18 de [Express 5](https://expressjs.com/en/starter/installing.html). La matriz consultada también indicaba TypeScript >=6.0.0 y <6.1.0 y RxJS ^6.5.3 o ^7.4.0. Sin selección definitiva. Angular CLI global y Express ausentes del proyecto no impedían planificar.

No se ejecutaron versiones de binarios ausentes, conexiones a MySQL, compilación, arranque, pruebas funcionales, regresiones, seguridad, carga, restauración ni CI. No se verificaron permisos de publicación, estado remoto en tiempo real ni originales académicos externos. La falta de MySQL afectaba F03 y la de mysqldump a RNF-05 bajo el diseño inicial.

## Revisión externa de ChatGPT

Según el equipo, el revisor contrastó favorablemente en GitHub el commit y contenido de los siete archivos. También examinó [Sistema-de-punto-de-venta en fa2d1a8](https://github.com/JPGE99/Sistema-de-punto-de-venta/tree/fa2d1a892289764dac13b3971e2a0c7186d8b914) en server.js, schema.sql, package.json, usuarios.js, test/pos.test.js, .gitignore y README.md.

El revisor informó de DatabaseSync, archivo configurable por entorno, esquema versionado, SQL parametrizado, BEGIN IMMEDIATE, COMMIT, ROLLBACK, WAL, espera por bloqueos, claves foráneas, índices únicos parciales, pruebas en memoria y exclusión de datos de Git. El índice parcial one_open_order limita a una cuenta abierta por mesa, antecedente para evaluar RN-01. Codex registra esta atribución sin verificación independiente del sistema externo ni copia de código o datos.

## Verificación manual del equipo y reproducción de Codex

1. En PowerShell con Node disponible ejecutar la consulta aislada.

```powershell
node --input-type=module -e "import { DatabaseSync, backup } from 'node:sqlite'; const db = new DatabaseSync(':memory:'); console.log(db.prepare('SELECT sqlite_version() AS version').get()); console.log('Backup API:', typeof backup); db.close();"
```

2. Confirmar que se imprime la versión del motor y que backup es una función.

| Ejecución | Salida de consulta | Segunda línea | Evidencia |
|---|---|---|---|
| Equipo, posterior a F00 | `[Object: null prototype] { version: '3.54.0' }` | `Backup API: function` | Captura revisada por ChatGPT según el equipo, no adjunta. |
| Codex, F00.2 | `[Object: null prototype] { version: '3.54.0' }` | `Backup API: function` | Reproducción independiente, código 0. |

Solo se confirmó la importación, apertura y consulta en memoria y presencia de la función. No se ejecutó backup ni se demostró persistencia, restauración, concurrencia o rendimiento.

## Decisión y actualización documental F00.2

El equipo aprobó [D-16](../DECISIONES.md#d-16). SQLite mediante node:sqlite sustituye al motor original y resuelve la dependencia de instalación señalada en F00. Se ajustaron AGENTS.md, [plan](../PLAN_MAESTRO.md), decisiones, trazabilidad y [estado](../ESTADO.md), y se creó este informe. Sin cambios de contratos, esquema, dependencias o implementación.

### Riesgos y seguimiento

- F00-01…04. Identificación corregida y dependencias del motor anterior sustituidas. Falta probar persistencia en F03 y recuperación en F11.
- F00-05…10. Versiones, instalación local reproducible, acceso a GitHub y CI pendientes. Revisar opcionalmente la discrepancia del editor.
- F00-11…14. En F01 quedan historias RF-02 y RF-10, ampliaciones, permisos, reservas, estados y protocolos de calidad. Planificar el mes de observación de RNF-03 frente al calendario original. En F02 quedan conexiones, transacciones, restricciones, sesiones, migraciones, API y diseño. Medir contención y bloqueo del bucle de eventos bajo RNF-02.
- R-01, R-02 y R-04 vigentes. Sin evidencia adicional para reevaluar R-03. No se cambiaron probabilidades ni impactos.

### Control documental y cierre humano

F00.2 partió de la misma rama y SHA limpios. Para revisar, ejecutar `git status --short`, `git diff --check` y `git diff`, y leer además este informe nuevo. Se esperan cinco modificaciones documentales y este archivo sin seguimiento, sin errores de espacios. Contrastar los identificadores y textos originales de requisitos con HEAD y revisar los enlaces.

**Resultado de Codex.** Se revisaron el diff por palabras y el informe completo. `git diff --check` devolvió 0 con avisos de conversión futura LF/CRLF. La comparación de las 18 filas con `git show HEAD:docs/TRAZABILIDAD.md` confirmó igualdad salvo las comprobaciones candidatas CP-RN01 y CP-RNF05. La inspección de enlaces con PowerShell comprobó 27 destinos relativos, incluidas anclas, sin roturas. El inventario y la revisión del contenido añadido no detectaron bases, credenciales ni rutas personales. `git status -sb` confirmó solo los seis archivos previstos.

Al entregar F00.2, F00-15 seguía abierto. F00 quedó en revisión, sin commit nuevo. El equipo debía verificar los cambios publicados, identificar el commit documental y registrar fecha, responsable, evidencia y aprobación. F01 aún era una propuesta.

## Aprobación de F00

El 2026-12-18 el equipo confirmó explícitamente la aprobación de F00 en el chat de trabajo después de la verificación del [commit documental `92b8492f2ad78bcac07361bd76a807592ab2f023`](https://github.com/JPGE99/PcLabTracker/commit/92b8492f2ad78bcac07361bd76a807592ab2f023). Se comprobó su publicación en `main`, el alcance de seis archivos documentales y la salida 0 de `git diff --check` contra el commit auditado original. La consulta en memoria se reprodujo con SQLite 3.54.0 y presencia de `backup`. Se cierra F00-15. El equipo autorizó la consolidación documental de F01.
