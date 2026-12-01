---
spec: "041"
status: approved
---

# Plan técnico — 041

Ángel aprueba el plan completo y solicita implementar T-01–T-12 solo para #55.
Navegador y CI a su cargo; sin autorización de commit ni publicación de código.

## Resumen y precondiciones

Spec 041 aprobada expresamente. Ángel solicita plan/tareas y revisión, sin
implementar. Extender la base reutilizable de #53/#54 a todos los flujos de la
matriz aprobada, salvo acceso/registro/cierre de sesión. Confirmaciones y resultados
destructivos rojos; éxitos de creación/envío/guardado/actualización verdes;
validación solo bajo controles reales y errores generales en pila roja.

Un único agente escritor. No modificar código, configuración, .env, SQLite,
servidores ni servicios durante esta fase. No usar navegador ni consultar CI.

## Decisiones técnicas aprobadas

Ángel concreta expresamente dos componentes visuales reutilizables: uno para
todas las confirmaciones popup y otro para todas las notificaciones. Ambos
reciben textos desde un catálogo JavaScript y variantes CSS según tipo. Esta
decisión fija la estructura visual de P-02. Después de recibir explicación y
ejemplos, Ángel aprueba expresamente P-01 y P-03 y solicita actualizar y revisar
el plan sin implementar. Las tres decisiones técnicas están aprobadas; el plan
completo permanece draft hasta su aprobación humana como fase independiente.

### P-01 — Resultado común y entrega independiente del formulario

Decisión aprobada: reutilizar Inertia flash para resultados con navegación y JSON
para operaciones que ya usan JSON, sin cambiar sus rutas ni convertirlas a otro
transporte. Contrato común `actionResult`, publicado por el servidor solo después
de completar la operación. Un proveedor de feedback local al JournalLayout
privado conserva la pila de resultados de la página y recibe resultados JSON;
un host consume los resultados flash de la vista destino. React Context local,
sin bus global propio, storage, layout persistente ni librería nueva.

Motivo: hoy un aviso propiedad de un formulario se pierde si onCreated/onSuccess
lo desmonta; callback y host también pueden duplicarlo. Separar la entrega de
resultado de la vida del formulario mantiene el aviso de creación/guardado.

Alternativa: conservar emisores por formulario y ampliar callbacks caso a caso;
reduce cambio inicial pero repite deduplicación y tratamiento de navegación,
con mayor riesgo de perder resultados y de pilas paralelas. No recomendada.

### P-02 — Dos componentes visuales y catálogo JavaScript, decidido por Ángel

Aplicar una única presentación de confirmación, generalizando ShelfActionDialog,
y una única presentación de notificación, reutilizando NoticeStack. Cada una
mantiene su CSS Module: variantes declaradas por tipo, reutilizando los tokens
verdes/rojos aprobados. No duplicar JSX ni CSS por película, lista, invitación
u otra operación. El renderer de la pila puede pintar muchas tarjetas del mismo
componente; no son componentes nuevos por mensaje.

Un catálogo común `resources/js/utils/feedbackMessages.js` definirá título,
descripción, verbo de confirmación, texto de progreso y texto de resultado/error
general por clave de mensaje. Parámetros de datos autorizados (nombre, título,
usuario, conteo) completan los textos; no JSX de negocio ni HTML arbitrario.
La variante se declara por tipo de operación, separada de kind éxito/error.

El dominio solicita una clave, parámetros, acción y estado de procesamiento;
no redacta otra versión del mensaje ni implementa otro popup. Mantener el patrón
dialog/showModal existente, gate y guardas de #54. Datos, conteos, pasos previos
y condiciones para confirmar siguen perteneciendo al dominio; el contenedor
común los presenta sin sustituir verificaciones por una aceptación genérica.

Migrar las confirmaciones propias de películas/series, lecturas, sitios/listas
y deseos/listas al mismo popup; añadirlo a retirada/rechazo de invitación.
Todas las confirmaciones usan ese componente, incluidas las de duplicado o
advertencias de negocio existentes, con textos/tipo adecuados y sin quitar pasos.
Los borrados y rechazo mantienen la variante roja aprobada.
Eliminar el aviso/confirmación anterior del mismo intento, sin dos popups.

