# Memoria operativa de UsTwo

## Foco actual

Spec 056 completada con revisión final PASS, diseño APTO y validación global
de Ángel en móvil y escritorio. Mi cuenta se dedica a credenciales y
Configuración gestiona estanterías propias y compartidas por rol. 60 pruebas
Node, 50 de PHPUnit y build correctos. Commit aislado 5330a327 publicado
en fix/ajustes-visuales e integrado en dev. Documentación publicada en
6acaee97. CI de dev a cargo de Ángel. El resto de los cambios sigue local
en la rama activa, incluida la 055, cuya validación continúa por separado.

Spec055 approved por Ángel, incluidas P-01/P-02/P-03, en
`docs/specs/ep-07-acabado-presentacion-mvp/055-menu-perfil-ayuda-alta-compacta/spec.md`.
Propuesta de menú de perfil, Ayuda e información provisional y alta de
estanterías compacta. Rama `fix/ajustes-visuales` creada/registrada desde
dev a6cea936 con permiso explícito para conservar el cambio previo de MEMORY.
Ángel aprueba plan/tareas y solicita implementación sin navegador, commits,
push ni merge. Plan approved; seis tareas in_progress, código implementado.
Node60/60, PHPUnit acotado48pruebas/1153aserciones, build y diff check correctos.
Diseño del resultado APTO por lectura y detector Impeccable sin hallazgos.
Pendientes pruebas visuales reservadas a Ángel (incluida densidad≥8px a390/1280)
y auditoría test_reviewer BLOCKED por falta de esas evidencias, sin fallos
deterministas nuevos. Sin staging ni operaciones de publicación.
Segunda revisión spec_reviewer PASS tras aprobación
humana. Mi perfil a cuenta actual,
Configuración aplazada, Invitaciones+contador conservados y ayuda con título,
vuelta y mensaje de construcción. Detalles propuestos y aceptación final en
spec055. Mantener prohibición de navegador/CI del agente.

## Contexto de cierre anterior

Spec054 completada: Ángel valida globalmente el resultado final en móvil y
escritorio y solicita revisión final. Diseño APTO y test_reviewer PASS, sin
bloqueos de cierre funcional; 60/60 Node, build y diff check correctos.
Spec/tasks completed y plan approved; README actualizado. Límites específicos
de evidencia y tramos/estimación se conservan en la spec, no son pruebas
individuales de lector/zoom/movimiento reducido ni fidelidad al vídeo.

Spec054 integrada y publicada en dev a6cea936; documentación publicada en
d15877c8 y coincidente con dev. Ángel confirma CI de dev verde; no lo consultó
el agente. Por petición expresa posterior, feat/pila-notificaciones borrada
en local y origin, comprobada previamente integrada en dev. Sin tarea Git activa.
No quedan pendientes externos de054. No repetir pruebas de UI ni consultar CI.
No abrir ni manejar navegador: Ángel conserva esa validación. Servidor de
fixture detenido y sin referencias al puerto de pruebas en el código. Laravel
y Vite locales se arrancaron a petición de Ángel; no confundirlos con despliegue.

## Contexto previo conservado

Regresión móvil del selector de estanterías tras053: rama autorizada y registrada
`fix/selector-estanterias-movil`, base dev4ca98bdf. Panel anclado a cabecera en vez
del botón, ancho limitado al header y top explícito para cabecera con varias filas.
Corrección CSS acotada al contrato responsive aprobado; captura humana pendiente.
Sin navegador del agente, consulta CI, cambios de datos ni .env.

Ángel confirmó CI verde de053, autorizó y se borró su rama local/remota.
Después autorizó pasar dev a main: ambos publicados en4ca98bdf; confirma CI y
despliegue correctos. No volver a consultar CI ni tratarlo como pendiente.

Auditoría048–052 publicada e integrada en origin/dev d5dcb824; documentos en
origin/documentation0dd98610, branding conservado. Ángel confirmó CI verde,
sin consulta del agente; rama auditoría borrada local/remota por autorización
y registro anterior retirado. Pendientes humanos de specs se conservan; CI
verde no reemplaza sus verificaciones. Los siguientes párrafos de auditoría describen
el contexto histórico y no autorizan nuevas acciones Git.

Spec052 aprobada: menú ordenado Mi cuenta, Invitaciones con aviso, Contacto y
ayuda a elkiostudio@gmail.com y salida roja separada al final. Diseño revisado;
Ángel concreta fila sin estado cuando0, solo número cuandoN y pop-up de
invitaciones, sustituyendo propuesta desplegable. Spec revisada PASS y aprobada
por Ángel. Plan aprobado e implementación solicitada y realizada en AccountMenu
e InvitationList; build correcto y PHP18/639. T-04 y cierre pendientes de revisión
de comprobación humana de render/teclado/modal, sin navegador del agente.
Revisión final sin bloqueos de código; cierre BLOCKED por evidencias humanas.
No incluye contacto en acceso. Whitespace final de robots normalizado en el
commit051 autorizado; diffcheck acotado052 correcto.

