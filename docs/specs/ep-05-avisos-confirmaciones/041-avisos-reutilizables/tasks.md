---
spec: "041"
status: completed
---

# Tareas — 041

Plan completo aprobado e implementación solicitada expresamente por Ángel.
Tareas completadas; el historial de revisión siguiente describe la preparación.

Spec y plan aprobados, implementación solicitada. P-01/P-03 aprobadas
expresamente; P-02 fija los dos componentes, catálogo JS y CSS por tipo.
T-01–T-12 completadas con validación global de Ángel y auditoría final PASS.

- [x] **T-01 — Fijar decisiones, inventario y clasificación de mensajes**
  - Criterios: CA-01, CA-03, CA-04, CA-08.
  - Comprobar aprobación P-01/P-03 registrada, estructura P-02 y revisión sin bloqueos. Desglosar
    rutas/métodos/operaciones de la matriz en fixtures y en este artefacto, con
    tono, destino, campos reales/alias, resultado sin cambio y errores generales.
  - Evidencia: ninguna familia ni aceptación/movimiento omitidos; endpoints
    de acceso/registro/logout excluidos, .env y reglas de dominio preservados.

- [x] **T-02 — Canal común, contrato y entrega de resultados**
  - Criterios: CA-01, CA-03, CA-06, CA-07.
  - P-01: actionResult flash/JSON, proveedor/host privado y adaptadores; conservar
    renderer/relojes actuales. Dedupe por operación, vida del resultado separada
    del formulario, limpieza por contexto y recuperación de foco útil.
  - Evidencia: Node de UUID/identidad de intento, callbacks repetidos y atrasados,
    mismo texto de operaciones distintas, cierre/desmontaje JSON y contexto;
    contrato PHP y compatibilidad id/name en JSON. Sin bus/storage nuevo.
    Un componente visual para las notificaciones, textos parametrizados desde
    feedbackMessages.js y variantes CSS por tipo, sin duplicar JSX por dominio.

- [x] **T-03 — Confirmación común y errores por su significado**
  - Criterios: CA-02, CA-04, CA-05, CA-06, CA-08.
  - P-02/P-03: un solo componente popup de confirmación para todos los dominios,
    títulos/descripciones/acciones/progreso de feedbackMessages.js y variante
    CSS por tipo; gate síncrono, datos/conteos conservados, bloqueo, foco,
    errores modales y adaptadores de campo/general.
    Restricciones HTML existentes con error bajo control, sin tooltip duplicado.
  - Evidencia: cancelación sin request, doble clic, recuperación tras fallo,
    invalidación, errores generales top layer, campos solo inline y foco;
    no pérdida de confirmed/count ni pasos de confirmación. Diseño previo APTO.
    Modal padre/hijo: uno activo, cancelar devuelve foco al padre y el resultado
    no queda detrás de otro diálogo. Primer campo inválido localizable sin
    tooltip, toast ni resumen duplicado.
    Mismo popup también para confirmaciones de negocio existentes, sin quitar
    pasos de duplicado, conteos o condiciones necesarias para confirmar.

- [x] **T-04 — Migrar estanterías e invitaciones**
  - Criterios: CA-01–CA-08.
  - Crear/renombrar/borrar/salir/retirar acceso y enviar/retirar/aceptar/rechazar
    invitaciones. Añadir popup rojo a retirada y rechazo; conservar #54.
    Adaptar #53 a validación solo bajo username. Retirar emisores antiguos.
  - Evidencia: SharedSpacesTest para resultados, no cambio permitido, permisos,
    persistencia y destinos; intento doble, cancelación y error sin éxito falso.

