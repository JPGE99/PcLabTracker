# Registro de decisiones (ADR ligero)

Las siguientes entradas diferencian el diseño académico de las decisiones de implementación. Ninguna entrada demuestra código ejecutado. Cuando se resuelva una, actualizar estado, fecha, opciones consideradas, decisión/justificación, consecuencias y referencia al acuerdo humano; no borrar la historia. Los cambios materiales requieren aprobación antes de implementarse.

| ID | Asunto | Estado | Base / resolución pendiente |
|---|---|---|---|
| D-01 | Arquitectura y stack | Línea base académica | Avance 3: monolito modular, capas, Angular, Node.js/Express, MySQL, red local, web adaptable. Verificar compatibilidad real en F00/F02. |
| D-02 | Lenguajes | Por aprobar | TypeScript en Angular y JavaScript en backend; precisar discrepancia del Avance 3, sin migraciones no autorizadas. |
| D-03 | Versiones y entorno | Pendiente F00/F02 | Versiones compatibles, sistema operativo, gestor de dependencias, conexión/migraciones y modo de arranque reproducible; evaluar si herramientas adicionales aportan valor. |
| D-04 | Permisos | Pendiente F01 | Matriz por operación, propiedad de registros, alta inicial del administrador y visibilidad de inventario de solicitante/técnico. |
| D-05 | Solicitudes simultáneas y reservas | Pendiente F01 | Definir si aprobar reserva, múltiples solicitudes pendientes/aprobadas, rechazo/cancelación y qué ocurre si cambia disponibilidad antes de entrega. No introducir reservas sin acuerdo. |
| D-06 | Fechas y ampliaciones | Pendiente F01 | RN-02: punto de inicio del plazo, cálculo de días naturales, zona horaria, fecha límite, vencimiento, autorización/auditoría de ampliación; definir historia/requisito adicional sin alterar IDs originales. |
| D-07 | Transiciones de equipos | Pendiente F01/F02 | Separar estados de equipo, solicitud y préstamo. Quién permite cada transición, baja/reactivación, mantenimiento y retorno dañado; impedir edición arbitraria que rompa un préstamo activo. |
| D-08 | Consistencia | Línea base + diseño pendiente F02 | Avance 3 exige transacciones y bloqueo del equipo; diseñar restricciones y orden de bloqueo en todas las operaciones relacionadas; no depender de notificaciones UI. |
| D-09 | Sesiones y seguridad | Línea base + diseño pendiente F02 | Sesiones/bcrypt/HTTPS; acordar almacenamiento, cookies, CSRF según arquitectura, expiración, manejo de errores, datos mínimos y configuración de pruebas. |
| D-10 | API, esquema y UI | Pendiente F02 | Contratos, errores, claves, auditoría, migraciones y diagramas; evitar inventar campos o dependencias. |
| D-11 | Alcance RF-09/10 | Pendiente de revisión | Prioridad media; objetivo propuesto implementarlos después del núcleo RF-01…08, diferir solo con acuerdo y evidencia. |
| D-12 | Herramientas y CI | Pendiente F02/F03 | Seleccionar suite mínima y reproducible; CI desde F03, entrega con revisión humana; no exigir producción. |
| D-13 | Protocolo de calidad | Pendiente F01/F11 | Aprobar metas complementarias y método de medición; conservar RNF originales; declarar límites de disponibilidad/usabilidad/recuperación. |
| D-14 | Observer | Propuesta no aprobada | Puede actualizar UI si existe necesidad; no es mecanismo de consistencia ni obligación de usar un patrón. |
| D-15 | Convención de documentación | Propuesta operativa inicial | AGENTS en raíz, plan, estado, trazabilidad, decisiones e informes en docs; no duplicar fuentes. Adoptar si el equipo lo acepta, preservar convenciones existentes. |

## Plantilla de nueva decisión
- ID, fecha, estado (propuesta/aprobada/rechazada/sustituida).
- Contexto y requisito afectado; alternativas reales y compromisos.
- Decisión y justificación; impacto en código, datos, contratos y pruebas.
- Aprobación humana (rol, fecha, referencia); evidencia y revisión futura si aplica.
