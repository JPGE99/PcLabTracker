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
| HU-04, RF-05 | CU-04 Solicitar equipo | Como solicitante quiero registrar, consultar y cancelar mis solicitudes pendientes para gestionar mis trámites. | Registrar equipo disponible, motivo académico y fecha prevista. El servidor comprueba la disponibilidad al recibir la solicitud. El alta queda pendiente y permite consulta o cancelación propia. | Rechazar alta si el equipo se reservó, prestó o quedó fuera de servicio después de la consulta. Rechazar datos ausentes y cancelación ajena o de una solicitud propia ya aprobada. |
| HU-05, RF-06 | CU-05 Resolver solicitud | Como administrador quiero resolver solicitudes para asignar un equipo de forma exclusiva y dejar constancia de la decisión. | Registrar decisión, fecha y responsable. Aprobar reserva para esa solicitud. Si el administrador la cancela antes de entregar, se libera la reserva. | Rechazar otra aprobación para equipos reservados, prestados, en mantenimiento o dados de baja. |
| HU-06, RF-07 | CU-06 Entregar equipo | Como administrador quiero documentar la entrega para identificar al responsable y el plazo del préstamo. | Validar que la solicitud posee la reserva y que el equipo sigue apto. Registrar folio, solicitante, equipo, entrega y límite. Completar la entrega consume la reserva y deja un préstamo activo y el equipo prestado en una operación atómica. | Rechazar entrega sin reserva válida o un segundo préstamo activo. Un fallo conserva el estado previo, incluida la reserva. |
| HU-07, RF-08 | CU-07 Registrar devolución | Como administrador quiero registrar la devolución y la condición física para recuperar el equipo o enviarlo a mantenimiento. | Registrar condición y fecha, cerrar el préstamo y actualizar el equipo de forma atómica. | Rechazar la segunda devolución del mismo préstamo. Validar los dos destinos, disponible y mantenimiento. |
| HU-08, RF-09 | CU-08 Registrar intervención | Como técnico quiero registrar incidencias e intervenciones para conocer la condición operativa del equipo. | Registrar inicio, descripción, resultado y estado final, y recuperar el historial. | Rechazar transiciones que dejen un equipo con estado incompatible con un préstamo activo. |
| HU-09, RF-02 | CU-09 Editar equipo | Como administrador quiero corregir los datos del equipo para mantener actualizado el inventario. | Actualizar los campos permitidos y registrar fecha de última modificación. Conservar el ID. | Rechazar el cambio de ID y proteger los estados sujetos a préstamo o mantenimiento. |
| HU-10, RF-10 | CU-10 Consultar reportes | Como administrador quiero consultar el inventario por estado, el historial y préstamos activos o vencidos para supervisar el laboratorio. | Contrastar cada reporte con datos ficticios conocidos, incluido un periodo con y sin registros. | Rechazar acceso de perfiles ajenos a la operación. La clasificación de vencimiento depende de D-06. |
| HU-11, RN-02 | CU-11 Ampliar préstamo | Como administrador quiero ampliar un préstamo activo y conservar constancia del cambio de plazo. | Autorizar una sola ampliación de 1 a 7 días naturales adicionales y conservar el registro del cambio. Evidencia candidata: responsable, fecha de autorización y límites anterior y nuevo. | Rechazar una segunda ampliación, valores de 0 u 8 días y solicitudes de perfiles sin autorización. Conservar el plazo y el historial ante el rechazo. |

El equipo ratificó RF-09 y RF-10 con prioridad media en F10A y F10B. HU-11 documenta la ampliación de RN-02 con la asignación F08 del plan.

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
| Registrar incidencias e intervenciones | — | Sí | — |
| Consultar reportes | Sí | — | — |

La marca — indica que carece de autorización explícita para esa operación y perfil. La provisión inicial corresponde al responsable del entorno durante la instalación. La administración consulta solicitudes y préstamos para resolver, entregar y reportar.

## Transiciones y criterios transversales