- [x] **T-05 — Migrar cuenta y colocación/movimiento de cajones**
  - Criterios: CA-01, CA-03, CA-04, CA-06, CA-07, CA-08.
  - Guardar credenciales con alias de campos correctos y sin exponer valores;
    colocar cada tipo de cajón, mover/intercambiar, conservar conflicto/layout
    esperado y mensajes de orientación durante arrastre/teclado. No tocar sesión.
  - Evidencia: SharedSpacesTest, DrawerMovementTest y suites de cada drawer;
    éxito solo al persistir, errores generales vs campos reales, no movimiento
    ficticio al cancelar. Acceso/registro/logout sin nuevas notificaciones.

- [x] **T-06 — Migrar películas y series**
  - Criterios: CA-01–CA-08.
  - Alta manual/catálogo, metadatos permitidos, valoración y borrado con popup
    rojo; conservar confirmed, edición externa, duplicados y rutas de destino.
  - Evidencia: MvpTest, SeriesTest, CatalogMetadataTest, mensajes por operación,
    campos inline, no éxito en errores, permisos y resultado tras navegación.

- [x] **T-07 — Migrar lecturas**
  - Criterios: CA-01–CA-08.
  - Altas en cada categoría, metadatos, valoraciones y borrado; no eliminar
    confirmaciones de duplicado/título ni protecciones de catálogo.
  - Evidencia: ReadingsTest y CatalogMetadataTest; estado conservado al fallar,
    popup/resultado correcto y falta de repetición en historial.

- [x] **T-08 — Migrar sitios y listas de sitios**
  - Criterios: CA-01–CA-08.
  - Crear/editar/borrar sitio y crear/renombrar/borrar lista; adaptar confirmación
    manteniendo conteo, cascada, selección y recuperación tras conflicto.
  - Evidencia: VisitedPlacesTest/PlacesDrawerTest, listas vacías/no vacías,
    confirmed_count desfasado sin mutación ni éxito y datos corregibles intactos.

- [x] **T-09 — Migrar deseos y listas de deseos**
  - Criterios: CA-01–CA-08.
  - Crear/editar/borrar deseo; crear lista JSON, renombrar/borrar lista; conservar
    confirmed_count, revisión del conteo, selección y deseo aún en preparación.
  - Evidencia: WishesTest/WishesDrawerTest, wishRequest.test.js; aviso de lista
    creada sobrevive al cierre de su formulario, sin alterar deseo ni CSRF.
    Foco tras desmontar alta JSON en un destino visible del flujo padre.

- [x] **T-10 — Migrar errores de consulta externa**
  - Criterios: CA-01, CA-03, CA-04, CA-06, CA-07, CA-08.
  - Catálogo películas/series/lecturas, preview de lectura, búsqueda de sitios
    y geocodificación inversa. Solo campos reales inline; fallos generales a
    pila. Preservar vacío, consultas canceladas, orden y fallback actuales.
  - Evidencia: servicios simulados en suites aplicables, 429/red/servidor,
    abort sin error fantasma, respuesta antigua descartada y sin éxito ficticio.

- [x] **T-11 — Regresión y revisión de diseño posterior**
  - Criterios: CA-01–CA-08.
  - Inventario final de emisores y llamadas nativas, Node y PHP aislados, build,
    formato/diff, regresión completa tras migración. Revisión de diseño de solo
    lectura. Entregar a Ángel checklist por operación y escenarios transversales.
  - Evidencia: resultados reales y límites; validación humana de 320 px, pila
    larga, cruz, foco, teclado, modal, campo inválido sin toast, navegación
    legítima/ajena, historial y no repetición entre dominios/contextos.

- [x] **T-12 — Documentar evidencias y auditar cierre**
  - Criterios: CA-01–CA-08.
  - README, matriz/evidencias aquí y MEMORY; ustwo-verify/test_reviewer.
    Registrar validación humana global sin inventar pruebas individuales.
    Cerrar solo con PASS/evidencia suficiente; fin y tiempo desde 18:18 CET.
  - Evidencia: spec/tasks completed cuando proceda, pendientes externos claros
    y artefactos publicados en documentation al cierre según acuerdo. Código
    sin commit/push/merge/borrado/despliegue por inferencia de aprobación SDD.

