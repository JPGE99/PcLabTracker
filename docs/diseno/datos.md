# F02 — Modelo de datos e integridad

Propuesta para revisión de F02. La [línea base aprobada](../fases/F01-requisitos.md) y [D-16](../DECISIONES.md#d-16) gobiernan los estados, permisos y motor. Los nombres son de diseño. El DDL y las migraciones se crearán en las fases autorizadas.

## Modelo entidad-relación

```mermaid
erDiagram
    USUARIO ||--o{ SESION : inicia
    USUARIO ||--o{ SOLICITUD : presenta
    EQUIPO ||--o{ SOLICITUD : recibe
    SOLICITUD ||--|{ MOVIMIENTO_SOLICITUD : registra
    USUARIO ||--o{ MOVIMIENTO_SOLICITUD : realiza
    SOLICITUD ||--o| PRESTAMO : origina
    EQUIPO ||--o{ PRESTAMO : participa
    USUARIO ||--o{ PRESTAMO : entrega
    PRESTAMO ||--o| AMPLIACION : admite
    USUARIO ||--o{ AMPLIACION : autoriza
    EQUIPO ||--o{ INTERVENCION : requiere
    USUARIO ||--o{ INTERVENCION : registra
```

## Diccionario

PK significa clave primaria, FK clave foránea y UQ unicidad. Los IDs técnicos se conservan internamente o se proyectan según el [contrato](api.md). Cada instante de negocio se compone de milisegundos desde el origen Unix en UTC y desplazamiento UTC en minutos en la zona del laboratorio. Las fechas de calendario se representan como `AAAA-MM-DD`. Texto requerido significa texto con contenido tras validar la entrada.

| Entidad | Atributos y dominio | Identidad, restricciones y uso |
|---|---|---|
| Usuario | `id` entero, `login` texto canónico requerido, `password_hash` texto, `rol` en administrador, técnico o solicitante, instante de alta | PK `id`. UQ `login`. Solo administración crea cuentas después de la provisión inicial. El hash se guarda exclusivamente en servidor. |
| Sesión | Identificador opaco, usuario, instante de creación UTC, expiraciones absoluta e inactiva UTC, datos mínimos de sesión | PK identificador e índice de expiración. En el archivo SQLite separado, el vínculo al usuario se valida en la aplicación. SQLite no aplica una FK entre ambos archivos. Expulsión por expiración o cierre. Véase la [propuesta de seguridad](../fases/F02-diseno.md#seguridad-y-despliegue). |
| Equipo | `id` entero, `clave_catalogo` referencia opaca única, `id_inventario`, tipo, marca, modelo, serie, ubicación, condición operativa e instantes de alta y última modificación | PK `id`, UQ `id_inventario` y `clave_catalogo`. El ID de inventario es inmutable. La serie es un dato de inventario, sin requisito de unicidad. Condición operativa en operativo, mantenimiento o baja. |
| Solicitud | `id`, `equipo_id`, `solicitante_id`, motivo académico, fecha prevista local, estado e instante de creación | PK `id`, FK equipo y usuario. UQ `(id, equipo_id)` para la FK compuesta de Préstamo. Estado en pendiente, aprobada, rechazada, cancelada o entregada. Índice único parcial de `equipo_id` donde el estado es pendiente o aprobada. |
| Movimiento de solicitud | `id`, `solicitud_id`, estado previo opcional, estado nuevo, `actor_id` e instante | PK `id`, FK solicitud y usuario. Registro agregado con el cambio de estado dentro de la misma transacción. Índice por solicitud y orden de inserción para recuperar historial. |
| Préstamo | `id`, `solicitud_id`, `equipo_id`, folio, `entregado_por`, instante y fecha local de entrega, fecha límite original, instante de devolución opcional, `recibido_por` y condición física de devolución opcionales | PK `id`, UQ folio y solicitud. FK compuesta `(solicitud_id, equipo_id)` hacia Solicitud y FK de actores. El solicitante se obtiene de la solicitud. Bloque completo de devolución presente al cerrar, ausente si activo. Índice único parcial de equipo con devolución ausente. |
| Ampliación | `prestamo_id`, `dias`, `autorizado_por` e instante de autorización | PK y FK `prestamo_id`. FK usuario. Entero `dias` en 1–7. La fecha nueva se obtiene de la fecha original más `dias`. El historial preserva la fecha anterior mediante el vínculo al préstamo. |
| Intervención | `id`, `equipo_id`, `tecnico_id`, instante de inicio, descripción, instante de fin opcional, resultado y condición final opcionales | PK `id`, FK equipo y usuario. Campos de fin y resultado juntos. Un resultado de la intervención permite conservar mantenimiento o registrar el retorno operativo. Historial por equipo e inicio. |

El alcance conserva cinco componentes de negocio. Los reportes son consultas sobre las entidades y no requieren una tabla propia. Se propone SQLite con tablas de tipos estrictos y claves foráneas activas por conexión, campos obligatorios, verificaciones de dominio y sin borrado en cascada de los historiales. Las cuentas y equipos referenciados se conservan. Las claves foráneas y los [índices únicos parciales de SQLite](https://sqlite.org/partialindex.html) protegen identidades y unicidad, mientras las reglas entre entidades se validan en la capa de aplicación durante la transacción. [Claves foráneas de SQLite](https://sqlite.org/foreignkeys.html).

## Estados y fechas que se derivan

- **Equipo.** Si existe un préstamo activo, el estado visible es prestado. En los demás casos se deriva de la condición operativa. Un equipo operativo solo admite una solicitud nueva cuando no tiene solicitud pendiente o aprobada ni préstamo activo. El catálogo muestra el indicador de posibilidad de solicitar además del estado visible. Aprobada representa la reserva, sin una tabla adicional.
- **Solicitud.** Pendiente pasa a aprobada, rechazada o cancelada. Aprobada pasa a entregada o cancelada. Solicitante cancela únicamente una pendiente propia. Administración cancela pendientes o aprobadas antes de entregar. Los estados finales quedan en historial.
- **Préstamo.** Activo hasta registrar devolución. Vencido es una clasificación de un préstamo activo, sin un estado persistente adicional. Prestado y vencido pueden coexistir.
- **Calendario.** La fecha de entrega real, en la zona del laboratorio, es el día 1. La fecha límite original se elige dentro de esa fecha y las seis fechas siguientes. La fecha solicitada orienta la decisión. La fecha efectiva es el límite original más los días de la única ampliación, si existe. Si el límite era el 10 y se autorizaron tres días el 12, el límite es el 13. El préstamo está vencido desde que el calendario local entra en el día siguiente al límite efectivo. Se suman fechas del calendario, sin convertir un día a una duración fija de 24 horas.
- **Instantes.** Aplicación y API validan el identificador IANA de la zona del laboratorio en configuración. El servidor obtiene los instantes de su reloj, calcula el desplazamiento válido en cada instante y conserva ambos valores. Se ordena por el instante UTC, usando el desplazamiento únicamente para presentación e historial. Zona y desplazamiento cumplen funciones distintas. Se usarán pruebas de cambio de día, mes, año y de desplazamiento con una zona de prueba.
- **Estimación.** Cuando ningún equipo admite solicitud, consultar el menor límite efectivo aún no vencido de los préstamos activos del laboratorio. No incluir cerrados, fechas vencidas, reservas o intervenciones. Si no hay fecha aplicable, devolver ausencia de estimación. Una devolución, un cambio de disponibilidad o una ampliación se refleja al repetir la consulta. La fecha es una estimación y no concede un turno.

## Operaciones atómicas

Se propone un solo proceso de aplicación, consultas SQL parametrizadas, una conexión de aplicación reutilizada por archivo y conexiones independientes en pruebas de concurrencia. En SQLite, una transacción de lectura puede coexistir con otras lecturas y solo puede existir un escritor a la vez. Se propone WAL en disco local y un tiempo de espera inicial de 250 ms como propuesta de prueba, ajustable según mediciones. Cada flujo escribe en una transacción breve iniciada con `BEGIN IMMEDIATE`. Dentro de ella se lee el estado vigente, se comprueban rol y precondiciones, se escribe y se confirma. Un fallo revierte los cambios antes de responder. Ante `SQLITE_BUSY`, devolver error temporal controlado. No se reintentan mutaciones automáticamente. [Transacciones de SQLite](https://sqlite.org/lang_transaction.html) · [WAL de SQLite](https://sqlite.org/wal.html).

| Flujo | Precondiciones dentro de la transacción | Resultado y control |
|---|---|---|
| Alta de solicitud | Solicitante autenticado, equipo operativo, sin pendiente, aprobación ni préstamo activo | Insertar pendiente y su primer movimiento. El índice parcial limita los intentos concurrentes a una solicitud abierta. |
| Aprobación o rechazo | Solicitud pendiente y rol administrador. Para aprobar, equipo operativo y sin préstamo activo | Cambiar estado y registrar el movimiento. Aprobada conserva el cupo de solicitud abierta y representa la reserva. |
| Cancelación | Solicitante propio sobre pendiente o administrador sobre pendiente/aprobada | Cancelar y auditar. El índice parcial libera el cupo. La disponibilidad se deriva al consultar. |
| Entrega | Administración, solicitud aprobada del equipo, vigente y sin préstamo activo; equipo operativo y fecha inicial válida | Crear préstamo e historial de entrega, cerrar la solicitud como entregada. Al confirmar queda un único préstamo activo. La solicitud y la reserva se preservan si se revierte. |
| Ampliación | Administración, préstamo activo aunque esté vencido, ampliación aún ausente y días válidos | Insertar ampliación única. La fecha efectiva se deriva inmediatamente. No se reabre un préstamo devuelto. |
| Devolución | Administración y préstamo activo | Registrar condición y cierre. Si requiere mantenimiento, dejar el equipo en esa condición en el mismo cambio. Rechazar devolución repetida. |
| Mantenimiento o baja | Equipo sin préstamo activo. Administración cancela las solicitudes abiertas antes de derivar una unidad reservada o darla de baja. El técnico revalida ausencia de solicitudes y préstamos antes de intervenir | Revalidar justo antes de escribir la condición. En la baja administrativa, efectuar la cancelación y el cambio juntos. Si existe préstamo, mantenimiento ocurre en la devolución. Ninguna vía permite ocultar o invalidar un préstamo activo. |
| Fin de intervención | Técnico, equipo en mantenimiento y sin préstamo activo ni solicitud abierta | Registrar resultado y condición final. Si resulta operativo, actualizar condición en la misma transacción. |

Los cambios operativos de condición se realizan mediante acciones de dominio, no mediante la edición genérica de inventario. Para evitar un alta en el intervalo entre cancelación administrativa y el registro de intervención, la derivación administrativa a mantenimiento cambia también la condición en esa transacción. El técnico puede iniciar una intervención directamente si el equipo está disponible y sin solicitudes. La recuperación tras error puede repetir la consulta de estado antes de que el usuario elija otro intento.

## Evolución, respaldo y validación futura

Migraciones SQL numeradas y versionadas de forma incremental. Aplicarlas en orden, durante un arranque controlado y con registro de versión, dentro de una transacción cuando la operación lo permita. Una instancia rechaza un esquema incompatible. En F05, inventario funciona sin tablas de solicitudes o préstamos. F06 activa la comprobación de solicitud abierta y F08 agrega la de préstamo activo sin cambiar las reglas ya aplicadas a los datos. El archivo de negocio, auxiliares WAL/SHM, archivo de sesiones y respaldos quedan fuera de Git. Los archivos son locales al servidor en una ruta configurable. El procedimiento de F11 usará la API `backup` de Node.js y probará restauración sobre una copia aislada. Se preservan las metas de RNF-05. Al recuperar los datos de negocio, se inicia un almacén de sesiones vacío para exigir autenticación nueva. [API SQLite de Node.js](https://nodejs.org/api/sqlite.html).

Las pruebas de concurrencia usarán archivos temporales y al menos dos conexiones independientes. Repetir alta simultánea, aprobación incompatible, entrega simultánea, reversión a mitad de una entrega y devolución duplicada. Las siguientes fases también deberán comprobar persistencia al reabrir, filtrado por perfil, cálculos de calendario, recálculo de estimación y restauración sin usar datos reales. El [informe F02](../fases/F02-diseno.md) distingue la evidencia de diseño de esas pruebas pendientes.
