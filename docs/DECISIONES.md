# Registro de decisiones (ADR ligero)

Las siguientes entradas diferencian el diseño académico de las decisiones de implementación. Ninguna entrada demuestra código ejecutado. Cuando se resuelva una, actualizar estado, fecha, opciones consideradas, decisión/justificación, consecuencias y referencia al acuerdo humano; no borrar la historia. Los cambios materiales requieren aprobación antes de implementarse.

| ID | Asunto | Estado | Base / resolución pendiente |
|---|---|---|---|
| D-01 | Arquitectura y stack | Línea base académica | Avance 3: monolito modular, capas, Angular, Node.js/Express, MySQL (sustituido por SQLite con `node:sqlite` según D-16), red local, web adaptable. Verificar integración en F02/F03. |
| D-02 | Lenguajes | Aprobada en F02 | TypeScript en Angular y JavaScript con módulos ES en Express. Aplicada en el esqueleto F03. |
| D-03 | Versiones y entorno | Aprobada en F02, comprobada en F03 local | Node.js 26.13.0, npm 11.20.0, Angular 22.3.4, CLI y builder 22.3.2, TypeScript 6.0.3 y Express 5.3.0. Un manifiesto npm y un archivo de bloqueo. |
| D-04 | Permisos | Acordada en F01 | Provisión inicial a cargo del responsable del entorno. Altas posteriores a cargo del administrador. Administración y soporte consultan inventario completo. El catálogo del solicitante omite ID de inventario, serie y equipos dados de baja. |
| D-05 | Solicitudes simultáneas, reservas y consulta de disponibilidad | Acordada en F01 | Cada equipo admite una sola solicitud abierta, pendiente o aprobada, incluso entre distintos solicitantes. La aprobación crea una reserva exclusiva hasta entrega o cancelación. Si no se puede solicitar ningún equipo, se ofrece la devolución prevista más próxima como estimación. |
| D-06 | Fechas y ampliaciones | Acordada en F01 | La fecha solicitada sirve de referencia y la entrega real cuenta como día 1 en la zona del laboratorio. Los registros conservan el desplazamiento UTC. El administrador puede autorizar una sola ampliación de 1 a 7 días naturales en un préstamo activo. Los días se suman al límite original, incluso si ese plazo ya venció. |
| D-07 | Transiciones de equipos | Acordada en F01 | El solicitante cancela sus pendientes. El administrador cancela pendientes o aprobadas antes de entregar y puede dar de baja o reactivar equipos sin préstamo activo. Para enviar un equipo a mantenimiento, el administrador cancela sus solicitudes pendientes o aprobadas y libera la reserva. El técnico registra la intervención y puede devolver el equipo a disponible al terminarla satisfactoriamente. Si hay un préstamo activo, el ingreso a mantenimiento se tramita al registrar la devolución. |
| D-08 | Consistencia | Aprobada en F02, infraestructura F03 | SQLite con WAL local, transacciones breves y claves foráneas. F03 prueba la migración inicial. Los índices de negocio y la disponibilidad se implementan y verifican en sus fases. |
| D-09 | Sesiones y seguridad | Aprobada en F02, pendiente de implementación | Sesiones de servidor en SQLite separado, bcrypt, HTTPS de mismo origen, protección CSRF y expiración por inactividad y duración absoluta de 30 min y 8 h. |
| D-10 | API, esquema y UI | Aprobada en F02 | Modelo relacional, movimientos de solicitud, contratos bajo `/api/v1` e interfaz por perfil. F03 aporta únicamente diagnóstico e infraestructura. |
| D-11 | Alcance RF-09/10 | Acordada en F01 | Mantener RF-09 y RF-10 con prioridad media en F10A y F10B, después del núcleo RF-01…08. |
| D-12 | Herramientas y CI | Aprobada en F02, base F03 configurada | Node `node:test`, compilación con Angular CLI y flujo de GitHub Actions con instalación reproducible y humo. Cadena local comprobada. Falta la ejecución alojada. |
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

## Propuestas de diseño F02

El [informe de diseño](fases/F02-diseno.md) registra alternativas, límites de verificación y consecuencias de D-02, D-03, D-08 a D-10 y D-12. El [modelo relacional](diseno/datos.md) describe restricciones y transacciones. El [contrato HTTP](diseno/api.md) especifica roles, datos y errores. Las propuestas quedan para revisión humana.

## Plantilla de nueva decisión
- ID, fecha, estado (propuesta/aprobada/rechazada/sustituida).
- Contexto y requisito afectado; alternativas reales y compromisos.
- Decisión y justificación; impacto en código, datos, contratos y pruebas.
- Aprobación humana (rol, fecha, referencia); evidencia y revisión futura si aplica.