Hooks, utilidades de transporte, proveedor y host de estado no son nuevas
presentaciones de confirmación/notificación: solo coordinan los dos componentes.
No se interpreta «dos componentes» como dos archivos para toda la lógica del
producto ni se introducen componentes visuales específicos por dominio.

### P-03 — Adaptadores explícitos de errores y respuestas de sesión acotadas

Decisión aprobada: clasificar errores por dominio y controles reales, no por forma
del objeto ni por un nombre de clave genérico. Proyectar cada error de campo
debajo de su control; enviar solo errores generales a la pila. Mantener claves
y reglas backend; mapear alias como username_key al control username en UI.
save, selection, movement y confirmed_count requieren revisar su significado
concreto: no son automáticamente campos editables ni automáticamente generales.

Conservar restricciones HTML actuales; canalizar validación del navegador hacia
mensajes inline accesibles, sin tooltip duplicado ni nuevas reglas de negocio.
Para sesión caducada en requests Inertia incluidos, extender la respuesta legible
ya existente mediante lista explícita de rutas/métodos autenticados de la matriz.
Mantener tratamiento JSON, CSRF y autenticación; excluir acceso/registro/logout.

Alternativa: listeners globales para cualquier error o copiar todos los errores
al toast; contradice errores solo bajo su campo y amplía efectos a rutas excluidas.

P-02 recoge la estructura visual indicada por Ángel. P-01 y P-03 cuentan ahora
con aprobación humana expresa de sus mecanismos. No quedan decisiones técnicas
pendientes identificadas para este plan. La aprobación técnica no autoriza
implementar ni equivale a aprobar el plan completo.

## Arquitectura y componentes afectados

- resources/js/components/NoticeStack y utils/noticeStack: conservar renderer,
  orden global de llegada, identidad, relojes/pausas, scroll y portales modales.
- resources/js/utils/feedbackMessages.js: catálogo común de textos
  parametrizados para las dos presentaciones; sin valores de credenciales,
  duplicación en consumidores ni decisiones de permisos dentro del catálogo.
- JournalLayout: composición del proveedor/host privado común. AccessLayout y
  SessionController no se migran. Sin coordinación de formularios en el layout.
- Proveedor/hook de feedback común, junto a componentes/hooks actuales: recibe
  resultado, contexto y foco de retorno; deduplica y publica. Decidir nombre
  final coherente al implementar; no añadir wrappers sin consumidor real.
- ShelfActionNotices, shelfActions, useShelfActionConfirmation, InviteToShelf y
  consumidores: migrar a la API común y retirar emisores/contratos antiguos
  cuando su último consumidor haya migrado. Nada de doble emisión de transición.
- Field y controles propios: errores inline, asociaciones y foco; no migrar
  textos de progreso/ayuda ni anunciar dos veces un mismo estado.
- Confirmación compartida/CSS: una estructura popup, textos del catálogo y
  variantes por tipo; conteos/advertencias parametrizados, comportamiento #54
  y protecciones existentes. No usar !important.
- SpaceController, AccountController, CollectionController (Movie/Series),
  ReadingController, PlaceController, WishController y WishListController:
  resultados tras mutación; mismos permisos, transacciones, destinos y contratos
  de validación. Bootstrap solo respuestas de sesión acotadas según P-03.
- wishRequest, búsquedas y hooks de cajones: adaptar emisores reales,
  preservando CSRF, cancelación, debounce/orden, datos y reglas existentes.

## Contratos de resultado y ciclo de vida — P-01 aprobada

`actionResult` es un objeto común, no una prop persistente ni un nuevo modelo.

| Campo | Significado y validación |
|---|---|
| id | UUID del resultado generado en servidor; consumido una vez |
| action | Identificador explícito de operación, no derivado de HTTP o texto |
| outcome | completed, already_pending o already_absent cuando la operación existente lo permite |
| scope | spaceId cuando corresponde y tipo/id del recurso; cuenta sin espacio |
| label | Nombre/título/@usuario autorizado capturado antes de borrar; sin secretos |

