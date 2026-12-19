# PcLabTracker (PLT) — Plan maestro de ejecución

**Versión inicial:** 2026-12-18. **Naturaleza:** línea base académica y ruta propuesta para aprobación del equipo. No es evidencia de implementación. Para saber qué está hecho, consultar [ESTADO.md](ESTADO.md) y el código del commit correspondiente. Para retomar trabajo, leer primero [AGENTS.md](../AGENTS.md).

## 1. Propósito y alcance
PcLabTracker es un sistema web de inventario y préstamo de equipos de cómputo para un laboratorio educativo. Centraliza registros que de otra forma estarían dispersos en papel u hojas de cálculo; busca conocer disponibilidad, responsables, fechas de devolución e historial, evitando asignaciones duplicadas y pérdidas de información. La entrega y recepción física siguen a cargo del personal. No existe institución receptora confirmada; las necesidades y políticas son hipótesis académicas, no resultados de trabajo de campo.

Objetivo general: centralizar y controlar inventario, solicitudes, autorizaciones, entregas, devoluciones, mantenimiento y reportes. Objetivos específicos: identificación única, consulta de disponibilidad, trazabilidad de préstamos, permisos por perfil y conservación de historial. Alcance: un laboratorio, acceso interno y navegador adaptable a móviles; no compras, facturación, reparación física, integraciones externas, IA dentro del producto, app nativa ni microservicios. No se exige producción.

| Actor | Necesidad/operación |
|---|---|
| Administrador | Equipos, usuarios, aprobación/rechazo, entrega/devolución, reportes |
| Técnico de soporte | Consulta, incidencias, intervenciones y estado final operativo |
| Solicitante (estudiante/docente) | Consultar disponibilidad, solicitar y consultar sus propias solicitudes/préstamos y fecha límite |

Los permisos exactos y transiciones se acuerdan en F01. La base de requisitos, prioridades, métricas y reglas está en [TRAZABILIDAD.md](TRAZABILIDAD.md).

## 2. Fuentes y cómo utilizarlas
- Avance 1 (Producto 2, 08/11/2026): pp. 2–10, contexto, actores, requisitos, reglas e instrumentos; entrevistas/encuestas hipotéticas. Recuperar las tres preguntas por técnica, sin atribuir respuestas a usuarios reales.
- Avance 2 (Producto 4, 22/11/2026): pp. 2–6, actividades A-01…A-09, HU-01…HU-08, Scrum, riesgos y dos Sprints. Corregir omisión de RF-02 y ausencia de historia RF-10; conservar IDs existentes.
- Avance 3 (Producto 6, 04/12/2026): pp. 2–8, contexto, monolito modular, tres capas, C-01…C-05, tecnología, diagramas de arquitectura (p. 4) y contexto (p. 7), nube/móvil/distribución. El diseño se debe contrastar con la implementación final.
- Foros de unidades I, III y V de ambos integrantes (archivos TXT/DOCX, con retroalimentaciones del docente en los DOCX): aplicar iteración ágil, métricas verificables, SOLID/DRY/KISS/YAGNI, Repository si aporta valor, accesibilidad, QA/QC, CMMI/MoProSoft, mantenimiento y CI/CD. Las propuestas iniciales de chatbot y taller de reparación y ejemplos de control escolar no son alcance de PLT. No importar sus métricas ni imponer Observer para garantizar consistencia.
- Unidad VI: según la aclaración del equipo, Avance 3 y Producto 7. Producto 7 (13/12/2026), pp. 3–6: responsabilidad humana sobre IA, perfiles, capacitación, Green IT, consultas y transferencias eficientes, medición antes/después, evitar afirmar reducción de emisiones sin mediciones. Aplicarlo a decisiones del prototipo, no añadir IA como requisito.
- Instrucciones finales y rúbrica: prevalecen para la estructura, mínimos y evidencias académicas; los RF y métricas de sus ejemplos son ilustrativos, no sustituyen los de PLT.

Estos documentos se conservan en las fuentes académicas del equipo; no se copian automáticamente al repositorio por privacidad. Este plan recoge las decisiones y datos necesarios para iniciar. Si una discrepancia exige consultar un original, solicitarlo al equipo.

