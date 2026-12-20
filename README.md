# PcLabTracker

Sistema académico para inventario y préstamos de equipos de un laboratorio. F03 entrega el arranque local, la persistencia inicial y una pantalla de diagnóstico. El alcance y las fases pendientes se describen en el [estado del proyecto](docs/ESTADO.md).

## Requisitos

- Node.js **26.13.0**, registrado en `.node-version`, y npm **11**. La inicialización de referencia usó npm 11.20.0.
- PowerShell en Windows o una terminal equivalente. La primera instalación necesita acceso al registro npm.

## Ejecutar en local

Ejecuta estos comandos desde la raíz del repositorio.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

En PowerShell, `npm.cmd` selecciona el iniciador de npm para Windows y funciona con la política de ejecución actual. En Linux y macOS usa `npm`.

Abre [PcLabTracker](http://127.0.0.1:3000/). La vista consulta el endpoint [de salud](http://127.0.0.1:3000/api/v1/health), que devuelve este JSON cuando la migración inicial está aplicada.

```json
{"status":"ok","database":"ready","schemaVersion":1}
```

El servidor crea `.data/pclabtracker.sqlite` y registra las migraciones pendientes al arrancar. Cierra el proceso con **Ctrl+C** y ejecuta `npm.cmd start` de nuevo para reutilizar el archivo. Los datos, respaldos y archivos auxiliares quedan excluidos de Git. Usa un directorio local y exclusivo del servidor.

### Configuración de desarrollo

Puedes crear `.env` con `Copy-Item .env.example .env`. Los valores de ejemplo son los predeterminados.

| Variable | Valor predeterminado | Uso |
|---|---|---|
| `PCLAB_HOST` | `127.0.0.1` | Dirección de loopback para el entorno aislado |
| `PCLAB_PORT` | `3000` | Puerto HTTP |
| `PCLAB_DB_PATH` | `.data/pclabtracker.sqlite` | Ruta local de SQLite, relativa a la raíz si se omite una ruta absoluta |

Con el servidor en ejecución en `127.0.0.1:3000`, abre otra terminal y ejecuta `npm.cmd run dev:web` para editar Angular con recarga. El proxy escucha las rutas `/api/` desde el origen de Angular y las envía al servidor local. La integración de sesiones, usuarios y HTTPS corresponde a fases posteriores.

## Verificación

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run smoke
```

Las pruebas de servidor y el humo crean archivos SQLite temporales. El humo solicita el HTML y los scripts compilados junto con la respuesta de salud desde un servidor Express local. GitHub Actions ejecuta la misma secuencia después de `npm ci`. Consulta el [informe de F03](docs/fases/F03-inicializacion.md) para resultados y limitaciones.
