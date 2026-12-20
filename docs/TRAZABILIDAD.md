# Requisitos, backlog y trazabilidad

Línea base del Avance 1 pp. 6–10 y Avance 2 p. 4, resumida sin alterar los IDs. Todos están **pendientes de verificación técnica**: [F00](fases/F00-auditoria.md) confirmó que todavía no hay prototipo. En F01 completar criterios acordados, casos, evidencias y estado real. `CP-*` son identificadores propuestos para pruebas aún no ejecutadas; no son resultados. Conservar este registro actualizado sin duplicar requisitos en informes.

| ID | Requisito funcional | Prioridad | HU | Fase | Caso candidato | Estado / evidencia |
|---|---|---|---|---|---|---|
| RF-01 | Administrador registra equipo: ID inventario único, tipo, marca, modelo, serie, ubicación, estado. | Alta | HU-01 | F05 | CP-RF01: alta válida/duplicado | Pendiente / — |
| RF-02 | Administrador edita equipo sin cambiar su ID y conserva fecha de última modificación. | Alta | HU-09 | F05 | CP-RF02: actualización/ID inmutable | Pendiente / — |
| RF-03 | Los tres perfiles consultan y filtran por ID, tipo, ubicación y disponibilidad según permisos. | Alta | HU-02, HU-12 | F05, F08/F09 para estimación | CP-RF03: filtros y visibilidad por perfil. CP-RF03-EST: fecha prevista más próxima si falta disponibilidad, ausencia de estimación si no hay fecha futura y recálculo al ampliar o devolver | Pendiente / — |
| RF-04 | Administrador registra usuarios y asigna perfil administrador, técnico o solicitante. | Alta | HU-03 | F04 | CP-RF04: alta/rol no autorizado | Pendiente / — |
| RF-05 | Solicitante registrado solicita equipo, motivo académico y fecha prevista de devolución. | Alta | HU-04 | F06 | CP-RF05: equipo disponible, una sola solicitud pendiente o aprobada por equipo aun con altas concurrentes, consulta y cancelación pendiente propia | Pendiente / — |
| RF-06 | Administrador aprueba/rechaza y registra decisión, fecha y usuario responsable. | Alta | HU-05 | F07 | CP-RF06: reserva exclusiva, rechazo si equipo prestado, cancelación administrativa y liberación | Pendiente / — |
| RF-07 | Administrador entrega con folio, solicitante, equipo, fecha de entrega y límite; estado pasa a prestado. | Alta | HU-06 | F08 | CP-RF07: entrega contra la reserva, folio y cambio atómico a préstamo activo | Pendiente / — |
| RF-08 | Administrador registra devolución y condición física, cierra préstamo y actualiza a disponible o mantenimiento. | Alta | HU-07 | F09 | CP-RF08: retorno normal, dañado y duplicado; cancelar solicitudes abiertas al derivar a mantenimiento | Pendiente / — |
| RF-09 | Técnico registra incidencias e intervenciones, inicio, descripción, resultado y estado final. | Media | HU-08 | F10A | CP-RF09: intervención e historial, envío sin préstamo activo, cancelación previa de solicitudes abiertas y retorno a disponible | Pendiente / — |
| RF-10 | Administrador consulta inventario por estado, préstamos activos/vencidos e historial por periodo. | Media | HU-10 | F10B | CP-RF10: contraste reportes/BD | Pendiente / — |

Historias originales (resumen): HU-01 alta para inventario confiable; HU-02 consulta para elegir equipo; HU-03 registro y perfiles para controlar acceso; HU-04 solicitud para tramitar préstamo; HU-05 decidir para controlar autorizaciones; HU-06 entrega para identificar responsable; HU-07 devolución para restablecer disponibilidad o derivar a mantenimiento; HU-08 intervención para conocer condición operativa. F01 redactará historias completas y asignará IDs nuevos sin renumerar los anteriores.

La [consolidación de F01](fases/F01-requisitos.md) contiene las historias y criterios que el equipo aprobó sobre `d2f6020`. Los requisitos y las pruebas conservan sus estados técnicos. HU-09 y HU-10 cubren las dos omisiones del backlog. HU-11 documenta la ampliación única de RN-02 desde el límite original. HU-12 añade la consulta de disponibilidad estimada a RF-03. Se planifica integrarla al contar con fechas límite en F08 y verificar su actualización al devolver en F09.

