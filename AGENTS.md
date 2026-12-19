# AGENTS.md — PcLabTracker

## Antes de trabajar
- Lee este archivo y las instrucciones AGENTS.md aplicables a las rutas que modificarás.
- Lee [docs/PLAN_MAESTRO.md](docs/PLAN_MAESTRO.md), [docs/ESTADO.md](docs/ESTADO.md), [docs/TRAZABILIDAD.md](docs/TRAZABILIDAD.md) y [docs/DECISIONES.md](docs/DECISIONES.md). Consulta los informes de fases pertinentes y el README del proyecto si existe.
- Comprueba rama, commit de partida, cambios locales, estructura y código relacionado; no supongas que la documentación refleja el código actual. Informa discrepancias.
- Identifica fase, requisitos, alcance y autorización. Una solicitud de lectura/auditoría no autoriza editar. Si solo se solicita continuar o leer la documentación, devuelve el estado, los bloqueos y la propuesta de siguiente paso; no implementes sin autorización de ese alcance.

## Trabajo incremental
- Analiza implementación, dependencias y pruebas existentes antes de proponer cambios. Explica alternativas cuando cambien materialmente el diseño. No inventes contratos, datos, políticas o resultados.
- Ejecuta únicamente la fase o corrección autorizada; no adelantes otras fases. Detente ante una ambigüedad que afecte reglas de negocio, seguridad, datos, arquitectura o interfaces públicas y solicita decisión humana. Las decisiones menores de implementación dentro del alcance pueden tomarse y documentarse.
- Aplica KISS, YAGNI, DRY, responsabilidad única, cohesión alta y acoplamiento bajo. Reutiliza mecanismos existentes. Evita microservicios, abstracciones, dependencias, refactorizaciones o patrones sin necesidad demostrable.
- Conserva el monolito modular, Angular, Node.js/Express y SQLite mediante `node:sqlite` conforme al diseño acordado. No cambies tecnologías, esquema, permisos o contratos fuera del alcance aprobado. Mantén una fuente de verdad para el estado de cada equipo.
- Valida en servidor, no solo en UI. Protege sesiones y contraseñas; usa SQL parametrizado sin ORM inicial, restricciones y validaciones dentro de transacciones SQLite breves para cambios de préstamo/inventario. Solo el backend accederá al archivo local del servidor. Verifica concurrencia con conexiones independientes sobre archivo y recuperación con respaldos consistentes (D-16). No incluyas secretos, datos personales reales, cookies ni respaldos con datos reales en Git o informes. Usa datos ficticios y una base aislada para pruebas. No ejecutes operaciones destructivas sobre datos reales.

## Verificación y documentación
- Añade o actualiza las pruebas pertinentes, incluidos casos negativos y regresiones. Ejecuta las comprobaciones disponibles; no afirmes que pasaron si no se ejecutaron. Registra comandos, entorno, resultados, fallos y evidencia. No desactives controles para conseguir un resultado verde.
- En cada tarea que autorice escritura, actualiza la documentación afectada: `docs/ESTADO.md`, `docs/TRAZABILIDAD.md`, `docs/DECISIONES.md` si corresponde y un informe de fase en `docs/fases/`. Actualiza README, diagramas, API o instrucciones cuando cambien. No dupliques información ni escribas archivos vacíos. Una auditoría de solo lectura devuelve el informe en la respuesta; el equipo autoriza su registro posteriormente.
- Diferencia implementado, parcial, pendiente y no verificado. Una fase implementada o con pruebas verdes no es automáticamente aprobada. Solo registra aprobación cuando el equipo la comunique explícitamente y vincule evidencia y commit revisado. No avances si la fase previa no está aprobada o hay un bloqueo crítico.
- Respeta cambios de otros colaboradores. No hagas commit, push, merge, cambios de rama, despliegue ni borrado de datos sin autorización correspondiente. No sobrescribas cambios ajenos.

## Informe de cierre
Usa [docs/fases/PLANTILLA.md](docs/fases/PLANTILLA.md). En la respuesta incluye rama/commit de partida y final (si existen), resumen, archivos, requisitos, decisiones, comandos y resultados reales, instrucciones de prueba manual, evidencias, limitaciones y estado de Git. Indica qué queda pendiente de aprobación humana y detente. Si no hubo commit, dilo; el revisor identificará el commit tras la publicación.