Spec051 completada con revisión final PASS, pruebas12/369 y HTTP local200.
Commit local creado por autorización específica. Render conserva el
archivo antiguo hasta despliegue. Duración total pendiente de recuperar inicio
anterior al artefacto: spec documenta solo el tramo recuperable, no un total.
Sin navegador ni consulta CI. Limitación Render Free dormido documentada.

Ángel autoriza cinco commits temáticos locales de la auditoría. Imágenes,
404 y metadatos separados por contenido en archivos compartidos; robots y
menú completan el lote. No se publica ni integra ni consulta CI. Se mantienen
los pendientes funcionales y de verificación humana registrados en cada spec;
crear commits no equivale a certificar LCP ni cerrar048/049/050/052.

Último ajuste aprobado de050: Ángel pide quitar códigos y usar títulos cortos
como «Series · UsTwo», permitiendo repeticiones entre estanterías. Implementado
en PageMetadata: sin referencias en títulos/descripciones ni lógica base36;
límites60/155 y Unicode mantenidos. La unicidad estricta queda revocada.
Suite local165pruebas/4.502aserciones,0fallos,2omitidas existentes de PostgreSQL.
Revisión final acotada PASS, sin navegador; cierre general sigue pendiente de
comprobación humana de DOM.

Ángel aprueba tabla de24 títulos/descripciones y solicita aplicarla. Spec050
en el mismo grupo de auditoría: tabla e integración aprobadas expresamente.
Plan050/tareas aprobados por Ángel; las referencias aprobadas inicialmente
fueron retiradas después por su indicación. Implementación realizada sin
navegador. Resolvedor PHP único, pageMeta always y
variante registro, Blade y PageHead conectados; h1/estilos/rutas/datos intactos.
Suite inicial165pruebas/5.005aserciones; el ajuste posterior tiene los resultados
vigentes indicados arriba. Dos omisiones existentes por PostgreSQL aislado;
build/diff check correctos. Revisión estática UI PASS.
CA-04 pendiente de confirmar DOM tras navegación/historial/registro por Ángel;
specapproved/tasksin_progress. Test_reviewer BLOCKED solo para cierre por esa
validación humana, sin bloqueos de código detectados. No declarar cierre.
Mantener048 detenido y049 pendiente de validación humana. No abrir/controlar
navegador para verificar ni consultar CI.

Ángel indica dejar048 como está y cambiar de tarea a404 propia. No continuar
mediciones ni pedir más login para048; conservar cambios sin declararlos
terminados. Se cancela el takeover pendiente del navegador para esas pruebas.
Spec049 y plan/tareas aprobados expresamente por Ángel; implementación solicitada
y realizada. Página propia NotFound y handler404, GET/HEAD404 real, JSON/Inertia
preservados. EntryPointsTest7pruebas/58aserciones y build correctos; revisión
final registrada BLOCKED solo para cierre por comprobación visual humana
pendiente; sin bloqueos de código detectados. Regresión EntryPoints/SharedSpaces/
Mvp:32 pruebas/954 aserciones correctas. Revisión estática diseño PASS, sin
reemplazar validación visual humana. Specapproved/tasksin_progress.
No descartar ni publicar trabajo048.

**Preferencia vigente de Ángel:** no abrir ni controlar el navegador para
verificar; las comprobaciones visuales las hace él. No pedir más login para
pruebas visuales. Se permiten terminal/pruebas automatizadas y revisión estática
con sus límites documentados. No presentar esa revisión como validación visual.

Auditoría web en curso en `feat/auditoria-web-doce-puntos`, base `7c28c92b`,
rama creada y registrada por autorización de Ángel. Favicon/OG integrados en
dev y su rama eliminada tras confirmación de CI por Ángel. No consultar CI.

Foco: spec048 de imágenes/LCP, spec y plan aprobados; implementación solicitada
expresamente por Ángel, tareas in_progress. Artefactos en
`docs/specs/ep-07-acabado-presentacion-mvp/048-optimizacion-imagenes-lcp/`.
Ya hay variantes locales, respaldos, selección de portadas TMDB/Open Library y
preload del fondo LCP por orientación solo en estantería activa. No hay proxy,
conversión de portadas en servidor ni cambios de metadatos guardados. Comic Vine
conserva original cuando el consumidor no recibe una variante concreta.
50 pruebas Node tras corrección de URLs y 52 PHPUnit/1742 aserciones correctas.
Build correcto; verificación final todavía pendiente.
Ángel devolvió control tras login; se identificó LCP como fondo vertical de
la escena en build de producción local. Tras una pausa larga la sesión caducó;
no eludir autenticación ni usar Brave/copiar cookies. Pruebas aisladas sin datos
de usuario se usaron temporalmente bajo public/build ignorado; no hay servidor
de pruebas activo ni se conserva la fixture de notificaciones.
IAB solo ofrece viewport; no DPR/red/CPU/caché. El perfil aprobado390×844/DPR3/
4G/CPU×4 no está reproducido: no certificar LCP<2,5s ni cerrar CA-01/CA-07.
Registrar impedimentos y validación pendiente, sin presentar DPR1 sin throttling
como el benchmark acordado. Candidatos/sonda/router solo en TEMP y build ignorado.
Render sirve main antiguo según Ángel; no usar sus medidas como validación
de dev actual. Comparar builds de producción, no Vite de desarrollo.

