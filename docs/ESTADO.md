# Estado y punto de reanudación

**F00, F01 y F02 aprobadas. F03 en revisión.** Repositorio `JPGE99/PcLabTracker` en `main`. La auditoría se ejecutó sobre `2c7616f80cfd7887ef3174c5fd4444f69fa67150`. El equipo confirmó en el chat la aprobación de F00 sobre el commit documental publicado `92b8492f2ad78bcac07361bd76a807592ab2f023`. Se registra al equipo como responsable de la aprobación comunicada. [Evidencia y alcance de la revisión](fases/F00-auditoria.md#aprobación-de-f00).

- El equipo confirmó manualmente SQLite 3.54.0 en memoria y la presencia de `backup`. Codex reprodujo el resultado. La [decisión D-16](DECISIONES.md#d-16) sustituye MySQL por SQLite mediante `node:sqlite` y resuelve el bloqueo de disponibilidad del motor anterior.
- El equipo aprobó F01 en el chat sobre el commit documental publicado `d2f6020db73bae9ee5903643f0e3453ff7dd669a`. Incluye disponibilidad estimada, solicitud abierta única por equipo, cancelación por mantenimiento y ampliación desde el vencimiento original. [Aprobación de F01](fases/F01-requisitos.md#aprobación-de-f01).
- El equipo aprobó F02 en el chat sobre el commit publicado `8ee5f59224c4d8d34866466d94fb034f31bd6790` y autorizó F03. [Cierre de F02](fases/F02-diseno.md#aprobación-de-f02).
- F03 inicializó Angular, Express y SQLite. Instalación limpia, compilación, siete pruebas y humo HTTP satisfactorios en Windows. El workflow de CI está configurado y su ejecución alojada sigue pendiente. [Informe de F03](fases/F03-inicializacion.md).

| Fase | Estado | Informe/evidencia | Aprobación / commit revisado |
|---|---|---|---|
| F00 | Aprobada | [Auditoría](fases/F00-auditoria.md) | Equipo, 2026-12-18, `92b8492` |
| F01 | Aprobada | [Requisitos](fases/F01-requisitos.md) | Equipo, 2026-12-18, `d2f6020` |
| F02 | Aprobada | [Diseño](fases/F02-diseno.md) | Equipo, 2026-12-18, `8ee5f59` |
| F03 | En revisión | [Inicialización](fases/F03-inicializacion.md) | Pendiente de CI alojada y aprobación humana |
| F04 | Pendiente | — | — |
| F05 | Pendiente | — | — |
| F06 | Pendiente | — | — |
| F07 | Pendiente | — | — |
| F08 | Pendiente | — | — |
| F09 | Pendiente | — | — |
| F10A | Pendiente | — | — |
| F10B | Pendiente | — | — |
| F11 | Pendiente | — | — |
| F12 | Pendiente | — | — |

Estados de fase: pendiente, en curso, bloqueada, en revisión, aprobada, diferida (solo con acuerdo explícito). F10A y F10B componen una sola fase de las 13 originales F00–F12. Para aprobar, registrar fecha, responsable, commit y evidencia de revisión; para diferir, motivo e impacto. No avanzar si hay bloqueo crítico ni cambiar estado por declaración de Codex sin verificación.

## Registro de cambios y seguimiento
Actualizar este punto de reanudación con la última fase, rama, commit de código probado, informe relativo, bloqueos, pruebas manuales pendientes, decisiones abiertas y siguiente acción autorizable. Registrar fechas y esfuerzo reales en informes de fase, junto con revisión/retrospectiva del Sprint cuando ocurra. El historial Git conserva los cambios anteriores.