El resultado autoritativo se interpreta con el catálogo JavaScript común de
P-02 y el tono de la operación, sin redactar mensajes de éxito en cada
controlador o consumidor; no usar HTML ni mensajes internos de excepciones. Conservar
metadatos extra necesarios de dominio de forma tipada por operación, sin exponer
cuentas ajenas para fabricar etiquetas. Sin resultado fiable no hay éxito.

- Inertia: un único flash actionResult; host de destino es el único emisor del
  aviso de éxito. onFlash/onSuccess del formulario solo coordinan cierre/datos,
  nunca publican el mismo resultado por segunda vez.
- JSON: conservar la forma existente del recurso (por ejemplo id/name de lista)
  y añadir actionResult; el adaptador entrega al proveedor una sola vez antes
  de cerrar el formulario. No convertir resultados de búsqueda en ese sobre.
- Errores: conservar errors actuales de Inertia/422. Intento/contexto local
  identifica un fallo sin resultado; callbacks repetidos no publican dos avisos.
  Un reintento explícito nuevo puede volver a informar el mismo texto.
- Campos: tabla por formulario de claves/controles; nunca publicar estos errores
  ni añadir un resumen toast que los repita. Mantener valores y foco útil.
- Dedupe por id de resultado o identidad del intento/origen para errores,
  no por texto. Avisos de acciones diferentes no se fusionan.
- Provider posee resultados de página para que cerrar un formulario JSON no
  retire su aviso. Conserva alcance del origen; descartar tras navegación ajena,
  cambio de sesión/estantería/recurso, evitando callbacks tardíos. El resultado
  nuevo de navegación propia se consume después de la limpieza, en destino.
- Distinguir scope de recurso vs formulario efímero: cerrar un formulario tras
  éxito no equivale a cambiar de estantería ni a invalidar el resultado recién
  creado. Historial/recarga no reproducen flash nativo ni estado local.
- Error modal: una región visible dentro de dialog, no portal en body detrás
  de backdrop. Al cerrar aviso, foco en Cancelar o dialog si está deshabilitado.
  Tras éxito, cerrar modal antes del aviso en documento. Los avisos del documento
  y del modal no generan dos anuncios del mismo fallo.
- Pasos para permisos/419/401/429/5xx y red: mensaje seguro contextual, sin
  reintento automático ni afirmar que un resultado incierto no ocurrió.

## Inventario ejecutable de migración

Cada fila requiere éxito/no cambio aplicable, errores generales/campo, destino,
confirmación cuando corresponda y evidencia. Las rutas mantienen sus nombres
y middleware actuales; `{space}` siempre mantiene scope autorizado.

| Grupo / tarea | Operaciones y rutas actuales | Consumidores principales |
|---|---|---|
| Estantería / T-04 | POST /espacios; PATCH/DELETE /espacios/{space}; DELETE pertenencia y miembros/{member} | AddShelf, RenameShelf, ShelfManagementMenu, AccountShelves, ShelfMembers |
| Invitación / T-04 | POST/DELETE /espacios/{space}/invitaciones[/{invitation}]; PATCH /invitaciones/{invitation}, accepted/rejected | InviteToShelf, ShelfMembers, Invitations |
| Cuenta / T-05 | PATCH /mi/cuenta, nombre y contraseña | CredentialsForm; excluir los tres endpoints de SessionController |
| Cajones / T-05 | PUT /espacios/{space}/cajones/{peliculas,series,sitios,lecturas,deseos}; PUT cajones/mover | Shelf, alta de cajón y useShelfMovement; no notificar selección/cancelación como guardado |
| Películas/series / T-06 | POST colección; PATCH ficha; PUT valoracion; DELETE ficha | CollectionEntryEditor, MovieMetadataForm, CollectionRatingForm, DeleteMovie, variantes compartidas de series |
| Lecturas / T-07 | POST lecturas; PATCH/DELETE lecturas/{readingId}; PUT valoracion | ReadingCreate, ReadingMetadataForm, ReadingDetail, DeleteReading |
| Sitios/listas / T-08 | POST/PATCH/DELETE sitios y sitios/listas según rutas actuales | PlacesView, PlaceForm, PlaceListForm y confirmaciones de lista |
| Deseos/listas / T-09 | POST/PATCH/DELETE deseos y deseos/listas según rutas actuales; POST lista devuelve JSON | WishForm, WishActions, WishListForm, WishListActions |
| Consultas / T-10 | GET películas/series catálogo; lecturas catálogo/ficha; sitios buscar/inversa | CatalogSearchForm, ReadingSearch, PlaceSearch, selección de ficha y geocodificación inversa |

