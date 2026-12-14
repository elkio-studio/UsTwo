---
spec: "053"
status: completed
---

# Tareas — 053

Revisión actual aprobada por Ángel para implementar T-09 a T-12. El estado y
las evidencias del trabajo anterior se conservan.

- [x] **T-01 — Aprobar integración y diseño antes de escribir código**
  - Criterios: CA-02, CA-05, CA-06, CA-09.
  - Revisión de diseño del plan/medidas y aprobación humana; confirmar contrato
    Inertia de cancelación y feedback modal existentes, sin nuevas dependencias.
  - Evidencia: dictamen y diseño aprobado; solicitud explícita de implementación.

- [x] **T-02 — Persistencia personal aditiva y migración**
  - Criterios: CA-01, CA-07, CA-08, CA-10.
  - last_space_id, posición en membresía, backfill, cast/relaciones y orden estable;
    conservar datos y asignar nuevas membresías al final del orden personal.
    Protocolo común de transacción/bloqueo por usuario para reorder, altas,
    aceptación y retiradas; revalidar después de bloquear.
  - Evidencia: pruebas aisladas de migración y aislamiento; límites PostgreSQL.

- [x] **T-03 — Entrada y endpoints autenticados**
  - Criterios: CA-01, CA-07, CA-08, CA-10, CA-11.
  - Resolver `/`, conservar slugs/sesión, preferencia204 tras apertura, orden204
    con pertenencia/expected_ids y conflicto409; datos visuales mínimos sin N+1.
  - Evidencia: PHP cero/uno/varios, pérdida acceso, conflictos y payload ajeno.

- [x] **T-04 — Preview visual y panel de navegación**
  - Criterios: CA-02, CA-03, CA-04, CA-09, CA-11.
  - Composición estática compartida, Crear arriba, scroll, selección dorada y
    nombre accesible. Reservar sidebar/escena según propuesta aprobada.
  - Evidencia: markup sin funciones internas, build y mediciones de assets/payload.

- [x] **T-05 — Navegación con espera y confirmación persistente**
  - Criterios: CA-01, CA-04, CA-08, CA-12.
  - Implementar0ms reiniciable (ajuste posterior aprobado por Ángel), estados espera/carga, cancelación actual/desmontaje,
    generación, historial inmediato y cola de confirmaciones estable por cuenta
    entre remontes; invalidación de destinos/callbacks al logout o cambiar cuenta.
  - Evidencia: Node reloj controlado y transporte falso, PHP de preferencia y
    regresión que prueba que respuesta obsoleta no compromete la escena.
    Incluir remonteA→B y logout/relogin con una escritura enviada aún en curso.

- [x] **T-06 — Orden manual personal accesible**
  - Criterios: CA-09, CA-10, CA-11, CA-12.
  - Arrastre con handle, destino/autoscroll/Escape y sin navegación incidental;
    Subir/Bajar, guardado transaccional, conflicto y rollback visual coherente.
  - Evidencia: Node/PHP y recorrido humano; móvil conserva orden sin editor.

- [x] **T-07 — Pestaña inferior y gestión modal**
  - Criterios: CA-05, CA-06, CA-08, CA-09.
  - Pestaña bajo marco derecha ambos formatos, espacio y foco; pop-up con
    formularios y acciones existentes; selector móvil solo cambiar/crear.
  - Evidencia: regresión permisos/feedback y comprobación humana de foco/modal.

- [x] **T-08 — Verificación final y documentación**
  - Criterios: CA-01 a CA-12.
  - Tests pertinentes/suite, build, diffcheck, mediciones aisladas y revisión
    posterior de diseño y test_reviewer conforme a ustwo-verify.
  - Evidencia: resultados por criterio, validación humana y pendientes reales.
    Sin navegador/CI del agente, sin commit ni despliegue implícitos.

## Implementación y evidencias

Inicio de reanudación observado: **13/12/2026 13:04:53 CET**, reloj de sesión.
No se suma la noche anterior como actividad. Inicio total de ideación y cierre
pendientes de reconstruir; no se presenta duración total inventada.

