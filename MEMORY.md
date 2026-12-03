# Memoria operativa de UsTwo

## Foco actual

Spec 042 (US #79 / tarea #97) en `feat/rediseno-interfaz-mvp`, base de dev
`c3b3644`; registro Git local activo. Inicio documental: 02/12/2026 19:55 CET
(creación de spec.md; análisis anterior sin hora exacta). Spec y plan originales
aprobados e implementación solicitada el 02/12. T-01–T-09 implementadas;
T-10/T-11 pendientes de completar validación visual/humana y CA-09 (Ángel).
Commit parcial 5e14a50e publicado en origin/feat/rediseno-interfaz-mvp por petición
expresa de Ángel: 14 archivos de lang/es, resources/css, tests y resources/js/utils.
Coincidencia local/remota comprobada. El resto de implementación/documentación
sigue local pendiente; el bloque publicado aún depende de esos archivos.
Segundo commit parcial d97ff970 publicado: components, hooks, layouts y
pages/Account. Incluye AccountMenu/InvitationList raíz y refactor de feedback/avisos.
Shelf/ShelfSlot se quedan locales para una futura publicación de Dashboard.
Índice revisado (47 rutas/46 archivos con rename) y grafo del índice100/0 imports
ausentes antes de commit. Registro Git activo conservado, sin integración ni cierre.
Ángel solicita después refactorizar ActionFeedback/NoticeStack y levanta su
aplazamiento: dos hooks de confirmación/avisos, NoticeCard/Surface/lectura; contratos
preservados por revisión estática. AccountMenu/InvitationList en components raíz.
Shelf se divide en ShelfSlot/useDrawerOpening localmente; aún no publicar Dashboard.
Autoriza siguiente bloque components/hooks/layouts/pages/Account. Node41/build728ms,
grafo109sinimportsrotos, localHTTP200/CORS. Pendiente regresiónDOM postrefactor.

Ángel confirma los tres pendientes de escritorio (Sevilla, mensaje y ayuda de
notas): T-39 completada. Retira expresamente la validación de Rafa como tarea o
requisito de cierre de la spec042; solo valida Ángel. Escritorio validado según
sus comprobaciones; móvil sigue pendiente y la spec no se marca completada.

Ángel valida funcionalmente acceso/registro, contraseña/errores, estanterías/
cuenta, cajones, invitaciones y recorridos de Películas. Sin tamaños concretos
ni validación completa del resto. Aplicados: reutilización/extracciones, único
InvitationMenu en header, ShelfChoices, centrado del acceso, contraste CTA,
foco cálido, gap antes de Salir, separación título/año y edición solo de campos
permitidos (fecha-only con texto específico). Diseño por lectura APTO; auditoría
sin bloqueos técnicos, cierre pendiente humano. Controles del acabado previo: build744,
Node34; PHPUnit108/3145/2 omitidas con PHP8.5.12. Local localhost8000 y Vite5173
HTTP200/CORS correcto. No se usa navegador ni se consulta CI, los revisa Ángel.

APIs locales reparadas solo en proceso PHP: cURL77 por CA en ruta obsoleta.
Arrancar con -d curl.cainfo/openssl.cafile apuntando al PEM junto al PHP8.5 de
LocalCache y extension_dir correcto; conservar .env/php.ini y TLS. Catálogos,
Sitios y tesela reales comprobados. Un intento anterior de parar Vite fue
rechazado por cuota de la revisión automática y no se ejecutó; después se
verificó/restauró correctamente. Reproducción del arranque documentada en README.

El 03/12 Ángel aprueba delta2500/14/búsqueda automática en todos los catálogos y
Sitios y pide PLAN/TAREAS SIN IMPLEMENTAR. Preparados en la misma carpeta de
spec042: plan actualizado (draft documental) y tareas T-12–T-18 inicialmente pendientes.
Implementado tras solicitud explícita de Ángel: notas2500 en cliente/servidor,
páginas14 audiovisuales y useLiveSearch350ms en todos los catálogos y Sitios.
Node38, PHPUnit108/3197/2omitidas, build y diff correctos. Notas antiguas sin
truncar con pruebas de conservación; local PHP8.5/Vite HTTP200 y CORS correcto.
Diseño posterior APTO por lectura. T-12–T-17 realizadas; T-18 parcial,
pendiente interacción humana/CA-09. Nombre40 frente
a100 sigue solo propuesto, sin aplicar.
Delta posterior: invitaciones integradas en AccountMenu (InvitationMenu retirado),
notaSitios500 cliente/servidor sin truncar antiguas. Libros title* corrige422 de q<3;
Cómics volumes/name para parcial y prefijo de números por páginas100 cache15min.
Geoapify descarta ciudades/calles distintas si reconoce street; Ángel decide sin
preferencia de país. Original dirección sin país no resuelta; con España calle
correcta real. PHP112/3233/2omitidas, Node38, buildOK. T19–22 realizadas/T23humana
pendiente; matrizCA09 sigue abierta. Diseño posterior APTO por lectura tras
corregir foco tras cierre modal y lockporpágina para cache de números. Sin pruebas
DOM ni multiproceso; sin navegador. Último build y localHTTP200/CORS correctos.
Selector estanterías simplificado a petición de Ángel: lista directa sin resumen
activo duplicado, selección suave sin amarillo y Salir con divisor/gap; Escape
exterior, mismos enlaces/roles. T24realizada, validación visual pendiente.
Delta siguiente T25–29 aplicado/T30humana: Account/Estantería comparten tokensmadera,
Rename/InviteCTAalineados, borrar/rechazar rojo/aceptarverde yhovercálido oscuro.
SelectField details/radios sustituye select nativo de Deseos/Sitios con validaciónpadres.
Contenido editable títulos/nombres50 y notas/valoraciones/descripciones500 en
cliente/servidor; FieldshowCount(textoslargos) ytextLimitUnicode sintruncarlegado.
Auth/autor/URL/query/importados excluidos. Msgmiembro: yaestáinvitadoyformaparte.
Ángel decideLibrosdesde3 tras fallosrealesendpoint; qtitle escapado/cache15min,
localhar12/200/cache95ms yharry12. Geo20+filtradoCP exacto impideMadridpara14011;
sinpaísconsultaambiguasiguevacía; conCórdobaEspaña5resultados14011. Sinbiaspaís.
PHP119/3323/2omitidas,Node40/buildOK; diseñopre/postAPTOlectura. MatrizCA09abierta.

Corrección posterior042: Ángel valida menús/alineación/colores/inviterepetida/500/50
en escritorio; no revisa móvil por ahora. SelectField ahora botones typebutton/
aria-pressed y exterior pointerdown/focusin (sin onBlur que podía impedir radio).
Marcaestantería7px, gapSitios1rem, lang/es/validation.php erroreslongitudhumanos,
hintLibros sinautomática. Calles: search3975ms/1+autocomplete6769timeout medidos;
fallbacksolo vacío/cache5min. Endpoint3217msfrío/99msrepetido, sin garantizar
latenciaexterna. PHP122/3333/2omitidas,Node40/buildOK. T31–34hechas/T35humana,
móvil/matrizCA09pendientes. Scripts/sesiónmedicióneliminados; .env intacto.

Último ajuste042: resultados de búsqueda de Sitios sin recuadro, con hover
subrayado/cálido y foco44px; CSS local, handlers intactos. T36realizada; build y
HTTP200 correctos, revisiones de diseño/técnica sin bloqueos por lectura.
Ángel confirma escritorio marca/listasDeseos/nuevalista/gap/teclado/longitud/
Libros/velocidad/mapa. Acabado nuevo y móvil/CA09 siguen pendientes.

Nueva confirmación escritorio: guardarSitios/metadatos/errores/roles/menúslargos/
teclado/zoom/recorrido funcionan; sincasosantiguoslocales (no purga).
GrupoNaciones41Sevilla existe: proveedor5384ms/1, autocomplete6stimeout; endpoint
local200/5920ms/cache102ms e inversa200. Ángel decide mantener6s+Buscar (rechaza8s).
Riesgoexternointermitenteabierto. Copybuscador/inversa separado enfeedbackText,
ayudasPlaceForm/CollectionRatingForm soloMáximo500, límites/datosintactos.
Node41/PHP123/3339/2omitidas/buildOK; T35escritoriovalidada,T37–38hechas,T39manual.
Móvil/CA09siguenpendientes; scripts/sesióndiagnósticoeliminados.

Por instrucción expresa de Ángel, SOLO en esta tarea se abandona la secuencia
de puertas SDD: futuros cambios pedidos se aplican y registran en spec.md como
realizados con su evidencia, sin volver a pedir aprobación de spec/plan por
ajuste. Se mantiene la revisión de diseño y no se relajan permisos Git,
protección de datos/secretos, restricciones de navegador o veracidad de pruebas.
La implementación posterior y su continuación están expresamente autorizadas;
resultado documentado en spec042. Hay un commit parcial publicado; sin cierre final.

Sin pendientes de la #55: spec 041 completada, integrada en origin/dev
(473433f), documentación publicada en origin/documentation (04e1d3c), CI verde
confirmado por Ángel y rama feat/avisos-reutilizables borrada en local y origin.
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