## Dependencias y estado

Los párrafos de revisión de esta sección describen el historial previo a la
aprobación del plan. Estado actual: implementación solicitada; evidencias abajo.

T-01 desbloquea T-02/T-03 tras aprobación del plan e implementación solicitada.
T-04–T-10 usan esa base y conservan
controles independientes por dominio; un solo escritor, sin implementación
paralela. T-11 requiere todos los grupos; T-12 requiere T-11 y validación humana.
Ninguna tarea iniciada. P-01–P-03 aprobadas; pendiente revisión actualizada y
aprobación humana del plan completo, sin implementación autorizada.

Primera revisión plan_reviewer: BLOCKED únicamente por decisiones P-01–P-03
pendientes, sin hallazgos reparables bloqueantes. Diseño APTO para presentar
condicionado a aprobación técnica; precisiones incorporadas en T-03/T-09.
Sin pruebas ejecutadas ni cambios de aplicación durante planificación.
Ángel concreta después P-02: dos componentes visuales, catálogo JS para los
textos y variantes CSS por tipo. Artefactos actualizados para repetir revisión.
Segunda revisión: diseño APTO por lectura y plan_reviewer BLOCKED solo por
aprobación de P-01/P-03; sin bloqueos adicionales de estructura o UX.
Ángel aprueba después las dos propuestas técnicas restantes y solicita actualizar
plan/tareas y repetir revisión, sin implementar. T-01–T-12 permanecen pending.
Tercera revisión plan_reviewer PASS y diseño APTO por lectura, sin bloqueos.
No hay tareas iniciadas ni cambios de aplicación; pendiente aprobación humana
del plan completo y posterior solicitud explícita de implementación.

## Evidencias de implementación y controles locales

- T-01: matriz del plan aplicada a rutas de Space/Account/Collection/Reading/
  Place/Wish/WishList. Cada useFeedbackForm declara sus controles editables;
  alias username_key se asocia a username. Metadatos usan editableMetadata;
  alta manual/catálogo y lista inicial/existente distinguen controles reales.
- T-02: ActionResult produce UUID/action/outcome/scope/label solo tras completar
  cambios; actionResult flash o JSON compatible con id/name. outcome unchanged
  describe un recurso ya guardado sin inventar una creación; no añade reglas
  de idempotencia. Eliminados invitationResult/shelfActionResult y sus emisores.
  La revisión de coincidencias de película no emite resultado de éxito.
- El proveedor de feedback envuelve cada página privada al resolverla en app.jsx,
  con identidad de componente estable. Así también heredan contexto los hooks
  declarados antes de renderizar JournalLayout. Es contexto efímero por página,
  sin layout persistente, bus global ni storage; la pila se conserva al cerrar
  formularios JSON. Login queda fuera. sessionUserId propio estabiliza el contexto
  frente al cambio de username sin alterar autenticación.
- T-03: ActionConfirmation es el único popup; NoticeStack la única presentación
  de notificación. Textos de feedbackMessages y variantes CSS. Gate síncrono,
  progreso, dos pasos para listas no vacías, Cancelar inicial, Escape/fondo,
  confirmación de duplicados y estados de recuperación conservados.
- Revisiones intermedias de diseño detectaron y se corrigieron: resultado JSON
  retenido por modal padre; captura/retorno de foco; invalidación tras navegación
  ajena; callbacks tardíos de formulario/visita y finish antiguo; cierre de error
  enfocando su propia cruz; atributos ARIA duplicados. Guardas montado/generación/
  scope/visitId y pruebas útiles del gate. Campos conservan descripciones de ayuda.
- T-04–T-09: consumidores migrados por dominio y resultados de los controladores;
  retirada/rechazo ahora usan confirmación roja. Cuenta mantiene validación y
  limpia sus datos según el flujo original; colocación/movimiento conserva
  orientación y conflicto. Conteo desfasado obliga a recargar y revisar antes
  de abrir una nueva confirmación; sin saltar confirmed_count ni confirmed.