- T-01: diseño previo sin bloqueos, spec/plan aprobados y solicitud expresa de
  implementación. Root único escritor; revisores solo lectura.
- T-02/T-03: migración aditiva, backfill, FK al borrar y orden por cuenta;
  endpoints204 con pertenencia, lista exacta y conflicto409. Seeders/membresías
  con posiciones nulas se normalizan al añadir nuevas para mantenerlas al final.
- SQLite usa ADD COLUMN con FK inline para no reconstruir users ni alterar
  sus relaciones. Prueba de migración sobre datos heredados mantiene película
  y membresías. Down probado en entorno aislado como parte del caso, sin datos
  de despliegue. Tras completar implementación solicitada, se preparó también
  SQLite local, con respaldo consistente y conservación comprobada (ver abajo).
- PHP85, php.ini local, extension_dir explícito y pdo_sqlite:
  `vendor/bin/phpunit`: **176 pruebas, 4.912 aserciones, 0 fallos, 2 omitidas**
  existentes que requieren PostgreSQL aislado. No se usó Supabase ni .env.
- `node --test tests/Frontend/*.test.js`: **57 pruebas correctas**, incluidas
 7nuevas de temporizador, cancelación, cola entre remontes/logout, orden y
  contrato PUT/CSRF/error. Pruebas con reloj controlado y temporizador0ms; cancelación de solicitudes previas.
- Se actualizaron regresiones antiguas de `/`: con estanterías ahora302 al
  destino; estado vacío conserva home/pageMeta. No se retiraron comprobaciones
  de autorización ni de metadatos de páginas reales.
- Código Inertia3.11 instalado revisado: Response.process/setPage y page.set
  comprueban wasCancelledAtAll/isCancelled antes de aplicar página. El selector
  captura cancel token y cancela al cambiar intención; no basta onSuccess.
  El comportamiento real en navegador sigue pendiente de comprobación humana.
- `npm.cmd run build`: salida0, **793 módulos**; sin dependencias nuevas.
- Render aislado mediante Vite SSR + ReactDOMServer del componente ShelfPreview:
  sin a/button/canvas/dialog internos. Markup con1/10/30previews:
  **1.834 /18.241 /54.701 bytes**, **25 /241 /721 etiquetas** incluido wrapper.
  Sin navegador, servidor publicado ni imágenes generadas. No mide tiempo de
  red, memoria de navegador, LCP ni fidelidad visual.
- Prueba PHP de lista1/10/30: número de consultas constante, props visuales
  mínimos y sin datos privados de colecciones/miembros para las previews.
- Recursos únicos candidatos:159.106bytes (ver spec); no se multiplica ese
  inventario por tarjeta ni se declara descarga real medida.
- Impeccable context y detector estático sobre componentes nuevos: `[]`.
  `git diff --check` correcto. No hooks, instalaciones, navegador ni consulta CI.
- Diseño posterior detectó respuesta de orden obsoleta y pestaña lateral;
  corregidos con snapshot de props vigente/recarga y right7.5% horizontal,
  top84.5% portrait según frame de assets locales. Nombres limitados2líneas.
  Revisión posterior de correcciones: sin bloqueos de código, sin certificar render.
- Primera verificación final BLOCKED: faltan recorridos humanos y detecta
  lema desktop oculto y conjunto de miembros no revalidado al borrar. Se vuelve
  a implementación: lema restaurado fuera de sceneArea, geometría compartida
  entre escena/preview, y borrado aborta409 si miembros cambian entre snapshot
  y bloqueo de estantería. Nueva prueba de intercalado determinista verifica
  ausencia de borrado (no es prueba de concurrencia real PostgreSQL).
- Focal ShelfNavigationTest después de reparación: **6 pruebas/118 aserciones**.
  Suite completa posterior:176/4.912, resultado indicado arriba. Revisión final
  de correcciones: test_reviewer **BLOCKED solo para cierre por evidencias
  humanas pendientes**, sin bloqueos de código adicionales en el delta.