047 cerrada, integrada en dev `214d9378` y publicada en documentation
`63c94af9`; su rama fue borrada tras confirmación de CI por Ángel. DecisiónTWA
conservada en DT-010; no se ha implementado APK.

La tarea documental anterior quedó integrada/publicada en dev `3ec4d88b` y
proceso sincronizado en documentation `fe8fc2c5`. Ángel confirmó CI verde y
solicitó borrar su rama, eliminada en local/origin. No tratar esa rama como
activa ni consultar CI. README/MEMORY viven en el checkout de desarrollo;
la copia documental mantiene archivos de entrada propios según proceso SDD.

## Investigación Alpha y publicación

Specs044,045 y046 completadas y aprobadas; sin implementación de producción.
044: IGDB y MusicBrainz/Cover Art Archive. 045: sinopsis compartidas y traducción
es/en. 046: dos secciones, posiciones persistidas, gestión compartida y borrado
confirmado. Propuestas diferidas y evidencias en las respectivas specs y DT-008/
DT-009; no reproducir aquí todos sus contratos ni asumir esquemas implementados.

046 integrada en dev en `eb090630`; su rama local/remota fue eliminada.
Ángel confirmó CI verde de esa integración. 044/045 también están integradas
y sus ramas de investigación eliminadas según el cierre del chat.
Las tres specs e informes vinculados están publicados en documentation.
Última sincronización documental publicada: `fe8fc2c5`; su árbol docs coincide
con dev `3ec4d88b`. Branding se conserva exclusivamente en documentation.
No consta cierre externo observado de #132/#111, #120 o #122.

Antes de implementar Alpha siguen pendientes esquemas físicos, contratos y
pruebas reales indicados en las investigaciones. La personalización y el
contraste artístico se aplazan hasta colaborar con el artista. No activar
servicios, credenciales o facturación desde el cierre de una investigación.

## Contexto para continuar

- Stack, herramientas y persistencia: docs/decisiones-tecnicas.md y README.
  Hay cinco cajones implementados: Películas, Series, Sitios, Lecturas y Deseos.
  La spec043 de alta de lecturas/edición está completed; main local apunta a
  `bac4b149`. Un ref local no demuestra el despliegue actual de Render.
- Geoapify con Leaflet se mantiene; el experimento LocationIQ fue descartado.
- Refactors generales T-45/T-46 de spec042 permanecen aplazados por Ángel;
  el cierre de interfaz y sus pruebas están en sus artefactos, no son pruebas
  recién ejecutadas para esta tarea documental.
- La política visual vigente está en docs/convenciones-frontend.md. No usar
  capturas o diseños anteriores para ignorar sus reglas prioritarias.
- Nunca eliminar, vaciar ni sobrescribir valores existentes de .env. Para
  pruebas locales, usar variables exclusivas del proceso y datos aislados.
- No usar Brave por indicación de Ángel. No hay acceso a Render configurado
  por esta tarea; no afirmar estado remoto sin evidencia autorizada.

## Entorno y diagnóstico conocidos

PHP8.5 puede estar bajo `%LOCALAPPDATA%/UsTwo/php/8.5` o la ubicación LocalCache
indicada en README. Comprobar existencia y versión; no modificar XAMPP, PATH ni
configuración persistente para probar la aplicación. La conexión guardada en
.env se conserva y no se presume que apunte a SQLite local.

Se conservan métricas seguras de Open Library en stderr por decisión de Ángel.
Si vuelve a fallar, reproducir y revisar `Reading catalog request failed`:
host, motivo, duración, código cURL/HTTP e hitos DNS/TCP/TLS/primer byte/total,
sin URLs completas, claves, consultas ni IPs. Un cero no identifica por sí solo
una fase fallida; si faltan métricas, indicar `timings_available=false`.
La confirmación anterior de recuperación no acredita su disponibilidad actual.

## Continuación

Cierre documental de047 completado. Publicación de memoria, spec y DT-010
autorizada; al continuar, comprobar referencias Git y actualizar solo pendientes
que sigan existiendo.
Al integrar de forma autorizada en dev, publicar también la documentación en
documentation preservando branding, dentro de la misma operación de cierre.
El CI de dev/main lo comprueba Ángel; los agentes no lo consultan ni esperan
CI en ramas de trabajo. No consta cierre externo observado de #126.
