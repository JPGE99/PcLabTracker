# F02 — Contrato HTTP propuesto

Contrato para revisión. Aplica la [matriz aprobada en F01](../fases/F01-requisitos.md) y el [modelo de datos](datos.md). Los endpoints se añaden en los incrementos del plan. El prototipo iniciará con prefijo `/api/v1`, JSON UTF-8 y nombres camelCase. El entorno institucional servirá UI y API en el mismo origen HTTPS. El desarrollo aislado usará proxy local de Angular para conservar el mismo origen en el navegador.

## Reglas comunes

- Sesión de servidor mediante cookie. Las rutas de negocio requieren sesión vigente y validación de rol y propiedad en servidor. El inicio de sesión y el diagnóstico técnico local son rutas de infraestructura sin sesión. La mutación toma el actor de la sesión. Las mutaciones autenticadas llevan `X-CSRF-Token` y se valida el origen del inicio de sesión. El solicitante nunca elige el dueño de la solicitud ni recibe datos de otros prestatarios.
- Fechas de calendario `AAAA-MM-DD`. Los instantes de negocio se envían en formato RFC 3339 con desplazamiento explícito. `zonaLaboratorio` informa la zona IANA usada para el calendario. Los instantes de creación, decisión, entrega, devolución y autorización los registra el servidor.
- Los identificadores en rutas se denominan `equipoRef`, `solicitudId` y `prestamoId`. Para el solicitante, `equipoRef` es la referencia opaca del contrato y se usa para seleccionar un registro. El catálogo y la UI del solicitante omiten el ID de inventario, el número de serie y las bajas. La API de inventario filtra también el ID por rol. Una referencia opaca no concede acceso.
- Listas paginadas con `pagina` desde 1 y `tamano` de 1 a 100, con 20 por defecto. Respuesta `{items, pagina, tamano, total}`. Orden estable por ID dentro de cada orden de negocio. El servidor construye consultas con parámetros y valida filtros y orden permitidos.
- Mutaciones validan el cuerpo y rechazan campos desconocidos. Se separan edición de datos descriptivos y transiciones de negocio. Los errores llevan `{error:{codigo,mensaje,campos?}}`. Evitar detalles de SQLite, stack traces y datos de otros usuarios. Los cuerpos con datos personales y las respuestas autenticadas se sirven sin caché compartida.
- Una creación satisfactoria usa `201` con la representación autorizada. Lecturas y acciones de dominio usan `200` salvo cuando se indica otro código. Una operación en conflicto conserva el estado previo y la UI ofrece recargar. La deshabilitación temporal del botón evita envíos accidentales desde una pantalla. La integridad se protege en servidor y base.

## Diagnóstico de F03

`GET /health` bajo `/api/v1` permite comprobar arranque y conexión local. Devuelve `200` con `{ status: 'ok', database: 'ready', schemaVersion }` al leer una versión aplicada de SQLite. Si no puede comprobarla, responde `503` con `{ status: 'unavailable', database: 'unavailable' }`. No escribe datos y evita exponer rutas o detalles internos.

## C-01 Acceso y usuarios

| Método y ruta | Permisos | Entrada y salida | Fase |
|---|---|---|---|
| `POST /sesion` | Acceso inicial en el mismo origen | `{login, contrasena}`. Si son correctos, regenerar sesión y devolver `{usuario:{login,rol}, zonaLaboratorio, csrfToken}`. Error de credenciales genérico. | F04 |
| `GET /sesion` | Cualquier perfil autenticado | Usuario, rol, zona y token de la sesión para restaurar UI tras recarga. | F04 |
| `DELETE /sesion` | Cualquier perfil autenticado | Invalida sesión de servidor, borra cookie y devuelve `204`. | F04 |
| `POST /usuarios` | Administrador | `{login, contrasena, rol}`. Devuelve el usuario público creado con `201`. El procedimiento local de provisión inicial queda fuera de HTTP. | F04 |