- T-10: errores de catálogo, preview y geocodificación a la pila; errores q bajo
  el campo. Cancelación, respuestas superadas y estados sin coincidencias no
  se convierten en fallos. No se migran acceso, registro ni cierre de sesión.
- Node: `node --test tests/Frontend/*.test.js`, 34 pruebas correctas. Mantiene
  relojes/orden/pausas y añade clasificación, alias, contrato, dedupe, pasos de
  conteo, errores seguros, guardas de navegación/desmontaje/finish y foco simulado
  al cerrar un error durante procesamiento. Sin runner DOM ni navegador.
  Añade respuesta JSON fallida cancelada durante su lectura y respuesta vigente,
  con la misma guarda utilizada por búsquedas de lecturas y sitios.
- PHPUnit: PHP 8.5.12 ya instalado con extension_dir y pdo_sqlite por proceso,
  sin config cacheada; APP_ENV=testing, DB_CONNECTION=sqlite,
  DB_DATABASE=:memory:, DB_URL=null solo en proceso. `vendor/bin/phpunit
  --no-progress --colors=never`: 108 pruebas/3145 aserciones, dos omitidas por
  requerir PostgreSQL, ninguna fallida. Incluye ActionFeedbackTest por familias,
  compatibilidad JSON, resultados tras persistir, conteos y revisión sin éxito.
- Build y formato correctos, git diff --check correcto. Sin cambios en .env,
  datos reales, dependencias, esquema, servidores ni CI. Sin commit/staging/push.

## Trazabilidad final y revisión humana pendiente

| Criterio | Evidencia local | Comprobación de Ángel |
|---|---|---|
| CA-01 | Dos presentaciones/catálogo, contratos y consumidores migrados | Convivencia de avisos de todos los dominios, sin superposición |
| CA-02 | Gate y conteos/confirmed en PHPUnit; popup común | Cancelar/Escape/fondo, envío único, pasos y cierre antes del aviso |
| CA-03 | Resultados tras persistir; sin éxito en revisión/validación | Éxito verde, resultado destructivo rojo y mensajes comprensibles |
| CA-04 | Controles declarados, alias y Field; errores generales filtrados | Error solo debajo del campo, foco útil y sin duplicación en pila |
| CA-05 | Inspección de llamadas nativas y confirmaciones únicas | Confirmaciones de borrado y de coincidencias en el mismo popup |
| CA-06 | Relojes/pausas/orden/foco simulado, estilos y build | 320 px, teclado, contraste, cruz, scroll y capa modal |
| CA-07 | UUID, guardas y pruebas de ciclo de vida | Cierre JSON, historial/recarga, cambio de estantería y respuesta retrasada |
| CA-08 | Regresión PHP de permisos, persistencia, conteos/metadatos | Flujos principales con cuentas autorizadas cuando aplique |

Checklist entregado a Ángel; no constituye evidencia de ejecución:

- [ ] Crear/renombrar estantería; invitar, retirar, aceptar y rechazar; salir y
  retirar acceso. Revisar colores y confirmaciones, incluida validación username.
- [ ] Guardar cuenta, colocar los cinco cajones y mover/intercambiar con teclado.
  Distinguir orientación durante arrastre de resultado confirmado.
- [ ] Crear/editar/valorar/borrar películas, series y lecturas; revisar
  coincidencias/duplicados mediante el mismo popup sin omitir pasos.
- [ ] Crear/editar/borrar sitios/deseos y sus listas; lista vacía/no vacía,
  doble confirmación y conteo cambiado que exige revisar de nuevo.
- [ ] Crear lista JSON durante alta de deseo: formulario cierra, aviso continúa,
  datos del deseo y selección conservados; foco útil en el flujo padre.
