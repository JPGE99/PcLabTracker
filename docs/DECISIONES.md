# Registro de decisiones (ADR ligero)

Las siguientes entradas diferencian el diseño académico de las decisiones de implementación. Ninguna entrada demuestra código ejecutado. Cuando se resuelva una, actualizar estado, fecha, opciones consideradas, decisión/justificación, consecuencias y referencia al acuerdo humano; no borrar la historia. Los cambios materiales requieren aprobación antes de implementarse.

| ID | Asunto | Estado | Base / resolución pendiente |
|---|---|---|---|
| D-01 | Arquitectura y stack | Línea base académica | Avance 3: monolito modular, capas, Angular, Node.js/Express, MySQL (sustituido por SQLite con `node:sqlite` según D-16), red local, web adaptable. Verificar integración en F02/F03. |
| D-02 | Lenguajes | Por aprobar | TypeScript en Angular y JavaScript en backend; precisar discrepancia del Avance 3, sin migraciones no autorizadas. |
| D-03 | Versiones y entorno | Pendiente F00/F02 | Versiones compatibles, sistema operativo, gestor de dependencias, conexiones y migraciones SQLite (D-16) y modo de arranque reproducible; evaluar si herramientas adicionales aportan valor. |
| D-04 | Permisos | Acordada en F01 | Provisión inicial a cargo del responsable del entorno. Altas posteriores a cargo del administrador. Administración y soporte consultan inventario completo. El catálogo del solicitante omite ID de inventario, serie y equipos dados de baja. |
| D-05 | Solicitudes simultáneas, reservas y consulta de disponibilidad | Acordada en F01 | Cada equipo admite una sola solicitud abierta, pendiente o aprobada, incluso entre distintos solicitantes. La aprobación crea una reserva exclusiva hasta entrega o cancelación. Si no se puede solicitar ningún equipo, se ofrece la devolución prevista más próxima como estimación. |
| D-06 | Fechas y ampliaciones | Acordada en F01 | La fecha solicitada sirve de referencia y la entrega real cuenta como día 1 en la zona del laboratorio. Los registros conservan el desplazamiento UTC. El administrador puede autorizar una sola ampliación de 1 a 7 días naturales en un préstamo activo. Los días se suman al límite original, incluso si ese plazo ya venció. |
| D-07 | Transiciones de equipos | Acordada en F01 | El solicitante cancela sus pendientes. El administrador cancela pendientes o aprobadas antes de entregar y puede dar de baja o reactivar equipos sin préstamo activo. Para enviar un equipo a mantenimiento, el administrador cancela sus solicitudes pendientes o aprobadas y libera la reserva. El técnico registra la intervención y puede devolver el equipo a disponible al terminarla satisfactoriamente. Si hay un préstamo activo, el ingreso a mantenimiento se tramita al registrar la devolución. |
| D-08 | Consistencia | Línea base + diseño pendiente F02 | El bloqueo por fila previsto para MySQL queda sustituido por D-16. Diseñar transacciones SQLite, validaciones atómicas y restricciones en todas las operaciones relacionadas; no depender de notificaciones UI. |
| D-09 | Sesiones y seguridad | Línea base + diseño pendiente F02 | Sesiones/bcrypt/HTTPS; acordar almacenamiento, cookies, CSRF según arquitectura, expiración, manejo de errores, datos mínimos y configuración de pruebas. |
| D-10 | API, esquema y UI | Pendiente F02 | Contratos, errores, claves, auditoría, esquema y migraciones SQLite (D-16) y diagramas; evitar inventar campos o dependencias. |
| D-11 | Alcance RF-09/10 | Acordada en F01 | Mantener RF-09 y RF-10 con prioridad media en F10A y F10B, después del núcleo RF-01…08. |
| D-12 | Herramientas y CI | Pendiente F02/F03 | Seleccionar suite mínima y reproducible; CI desde F03, entrega con revisión humana; no exigir producción. |
| D-13 | Protocolo de calidad | Metas confirmadas en F01 | Conservar las metas de la matriz. F11 detalla protocolo, ventanas y muestras antes de acreditar resultados. |
| D-14 | Observer | Propuesta no aprobada | Puede actualizar UI si existe necesidad; no es mecanismo de consistencia ni obligación de usar un patrón. |
| D-15 | Convención de documentación | Propuesta operativa inicial | AGENTS en raíz, plan, estado, trazabilidad, decisiones e informes en docs; no duplicar fuentes. Adoptar si el equipo lo acepta, preservar convenciones existentes. |
| D-16 | Motor de persistencia | Aprobada por el equipo en F00 | SQLite con `node:sqlite`. Ver [detalle](#d-16). |

## D-16

**Registro del 2026-12-18.** Aprobación explícita del equipo comunicada en el encargo F00.2, apartados 4–7. La aprobación se limita al cambio tecnológico. [Evidencias y antecedentes](fases/F00-auditoria.md).

**Alternativas y decisión.** Conservar MySQL del Avance 3 permitiría bloqueo por fila, pero exigiría administrar un servidor adicional que F00 no encontró. Para un laboratorio con backend centralizado, el equipo eligió SQLite integrado en Node.js mediante `node:sqlite`. Simplifica instalación, transporte del prototipo y pruebas aisladas. La escala objetivo de 2,000 equipos y 20 usuarios concurrentes aún exige medición. Se mantienen las tres capas y las demás tecnologías, incluidas sesiones y bcrypt.

**Persistencia.** SQL parametrizado sin ORM inicial. Solo el backend abrirá el archivo persistente en disco local del servidor, con ruta configurable. No compartirlo en red. En F03 excluir de Git datos, archivos auxiliares y respaldos. El esquema versionado, las migraciones, los estados y las conexiones se definirán en F02.

**Integridad.** SQLite admite múltiples lectores y un escritor a la vez. Validar dentro de transacciones breves y respaldar las reglas con restricciones. En F02 evaluar `BEGIN IMMEDIATE`, claves foráneas, índice único parcial para RN-01, WAL, tiempo de espera y tratamiento controlado de `SQLITE_BUSY`. Revisar consultas e índices. WAL no habilita escritores simultáneos. Las llamadas síncronas de `DatabaseSync` pueden bloquear temporalmente el bucle de eventos de Node.js. Medir antes de considerar workers, colas o servicios adicionales.

**Validación y recuperación.** Usar memoria para pruebas aisladas y archivos temporales reales para persistencia, concurrencia con conexiones independientes y restauración. Sustituir mysqldump por la API `backup` programada según RNF-05 del [plan](PLAN_MAESTRO.md). El procedimiento y las pruebas siguen pendientes.

**Revisión futura.** Reabrir si las mediciones de RNF-02 evidencian contención o latencia inaceptable, si no se satisfacen integridad o recuperación, o si cambia la topología a varios servidores con escrituras compartidas.

## Decisiones en revisión durante F01

El equipo confirmó estas reglas y alcances mediante sus respuestas del 2026-12-18 en el chat de trabajo. Véanse [los acuerdos y la verificación propuesta](fases/F01-requisitos.md#acuerdos-confirmados) y [los puntos para la revisión](fases/F01-requisitos.md#puntos-para-la-revisión). La representación del desplazamiento UTC y de la zona del laboratorio corresponde a F02.

## Plantilla de nueva decisión
- ID, fecha, estado (propuesta/aprobada/rechazada/sustituida).
- Contexto y requisito afectado; alternativas reales y compromisos.
- Decisión y justificación; impacto en código, datos, contratos y pruebas.
- Aprobación humana (rol, fecha, referencia); evidencia y revisión futura si aplica.
