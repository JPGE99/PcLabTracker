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
| HU-02, RF-03 | CU-02 Consultar inventario | Como usuario autorizado quiero filtrar el inventario para encontrar un equipo adecuado. | Buscar por ID, tipo, ubicación o disponibilidad. La vista muestra las coincidencias permitidas para el perfil. | Un filtro sin coincidencias da resultado vacío. El acceso fuera de permisos se rechaza en servidor. |
| HU-03, RF-04 | CU-03 Registrar usuario | Como administrador quiero registrar usuarios y asignar perfiles para controlar el acceso al sistema. | El responsable del entorno provisiona la primera cuenta administrativa en la instalación. Con esa cuenta, registrar un usuario con uno de los tres perfiles y comprobar sus permisos. | Rechazar un perfil inválido o un alta posterior efectuada por técnico o solicitante. |
| HU-04, RF-05 | CU-04 Solicitar equipo | Como solicitante quiero registrar, consultar y cancelar mis solicitudes pendientes para gestionar mis trámites. | Registrar equipo, motivo académico y fecha prevista. Consultar o cancelar una solicitud pendiente propia. El alta deja la solicitud pendiente y sin préstamo activo. | Rechazar cancelación de una solicitud ajena o de una propia ya aprobada. Rechazar datos requeridos ausentes. |
| HU-05, RF-06 | CU-05 Resolver solicitud | Como administrador quiero resolver solicitudes para asignar un equipo de forma exclusiva y dejar constancia de la decisión. | Registrar decisión, fecha y responsable. Aprobar reserva para esa solicitud. Si el administrador la cancela antes de entregar, se libera la reserva. | Rechazar una segunda aprobación para un equipo reservado o la aprobación de un equipo en mantenimiento o dado de baja. |
| HU-06, RF-07 | CU-06 Entregar equipo | Como administrador quiero documentar la entrega para identificar al responsable y el plazo del préstamo. | Validar que la solicitud posee la reserva y que el equipo sigue apto. Registrar folio, solicitante, equipo, entrega y límite. Completar la entrega consume la reserva y deja un préstamo activo y el equipo prestado en una operación atómica. | Rechazar entrega sin reserva válida o un segundo préstamo activo. Un fallo conserva el estado previo, incluida la reserva. |
| HU-07, RF-08 | CU-07 Registrar devolución | Como administrador quiero registrar la devolución y la condición física para recuperar el equipo o enviarlo a mantenimiento. | Registrar condición y fecha, cerrar el préstamo y actualizar el equipo de forma atómica. | Rechazar la segunda devolución del mismo préstamo. Validar los dos destinos, disponible y mantenimiento. |
| HU-08, RF-09 | CU-08 Registrar intervención | Como técnico quiero registrar incidencias e intervenciones para conocer la condición operativa del equipo. | Registrar inicio, descripción, resultado y estado final, y recuperar el historial. | Rechazar transiciones que dejen un equipo con estado incompatible con un préstamo activo. |
| HU-09, RF-02 | CU-09 Editar equipo | Como administrador quiero corregir los datos del equipo para mantener actualizado el inventario. | Actualizar los campos permitidos y registrar fecha de última modificación. Conservar el ID. | Rechazar el cambio de ID y proteger los estados sujetos a préstamo o mantenimiento. |
| HU-10, RF-10 | CU-10 Consultar reportes | Como administrador quiero consultar el inventario por estado, el historial y préstamos activos o vencidos para supervisar el laboratorio. | Contrastar cada reporte con datos ficticios conocidos, incluido un periodo con y sin registros. | Rechazar acceso de perfiles ajenos a la operación. La clasificación de vencimiento depende de D-06. |
| HU-11, RN-02 | CU-11 Ampliar préstamo | Como administrador quiero ampliar un préstamo activo y conservar constancia del cambio de plazo. | Una ampliación autorizada registra el cambio y deja recuperable el historial. Propuesta de evidencia para revisión: responsable, fecha de autorización y fechas límite anterior y nueva. | Rechazar la ampliación por un perfil no autorizado y conservar el plazo previo. Los límites de ampliación siguen pendientes. |

El plan conserva RF-09 y RF-10 en F10A y F10B. HU-11 documenta la ampliación de RN-02. Su asignación sigue la cobertura F08 del plan.

## Permisos de la línea base

| Operación | Administrador | Técnico | Solicitante |
|---|---|---|---|
| Alta y edición de inventario | Sí | — | — |
| Consultar y filtrar inventario | Sí | Sí, visibilidad pendiente | Sí, visibilidad pendiente |
| Crear cuentas y asignar perfiles | Sí | — | — |
| Solicitar equipo y consultar estado propio | — | — | Sí, solo propio |
| Cancelar antes de entregar | Pendientes o aprobadas | — | Pendientes propias |
| Aprobar, rechazar, entregar, recibir y autorizar ampliación | Sí | — | — |
| Dar de baja o reactivar equipo | Sí, sin préstamo activo | — | — |
| Registrar incidencias e intervenciones | — | Sí | — |
| Consultar reportes | Sí | — | — |

La marca — indica que carece de autorización explícita para esa operación y perfil. La provisión inicial corresponde al responsable del entorno durante la instalación. D-04 debe cerrar la visibilidad de campos y el acceso administrativo a solicitudes.

## Transiciones y criterios transversales