Instrumentos iniciales (no aplicados): entrevista al administrador/técnico sobre identificación/campos del equipo, responsables y pasos de entrega/devolución, y manejo de daño o retraso. Encuesta a solicitantes sobre información necesaria antes de solicitar (disponibilidad, características, ubicación, fecha máxima), dificultades de solicitud/devolución y necesidad de consultar estado y fecha límite. F01 documentará preguntas, objetivos y condición hipotética.

## 3. Arquitectura y tecnología de referencia
Monolito modular cliente-servidor, presentación, lógica de negocio y persistencia; una aplicación de servidor y una base de datos relacional central. C-01 acceso/usuarios (RF-04, RNF-01), C-02 inventario (RF-01…03), C-03 préstamos/devoluciones (RF-05…08), C-04 mantenimiento (RF-09), C-05 reportes (RF-10). Separar responsabilidades sin duplicar las reglas de disponibilidad. Los módulos de negocio no son servicios independientes.

Angular para UI adaptable (HTML/CSS; TypeScript propuesto, pendiente de acuerdo), Node.js LTS con Express y JavaScript para backend según Avance 3, SQLite mediante `node:sqlite`, Git/GitHub, VS Code, web local. API HTTP en entorno de desarrollo aislado; HTTPS y red autorizada en el entorno institucional previsto, sesiones y bcrypt. La aplicación opera en red local sin depender de Internet una vez instaladas dependencias. RNF-05 exige respaldos consistentes con `backup` de `node:sqlite` mediante tarea programada al menos cada 24 h, almacenamiento separado y protegido, restauración documentada en ≤4 h y verificación de integridad. Evitar copiar directamente el archivo activo, especialmente con WAL. CI con GitHub Actions; entrega continua con liberación manual. Versiones, sistema operativo, gestor de dependencias, migraciones, estrategia de sesión y herramientas de pruebas se deciden tras F00/F02; no son hechos implementados.