## C-02 Inventario y disponibilidad

| Método y ruta | Permisos | Entrada y salida | Fase |
|---|---|---|---|
| `GET /equipos` | Tres perfiles | Filtros por tipo, ubicación, estado y posibilidad de solicitar. El filtro `idInventario` se admite solo para administración y soporte. Lista paginada con referencia, tipo, marca, modelo, ubicación, estado y `solicitable`. Administración y soporte reciben inventario, serie y fecha de última modificación. | F05 |
| `POST /equipos` | Administrador | ID de inventario, tipo, marca, modelo, serie, ubicación y condición inicial válida. Estado prestado resulta de una entrega. Devuelve equipo creado. | F05 |
| `PATCH /equipos/{equipoRef}` | Administrador | Edita campos descriptivos válidos. Omite ID de inventario y estado, que se gestionan por reglas propias. Devuelve equipo y fecha modificada. | F05 |
| `POST /equipos/{equipoRef}/baja` y `/reactivacion` | Administrador | Cambia condición según precondiciones de D-07. La baja con solicitudes abiertas registra su cancelación en la operación de dominio. Ausencia de préstamo activo para ambas acciones. | F05 |
| `GET /disponibilidad-estimada` | Solicitante | `{hayEquipoSolicitable, fechaEstimada, zonaLaboratorio}`. Si hay equipo solicitable o no hay un préstamo activo con límite futuro aplicable, `fechaEstimada` es `null`. Solo devuelve una fecha cuando ningún equipo se puede solicitar. | F08/F09 |

## C-03 Solicitudes, entregas y devoluciones

Todas las listas de solicitante se limitan a sus registros. Administración puede consultar los registros necesarios para tramitar. Operar sobre recurso ajeno al solicitante devuelve `404`, igual que un recurso inexistente. La ausencia de permiso para una operación completa se informa con `403`.

| Método y ruta | Permisos | Entrada y salida | Fase |
|---|---|---|---|
| `POST /solicitudes` | Solicitante | `{equipoRef, motivoAcademico, fechaPrevista}`. Crea pendiente si el equipo se puede solicitar. Una solicitud abierta de cualquier persona o un préstamo activo producen conflicto. Devuelve la solicitud propia. | F06 |
| `GET /solicitudes`, `GET /solicitudes/{solicitudId}` | Administrador o solicitante propio | Lista paginada o detalle con equipo de la proyección autorizada, estado, fecha prevista y movimientos visibles. Los actores administrativos se conservan en auditoría. | F06/F07 |
| `POST /solicitudes/{solicitudId}/cancelacion` | Solicitante propio sobre pendiente o administrador sobre pendiente/aprobada | Registra la cancelación y la liberación de la reserva cuando corresponda. Devuelve solicitud actualizada. | F06/F07 |
| `POST /solicitudes/{solicitudId}/decision` | Administrador | `{decision}` en aprobar o rechazar. Registra fecha y actor. Aprobar reserva el equipo para esa solicitud. Devuelve estado vigente. | F07 |
| `POST /solicitudes/{solicitudId}/entrega` | Administrador | `{fechaLimite}` en el plazo permitido. Consume la reserva de la solicitud aprobada y crea el préstamo. Devuelve `201` con folio, solicitante, equipo, entrega, límite original y efectivo. | F08 |
| `GET /prestamos`, `GET /prestamos/{prestamoId}` | Administrador o solicitante propio | Lista paginada o detalle con folio, fechas y clasificación de vencimiento. La representación que recibe el solicitante omite campos internos de administración. | F08/F09 |
| `POST /prestamos/{prestamoId}/ampliacion` | Administrador | `{dias}`, entero 1–7. Requiere préstamo activo sin ampliación anterior. Suma al límite original y registra la autorización, aun si el plazo inicial ya venció. Devuelve préstamo con fecha efectiva actualizada. | F08 |
| `POST /prestamos/{prestamoId}/devolucion` | Administrador | `{condicionFisica, requiereMantenimiento}`, con condición como texto requerido y un indicador booleano. Registra recepción, cierra préstamo y actualiza equipo de forma atómica. Devuelve préstamo cerrado. | F09 |