PUT /espacios/{space}/activo y GET de navegación/selección conservan su función;
no generan guardado ficticio. Aceptar invitación es éxito verde; rechazar,
retirar invitación, salir/retirar acceso y borrar son éxitos rojos. Los casos
already_pending/already_absent conservan mensaje de estado conocido y el tono
de la operación, sin añadir reglas nuevas de idempotencia en endpoints ajenos.

## Confirmación y protecciones — estructura P-02 indicada por Ángel

- Intent inmutable de operación/id/etiqueta/datos revisados y disparador.
  Cancelar/Escape antes de enviar no solicita mutación; fondo no cierra.
- Guardia síncrona más processing evita doble envío; confirmar/Cancelar/Escape
  bloqueados durante petición. Error final permite recuperar sin autoreintento.
- Confirmaciones de listas conservan confirmed_count y revisión tras conflicto;
  fichas conservan confirmed y lecturas sus confirmaciones de duplicado actuales.
  No sustituir paso de negocio por «Aceptar» genérico ni añadir exigencias backend.
- Cancelación/navegación/contexto invalidan callbacks; no recalcular el recurso
  con una selección posterior. Retorno real de foco con document.activeElement;
  alternativa visible si disparador desaparece o queda en details cerrado.
- Las confirmaciones de duplicado o sobrescritura que no son borrado conservan
  sus controles de negocio; esta migración no las convierte en borrado rojo.
- Si un flujo parte de otro diálogo, conservar un único modal activo de
  interacción. Cancelar devuelve el foco al padre; resultado definitivo visible
  en la capa activa, sin publicar en body detrás de un padre aún abierto.
- Tras cerrar un alta JSON, foco en un destino visible del flujo padre, no en
  un disparador eliminado. Validación HTML inline hace localizable el primer
  control inválido, sin tooltip, toast ni resumen duplicado.

## Fases de implementación futura

1. Comprobar las aprobaciones P-01–P-03 registradas, aplicar la estructura común y fijar
   mapa de operaciones/campos/resultados en artefactos
   existentes y fixtures. No comenzar tareas dependientes sin esas decisiones.
2. API de feedback, dedupe/contexto, transporte y host; adaptar renderer/relojes
   mínimos y pruebas del ciclo de vida antes de migrar emisores.
3. Contenedor modal y manejo de validación/errores con pruebas de gate/foco.
4. Migrar por grupos T-04–T-10; retirar emisores anteriores del mismo grupo y
   comprobar contratos y reglas después de cada uno.
5. Regresión integrada y entrega a Ángel de checklist por operación, móvil,
   teclado, navegación, errores y conteos. Auditoría de diseño por lectura.
6. ustwo-verify y test_reviewer; cierre únicamente con evidencias y validación
   humana. No implementar la siguiente fase por aprobar este documento.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
|---|---|
| CA-01 | Inventario T-04–T-10 completo; dos presentaciones comunes y catálogo JS único con variantes CSS; ausencia de textos/JSX por acción, emisores antiguos o pilas superpuestas |
| CA-02 | Cada DELETE y rechazo: apertura/cancelación sin request, confirmación única, datos/conteos, resultado tras cierre y fallos |
| CA-03 | PHPUnit resultados tras mutación, persistencia, ausencia de éxito ficticio en fallo/incertidumbre y mensaje de estado conocido sin cambio permitido; JSON compatible; movimiento y aceptación incluidos |
| CA-04 | Campos reales/alias/HTML inválidos solo inline, sin toast/resumen; errores generales una vez por intento; valores y foco conservados |
| CA-05 | Búsqueda específica de llamadas nativas, sin confundir funciones locales confirm; no dos popups ni relajación de confirmed_count/confirmed |
| CA-06 | Node relojes/pausas/orden/dedupe, build y lectura de código; Ángel confirma 320 px, scroll, cruz, contraste, teclado y top layer |
| CA-07 | Intentos/UUID/callbacks retrasados, formulario JSON desmontado, navegación propia/ajena, contexto, recarga e historial |
| CA-08 | PHPUnit permisos entre estanterías/propietario/miembro, conteos/cascadas, conflictos y metadatos protegidos; sin secretos |