- SQLite local preparada al terminar: copia consistente mediante VACUUM INTO
  fuera del repositorio (`ustwo-before-spec053-20261213.sqlite` en TEMP del
  usuario). Solo migración053 aplicada con variables exclusivas del proceso,
  APP_ENVlocal/DB_CONNECTIONsqlite/DB_URLnull, sin modificar .env o Supabase.
  Hashes del contenido de columnas originales de15tablas comparados contra
  copia: idénticos; `PRAGMA foreign_key_check` sin errores. Se excluye la tabla
  migrations de la comparación porque debe registrar la nueva migración.
  Ningún dato local ni respaldo se añade a Git. No se arrancó navegador ni
  servidor para inspección visual.

T-04 a T-07 implementadas en código, pendientes de sus recorridos humanos;
se mantienen sin completar para no confundir implementación con evidencia.
T-08 en curso. Matriz manual pendiente:390×844,844×390,1024×768,1366×768;
panel/escena/hitboxes, preview fiel, Crear, selección sin espera artificial, arrastre y
autoscroll/Escape/Subir-Bajar, última usada, ajustes/modal/confirmaciones/foco.
No cerrar spec mientras falten estas evidencias o haya bloqueos de código.

## Ajuste de lateral tras captura de Ángel

Petición: más estrecho, no superpuesto y separado visualmente de la escena.
Aplicado11rem/1.25rem, fondo sólido cálido, borde/sombra; ancho y espacio de
cabecera, escena, título y lema comparten variable derivada en desktop.
JournalLayout conserva fallbacks para las demás páginas; Crear/input encogen
y controles mantienen mínimo44px. Solo CSS y documentación de este delta.
Build793 correcto y diffcheck0. Sin tests nuevos que repliquen CSS ni repetir
PHP/Node porque no cambia lógica. Revisión diseño posterior solicitada;
render pendiente de nueva captura/confirmación humana, sin navegador del agente.

Ángel precisa después: el aside ocupa15% y la zona principal85%, dos espacios
reales independientes. Workspace pasa a grid15%/85%, aside hermano de stage,
stage contiene todo JournalLayout (cabecera/título/lema/escena/ajustes).
Retirados offsets y variables de compensación; JournalLayout recupera CSS
original. Aside sticky100svh y scroll propio, tokens y fondo propios; sombra
interior. Controles2columnas en lateral estrecho y3desde72rem preservan44px.
Build793 correcto y diffcheck0 después del cambio de estructura. Esta evidencia
sustituye el intento11rem/1.25rem como resultado vigente. Revisión de diseño
posterior sin bloqueos de código; no afirma render comprobado.
test_reviewer confirma sin bloqueos de código en este delta; cierre BLOCKED
únicamente por comprobación humana del reparto/centrado y recorridos pendientes.

### Ajuste posterior aprobado

Aplicar el ajuste de0ms y la distribución de ajustes confirmada por Ángel en
la sección «Ajuste posterior aprobado: respuesta inmediata y ajustes» de spec.md.
Globo estático en color y acciones reubicadas implementados; Node57 pruebas y
build correctos. Revisión de diseño sin bloqueos de código; validación visual y
de teclado a cargo del usuario, pendiente.

## Delta: panel plegable — implementación autorizada

Estado del delta: **in_progress**, aprobación expresa posterior de Ángel.

- [x] **T-09 (CA-13, CA-15):** estado local cerrado inicial en ShelfDashboard;
  composición desktop0/100 y15/85, panel montado pero oculto/inert cuando corresponde;
  selector móvil independiente. Sin almacenamiento, backend ni dependencias.
- [x] **T-10 (CA-14):** tirador semióvalo lateral fijo a media altura, chevrón,
  objetivo44px, nombre accesible, aria-controls/expanded y foco de cierre.
- [x] **T-11 (CA-14):** coordinar visibilidad con ShelfNavigation: terminar arrastre
  y autoscroll al plegar, conservar escrituras, impedir foco asíncrono en panel oculto.
- [x] **T-12 (CA-13 a CA-15):** build, diff check y pruebas de lógica asíncrona
  pertinentes; revisión posterior de diseño y auditoría de evidencias. Usuario
  comprueba matriz desktop/móvil, teclado/foco, arrastre y guardado al plegar,
  cambio de viewport y movimiento reducido. Registrar pendientes sin certificarlos.