- [ ] Probar inválidos: mensaje solo bajo su campo. Red/permisos/sesión/servidor:
  aviso rojo sin éxito falso. Búsqueda cancelada no da error fantasma.
- [ ] Abrir popup desde modal padre, cancelar, fallo/reintento y cerrar aviso
  anterior durante procesamiento: foco siempre en el modal activo.
- [ ] Móvil desde 320 px y escritorio: posiciones, pila larga, tiempos/pausas,
  cruz y Tab/Shift+Tab. Recarga/historial/cambio de contexto sin duplicados.

No registrar fin ni completed hasta validación suficiente de T-11/T-12 y auditoría
final. Solicitud sin respuesta sigue bloqueada según decisión aprobada, sin timeout.

## Auditoría y retorno a implementación

Primera auditoría final test_reviewer BLOCKED: doble emisor en fallo HTTP/red de
movimiento, catch/finally JSON tardíos sin guarda completa y búsqueda fallida
clasificada antes de descartar cancelación. Se vuelve expresamente a implementar:

- Movimiento: un único emisor; onFinish solo limpia estado/foco. Los conflictos
  recargan mediante review con callback vigente y aviso único después de revisar.
- Alta JSON: guardia síncrona, createRequestGate, AbortController y limpieza al
  navegar/desmontar; éxito, catch y finally comprueban vigencia. No se publica
  un fallo ni se libera el intento nuevo desde una respuesta vieja.
- readCurrentJson descarta la respuesta cancelada antes de clasificar incluso
  sus errores; pruebas con JSON diferido y aborto antes de resolver.

La segunda auditoría confirmó esas reparaciones y detectó un onCancel antiguo
que podía limpiar el movimiento nuevo y publicar un aviso superado. Se volvió
a implementación: ambos adaptadores comprueban vigencia antes de onCancel,
con regresión del inicio nuevo anterior a la cancelación vieja y del desmontaje.

Tras reparar: Node 34/34, build, Prettier y diff correctos. PHP sin cambios desde
108 pruebas/3145 aserciones, dos omisiones conocidas. Reauditoría test_reviewer:
sin nuevos bloqueos técnicos; BLOCKED únicamente por validación manual pendiente
de T-11/T-12. No se ha cerrado la spec ni usado navegador/CI.

Revisión final de diseño/usabilidad del delta: APTO por lectura, sin bloqueos.
Ratifica descarte de cancelaciones antiguas y conservación de la cancelación
vigente; no acredita foco real, teclado, móvil ni observación visual.

Revisión manual de Ángel detecta borrado de deseo persistido con popup abierto.
Se vuelve a implementación: WishActions y WishListActions usan feedback.visit
del proveedor estable, porque Inertia desmonta la fila/lista antes de onSuccess.
Se conservan confirmed, confirmed_count, selección y revisión de conflicto;
se elimina el formulario local de borrado. Node 34/34, build y diff correctos.
Pendiente repetir manualmente borrado de deseo y lista, cierre, aviso rojo único
y foco; estas comprobaciones no están acreditadas por las pruebas unitarias.

Ángel detecta ausencia de aviso al borrar estantería. Se vuelve a implementación:
el consumidor marca UUID al entregar, tras comprobar contexto y cierre del popup,
y navigate reintenta el resultado de destino después de limpiar avisos anteriores,
exceptuando historial. Así una programación RAF descartada no consume el aviso.
Node 34/34 y build/diff correctos; pendiente comprobar aviso rojo en destino.

## Cierre definitivo — 01/12/2026

Ángel confirma que el aviso de borrado de estantería aparece y que todo funciona
bien en local, móvil y teclado. Esta validación global resuelve los pendientes
manuales anteriores, sin afirmar ejecución individual de las casillas del checklist.
Auditoría final test_reviewer PASS, sin bloqueos. T-11/T-12 completadas.
Spec completed; plan aprobado conservado. Código pendiente de commit e integración,
CI a cargo de Ángel. Publicación documental autorizada como parte del cierre.
