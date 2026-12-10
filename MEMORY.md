# Memoria operativa de UsTwo

## Foco actual

Investigación046 aprobada por Ángel el 10/12/2026; cierre documental y
estimación por tramos en
`docs/specs/ep-08-investigacion-viabilidad-alpha/046-investigacion-estanterias-alpha/spec.md`.
Rama activa `docs/investigacion-estanterias-alpha`, base
`834f1a33073ea45ea26994cbcc123b2d55b30acc`. Sin implementación ni permiso de
commit/publicación. Spec completed y auditoría final test_reviewer PASS.
Máximo dos secciones, una inicial automática y segunda por acción incluso vacías;
un cajón por tipo, posiciones persistidas y gestión compartida. Eliminar sección
solo vacía existiendo otra; cualquier miembro puede borrar cajón y todo su
contenido mediante papelera, popup común y confirmación; aviso de éxito posterior.
Esquema físico, interacción detallada y pruebas reales quedan para implementar;
personalización y contraste artístico aplazados. No activar producción desde
el cierre del estudio. No consta cierre externo de #122.

Spec045 cerrada el 10/12/2026 con aprobación de Ángel y test_reviewer PASS.
Publicada e integrada en dev en `834f1a33`; rama eliminada en local/origin
y CI correcto según la comprobación de la tarea anterior.
Sin cierre externo #120 observado.
Decisiones, propuestas futuras y evidencias se concentran en spec045/informe
internacionalizacion.md y DT-009. No hay backend/frontend, migraciones, nuevas
dependencias ni Google activado. Credenciales/facturación y pruebas de calidad,
latencia/cuotas siguen pendientes antes de implementar, fuera de esta historia.
Registro horario corregido con regla de Ángel: descontar íntegramente huecos
sin conversación >=15 min y pausas explícitas; el detalle está en proceso SDD
y el cierre de la spec. Las recomendaciones restantes no están aprobadas por
el cierre del estudio.

Spec044 publicada e integrada en dev; estimación corregida a 2.5 h en
`5027b429`, ramas locales/remotas eliminadas por petición de Ángel. No consta
cierre externo de #132/#111. Evidencias y tiempos en su spec e informe.

Ángel descarta el cambio de proveedor cartográfico el 07/12/2026.
Se mantiene Geoapify con Leaflet. Se han retirado la implementación
experimental y su documentación; no hay migración pendiente.
Se conservan los sitios guardados y el archivo `.env` existente.

## Último cierre de interfaz

Spec042 cerrada el04/12/2026 (spec/tasks completed), con validación de Ángel de
los últimos estilos/formularios y dictamen final test_reviewer PASS sin bloqueos.
Ángel autorizó crear/ejecutar pruebas front/back y cerrar si OK, revocando la
restricción anterior. Resultados y trazabilidad en spec042/tasks.md.

Controles actuales: Node47 correctas; PHP8.5.12 con SQLite en memoria,
129 pruebas/3545 aserciones/0 fallos/2 omitidas (seeder PostgreSQL aislado de
producción, fuera de este delta); build806ms y diffcheck correctos. Laravel y
Vite HTTP200 tras restaurar Vite. No se toca .env ni la base de uso local.
La validación de tamaños, teclado/zoom y teléfono procede de Ángel; el agente
no usa navegador ni consulta CI. No se presenta Node como ejecución DOM.

Rama feat/rediseno-interfaz-mvp, base de la tarea c3b3644. Ángel autoriza
publicar todos los cambios finales, incluidas pruebas y documentación de cierre;
el commit final completa el registro Git de esta tarea. No cerrar issues ni
integrar ramas sin solicitud. T-45/T-46 (refactors generales de PlacesView/ReadingSearch)
se mantienen aplazadas por Ángel, fuera del cierre actual.

Norma visual prioritaria en docs/convenciones-frontend.md: listas y acciones
sin recuadros; campos con línea inferior en toda la web salvo Iniciar sesión
y Crear cuenta. La composición original del formulario de Sitios no es una
referencia; se conservan superficies de diálogos y gráficos aprobados.

