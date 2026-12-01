# Memoria operativa de UsTwo

## Foco actual

US #55 (EP-05), spec 041 completada en feat/avisos-reutilizables, base dev 824e97d.
Inicio 30/11/2026 18:18 CET; fin 01/12/2026 14:09 CET. Ángel confirma revisión
local, móvil y teclado, incluido aviso tras borrar estantería. Auditoría PASS;
diseño APTO por lectura. Node 34/34; PHP 108/3145, dos omisiones PostgreSQL;
build/diff correctos. Spec/plan/tasks publicados en origin/documentation,
commit 04e1d3c, remoto verificado y copia documental limpia.
Commit de la #55 autorizado por Ángel; push e integración pendientes. CI a cargo de Ángel;
conservar rama hasta integración y CI confirmados. .env intacto; local activo.
Sin pendientes de la #54: integrada en origin/dev (e6aa816), documentación
publicada en origin/documentation (4688510), CI verde confirmado por Ángel y
rama feat/confirmaciones-eliminacion borrada en local y origin.
Ángel revisa los resultados en navegador y comprueba el CI de GitHub; el agente
no usa navegador ni consulta CI. Trabaja en código y en Git con su consentimiento.
Para el cierre documental, consultar también «Compartir documentación de una
especificación» en UsTwo-docs/docs/proceso-sdd.md, rama documentation.

Spec 038 implementada en refactor/layouts-movimiento-cajones, base c6a9751.
Inicio: 27/11/2026, 12:52 CET. Especificación y plan aprobados expresamente
por Ángel como refactor técnico sin US; implementación solicitada.
Revisión previa técnica/diseño APTO y plan_reviewer PASS sin bloqueos.
T-01–T-05 realizadas: layouts Journal/Access, cuatro hooks, estado y referencia
de supresión de clic únicos y helpers puros, sin cambiar diseño/comportamiento.
Node: 6 pruebas correctas; build: 709 módulos; Prettier y diff correctos.
Grafo: 72 módulos sin imports rotos,
CSS de layouts idéntico a original y cero !important. Diseño posterior APTO
por lectura. Ángel confirma que todo está bien en local y solicita cerrar y
subir la rama el 27/11/2026 a las 13:16 CET. T-06 completada con su validación;
GitHub Projects: 0.5 h estimadas. Sin regresiones técnicas concretas. Frases obsoletas del
estado de aprobación del plan corregidas, sin cambiar el alcance. Sin backend,
migraciones ni navegador. Commit y subida de esta rama autorizados; sin
integración en dev autorizada todavía. Conservar .env/SQLite y
servidores; no navegador.

Spec 037 integrada/publicada en origin/dev, c6a9751; documentation, 5c5566e,
contiene solo la spec 037. Ángel confirma CI verde; feat/indicadores-destino borrada local
/origin tras verificar integración. Informe de código muerto sigue pendiente
de otra historia; no ampliar este refactor para borrar sus candidatos.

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