## C-04 Mantenimiento y C-05 Reportes

| Método y ruta | Permisos | Entrada y salida | Fase |
|---|---|---|---|
| `POST /equipos/{equipoRef}/derivacion-mantenimiento` | Administrador | Registra el paso a mantenimiento y cancela las solicitudes abiertas en la misma operación. Requiere ausencia de préstamo activo. La devolución dañada dispone del flujo anterior para cerrar el préstamo y derivar juntos. | F09/F10A |
| `GET /equipos/{equipoRef}/intervenciones`, `POST /equipos/{equipoRef}/intervenciones` | Técnico | Historial paginado o alta con `{descripcion}`. El equipo debe estar en mantenimiento o ser apto para ingresar sin préstamo ni solicitud abierta. Fecha de inicio fijada por servidor. | F10A |
| `POST /intervenciones/{intervencionId}/cierre` | Técnico | `{resultado, condicionFinal}` con opción operativo o mantenimiento. Registra fin y sincroniza condición del equipo. | F10A |
| `GET /reportes/inventario` | Administrador | Resumen por estado de equipo según la misma regla usada en el catálogo. | F10B |
| `GET /reportes/prestamos` | Administrador | `vista=activos\|vencidos\|historial`. Para historial, `desde` y `hasta` como fechas locales inclusivas de entrega. Lista paginada, fechas de entrega/devolución, plazo y folio. Fijar esa interpretación del periodo en la revisión de F02. | F10B |

## Errores y casos de contrato

| Resultado HTTP | Código candidato | Casos de verificación |
|---|---|---|
| `400` | `DATOS_INVALIDOS` | Cuerpo, fechas de calendario, filtros o paginación inválidos. |
| `401` | `SESION_REQUERIDA`, `CREDENCIALES_INVALIDAS` | Sesión ausente, expirada o cerrada. Credenciales que no autentican. |
| `403` | `OPERACION_NO_PERMITIDA`, `CSRF_INVALIDO` | Rol, filtro restringido o defensa CSRF/origen fallidos. |
| `404` | `NO_ENCONTRADO` | Registro inexistente o registro ajeno fuera del ámbito del usuario. |
| `409` | `EQUIPO_NO_SOLICITABLE`, `TRANSICION_INVALIDA`, `IDENTIFICADOR_DUPLICADO` | Segunda solicitud, entrega sin reserva, devolución repetida, segunda ampliación, ID o login duplicado. |
| `429` | `INTENTOS_LIMITADOS` | Limitación de intentos de autenticación con respuesta genérica. |
| `503` | `SERVICIO_OCUPADO` | Escritura temporalmente ocupada. El estado se vuelve a consultar antes de reintentar una mutación. |
| `500` | `ERROR_INTERNO` | Error inesperado registrado en servidor sin credenciales ni trazas en la respuesta. |

### Recorridos de revisión

1. Un solicitante consulta equipos, selecciona por referencia opaca y crea una solicitud. Una segunda cuenta encuentra conflicto al intentar abrir otra para el mismo equipo. La consulta de la solicitud ajena obtiene `404` y el catálogo carece de ID de inventario y serie.
2. Administración aprueba y entrega desde la reserva. Con límite original del 10 de marzo y tres días autorizados el 12, el contrato devuelve límite efectivo del 13. Si la persona cierra sesión, volver a usar su sesión revocada obtiene `401`.
3. Cuando se devuelve un equipo dañado, el préstamo se cierra y el equipo queda en mantenimiento. Su fecha deja de alimentar la estimación. Si ningún préstamo futuro aporta fecha y no hay equipos solicitables, la API responde `fechaEstimada: null`.

Estos recorridos son criterios documentales. Las pruebas HTTP y de navegador corresponden a las fases que incorporen las rutas.