## Último despliegue

Despliegue del diagnóstico de Open Library completado el 20 de noviembre
de 2026 con el commit `d983f63`: CI y Render en verde; salud y acceso HTTP 200.
Ángel confirma que la búsqueda vuelve a funcionar. No se ha identificado la
causa exacta del fallo anterior (cURL 28 tras unos 3 segundos); no se han
cambiado tiempos de espera, TLS ni lógica pública para resolverlo.

Se conservan las métricas seguras en stderr por decisión de Ángel. Si vuelve
a fallar, reproducir y revisar `Reading catalog request failed`: host, motivo,
duración, código cURL/HTTP e hitos acumulados DNS/TCP/TLS/primer byte/total,
sin URLs completas, claves, consultas ni IPs. Un cero no identifica por sí
solo una fase fallida; puede haber caché o conexión reutilizada. Sin métricas
del transporte se indica `timings_available=false`.

Ambas ramas de diagnóstico están integradas en dev y main y borradas en
local y origin. La copia original queda en dev. No hay acceso de terminal/API
a Render configurado en este entorno. El usuario ha indicado no usar Brave.

La especificación 009 «El recibidor» está completada y verificada en
`feat/login-calido`. Las pruebas automatizadas y la comprobación manual
del desarrollador constan en las tareas de la spec.

## Estado inmediato

- El despliegue 007 está verificado y su especificación está completada.
- Nuestra estantería (008) está completada y verificada.
- El MVP 005 está implementado con SQLite local y tiene auditoría final
  `PASS`, incluida la integración real de TMDB. Véase la evidencia de
  verificación en sus tareas.
- El flujo SDD local está disponible para futuros cambios relevantes.
- Las tres skills de diseño están instaladas en `.agents/skills/` e integradas
  en el flujo SDD. La identidad visual 006 está implementada y verificada
  en móvil y escritorio. La evidencia está en las tareas de la especificación.
- La base del stack está aprobada: Laravel + Inertia + React (JavaScript/JSX),
  CSS puro y CSS Modules; véase DT-001.
- `docs/specs/ep-00-base-proyecto/001-stack-tecnologico/spec.md` está aprobada tras revisión `PASS`
  y confirmación humana. No existe plan ni autorización de implementación.
- React 19, Inertia 3 y Vite 8 confirmados, con aplicación en la raíz.
  Sesiones y caché locales en archivos (DT-005), datos del MVP en SQLite
  (DT-006).
- La instalación 004 está completada en `main`. La auditoría final del
  2026-11-09 aprobó los nueve criterios. La base está en el commit `28e6dd5`.
- Vite, Composer y npm con configuración mínima aprobados en DT-002.
- Laravel 13 y PHP 8.5 separado de XAMPP aprobados en DT-003. La preparación
  de PHP (especificación 002) está completada con verificación final `PASS`.
  XAMPP, Apache y PATH no se han modificado.
- PHP independiente 8.5.12 instalado bajo `%LOCALAPPDATA%\UsTwo\php\8.5`.
- Composer 2.11.1 independiente instalado bajo
  `%LOCALAPPDATA%\UsTwo\composer\2.11.1`. Su invocación de versión con PHP
  8.5.12 devuelve código 0 sin avisos; especificación 003 completada con
  verificación final `PASS`. El Composer global 2.8.9 permanece intacto.
  Descargas e instalación de paquetes y PHP de subprocesos Composer comprobados
  durante la instalación 004; el entorno previo permanece intacto.
- Entorno previo conservado: PHP 8.2.12 (XAMPP), Composer 2.8.9, Node 22.16.0
  y npm 10.9.2. Laravel 13.40.0, Inertia y React instalados según el plan 004.

## Próximo paso útil

El cierre documental está registrado en la rama de trabajo. La primera
publicación de la spec 009 requiere la ventana de mantenimiento del README.
