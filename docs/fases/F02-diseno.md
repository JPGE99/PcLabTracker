# F02 — Diseño técnico de PcLabTracker

## Identificación y alcance

F02 autorizada en el chat, con trabajo en el entorno local el 2026-12-18. Rama `main`, base `d2f6020db73bae9ee5903643f0e3453ff7dd669a`. Al comenzar había tres cambios locales del registro de aprobación de F01. Se conservaron y se ampliaron el estado y la trazabilidad para F02. El repositorio contiene documentación y carece de proyectos Angular o Node.js inicializados.

Se revisaron AGENTS.md, README documental, plan, estado, trazabilidad, decisiones y los informes F00/F01. La [aprobación de F01](F01-requisitos.md#aprobación-de-f01) y [D-16](../DECISIONES.md#d-16) fijan el alcance de negocio y la persistencia. Los RF-01…10, RN-01…03 y RNF-01…05 se conservan. Este documento propone las decisiones de diseño D-02, D-03, D-08 a D-10 y D-12. F03 inicializará el proyecto tras la revisión y autorización correspondientes.

## Contexto y arquitectura

```mermaid
flowchart LR
    A["Administrador"] --> P["PcLabTracker<br/>Navegador adaptable y servidor local"]
    T["Técnico de soporte"] --> P
    S["Solicitante"] --> P
    O["Responsable del entorno"] -->|"Provisión y operación local"| P
    P -->|"Respaldo programado"| B["Almacenamiento separado y protegido"]
```

La aplicación gestiona registros del laboratorio y transiciones. La entrega, recepción física y reparación ocurren fuera de la aplicación. La red institucional restringe el acceso. La aplicación instalada opera en esa red sin depender de Internet. GitHub Actions pertenece al proceso de entrega, fuera del flujo operativo del laboratorio.

```mermaid
flowchart TB
    SPA["Presentación<br/>Angular, Router y formularios"] -->|"HTTPS, mismo origen"| HTTP
    subgraph BACK["Servidor modular, un proceso Node.js"]
        HTTP["Express<br/>Rutas, sesión y validación HTTP"] --> MOD
        MOD["Aplicación<br/>C-01 acceso · C-02 inventario · C-03 préstamos<br/>C-04 mantenimiento · C-05 reportes"]
        MOD --> REPO["Persistencia<br/>Consultas SQL parametrizadas y transacciones"]
    end
    REPO --> DATA["SQLite local, datos de negocio"]
    HTTP --> SESS["SQLite local, sesiones"]
    DATA --> BACKUP["Respaldo consistente programado"]
```

| Componente | Responsabilidad y frontera |
|---|---|
| C-01 Acceso y usuarios | Autenticar, crear cuentas, resolver sesión y autorización. La decisión de propiedad de un préstamo o solicitud se aplica también en el caso de uso. |
| C-02 Inventario | Gestionar identificación y datos descriptivos, proyectar catálogo por perfil y consultar disponibilidad desde los estados vigentes. El contrato de disponibilidad se comparte con C-03 y C-05. |
| C-03 Préstamos | Solicitar, decidir, cancelar, entregar, ampliar y devolver. Coordinación transaccional con inventario y mantenimiento. La estimación usa las fechas efectivas de sus préstamos activos. |
| C-04 Mantenimiento | Registrar intervenciones y resultado. Revalidar ausencia de solicitudes o préstamo incompatible antes de las transiciones. La devolución dañada se coordina con C-03. |
| C-05 Reportes | Consultas de solo lectura sobre inventario y préstamos autorizadas para administración. Reutiliza las reglas de estado y vencimiento. |

Organizar el código futuro por módulos. La UI presenta y valida formato cuando ayuda a la interacción. Express controla permisos, entradas, estados y atomicidad. Los módulos acceden a la base mediante funciones de persistencia explícitas. Aplicar Repository únicamente donde simplifique consultas o pruebas. La estimación y los reportes se calculan desde datos vigentes. Evitar caché, polling, colas o procesos separados hasta que una medición demuestre necesidad. El [modelo y las transacciones](../diseno/datos.md) y el [contrato HTTP](../diseno/api.md) son los productos de diseño detallados.

## Seguridad y despliegue

- **Sesiones.** Propuesta con `express-session` y un almacén SQLite acotado sobre `node:sqlite` para leer, guardar, renovar y destruir sesiones. Usar archivo local separado del de negocio para que la renovación de sesiones no compita por el mismo escritor y el respaldo de negocio no contenga sesiones activas. Considerar un conector mantenido si es compatible con el motor acordado y reduce trabajo. El MemoryStore por defecto queda limitado a desarrollo aislado. [Middleware de sesiones de Express](https://expressjs.com/en/resources/middleware/session/).
- **Control de sesión.** Guardar datos mínimos, comprobar la cuenta en servidor y regenerar la sesión al entrar. Al cerrar sesión, invalidar el registro y limpiar cookie. Se proponen 30 min de inactividad y un máximo de 8 h desde la autenticación. La renovación de actividad no extiende el límite absoluto. Eliminar sesiones vencidas de forma acotada. Cookie de sesión `HttpOnly`, `Secure` en HTTPS, `SameSite=Lax`, alcance al origen de la app y sin credenciales en almacenamiento web del navegador. Configurar proxies de confianza solo si el despliegue autoriza un terminador TLS. [Middleware de sesiones de Express](https://expressjs.com/en/resources/middleware/session/).
- **Solicitudes del navegador.** Verificar origen en inicio de sesión y mutaciones. Después del inicio, exigir un token CSRF sincronizado con la sesión además de la cookie en operaciones con efectos. El cliente usa la cabecera acordada con el servidor. No habilitar CORS para otros orígenes en el despliegue normal. [Guía CSRF de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- **Credenciales.** Provisión inicial interactiva y local por el responsable del entorno durante la instalación. Los usuarios posteriores se crean en el módulo de administración. Hash bcrypt con biblioteca mantenida y API asíncrona. Validar el máximo de 72 bytes UTF-8 que admite bcrypt, medir el coste en el entorno y devolver un mensaje genérico ante fallo de autenticación. Limitar intentos de ingreso. Secretos del servidor fuera del repositorio, con acceso restringido. [Documentación de bcrypt para Node.js](https://github.com/kelektiv/node.bcrypt.js).
- **Operación.** Servir UI compilada y API desde el mismo origen institucional. Acotar permisos del proceso y de los archivos al responsable autorizado. El almacenamiento de respaldo queda separado y protegido. Registrar fallos de sesión y transiciones con contexto mínimo, sin contraseñas, tokens ni motivos académicos en logs de diagnóstico. La estrategia de recuperación exige iniciar sesiones nuevas. F03 valida la configuración aislada. F04 valida autenticación y permisos. F11 mide restauración y RNF.

## Interfaz y recorridos

| Vista | Perfil | Tarea, estado y control visible |
|---|---|---|
| Inicio de sesión | Tres perfiles | Campos identificados y un mensaje general si falla. Restituir foco y anunciar error. Mostrar destino del rol al autenticar. |
| Catálogo | Tres perfiles | Filtros persistentes durante la consulta, estado y posibilidad de solicitar por equipo. Para solicitante, ocultar ID de inventario, serie y bajas. Si no hay ninguno solicitable, mostrar la próxima devolución estimada o indicar que aún no hay fecha estimable. |
| Mis solicitudes y préstamos | Solicitante | Crear solicitud desde catálogo, ver fechas y estado propio, cancelar una pendiente y consultar el préstamo con su límite efectivo. La consulta estimada no crea turno ni reserva. |
| Solicitudes, entregas y devoluciones | Administración | Resolver pendientes, ver reserva, registrar entrega, comprobar folio y fecha límite, ampliar una vez o registrar devolución. Mostrar resultado de cada transición y refrescar el estado cuando haya conflicto. |
| Inventario y usuarios | Administración | Alta, edición de campos permitidos, baja/reactivación y registro de cuenta con perfil. Acciones de estado separadas de edición de ficha. |
| Mantenimiento y reportes | Técnico o administración según función | El técnico ve historial e intervención. Administración consulta inventario por estado, préstamos activos o vencidos e historial por periodo. Cada vista muestra solo la acción autorizada al perfil. |

Esquema del catálogo para pantalla estrecha, con equipo ficticio.

```text
Inventario                  Mis solicitudes
Tipo [Portátil]   Ubicación [Todas]
Disponibilidad [Todas]    [Aplicar filtros]

Portátil · Modelo de prueba
Mesa de entrega · Disponible      [Solicitar]

Cuando no se puede solicitar ningún equipo:
Próxima devolución estimada: 23 de marzo
La fecha puede cambiar.
```

En pantalla ancha se puede usar tabla con encabezados para administración y soporte. En pantalla estrecha las fichas mantienen el orden de lectura y las acciones junto a cada equipo. Formularios con etiquetas visibles, navegación por teclado, foco perceptible, mensajes junto al campo y estados distinguibles por texto además de color. Probar el flujo consultante con teclado, ampliación y pantallas estrechas. Una ruta protegida en UI mejora navegación y el servidor aplica la autorización.

## Versiones y método de verificación

| Decisión | Propuesta para revisión | Razón y comprobación |
|---|---|---|
| D-02 | TypeScript en Angular y JavaScript con módulos ES en Express | Mantiene la línea académica. Se conserva un contrato HTTP explícito sin acoplar las compilaciones. |
| D-03 | Node.js 26 LTS, npm 11, Angular/CLI 22, TypeScript 6.0 en el rango oficial y Express 5. SQLite incluido con Node.js | Node local `v26.13.0` y npm `11.20.0`. La matriz de Angular 22 admite `^26.0.0` y TypeScript `>=6.0.0 <6.1.0`. Express 5 requiere Node 18 o posterior. En F03 se fijará un parche LTS soportado y el archivo de bloqueo tras validar instalación y compilación. [Angular](https://angular.dev/reference/versions) · [Express](https://expressjs.com/en/starter/installing.html) · [Versiones de Node.js](https://nodejs.org/en/about/previous-releases). |
| D-08 | WAL en disco local, transacciones breves, claves foráneas y unicidad parcial para solicitud abierta y préstamo activo | Comparte aplicación y base por simplicidad. La comprobación aislada valida restricciones básicas. Fases de implementación medirán concurrencia y contención de archivo. |
| D-09 | Sesiones SQLite separadas, bcrypt y mismo origen HTTPS | Evita dependencia de un almacén externo. Se requiere verificar integración del adaptador, expiraciones, cookies y CSRF antes de usar cuentas. |
| D-10 | Modelo ER, API versionada y UI adaptable, según estos documentos | Incorporar por fases preservando contrato y reglas. Revisar las proyecciones por rol y el filtro de historial por fecha local de entrega. |
| D-12 | GitHub Actions con rama LTS fijada, `npm ci`, compilación Angular y pruebas por incremento. Backend con `node:test` y HTTP contra servidor aislado y ejecutor del CLI en frontend | Comenzar con pruebas mínimas de humo. Ampliarlas al existir flujos. Quedan para F03 la validación de dependencias y el trabajo de CI. [GitHub Actions para Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs) · [Pruebas de Angular](https://angular.dev/guide/testing). |

La documentación de Node.js clasifica `node:sqlite` como candidato a versión estable. El diseño acota su uso a la capa de persistencia. F03 deberá comprobar el parche real, la compilación nativa de bcrypt y las plataformas de trabajo y CI. Se mantiene la decisión D-16. [API SQLite de Node.js](https://nodejs.org/api/sqlite.html).

## Evidencias y revisión manual

| ID | Comprobación de F02 | Resultado real | Límites |
|---|---|---|---|
| VD-01 | `git status -sb`, `git rev-parse HEAD`, lectura de estado, decisiones y trazabilidad | `main` en `d2f6020`, F01 aprobada y tres documentos de cierre con cambios locales ya existentes. | El estado técnico de los requisitos sigue pendiente. |
| VD-02 | `node --version`, `npm.cmd --logs-max=0 --no-update-notifier --version` y documentación oficial | `v26.13.0`, `11.20.0` y rangos compatibles documentados. | No se instalaron ni integraron dependencias. |
| VD-03 | Script aislado por entrada estándar con `node --input-type=module -` y `DatabaseSync(':memory:')` | SQLite `3.54.0`, código 0. Se verificaron rechazo de pendientes y reservas duplicadas, liberación al cancelar, FK compuesta con equipo incorrecto, rollback de entrega, rechazo de préstamo activo duplicado y de ampliación repetida o fuera de rango, y cálculo del 10 al 13. Se comprobó la presencia de `backup`. | Una sola conexión en memoria con un esquema reducido. Faltan pruebas con archivos, conexiones concurrentes, HTTP, interfaz, backup real y carga. |
| VD-04 | Segundo script aislado con `Intl.DateTimeFormat` y función `date` de SQLite | Código 0. En `America/New_York` se comprobaron dos desplazamientos estacionales como datos de prueba. Las sumas de fechas cruzaron el año y cubrieron febrero bisiesto. | Son pruebas de primitivas. La zona del laboratorio y el flujo completo de la aplicación quedan por validar. |
| VD-05 | `git diff --check HEAD`, comparación de filas con `git show HEAD:docs/TRAZABILIDAD.md`, rutas y anclas relativas y revisión estructural de archivos nuevos | Código 0 con avisos de conversión de finales de línea. Dieciocho filas intactas y 55 enlaces relativos sin roturas. Los bloques de código están cerrados y los archivos nuevos carecen de espacios al final de línea. | Los diagramas Mermaid se revisaron como texto. No se comprobó su renderizado. |

### Revisión manual antes de F03

1. Abrir el modelo ER y recorrer una solicitud de principio a fin. Comparar D-05 a D-08 con el caso de dos altas al mismo equipo, cancelación, entrega y devolución dañada. Solo una solicitud abierta o un préstamo activo resultan válidos en su respectivo momento. Un fallo entre cambios conserva el estado anterior.
2. Recorrer el contrato con una cuenta ficticia por perfil. Confirmar que el solicitante ve solo sus registros, que el catálogo oculta campos restringidos y que un conflicto no informa datos ajenos.
3. Revisar el caso del límite del día 10 ampliado tres días con autorización el 12. El límite efectivo es el 13 y una segunda ampliación se rechaza. Comprobar también ausencia de fecha estimada si no hay un préstamo vigente que la aporte.
4. Confirmar las propuestas materiales de versiones, sesión, contrato y representación del estado. Fijar la zona IANA del laboratorio al configurar el entorno de despliegue. Cotejar el diseño con los diagramas académicos si están disponibles.

## Riesgos y cierre humano

La escritura única de SQLite y las llamadas síncronas pueden aumentar la latencia. Se requieren pruebas con conexiones independientes y una medición de RNF-02 antes de justificar cambios de arquitectura. RNF-03, RNF-04 y RNF-05 siguen pendientes de evidencias según sus protocolos. Los originales académicos externos no están en el checkout. La revisión se hizo sobre su síntesis y el cierre aprobado de F01.

F02 queda en revisión. Las decisiones de diseño están propuestas y pendientes de aprobación humana, con énfasis en persistencia de sesiones, expiraciones, contrato y versiones candidatas. No se han creado migraciones ejecutables, código de aplicación, CI ni prototipos. F03 queda pendiente.

## Aprobación de F02

El equipo aprobó F02 el 2026-12-18 en el chat sobre el [commit `8ee5f59224c4d8d34866466d94fb034f31bd6790`](https://github.com/JPGE99/PcLabTracker/commit/8ee5f59224c4d8d34866466d94fb034f31bd6790), previamente verificado contra `main` en GitHub, y autorizó F03. Quedan aprobados el diseño y sus decisiones de referencia. La validación de cada mecanismo en la aplicación corresponde a su fase de implementación.