- Solicitud. El equipo debe estar disponible para recibir una solicitud. Una reserva vigente impide otra solicitud y otro préstamo al margen de la solicitud aprobada. El solicitante puede cancelar las pendientes propias. La aprobación crea una reserva exclusiva que se consume al entregar o se libera por cancelación administrativa previa a la entrega. Si no quedan equipos disponibles, el solicitante debe esperar a que alguno vuelva a estar disponible. Una fecha prevista de devolución no cambia el estado ni habilita una nueva solicitud o reserva.
- Préstamo. La entrega desde la reserva crea el préstamo activo y actualiza el equipo a prestado. La devolución cierra el préstamo y deja el equipo disponible o en mantenimiento. El administrador puede dar de baja o reactivar equipos sin préstamo activo. Falta precisar el tratamiento de una reserva al cambiar la condición operativa o dar de baja el equipo.
- RN-01. En la prueba futura sobre archivo SQLite real con conexiones independientes, los intentos concurrentes contra un equipo dejan como máximo un préstamo activo y el inventario consistente. Se comprobará rollback ante fallos.
- RN-02. La fecha de entrega real en la zona del laboratorio es el día 1. Si se entrega el 10 de marzo, el día 7 es el 16 de marzo. Comprobar ese borde, la ampliación única de 1 a 7 días y el registro de la autorización administrativa.
- Fechas y horas. El laboratorio usa una sola zona horaria para los registros y los cálculos del plazo. Se debe conservar el desplazamiento respecto de UTC al registrar cada fecha y hora. Ese desplazamiento expresa la diferencia con UTC en ese instante. Para interpretar reglas de calendario o cambios de hora también se necesita la zona identificada del laboratorio. El identificador de zona, el formato persistente y las comprobaciones de ida y vuelta corresponden al diseño de F02.
- RN-03. Rechazar aprobación para equipos en mantenimiento o dados de baja y revalidar al entregar.
- RNF-01. Verificar autenticación y permisos en el servidor con casos sin sesión, con rol insuficiente, sobre registros ajenos y tras cerrar sesión.
- RNF-02. Medir que al menos el 95 % de consultas de inventario termine en un máximo de 3 s, hasta 2,000 equipos y 20 usuarios concurrentes. Registrar volumen, duración, latencia y errores. El protocolo debe fijar el punto de medición.
- RNF-03. Medir disponibilidad mensual de al menos 99 % dentro del horario acordado. Registrar caídas y mantenimiento programado comunicado. El horario queda por confirmar.
- RNF-04. Tras instrucción breve, medir si al menos el 80 % de participantes representativos consulta y solicita sin ayuda en un máximo de 5 min. Definir muestra y registrar tiempos anónimos.
- RNF-05. Verificar la tarea automática de respaldo cada 24 h y restaurar en un entorno aislado en un máximo de 4 h. Comprobar integridad y almacenamiento separado y protegido.

## Acuerdos confirmados

El 2026-12-18 el equipo confirmó mediante el chat las reglas registradas en D-04 a D-07 y ratificó el alcance y las metas de calidad de D-11 y D-13. El [registro de decisiones](../DECISIONES.md) recoge el alcance de cada confirmación. Un caso del ciclo completo debe comprobar que una reserva bloquea nuevas solicitudes, que cancelarla vuelve a permitir solicitarlas si el equipo sigue operativo y que la entrega bloquea solicitudes y reservas. Si la devolución deja el equipo en mantenimiento, el alta sigue bloqueada hasta que vuelva a estar disponible.

## Decisiones pendientes

| Decisión | Propuesta para revisión | Efecto o alternativa |
|---|---|---|
| D-05 Pendientes y duplicados | Mientras el equipo siga disponible, admitir pendientes de distintos solicitantes y rechazar duplicados del mismo solicitante. Las pendientes anteriores conservan su estado cuando se aprueba una reserva. | Confirmar si se permiten varias pendientes mientras el equipo está disponible y qué ocurre con ellas cuando otra solicitud gana la reserva. |
| D-06 Vencimiento | Usar la fecha solicitada como referencia. Al entregar, fijar vencimiento al final de un día local del plazo inicial y permitir la ampliación única antes de vencer. | Confirmar cierre del día, uso de la fecha solicitada y si un préstamo vencido puede ampliarse. |
| D-07 Mantenimiento y baja | El administrador cancela la reserva antes de pasar el equipo a mantenimiento o baja. El técnico puede enviar a mantenimiento un equipo sin préstamo activo y devolverlo a disponible tras intervenirlo. | Confirmar la propuesta. Queda confirmada la prohibición de reservar un equipo prestado. |
| Mejora sugerida del catálogo | Cuando falte disponibilidad, mostrar la fecha prevista de devolución más próxima de los préstamos vigentes como estimación. Si no existe una fecha futura aplicable, dejar la estimación sin calcular. | La devolución puede retrasarse o dejar un equipo en mantenimiento. La estimación no habilita solicitudes ni constituye una promesa. Falta decidir si se incorpora a RF-03 o queda como mejora futura. |

## Verificación y cierre humano

La revisión de F01 se reproduce con `git diff --check HEAD`, `git status --short` y la comparación de las filas de trazabilidad con `git show 92b8492:docs/TRAZABILIDAD.md`. La revisión manual debe confirmar los enlaces, relacionar cada RF con una historia y un caso de uso y validar los criterios contra las fuentes del equipo.

Tras integrar las respuestas sobre disponibilidad, catálogo, fechas, ampliación y alcance, se verificaron 18 requisitos y reglas preservados, once historias trazadas y 36 enlaces relativos sin roturas. `git diff --check HEAD` devolvió 0. La comparación de `git ls-files --stage` confirmó que los cambios ya preparados para commit quedaron intactos. Los ajustes de esta revisión permanecen en el árbol de trabajo sobre `92b8492`.

F01 está en curso, pendiente de acuerdos de negocio y validación humana. Los casos y mediciones son candidatos sin ejecución. Se conserva la arquitectura y el alcance tecnológico aprobados. No se crea un commit en esta tarea.