- Solicitud. El solicitante presenta una solicitud pendiente y puede cancelar las propias en ese estado. El administrador aprueba o rechaza. Aprobar crea una reserva exclusiva que se consume al entregar o se libera si el administrador cancela antes de entregar. Falta confirmar si pueden coexistir pendientes para el mismo equipo y cómo tratar duplicados.
- Préstamo. La entrega desde la reserva crea el préstamo activo y actualiza el equipo a prestado. La devolución cierra el préstamo y deja el equipo disponible o en mantenimiento. El administrador puede dar de baja o reactivar equipos sin préstamo activo. Falta precisar el tratamiento de una reserva al cambiar la condición operativa o dar de baja el equipo.
- RN-01. En la prueba futura sobre archivo SQLite real con conexiones independientes, los intentos concurrentes contra un equipo dejan como máximo un préstamo activo y el inventario consistente. Se comprobará rollback ante fallos.
- RN-02. La fecha local de entrega real es el día 1. Por ejemplo, si se entrega el 10 de marzo, el día 7 es el 16 de marzo. Comprobar el borde de siete días, rechazar ampliaciones por perfiles distintos al administrador y verificar que cada ampliación autorizada deja registro.
- RN-03. Rechazar aprobación para equipos en mantenimiento o dados de baja y revalidar al entregar.
- RNF-01. Verificar autenticación y permisos en el servidor con casos sin sesión, con rol insuficiente, sobre registros ajenos y tras cerrar sesión.
- RNF-02. Medir que al menos el 95 % de consultas de inventario termine en un máximo de 3 s, hasta 2,000 equipos y 20 usuarios concurrentes. Registrar volumen, duración, latencia y errores. El protocolo debe fijar el punto de medición.
- RNF-03. Medir disponibilidad mensual de al menos 99 % dentro del horario acordado. Registrar caídas y mantenimiento programado comunicado. El horario queda por confirmar.
- RNF-04. Tras instrucción breve, medir si al menos el 80 % de participantes representativos consulta y solicita sin ayuda en un máximo de 5 min. Definir muestra y registrar tiempos anónimos.
- RNF-05. Verificar la tarea automática de respaldo cada 24 h y restaurar en un entorno aislado en un máximo de 4 h. Comprobar integridad y almacenamiento separado y protegido.

## Acuerdos confirmados

El 2026-12-18 el equipo confirmó partes de D-04 a D-07 en el cuestionario de F01. El [registro de decisiones](../DECISIONES.md) conserva los acuerdos y los puntos abiertos. En particular, la reserva exclusiva rige la aprobación y el préstamo activo empieza con la entrega. Para verificar el ciclo en fases posteriores, intentar dos aprobaciones sobre un equipo, cancelar la aprobada como administrador, comprobar que se permite una nueva aprobación y entregar bajo la segunda reserva. El diseño de la representación y sus restricciones corresponde a F02.

## Decisiones pendientes

| Decisión | Propuesta para revisión | Efecto o alternativa |
|---|---|---|
| D-04 Visibilidad | Administrador y técnico consultan los campos operativos del inventario, incluidos serie y fuera de servicio. El solicitante ve ID, tipo, marca, modelo, ubicación de consulta y disponibilidad para solicitar, sin número de serie ni equipos dados de baja. El administrador consulta solicitudes y préstamos para tramitar y reportar. | Confirmar campos, alcance administrativo y qué equipos en mantenimiento ve el solicitante. |
| D-05 Pendientes y duplicados | Admitir pendientes de distintos solicitantes para el mismo equipo. Impedir una segunda pendiente o aprobada del mismo solicitante para ese equipo. Las demás pendientes conservan su estado al crearse una reserva. | Decidir si se admite registrar pendientes mientras existe una reserva o préstamo. |
| D-06 Vencimiento y límites | Propuesta de vencimiento al cierre del día local elegido al entregar. Usar la fecha prevista como referencia y exigir una fecha de devolución dentro del intervalo permitido al entregar. Registrar responsable, fecha de autorización y límite anterior y nuevo al ampliar. | Confirmar la zona del laboratorio y si la ampliación tiene máximo de días, número de veces o restricciones al estar vencido. |
| D-07 Mantenimiento y baja con reserva | Propuesta: antes de pasar a mantenimiento o dar de baja un equipo con reserva, el administrador cancela la solicitud aprobada. El técnico registra la intervención y el retorno operativo desde mantenimiento. | Confirmar si se requiere otra autorización para volver a disponible y cómo mantener trazabilidad ante daños. |
| D-11 Alcance | Conservar mantenimiento y reportes en F10A y F10B, con prioridad media. | Un aplazamiento requiere acuerdo y registro de impacto. |
| D-13 Protocolo de calidad | Conservar metas originales. Evaluar los indicadores complementarios del backlog con casos críticos, registros de integridad, pruebas de permisos y revisión de regresiones. | La ventana mensual, participantes, entorno y protocolo de medición deben confirmarse antes de acreditar resultados. |

## Verificación y cierre humano

La revisión de F01 se reproduce con `git diff --check`, `git status --short` y la comparación de las filas de trazabilidad con `git show 92b8492:docs/TRAZABILIDAD.md`. Revisar también este archivo nuevo, que aparece sin seguimiento hasta su inclusión en un commit autorizado. La revisión manual debe confirmar los enlaces, relacionar cada RF con una historia y un caso de uso y validar los criterios contra las fuentes del equipo.

Tras incorporar los acuerdos, la comparación contra `92b8492` confirmó 18 requisitos y reglas con texto, prioridad, fase y estado preservados. Se comprobaron los vínculos de once historias con sus casos de uso y 36 enlaces relativos sin roturas. `git diff --check` devolvió 0 con avisos de conversión futura LF a CRLF. El informe nuevo se comprobó por separado y carece de espacios sobrantes al final de línea. Git mostró cuatro documentos modificados, este informe sin seguimiento y `HEAD` en `92b8492`.

F01 está en curso, pendiente de acuerdos de negocio y validación humana. Los casos y mediciones son candidatos sin ejecución. Se conserva la arquitectura y el alcance tecnológico aprobados. No se crea un commit en esta tarea.