No hay tareas de despliegue, migración ni nuevos servicios para este delta.

T-11 incluye pérdida del breakpoint desktop: terminar arrastre/autoscroll y
trasladar foco desde panel/tirador al selector móvil visible cuando proceda.
Guardados tardíos comprueban visibilidad efectiva en su callback de foco.
Revisión técnica PASS y diseño sin bloqueos; pendiente aprobación humana.

Delta aprobado por Ángel e implementación solicitada sin navegador. T09-12 en curso.

### Evidencia del panel plegable

T09-11 implementadas: estado React inicialmente cerrado sin almacenamiento;
matchMedia desktop64rem/landscape, aside montado hidden/inert y CSS que respeta
hidden, grid0/100 o15/85. Tirador fijo semióvalo44×64px fuera del panel, nombre y
aria-controls/expanded, foco visible. Captura de puntero/autoscroll liberados al
ocultar; callback RAF de guardado consulta visibilidad efectiva y montaje.
Foco se transfiere entre tirador y selector móvil al cambiar de formato en ambos
sentidos, si estaba en un control que deja de estar visible.
Build793 y Node57 existentes correctos; diff check0. No se añaden pruebas que
repliquen CSS. Estas pruebas no verifican render ni navegación por teclado del
nuevo control; T12 sigue pendiente de recorridos humanos y auditoría final.
Sin cambios backend, almacenamiento, .env, navegador ni consulta CI.

Revisión posterior de diseño y test_reviewer: sin bloqueos de código identificados.
Cierre BLOCKED exclusivamente por recorridos humanos CA13-15 pendientes (T12).

### Confirmación visual de Ángel

Ángel confirma que le gusta cómo queda el panel desplegable después de abrir el
local. Se registra como aceptación de su aspecto, sin atribuir recorridos de
teclado, móvil, arrastre/guardado o gestión que no ha confirmado expresamente.
No quedan decisiones de producto pendientes; T04-08 y T12 mantienen pendientes
las comprobaciones humanas indicadas, aunque el código esté implementado.

## Cierre final

Ángel confirma expresamente que ha comprobado todos los recorridos pendientes y
funcionan correctamente. Esto completa T04-08 y T12, incluidas las comprobaciones
humanas CA01-15. Test_reviewer final PASS; sin cambios de código posteriores a
las evidencias automáticas registradas. Los párrafos anteriores de pendientes
son el registro histórico, sustituido por esta validación final.
Hora, tramos, exclusiones y valor para Projects centralizados en spec.md.
Al registrar el cierre documental todavía no se habían creado commits ni
publicado o integrado la rama. Ángel autoriza posteriormente esas operaciones
y la sincronización de documentation, con dos commits separados.

## Corrección posterior: selector móvil recortado

El14/12/2026 Ángel aporta captura del despliegue con el panel del selector
recortado por la izquierda. Regresión del contrato responsive CA06/CA09/CA15:
el ancho se limitaba al viewport pero right0 lo anclaba al botón central.
Rama autorizada `fix/selector-estanterias-movil`. Corrección mínima: details sin
posicionamiento relativo, panel absoluto referido al header existente, top
explícito debajo de sus filas y ancho min(22rem,100%) de esa cabecera.
No modifica interacción, permisos, selector desktop ni modelos. Revisión previa
y posterior de diseño sin bloqueos de código. Build793 correcto y diff check0;
auditoría test_reviewer sin bloqueos de código, cierre de esta corrección
pendiente exclusivamente de confirmación visual humana.
Validación de la corrección en móvil pendiente de nueva captura de Ángel.
El cierre y tiempo originales de053 se conservan; este apartado registra la
regresión posterior sin presentarla como verificada en el cierre anterior.

Ángel pide después indicador + cerrado y − abierto en «Añadir estantería».
Implementado en AddShelf con spans decorativos aria-hidden y CSS details[open],
sin estado JavaScript adicional; conserva texto accesible, teclado y apertura
por errores. Build793 y diff check correctos. Pendiente confirmación visual.