Usar Repository o mecanismo equivalente para separar acceso a datos cuando aporte valor. No usar eventos/Observer como garantía de consistencia: disponibilidad y préstamo deben cambiar atómicamente en SQLite. El equipo sustituyó MySQL del Avance 3 en F00 ([D-16](DECISIONES.md#d-16)). Solo el backend accederá al archivo persistente del servidor por una ruta local configurable, nunca compartida en red con clientes. Usar SQL parametrizado sin ORM inicial. En F02 diseñar conexiones, restricciones, índices y transacciones breves con validaciones internas para todos los cambios de estado. Evaluar las opciones de D-16 para un único escritor y medir el impacto de las llamadas síncronas. Revisar diagrama de contexto, arquitectura, casos de uso, modelo de datos y UI. Analizar nube (PaaS futuro solo si justificado), web adaptable en vez de app nativa y ausencia de distribución adicional. Aplicar accesibilidad (etiquetas, teclado, contraste, mensajes claros).

## 4. Gestión
Scrum, dos integrantes: Product Owner (Ángel), Scrum Master (Jean Paul), ambos Developers. La asignación original de A-02/A-04/A-06 al primero y A-03/A-05/A-07 al segundo se conserva como estimación, no como actividad comprobada. Ambos A-01/A-08/A-09. Mantener backlog, tablero, coordinación diaria breve, revisión y retrospectiva por Sprint; registrar lo realmente realizado, no inventar reuniones.

| Actividad | Días estimados | Dependencia |
|---|---:|---|
| A-01 Validación y criterios | 2 | — |
| A-02 Arquitectura/datos | 3 | A-01 |
| A-03 UI y flujo | 3 | A-01 |
| A-04 Acceso, usuarios, inventario | 5 | A-02, A-03 |
| A-05 Consultas y solicitudes | 5 | A-02, A-03 |
| A-06 Autorización y entrega | 4 | A-04, A-05 |
| A-07 Devoluciones/mantenimiento | 4 | A-04, A-05 |
| A-08 Integración y pruebas | 4 | A-06, A-07 |
| A-09 Documentación/demo | 2 | A-08 |

Estimación original: 32 días de actividad, 20 hábiles de calendario mediante tareas paralelas, dos Sprints de 10 días (días 1–10 y 11–20). El nuevo plan organiza puertas de aprobación secuenciales; no garantiza esos plazos. Registrar fechas, esfuerzo y cambios reales por fase; actualizar cronograma sin alterar retrospectivamente las estimaciones originales. F00–F05 cubren preparación y primer incremento; F06–F12 segundo incremento y cierre. RF-09 y RF-10 tienen prioridad media; no se omiten sin acuerdo registrado. Si se aplazan, mantener los requisitos documentados y la matriz con su estado real.

Riesgos originales: R-01 requisitos hipotéticos cambian (alta/alto; validar alcance y actualizar backlog); R-02 préstamos duplicados/estados erróneos (media/alto; transacciones, pruebas RN-01 y RN-03); R-03 disponibilidad de integrantes (media/medio; tareas pequeñas y redistribución acordada); R-04 pérdida de datos/acceso no autorizado (baja/alto; Git, respaldos, pruebas de permisos y recuperación). Revisar probabilidad/impacto al cerrar fases.

## 5. Ruta de ejecución con puertas de aprobación
Cada fila representa un incremento o producto verificable. Puede dividirse en prompts más pequeños sin cambiar el orden de dependencias. La aprobación es humana y se vincula a una revisión de código/documentos y pruebas. El objetivo de F00 es auditar, no crear la aplicación.

| Fase | Alcance y producto verificable | Puerta de aceptación |
|---|---|---|
| F00 Auditoría | Informe de repositorio, rama/commit, herramientas/versiones, cambios locales, estructura y bloqueos. Solo lectura. | Estado real conocido y entorno viable o plan de resolver bloqueos aprobado. |
| F01 Requisitos | RF/RNF/RN completos, instrumentos, casos de uso, matriz de permisos, historias, reglas de transición y criterios; backlog actualizado. | IDs conservados y decisiones críticas de requisitos resueltas. |
| F02 Diseño | Modelo ER y diccionario, restricciones, estados, transacciones, contratos API, UI, arquitectura/contexto, ADR y versiones compatibles. | Diseño contrastado con requisitos y aprobado; sin decisiones de integridad pendientes para implementar. |
| F03 Inicialización | Esqueleto reproducible Angular/Express/SQLite local, exclusión de datos, auxiliares y respaldos de Git, configuración, migraciones, README, prueba de persistencia tras reapertura, CI básico y entorno aislado. | Instalación limpia, arranque y prueba de humo reales; CI inicial con evidencia. |
| F04 Usuarios/acceso | RF-04/RNF-01, C-01; sesiones, roles, gestión administrativa, logout. | Tres perfiles autenticados, intentos no autorizados bloqueados por servidor, contraseñas protegidas, sesiones invalidadas. |
| F05 Inventario | RF-01…03, C-02; alta, edición, filtros, persistencia. | ID único/inmutable, validaciones, filtros correctos, permisos y consistencia de estados. Revisión Sprint 1. |
| F06 Solicitudes | RF-05/RN-02, C-03; alta y seguimiento propio con una sola solicitud abierta por equipo. | Datos y fechas válidos, accesos propios y casos inválidos verificados. Dos altas concurrentes para el mismo equipo dejan como máximo una solicitud abierta y ningún préstamo activo. |
| F07 Decisiones | RF-06/RN-03, C-03; aprobación/rechazo y auditoría. | Transiciones válidas, registro responsable/fecha, no autoriza equipos incompatibles, acceso administrativo. |
| F08 Entrega | RF-07/RN-01…03, C-03; folio, fechas, préstamo activo y estado atómico; ampliación conforme a F01 y disponibilidad estimada en la consulta de inventario (HU-12, RF-03). | Prueba concurrente sobre archivo SQLite real con conexiones independientes y un mismo equipo: como máximo un préstamo activo. Verificar rollback, plazo inicial, ampliación y cálculo de la devolución prevista más próxima. |
| F09 Devolución | RF-08, C-03; condición, fecha, cierre y estado disponible/mantenimiento. La consulta de inventario refleja el retorno. | Ciclo integral exitoso, rechazo de doble devolución, historial y atomicidad. Un préstamo devuelto deja de aportar a la estimación. |
| F10A Mantenimiento | RF-09, C-04; incidencias, intervención y resultado. | Permisos, historial, cambios de estado válidos, no entra en conflicto con préstamos. |
| F10B Reportes | RF-10, C-05; inventario por estado, préstamos activos/vencidos, historial por periodo. | Resultados comparados con datos de prueba y permisos. F10A/B forman F10. |
| F11 Calidad/DevOps | Matriz, pruebas integrales y métricas, defectos, CI/CD, mantenimiento, respaldo/restauración y evaluación de sostenibilidad. | Carga RNF-02, respaldo y restauración aislada con verificación de integridad RNF-05, pruebas críticas y mínimos académicos ejecutados; riesgos y limitaciones explícitos, RNF sin medición no se dan por logrados. |
| F12 Entrega | PDF, ZIP ejecutable, referencias, anexos, acceso al código y revisión de rúbrica. | Reproducibilidad, coherencia entre documento y commit final, entrega académica lista para revisión humana. |

## 6. Protocolo de ejecución y reanudación
1. ChatGPT o el colaborador revisa estado y código del commit publicado; plantea alternativas y acuerda el alcance antes de implementar.
2. Genera un prompt por tarea con fase, commit de referencia si se conoce, requisitos, análisis previo, cambios permitidos/prohibidos, pruebas, documentos afectados, informe y condición de detención. Codex lee AGENTS.md y documentación; si no tiene acceso a alguna fuente informa el faltante.
3. Codex implementa únicamente lo autorizado, prueba y registra resultados usando [fases/PLANTILLA.md](fases/PLANTILLA.md). Una tarea de solo lectura no modifica archivos.
4. El equipo revisa diff, publica rama/commit autorizado y comparte enlace, informe y salida de pruebas; ChatGPT contrasta código accesible, propone pruebas manuales reproducibles y detecta fallos. Si no hay acceso, pedir archivos o ZIP; nunca fingir revisión.
5. El equipo ejecuta pruebas indicadas y comunica evidencias. Si fallan, diagnosticar, acordar corrección, probar de nuevo y ejecutar regresión pertinente; no avanzar por un fallo crítico.
6. Solo después de aprobación humana, registrar fecha, persona/rol que aprueba, commit verificado, evidencias y estado. La aprobación puede registrarse en un commit documental posterior; identificar el commit probado, no afirmar que un archivo contiene su propio SHA. Integrar a main con revisión y CI conforme a permisos. Actualizar ESTADO y trazabilidad antes de iniciar el siguiente incremento.

Definition of Done: alcance autorizado; revisión real; pruebas pertinentes ejecutadas; casos negativos y regresión; resultados registrados; documentación/contratos/diagramas actualizados según impacto; sin secretos ni datos reales; cambios no relacionados preservados; bloqueo crítico resuelto; aprobación humana registrada. En fases documentales se sustituyen pruebas de código por revisión de consistencia. No se exige que todas las mejoras opcionales estén terminadas si están explícitamente diferidas.

## 7. Calidad, pruebas y DevOps
ISO/IEC 25010 como referencia: adecuación funcional, seguridad, eficiencia de desempeño, fiabilidad, capacidad de interacción y mantenibilidad. Ver métricas y casos candidatos en TRAZABILIDAD. Mínimos académicos: cinco características con indicadores/meta y resultados, cinco casos funcionales y dos no funcionales diseñados y ejecutados con evidencia real; defectos/estado, QA, QC, mejora de procesos. El objetivo es superar estos mínimos para cubrir el flujo.

QA: revisión de requisitos, criterios, código, arquitectura y control de cambios; QC: ejecución de pruebas, contraste de resultados, registro de defectos. CMMI/MoProSoft: gestión de requisitos, revisión, versionado y mejora retrospectiva; no afirmar certificación. Herramientas candidatas: Postman, pruebas de API automatizadas (p. ej. Supertest), pruebas unitarias e integración, navegador/Playwright si pertinente, k6 o JMeter para carga en instancia propia, SQLite real mediante `node:sqlite`, GitHub Actions. Elegir las mínimas compatibles; no instalar todas por defecto. Las pruebas en memoria sirven para casos aislados. Persistencia, concurrencia y recuperación requieren archivos temporales reales y conexiones independientes cuando corresponda. Los datos de prueba son ficticios; las mediciones sí son reales. RNF-03 requiere observación mensual y RNF-04 participantes representativos, no se sustituyen por una prueba de humo ni se inventan usuarios.

Flujo DevOps: rama → cambios → PR/revisión → CI (tests y build) → corrección si falla → entorno de pruebas → respaldo cuando corresponda → aprobación humana → liberación. Conservar historial Git y evidencia real de automatización. No se exige despliegue productivo. Mantenimiento correctivo (fallos), adaptativo (compatibilidad), perfectivo (rendimiento/funciones), preventivo (reducir riesgo/duplicación). Registrar casos concretos, plan de recuperación y regresión de cada cambio. Distinguir aplicado de propuesto.

## 8. Ética, responsabilidad y sostenibilidad
Producto 7 se traduce en compromisos: revisión humana del código generado por IA, no usarla sin propósito, justificar decisiones y registrar errores/correcciones; minimizar datos, permisos por rol y proteger credenciales, registros y respaldos. Evidencias con datos ficticios o anonimizados. Analizar consecuencias de préstamo indebido o pérdida de historial. Definir perfiles (frontend, backend, QA, operaciones y análisis, aunque el equipo sea pequeño), responsabilidades reales, competencias y capacitación pertinente (API, SQL, autenticación, pruebas y despliegue; certificaciones relevantes como propuesta, no credenciales obtenidas).

Green IT: reutilizar infraestructura local cuando sea viable, evitar servicios innecesarios, optimizar consultas e índices con medición, paginar si volumen lo requiere, reducir transferencia y procesos redundantes, evitar polling/caché no justificados, medir latencia y recursos antes/después si se realiza optimización. Registrar entorno, método y resultados; no atribuir ahorro energético o de carbono a tiempos de respuesta sin datos adecuados. No introducir un módulo de IA ni medición ambiental compleja solo para cumplir un apartado.

## 9. Entrega académica y rúbrica
La entrega integra avances y trabajo real, no PDFs de avances anexados como sustituto de la consolidación. Portada institucional (universidad, facultad, programa, asignatura, sistema, integrantes, docente, grupo y fecha), índice paginado, introducción, contextualización (antecedentes, justificación, objetivos, usuarios, alcance, procesos, entorno), ingeniería de requisitos, gestión, diseño y arquitectura, prototipo, calidad, mantenimiento/DevOps, ética/profesión/sostenibilidad, conclusiones, referencias APA 7 y anexos. En arquitectura: mínimo cuatro componentes y siete elementos tecnológicos; diagramas de casos de uso (una vez), contexto, arquitectura, modelo de datos; UI/UX/accesibilidad y contextos especializados. Gestión: al menos seis actividades, cinco historias, dos iteraciones y tres riesgos; actualizar estimaciones con hechos. Requisitos: al menos dos perfiles, dos técnicas con tres elementos cada una, diez RF, cinco RNF, tres RN y casos de uso. Prototipo: código, validación, persistencia, seguridad, pasos reproducibles y matriz de TODOS los RF con evidencia/estado.

| Criterio | Puntos máximos | Fases |
|---|---:|---|
| Contextualización | 0.5 | F01/F12 |
| Requisitos | 1.5 | F01/F02 |
| Gestión | 1.0 | Todas |
| Arquitectura | 1.5 | F02–F10 |
| Prototipo | 2.0 | F03–F10 |
| Calidad | 1.5 | F03–F11 |
| Mantenimiento/DevOps | 0.5 | F03/F11 |
| Ética/profesión/sostenibilidad | 0.5 | Todas/F12 |
| Introducción/conclusiones | 0.5 | F12 |
| Estructura/presentación | 0.5 | F12 |

Niveles: logrado 100%, parcial 70%, no logrado 30%; aprobatoria 7/10. Los cuatro criterios principales suman 6.5/10. Entregables: `ProyectoIntegrador_NombreEquipo.pdf` y `Prototipo_NombreEquipo.zip` (fuente, archivos necesarios, esquema de almacenamiento e instrucciones de ejecución); enlace al repositorio accesible cuando corresponda. Evaluación de calidad integrada en PDF/anexos, no duplicar. Arial 12, interlineado 1.5, márgenes 2.5 cm, justificado, APA 7, extensión libre; entrega por plataforma institucional. No publicar datos académicos personales sin autorización.
