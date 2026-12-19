# Estado y punto de reanudación

**2026-12-18 · F00 aprobada, F01 en curso.** Repositorio `JPGE99/PcLabTracker` en `main`. La auditoría se ejecutó sobre `2c7616f80cfd7887ef3174c5fd4444f69fa67150`. El equipo confirmó en el chat la aprobación de F00 sobre el commit documental publicado `92b8492f2ad78bcac07361bd76a807592ab2f023`. Se registra al equipo como responsable de la aprobación comunicada. [Evidencia y alcance de la revisión](fases/F00-auditoria.md#aprobación-de-f00).

- El equipo confirmó manualmente SQLite 3.54.0 en memoria y la presencia de `backup`. Codex reprodujo el resultado. La [decisión D-16](DECISIONES.md#d-16) sustituye MySQL por SQLite mediante `node:sqlite` y resuelve el bloqueo de disponibilidad del motor anterior.
- Quedan pendientes diseño transaccional, versiones, migraciones y pruebas de persistencia, concurrencia, rendimiento y recuperación. Ningún RF, RN o RNF se acredita con la consulta en memoria.
- F01 autorizada en el chat. El equipo confirmó permisos del catálogo, solicitudes solo para equipos disponibles, reserva exclusiva, zona local y una ampliación de 1 a 7 días. También ratificó el alcance de mantenimiento y reportes y las metas de calidad. Las reglas aún abiertas y la sugerencia de disponibilidad estimada se detallan en el [informe de F01](fases/F01-requisitos.md).

| Fase | Estado | Informe/evidencia | Aprobación / commit revisado |
|---|---|---|---|
| F00 | Aprobada | [Auditoría](fases/F00-auditoria.md) | Equipo, 2026-12-18, `92b8492` |
| F01 | En curso | [Requisitos](fases/F01-requisitos.md) | Pendiente de revisión y acuerdos |
| F02 | Pendiente | — | — |
| F03 | Pendiente | — | — |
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