Controles reales: node --test tests/Frontend/*.test.js; npm.cmd run build;
git diff --check; formato con Prettier ya instalado, sin instalar herramientas.
PHPUnit con PHP 8.5 existente, extension_dir por proceso y pdo_sqlite; sin config
cacheada, APP_ENV=testing, DB_CONNECTION=sqlite, DB_DATABASE=:memory:, DB_URL
anulada solo en el proceso mediante el valor null interpretado por Laravel.
No modificar .env ni base local. Suites: SharedSpacesTest, MvpTest, SeriesTest,
ReadingsTest, CatalogMetadataTest, VisitedPlacesTest, PlacesDrawerTest,
WishesTest, WishesDrawerTest, DrawerMovementTest y EntryPointsTest; después
suite completa cuando cierre la migración. Dos skips PostgreSQL conocidos se
informan, no se ejecutan contra Supabase para eliminarlos.

No hay runner DOM instalado: pruebas Node cubrirán lógica útil, no asserts de
texto JSX como sustituto de interacción real. Si se necesitara herramienta
adicional, presentar decisión antes de instalarla. Build no acredita UX.

## Documentación, despliegue y compatibilidad

Actualizar README funcional y evidencias en tasks/spec 041 y MEMORY al avanzar.
Mantener aprobación/horas originales; fin y tiempo GitHub Projects solo al cerrar.
No crear informes paralelos. Publicación documental automática al cierre en
documentation según acuerdo vigente; código/commits/push/merge/borrado de ramas
requieren sus autorizaciones. Ángel revisa navegador y CI. No despliegue en main,
sin migraciones ni dependencias nuevas previstas.

## Riesgos y estado de revisión

Mayor riesgo: resultados que se pierden al desmontar formularios o se repiten
entre callbacks/flash; pruebas específicas antes de ampliar por dominios.
Múltiples diálogos actuales/conteos y claves generales con aspecto de campo
requieren adaptación semántica, no reemplazo mecánico. Preservar mensajes de
movimiento durante arrastre y estados vacíos de búsqueda; solo migrar resultados.

Plan draft, tareas pending, implementación no autorizada. Primera revisión:
diseño APTO para presentar y plan_reviewer BLOCKED exclusivamente por aprobación
de las tres propuestas iniciales, sin otros hallazgos bloqueantes. Ángel concreta
P-02: dos componentes visuales, catálogo JS común y CSS por tipo. P-01 y P-03
siguen pendientes. Se repite revisión sobre este delta. Incorporadas precisiones
de modal padre, foco tras alta JSON y primer control inválido; sin navegador.
Riesgos no bloqueantes: clasificar alias por su control real, estado conocido
sin inventar mutación, cierre/entrega JSON y contexto/navegación. Repetir revisión
tras decisión humana; el dictamen no autoriza implementar ni aprobar el plan.

Segunda revisión: plan_reviewer BLOCKED únicamente por P-01 y P-03 pendientes;
P-02 resuelto por la instrucción de Ángel, sin otros hallazgos bloqueantes.
Diseño del delta APTO por lectura. No se ha implementado ningún cambio.

Ángel aprueba después P-01 y P-03, tras explicación con ejemplos de aviso que
sobrevive al cierre de formulario, resultado tras navegación y separación entre
campos inválidos y fallos generales/sesión. Plan actualizado para tercera revisión.
P-01–P-03 aprobadas; plan draft, tareas pending, implementación no autorizada.

Tercera revisión plan_reviewer: PASS, sin bloqueos. Diseño/usabilidad: APTO
por lectura, sin bloqueos. Las aprobaciones técnicas resuelven los dictámenes
anteriores. Queda pendiente aprobación humana de este plan completo; no autoriza
implementar. Riesgos no bloqueantes conservados: mapa de errores reales,
entrega única tras JSON/navegación, protecciones de dominio y validación manual.
