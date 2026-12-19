# Registro de decisiones (ADR ligero)

Las siguientes entradas diferencian el diseño académico de las decisiones de implementación. Ninguna entrada demuestra código ejecutado. Cuando se resuelva una, actualizar estado, fecha, opciones consideradas, decisión/justificación, consecuencias y referencia al acuerdo humano; no borrar la historia. Los cambios materiales requieren aprobación antes de implementarse.

| ID | Asunto | Estado | Base / resolución pendiente |
|---|---|---|---|
| D-01 | Arquitectura y stack | Línea base académica | Avance 3: monolito modular, capas, Angular, Node.js/Express, MySQL (sustituido por SQLite con `node:sqlite` según D-16), red local, web adaptable. Verificar integración en F02/F03. |
| D-02 | Lenguajes | Por aprobar | TypeScript en Angular y JavaScript en backend; precisar discrepancia del Avance 3, sin migraciones no autorizadas. |
| D-03 | Versiones y entorno | Pendiente F00/F02 | Versiones compatibles, sistema operativo, gestor de dependencias, conexiones y migraciones SQLite (D-16) y modo de arranque reproducible; evaluar si herramientas adicionales aportan valor. |
| D-04 | Permisos | Pendiente F01 | Matriz por operación, propiedad de registros, alta inicial del administrador y visibilidad de inventario de solicitante/técnico. |
| D-05 | Solicitudes simultáneas y reservas | Pendiente F01 | Definir si aprobar reserva, múltiples solicitudes pendientes/aprobadas, rechazo/cancelación y qué ocurre si cambia disponibilidad antes de entrega. No introducir reservas sin acuerdo. |
| D-06 | Fechas y ampliaciones | Pendiente F01 | RN-02: punto de inicio del plazo, cálculo de días naturales, zona horaria, fecha límite, vencimiento, autorización/auditoría de ampliación; definir historia/requisito adicional sin alterar IDs originales. |
| D-07 | Transiciones de equipos | Pendiente F01/F02 | Separar estados de equipo, solicitud y préstamo. Quién permite cada transición, baja/reactivación, mantenimiento y retorno dañado; impedir edición arbitraria que rompa un préstamo activo. |
| D-08 | Consistencia | Línea base + diseño pendiente F02 | El bloqueo por fila previsto para MySQL queda sustituido por D-16. Diseñar transacciones SQLite, validaciones atómicas y restricciones en todas las operaciones relacionadas; no depender de notificaciones UI. |
| D-09 | Sesiones y seguridad | Línea base + diseño pendiente F02 | Sesiones/bcrypt/HTTPS; acordar almacenamiento, cookies, CSRF según arquitectura, expiración, manejo de errores, datos mínimos y configuración de pruebas. |
| D-10 | API, esquema y UI | Pendiente F02 | Contratos, errores, claves, auditoría, esquema y migraciones SQLite (D-16) y diagramas; evitar inventar campos o dependencias. |
| D-11 | Alcance RF-09/10 | Pendiente de revisión | Prioridad media; objetivo propuesto implementarlos después del núcleo RF-01…08, diferir solo con acuerdo y evidencia. |
| D-12 | Herramientas y CI | Pendiente F02/F03 | Seleccionar suite mínima y reproducible; CI desde F03, entrega con revisión humana; no exigir producción. |
| D-13 | Protocolo de calidad | Pendiente F01/F11 | Aprobar metas complementarias y método de medición; conservar RNF originales; declarar límites de disponibilidad/usabilidad/recuperación. |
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

## Plantilla de nueva decisión
- ID, fecha, estado (propuesta/aprobada/rechazada/sustituida).
- Contexto y requisito afectado; alternativas reales y compromisos.
- Decisión y justificación; impacto en código, datos, contratos y pruebas.
- Aprobación humana (rol, fecha, referencia); evidencia y revisión futura si aplica.