El [diseño de F02](fases/F02-diseno.md) relaciona C-01 con acceso y usuarios, C-02 con inventario, C-03 con solicitudes y préstamos, C-04 con mantenimiento y C-05 con reportes. El [contrato HTTP](diseno/api.md) detalla las operaciones por fase. El [modelo de datos](diseno/datos.md) especifica los controles de RN-01 a RN-03 y los casos de concurrencia. La comprobación en memoria de algunos mecanismos de SQLite es evidencia de diseño. Los casos de aplicación y las mediciones siguen sin ejecutar.

La [inicialización F03](fases/F03-inicializacion.md) aporta conexión SQLite, migración base, reapertura persistente, compilación y prueba de humo de la infraestructura. Estas comprobaciones no cambian los estados de RF, RN o RNF.

| ID | Regla de negocio | Fase | Comprobación candidata | Estado |
|---|---|---|---|---|
| RN-01 | Máximo un préstamo activo por equipo simultáneamente. | F08/F09 | CP-RN01: operaciones concurrentes sobre el mismo archivo persistente SQLite real con conexiones independientes (D-16), verificar que solo hay un activo; rollback y estado coherente | Pendiente |
| RN-02 | Máximo inicial de siete días naturales; ampliación autorizada por administrador. | F06/F08 | CP-RN02 (HU-11): entrega como día 1 local, registro con desplazamiento UTC, ampliación única por administrador de 1 a 7 días sumados al límite original, casos antes y después de vencer, rechazo de segunda ampliación e historial | Pendiente |
| RN-03 | Equipo en mantenimiento o dado de baja no puede autorizarse para préstamo. | F07/F08/F10A | CP-RN03: rechazo al autorizar y revalidación al entregar; estados coherentes | Pendiente |

Estados de equipo documentados: disponible, prestado, en mantenimiento, dado de baja. Estados de solicitud/préstamo y transiciones exactas quedan por acordar en F01/F02. Las políticas son académicas; no afirmar que fueron validadas por una institución.

| ID | Característica y meta original | Prueba/medición candidata | Fase | Resultado |
|---|---|---|---|---|
| RNF-01 | Seguridad: autenticación y permisos por perfil en servidor. | CP-RNF01: acceso sin sesión, solicitante intentando administración, acceso a datos ajenos, sesión cerrada; objetivo propuesto 100% de rechazos esperados | F04–F11 | No evaluado |
| RNF-02 | Eficiencia: al menos 95% de consultas de inventario en máximo 3 s, hasta 2,000 equipos y 20 usuarios concurrentes. | CP-RNF02: datos ficticios, carga reproducible, duración, número de solicitudes, percentil 95, errores y entorno; distinguir API de experiencia completa según protocolo acordado | F11 | No evaluado |
| RNF-03 | Disponibilidad mensual ≥99% en horario definido, excluyendo mantenimiento programado comunicado. | CP-RNF03: ventana, monitor y registro de caídas; sin mes completo, no declarar cumplimiento | F11 | No evaluado |
| RNF-04 | Usabilidad: ≥80% de participantes representativos consultan disponibilidad y solicitan sin ayuda en ≤5 min tras instrucción breve. | CP-RNF04: protocolo, muestra, tiempos y resultados anónimos; no inventar participantes | F11 | No evaluado |
| RNF-05 | Fiabilidad/recuperación: respaldo automático cada 24 h y restauración documentada en ≤4 h ante falla recuperable. | CP-RNF05: comprobar programación de `backup` de `node:sqlite`, almacenamiento separado y protegido y restaurar en BD aislada, medir tiempo e integridad; distinguir simulación de ejecución programada real | F11 | No evaluado |

Indicadores complementarios propuestos (aprobar en F01): adecuación funcional = 100% de casos críticos aprobados; integridad/fiabilidad = 100% de escenarios evaluados sin préstamo duplicado o estados inconsistentes; seguridad = 100% de intentos no autorizados esperados rechazados en suite; mantenibilidad = evidencia de separación, revisión y regresión (acordar indicador medible, p. ej. cambios críticos con pruebas actualizadas). No significan ausencia universal de defectos.

Para cada caso final documentar ID, requisito, entorno/commit, precondición, datos de entrada ficticios, pasos/comando, esperado, obtenido, estado (aprobado/fallido/no ejecutado), evidencia y defecto relacionado. Para cada requisito registrar estado (implementado/parcial/pendiente), prueba/evidencia y verificación (no evaluado/aprobado/fallido/parcial). No confundir estado de implementación con aprobación del requisito. Usar informes de fase como evidencia, enlaces relativos o enlaces a commit/CI. No publicar secretos ni datos reales.
