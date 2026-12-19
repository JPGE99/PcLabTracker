# F01 — Consolidación de requisitos

## Identificación y alcance

Inicio el 2026-12-18 en `main`, sobre `92b8492f2ad78bcac07361bd76a807592ab2f023`, con árbol inicial limpio. El equipo autorizó F01 y confirmó [la aprobación de F00](F00-auditoria.md#aprobación-de-f00) en el chat de trabajo. La fase abarca requisitos, instrumentos, historias, casos de uso, permisos, transiciones y criterios. El diseño técnico y la implementación corresponden a fases posteriores.

Se revisaron AGENTS.md, el plan, el estado, la trazabilidad, las decisiones, el informe F00 y la plantilla de fase. La [matriz de trazabilidad](../TRAZABILIDAD.md) conserva los 10 RF, 3 RN, 5 RNF, ocho historias originales y prioridades. HU-09 y HU-10 completan la cobertura de RF-02 y RF-10. La redacción y los criterios siguientes son un borrador para revisión. Cada caso sigue sin ejecutar.

## Instrumentos hipotéticos

La base disponible es el resumen del [plan maestro](../PLAN_MAESTRO.md). Las preguntas son propuestas reconstruidas a partir de ese resumen. El texto literal de los avances académicos queda por contrastar si el equipo aporta los originales. Los instrumentos están sin aplicar y carecen de resultados.

| Instrumento y destinatario | Pregunta propuesta | Objetivo |
|---|---|---|
| Entrevista a administración y soporte | ¿Cómo identifican un equipo y qué datos necesitan consultar o actualizar? | Contrastar identificación, campos y filtros de inventario. |
| Entrevista a administración y soporte | ¿Quién autoriza, entrega y recibe un equipo, y qué registra en cada paso? | Contrastar actores, permisos y evidencia del préstamo. |
| Entrevista a administración y soporte | ¿Cómo registran y atienden un daño o una devolución fuera del plazo? | Contrastar vencimiento, retorno y mantenimiento. |
| Encuesta a solicitantes | ¿Qué información necesitas antes de solicitar un equipo? Opciones propuestas: disponibilidad, características, ubicación y fecha máxima. | Priorizar información para la consulta. |
| Encuesta a solicitantes | ¿En qué paso de la solicitud o devolución encuentras más dificultades? | Identificar puntos de fricción potenciales. |
| Encuesta a solicitantes | ¿Qué tan necesario te resulta consultar en línea el estado y la fecha límite? | Valorar el seguimiento propio. |

## Historias, casos de uso y criterios candidatos

Las acciones requieren una sesión válida y el perfil indicado. Usar datos ficticios y un entorno aislado. Los casos CP se enlazan por sus identificadores en la trazabilidad. Las reglas y metas se conservan mientras se precisan los resultados esperados.

| Historia y requisito | Caso de uso | Historia | Flujo normal y criterio candidato | Caso alternativo o negativo |
|---|---|---|---|---|
| HU-01, RF-01 | CU-01 Registrar equipo | Como administrador quiero registrar equipos con un ID único para mantener un inventario confiable. | Capturar ID, tipo, marca, modelo, serie, ubicación y estado. Al consultar, se recupera la información guardada. | Rechazar un ID ya registrado y conservar el registro existente. |
| HU-02, RF-03 | CU-02 Consultar inventario | Como usuario autorizado quiero filtrar el inventario para encontrar un equipo adecuado. | Administración y soporte consultan el inventario completo y filtran por ID, tipo, ubicación o disponibilidad. El solicitante ve tipo, marca, modelo, ubicación de consulta y disponibilidad. Mantenimiento aparece como no disponible. | El catálogo del solicitante omite ID de inventario, serie y equipos dados de baja. Comprobar que esos datos también quedan fuera de la respuesta que recibe ese perfil. |
| HU-03, RF-04 | CU-03 Registrar usuario | Como administrador quiero registrar usuarios y asignar perfiles para controlar el acceso al sistema. | El responsable del entorno provisiona la primera cuenta administrativa en la instalación. Con esa cuenta, registrar un usuario con uno de los tres perfiles y comprobar sus permisos. | Rechazar un perfil inválido o un alta posterior efectuada por técnico o solicitante. |
| HU-04, RF-05 | CU-04 Solicitar equipo | Como solicitante quiero registrar, consultar y cancelar mis solicitudes pendientes para gestionar mis trámites. | Registrar equipo disponible, motivo académico y fecha prevista. El servidor comprueba que el equipo sigue disponible y carece de solicitudes pendientes o aprobadas. El alta queda pendiente y permite consulta o cancelación propia. | Rechazar una nueva solicitud para un equipo con otra abierta, aunque la envíe otra cuenta. Dos altas concurrentes dejan como máximo una pendiente. Rechazar alta si el equipo se prestó o quedó fuera de servicio y rechazar cancelaciones ajenas o de una solicitud propia aprobada. |
| HU-05, RF-06 | CU-05 Resolver solicitud | Como administrador quiero resolver solicitudes para asignar un equipo de forma exclusiva y dejar constancia de la decisión. | Registrar decisión, fecha y responsable. Aprobar reserva para esa solicitud. Si el administrador la cancela antes de entregar, se libera la reserva. | Rechazar otra aprobación para equipos reservados, prestados, en mantenimiento o dados de baja. |
| HU-06, RF-07 | CU-06 Entregar equipo | Como administrador quiero documentar la entrega para identificar al responsable y el plazo del préstamo. | Validar que la solicitud posee la reserva y que el equipo sigue apto. Registrar folio, solicitante, equipo, entrega y límite. Completar la entrega consume la reserva y deja un préstamo activo y el equipo prestado en una operación atómica. | Rechazar entrega sin reserva válida o un segundo préstamo activo. Un fallo conserva el estado previo, incluida la reserva. |
| HU-07, RF-08 | CU-07 Registrar devolución | Como administrador quiero registrar la devolución y la condición física para recuperar el equipo o enviarlo a mantenimiento. | Registrar condición y fecha, cerrar el préstamo y actualizar el equipo de forma atómica. Al derivar a mantenimiento, cancelar las solicitudes abiertas asociadas y conservar el historial. | Rechazar la segunda devolución. Si el equipo vuelve a disponible puede solicitarse otra vez. En mantenimiento permanece fuera de la oferta de préstamos. |
| HU-08, RF-09 | CU-08 Registrar intervención | Como técnico quiero registrar incidencias e intervenciones para conocer la condición operativa del equipo. | Derivar un equipo sin préstamo activo a mantenimiento una vez canceladas sus solicitudes pendientes o aprobadas por administración. Registrar inicio, descripción, resultado y estado final. Tras una intervención satisfactoria, el técnico puede devolverlo a disponible. | Impedir la derivación mientras haya un préstamo activo, una solicitud pendiente o una reserva vigente. Cuando se devuelve dañado, se aplica el flujo de HU-07. |
| HU-09, RF-02 | CU-09 Editar equipo | Como administrador quiero corregir los datos del equipo para mantener actualizado el inventario. | Actualizar los campos permitidos y registrar fecha de última modificación. Conservar el ID. | Rechazar el cambio de ID y proteger los estados sujetos a préstamo o mantenimiento. |
| HU-10, RF-10 | CU-10 Consultar reportes | Como administrador quiero consultar el inventario por estado, el historial y préstamos activos o vencidos para supervisar el laboratorio. | Contrastar cada reporte con datos ficticios conocidos, incluido un periodo con y sin registros. | Rechazar acceso de perfiles ajenos a la operación. La clasificación de vencimiento depende de D-06. |
| HU-11, RN-02 | CU-11 Ampliar préstamo | Como administrador quiero ampliar un préstamo activo y conservar constancia del cambio de plazo. | Autorizar una sola ampliación de 1 a 7 días naturales. El límite nuevo se obtiene al sumar los días al límite original, incluso si la autorización es posterior. Conservar el registro de autorización y ambos límites. | Rechazar una segunda ampliación, valores fuera de 1 a 7 días, préstamos devueltos y operaciones de perfiles sin autorización. Conservar el plazo y el historial ante el rechazo. |
| HU-12, RF-03 | CU-12 Consultar disponibilidad estimada | Como solicitante quiero consultar la devolución prevista más cercana cuando no hay equipos disponibles para saber cuándo volver a consultar. | Si no hay equipos disponibles, elegir la fecha límite de devolución más próxima aún futura entre préstamos activos y mostrarla como estimación. Una ampliación, devolución o cambio de disponibilidad actualiza lo que se ofrece al consultar. | Cuando no haya fecha futura aplicable, informar que falta una estimación. Excluir préstamos cerrados y fechas vencidas. La consulta no genera una solicitud, reserva ni lista de espera. |

El equipo ratificó RF-09 y RF-10 con prioridad media en F10A y F10B. HU-11 documenta la ampliación de RN-02 con la asignación F08 del plan. HU-12 integra la estimación en RF-03. Se planifica incorporarla en F08, cuando se registren los préstamos activos y sus fechas, y verificar el recálculo tras devoluciones en F09. La estimación puede cambiar por ampliaciones, retrasos o necesidades de mantenimiento.

## Permisos de la línea base

| Operación | Administrador | Técnico | Solicitante |
|---|---|---|---|
| Alta y edición de inventario | Sí | — | — |
| Consultar y filtrar inventario | Inventario completo | Inventario completo | Catálogo sin ID de inventario, serie ni bajas |
| Crear cuentas y asignar perfiles | Sí | — | — |
| Solicitar equipo y consultar estado propio | — | — | Sí, solo propio |
| Cancelar antes de entregar | Pendientes o aprobadas | — | Pendientes propias |
| Aprobar, rechazar, entregar, recibir y autorizar ampliación | Sí | — | — |
| Dar de baja o reactivar equipo | Sí, sin préstamo activo | — | — |
| Registrar incidencias y gestionar el ingreso y retorno de mantenimiento | Registra la derivación al recibir el equipo y cancela solicitudes abiertas | Registra intervención, deriva equipos sin préstamo activo ni solicitudes abiertas y retorna a disponible | — |
| Consultar disponibilidad estimada si no hay equipos disponibles | — | — | Sí, sin datos de prestatarios |
| Consultar reportes | Sí | — | — |

La marca — indica que carece de autorización explícita para esa operación y perfil. La provisión inicial corresponde al responsable del entorno durante la instalación. La administración consulta solicitudes y préstamos para resolver, entregar y reportar.

## Transiciones y criterios transversales

- Solicitud. Cada equipo admite como máximo una solicitud abierta. Tanto pendiente como aprobada bloquean nuevas altas para ese equipo. Rechazar o cancelar una solicitud deja de bloquearlo si sigue disponible. El solicitante puede cancelar las pendientes propias. Aprobar crea una reserva exclusiva que se consume al entregar o se libera por cancelación administrativa previa a la entrega. Un equipo prestado sigue fuera de las solicitudes y reservas hasta la devolución y su paso a disponible.
- Préstamo y mantenimiento. La entrega desde la reserva crea el préstamo activo y actualiza el equipo a prestado. La devolución cierra el préstamo y deja el equipo disponible o en mantenimiento. Antes de derivar a mantenimiento o dar de baja un equipo sin préstamo activo, el administrador cancela las solicitudes pendientes y aprobadas del equipo y libera la reserva. Si un equipo se devuelve dañado, el flujo de devolución permite enviarlo a mantenimiento al cerrar el préstamo. El regreso a disponible tras una intervención lo registra el técnico.
- RN-01. En la prueba futura sobre archivo SQLite real con conexiones independientes, los intentos concurrentes contra un equipo dejan como máximo un préstamo activo y el inventario consistente. Se comprobará rollback ante fallos.
- RN-02. La fecha solicitada orienta la fecha fijada al entregar. La fecha de entrega real en la zona del laboratorio es el día 1. Si se entrega el 10 de marzo, el día 7 es el 16 de marzo. La ampliación se suma al límite original. Si el límite era el día 10 y se autorizan tres días el día 12, el nuevo límite es el día 13. Si ese nuevo límite ya pasó al registrar la ampliación, el préstamo sigue vencido.
- Fechas y horas. El laboratorio usa una sola zona horaria para los registros y los cálculos del plazo. Se debe conservar el desplazamiento respecto de UTC al registrar cada fecha y hora. Ese desplazamiento expresa la diferencia con UTC en ese instante. Para interpretar reglas de calendario o cambios de hora también se necesita la zona identificada del laboratorio. El identificador de zona, el formato persistente y las comprobaciones de ida y vuelta corresponden al diseño de F02.
- RN-03. Rechazar aprobación para equipos en mantenimiento o dados de baja y revalidar al entregar.
- RNF-01. Verificar autenticación y permisos en el servidor con casos sin sesión, con rol insuficiente, sobre registros ajenos y tras cerrar sesión.
- RNF-02. Medir que al menos el 95 % de consultas de inventario termine en un máximo de 3 s, hasta 2,000 equipos y 20 usuarios concurrentes. Registrar volumen, duración, latencia y errores. El protocolo debe fijar el punto de medición.
- RNF-03. Medir disponibilidad mensual de al menos 99 % dentro del horario acordado. Registrar caídas y mantenimiento programado comunicado. El horario queda por confirmar.
- RNF-04. Tras instrucción breve, medir si al menos el 80 % de participantes representativos consulta y solicita sin ayuda en un máximo de 5 min. Definir muestra y registrar tiempos anónimos.
- RNF-05. Verificar la tarea automática de respaldo cada 24 h y restaurar en un entorno aislado en un máximo de 4 h. Comprobar integridad y almacenamiento separado y protegido.

## Acuerdos confirmados

El equipo confirmó mediante el chat las reglas registradas en D-04 a D-07 y ratificó el alcance y las metas de calidad de D-11 y D-13. El [registro de decisiones](../DECISIONES.md) recoge cada confirmación. El ciclo completo debe comprobar que una reserva bloquea nuevas solicitudes, que cancelarla vuelve a permitir solicitarlas si el equipo sigue operativo y que la entrega bloquea solicitudes y reservas. Con todos los equipos fuera de disponibilidad, el solicitante puede consultar una devolución estimada. Si la devolución deja el equipo en mantenimiento, el alta sigue bloqueada hasta que vuelva a estar disponible.

## Puntos para la revisión

- El informe usa el **final del día local** como convención para un límite expresado solo con fecha. La revisión humana debe ratificar esa convención junto con el documento. La selección del identificador de zona y la representación en almacenamiento corresponden a F02.
- Los instrumentos se reconstruyeron a partir del plan maestro. Verificar su redacción con los avances originales si el equipo los tiene disponibles. Las metas de calidad se conservan y los protocolos de medición se detallarán en F11.

## Verificación y cierre humano

La revisión de F01 se reproduce con `git diff --check HEAD`, `git status --short` y la comparación de las filas de trazabilidad con `git show 92b8492:docs/TRAZABILIDAD.md`. La revisión manual debe confirmar los enlaces, relacionar cada RF con una historia y un caso de uso y validar los criterios contra las fuentes del equipo.

Para revisar los criterios de negocio antes de implementarlos, recorrer estos casos sobre el documento con datos ficticios.

1. Dos solicitantes intentan registrar una solicitud para el mismo equipo disponible. La primera válida queda pendiente. La otra se rechaza tanto antes como después de la aprobación de la primera. Si se cancela la primera y el equipo sigue disponible, se habilita una nueva solicitud.
2. Un préstamo activo venció el día 10. El administrador autoriza tres días el día 12. El límite pasa al día 13. Una segunda ampliación se rechaza y conserva el día 13.
3. Todos los equipos están prestados o fuera de servicio. Con devoluciones previstas vigentes para los días 21 y 23, se muestra el día 21 como estimación. Si el equipo del día 21 se devuelve dañado, se ofrece el día 23 mientras siga siendo una fecha futura aplicable. El equipo dañado sigue fuera de las solicitudes hasta volver a disponible.

La revisión anterior verificó once historias sobre `92b8492`. En esta revisión, la rama `main` partió limpia en `cd2f536a054682af2d8a3e2091d30708e45cdb59`. Se verificaron doce historias, 36 enlaces relativos y la conservación de los identificadores y textos originales de 18 requisitos y reglas. `git diff --check HEAD` devolvió 0. El índice de Git quedó intacto y los cambios de cinco documentos permanecen sin commit.

## Aprobación de F01

El 2026-12-18 el equipo confirmó en el chat la aprobación de los cambios de F01 sobre el [commit documental `d2f6020db73bae9ee5903643f0e3453ff7dd669a`](https://github.com/JPGE99/PcLabTracker/commit/d2f6020db73bae9ee5903643f0e3453ff7dd669a). GitHub confirmó que el commit coincide con `main`. El rango desde `92b8492` contiene seis archivos documentales y `git diff --check 92b8492 HEAD` devolvió 0. La aprobación cubre la consolidación de requisitos y la convención de vencimiento al final del día local. Los casos y las mediciones siguen siendo candidatos sin ejecución. F02 queda pendiente de autorización.
