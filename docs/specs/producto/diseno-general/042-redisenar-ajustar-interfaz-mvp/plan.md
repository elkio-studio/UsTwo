---
spec: "042"
status: draft
---

# Plan técnico — 042

## Resumen

Implementar el inventario aprobado mediante composición React y CSS Modules,
manteniendo los tokens, temas y recorridos actuales. Primero se consolidan los
controles y duplicaciones; después se dividen las vistas por responsabilidad.
No se refactorizan ni migran internamente `ActionFeedback` ni `NoticeStack`.
Plan aprobado expresamente por Ángel el 02/12/2026. Implementación solicitada
posteriormente el mismo día; avance y verificaciones en tasks.md.
El plan original se conserva como referencia. Esta versión incorpora el delta
funcional aprobado el 03/12, todavía sin implementar. Por instrucción de Ángel
no requiere otra puerta SDD: se ejecutará cuando solicite el cambio; la petición
actual limita el trabajo a planificación y documentación.

## Componentes afectados y organización

- Compartidos en `resources/js/components/Nombre/`: `ActionButton`,
  `ActionLink`, `IconButton`, `CollectionEmptyState`, `FormDialog`, `FormActions`.
- Piezas exclusivas junto a sus consumidores, dentro de la agrupación de cada
  página: `PlaceDetails`, `WishListChoice`, `ReadingSearchResults`,
  `ReadingManualFields`, `ReadingSelectionReview`, `WishListEditDialog`,
  `DrawerPlacementDialog`. `InvitationList` vive junto a `Invitations`.
- Hooks en `resources/js/hooks`: `useReverseGeocoding` y
  `useInvitationTrayPosition`. No se añade estado duplicado al extraer.
- Se mantienen páginas coordinadoras, modelos de formulario, URL y contratos
  de backend. No se crean capas, dependencias, rutas o migraciones.
- Cada pieza lleva comentario en español y CSS Module cuando tenga reglas
  propias; tokens en `global.css`, sin hexadecimales en módulos ni `!important`.

## Contratos, datos e interfaces

### Controles y presentación común

- `ActionButton({tone='secondary', type='button', children, className, ref,
  ...buttonProps})`: siempre botón nativo; los envíos indican `type='submit'`
  explícitamente. Transmite atributos HTML/ARIA, eventos y referencia real.
- `ActionLink({tone='secondary', href, children, className, ref, ...linkProps})`:
  siempre `Link` de Inertia para navegación interna existente. Los enlaces
  externos existentes se mantienen como `a`; no se añaden flags polimórficos.
- Tonos permitidos `primary|secondary|danger`. Las reglas comunes de acciones
  viven en el módulo de `ActionButton`; `ActionLink` reutiliza esas clases sin
  `composes`. Cada tono define reposo, hover, foco y deshabilitado donde aplica,
  usando tokens actuales. No se añade lógica de peticiones a estos controles.
- `IconButton({label, children, ...buttonProps})` compone `ActionButton`, fija
  nombre accesible y área mínima 44 × 44; el SVG hijo es decorativo. Migrar ojo
  de contraseña y disparadores de `WishMenu`; excluir summary de invitaciones,
  huecos de Shelf y cierre de NoticeStack.
- `FormActions({children})` es un grupo flex adaptable con separación común;
  aporta esa responsabilidad de distribución y permite enlaces o botones.
- `CollectionEmptyState({children})` conserva el mensaje específico y el borde
  discontinuo actual de Películas/Series y Lecturas. Deseos mantiene su vacío
  editorial; no se fuerza esa composición al mapa o estantería.
- `FormDialog({ref, id, titleId, title, onCancel, children, ...dialogProps})` representa el dialog
  nativo, título y superficie compartidos. El consumidor controla montaje,
  showModal/close, envío y retorno de foco, evitando dos dueños del ciclo modal.
  No agrega listeners ni peticiones; conserva la capa modal de avisos existente.
  Transmite atributos nativos/ARIA y conserva `id="wish-list-creation"` en el
  alta, enlazado desde `aria-controls` de WishListChoice.

### División de vistas

- `PlaceDetails({place, headingRef, onEdit, onDelete, onAdd})`: sección de ficha;
  el padre conserva confirmación y borrado. `useReverseGeocoding({url, report})`
  expone `lookup(latitude,longitude,isCurrent)` y `cancel()`, invalida peticiones previas
  y desmontaje, y devuelve solo el resultado vigente. La guardia opcional isCurrent conserva
  el filtro de modo/coordenadas también antes de reportar errores. La página conserva el
  nombre sugerido y comprueba coordenadas/modo/nombre antes de aplicarlo; no
  cambia la regla que protege lo escrito por la persona.
- `WishListChoice({lists, value, error, controlRef, createRef, creating,
  allowCreate, onChange, onCreate, onInvalid})`: select y error asociado. La
  página mantiene validación final, creación de lista, datos y foco posterior.
- `ReadingSearchResults({results,busy,onChoose,onPage})`: listado y paginación
  local; `onPage(number)` conserva término y volumen en el padre. No extraer
  `CatalogPagination`: no existe segundo consumidor con ese contrato.
- `ReadingManualFields({data,errors,onChange})` conserva campos y autoFocus;
  `ReadingSelectionReview({reading,headingRef})` reutiliza ReadingInformation
  y usa h2 enfocable para «Revisar ficha». El padre conserva el form y envío.
- `WishListEditDialog({list,url,selectedListId,triggerRef,onClose})` posee el
  formulario de renombrado extraído y usa FormDialog; el menú conserva borrado.
  Se mantienen datos iniciales actualizados al abrir y retorno al disparador.
- `InvitationList({invitations,error,onRespond})`: vacío y filas. El hook de
  posición recibe trayRef y expone posición, estado flotante y handlers actuales;
  conserva captura, umbral de arrastre, supresión de clic y flechas. No toca
  respuesta, confirmación ni datos de Inertia.
  Este contrato de posición/gestos queda sustituido por InvitationMenu en el
  delta confirmado del 03/12; el hook ya no forma parte de la implementación.
- `DrawerPlacementDialog({dialogRef,available,placement,onChoose,onCancel})`:
  presentación del selector de cajón; Shelf conserva useForm, operación de
  colocación, escena, hooks de movimiento y temporizador de apertura.

### Prioridad 3 y decisiones de equivalencia

- Extraer `CatalogResult({poster,title,context,selected,disabled,onSelect})`:
  li con botón y contenido, usado en TMDB y ReadingSearchResults. `selected`
  es opcional: omitir aria-pressed cuando el flujo no tiene selección persistente.
  Portadas y adaptación de datos permanecen en cada catálogo. No hay flags por
  proveedor ni buscador común.
- Compartir la sección visual como `MetadataSection({children,className,open,...detailsProps})`:
  details/summary y explicación común. Conservar formularios y comparación de
  cambios en MovieMetadataForm y ReadingMetadataForm: difieren en normalización
  y obligatoriedad. Cada formulario transmite `open={form.hasErrors || undefined}`
  para que los errores sigan desplegándose. No extraer utilidad de cambios.
- No se generalizan ReadingCover/CollectionPoster, selectores, cajones o mapa.

## Fases de implementación y presupuesto

| Orden | Trabajo | Estimación de planificación |
| --- | --- | --- |
| 1 | Inventario de consumidores y base de comprobación | 0.25 h |
| 2 | P1: controles, vacíos, grupos y modales | 1.25 h |
| 3 | P2: divisiones de vistas y hooks descritos | 2 h |
| 4 | P3: resultado de catálogo y sección de metadatos | 0.5 h |
| 5 | Acabado visual por superficies y correcciones detectadas | 1.5 h |
| 6 | Verificación, revisión y documentación | 1 h |
| | Total estimado del inventario completo | 6.5 h |

El inventario completo excede en 1.5 h la estimación de la US de 5 h. Ángel
confirma al aprobar el plan que las horas son orientativas, sin límite de
ejecución por tiempo. Se mantiene el inventario completo. Las 1.5 h
de acabado cubren ajustes locales de la spec, no rediseños nuevos.

En la fase de acabado, recorrer la matriz completa y corregir los defectos
registrados en T-01 de espaciado, tipografía, alineación, jerarquía, tamaños,
solapamientos y estados; conservar escenas, temas y flujos. Cada hallazgo debe
vincular superficie, selector/componente y evidencia antes/después. Si requiere
decisión visual nueva o excede alcance, registrarlo y consultar a Ángel.

Estimaciones de planificación, no tiempo efectivo ni garantía. Registrar el
tiempo real y las desviaciones sin recortar tareas o pruebas por superar la
estimación. Consultar los hallazgos que amplíen alcance o requieran nuevas
decisiones. La autorización de implementación posterior queda registrada en tasks.md.

Antes de editar, el revisor de diseño contrasta tareas con lo aprobado; tras
implementar revisa el resultado por lectura. Ángel comprueba navegador y CI
según MEMORY; Ángel valida el resultado final.

## Estrategia de pruebas y criterios

### Delta humano del 03/12/2026

Segundo ajuste solicitado: AccessLayout usa dos columnas iguales, marca y
section de formulario centrados con ancho máximo 29rem y align-items center;
se conserva una columna hasta 42rem. ShelfDashboard.index define texto cacao
para las acciones sobre lino. Foco raíz marrón cálido y override ámbar para
shelf, manteniendo los temas existentes. Separación de 1rem mediante selector
adyacente entre selector de estantería y botón Salir. No se toca el límite de
nombres: propuesta de 40 frente a 100, pendiente de decisión humana.

Ángel confirma el selector por enlaces y el único acceso de invitaciones en
header. Este delta sustituye el contrato anterior de posición/arrastre de
Invitations y la extracción de useInvitationTrayPosition en T-08.

- `InvitationMenu` en `components/Invitations/InvitationMenu/`: details/summary
  con SVG de sobre, cantidad accesible, badge, cierre Escape y retorno al
  summary; abrir ante error de respuesta. Consumidor único JournalLayout, entre
  headerActions y AccountMenu. Panel inferior con altura limitada/scroll;
  en móvil se ancla al ancho del header. Se elimina el montaje al final de main.
- `InvitationList` mantiene vacío, filas y respuestas; su módulo propio ya no
  importa el del menú. Eliminar archivos Invitations del nivel agrupador y
  useInvitationTrayPosition sin consumidores, conservando las reglas de respuesta.
- `ShelfChoices` exclusivo del ámbito Dashboard, consumido por ShelfPicker y
  ShelfManagementMenu: lista de Link con spaces/activeSlug y children opcionales
  para el alta que solo compone ShelfPicker. En gestión, details con nombre
  activo y nav de enlaces. aria-current y texto «Actual», sin role menu ni
  teclas de listbox. Escape cierra selector y vuelve al summary. Lino/tinta,
  ámbar activo y borde cálido visible; no select nativo con resaltado azul.
- Comprobar navegación, errores, exclusión mutua de paneles, foco/Escape,
  nombres largos y adaptación; Node/PHPUnit/build y revisión posterior de diseño.
  No se cambian permisos, confirmaciones, ActionFeedback o NoticeStack.

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Matriz en tasks: acceso/registro, índice/escena, gestión/cuenta/créditos, cinco cajones y formularios, con resultado y pendientes por superficie. |
| CA-02–CA-03 | Diff de consumidores e imports; variantes y semánticas; inventario P1/P2/P3 trazado, sin flags por dominio ni modificaciones internas de componentes aplazados. |
| CA-04 | Comparar controles/vacíos/modales equivalentes y excepciones; conservar estructura, temas, textos y contrato 041. |
| CA-05 | Ángel verifica 320/375/767/768/1024/1440 px, ambas orientaciones en Estantería/Sitios, nombres largos, vacíos, menús y diálogos. |
| CA-06–CA-07 | Teclado, foco inicial/retorno, Escape y bloqueo, objetivos 44px, nombre de iconos, contraste 4.5:1, zoom 200% y movimiento reducido. Registrar tamaños y casos realmente comprobados. |
| CA-08 | Build, PHPUnit y pruebas Node existentes; regresión humana de formularios, búsqueda/selección, mapa, movimiento, pestañas, permisos y feedback. |
| CA-09 | Confirmación expresa de Ángel y registro de pendientes/excedentes. |

Comandos reales: `npm.cmd run build`; PHP 8.5 del README con extension_dir y
pdo_sqlite para `vendor/bin/phpunit --testdox`; `node --test tests/Frontend/*.test.js`.
No instalar infraestructura
de pruebas JSX. Si se extrae lógica pura con casos nuevos, añadir pruebas Node
que verifiquen invariantes, no snapshots de implementación. PHPUnit usa memoria;
no se migra la BD local ni se cambia .env. Detener Vite para build y restaurar
su sesión local al terminar, con comprobación HTTP de página y módulos/CORS.
Solo detener procesos propios de esta tarea o expresamente autorizados.

Casos críticos: cancelar/guardar/reintentar en ambos modales; error de campo y
general; confirmación dentro del formulario; respuesta geográfica obsoleta;
texto escrito durante consulta; colección de Cómics y páginas; lista recién
creada y foco; menú de invitaciones en header, errores repetidos, cierre y foco;
mover/colocar cajón sin
perder colección; avisos tras cierre/navegación sin duplicarse. No se atribuye
evidencia visual a comprobaciones de HTTP o lectura de código.

## Documentación, compatibilidad y cierre

Actualizar estas tareas con evidencia por criterio y la spec con decisiones,
excedentes y cierre solo al verificarse. Actualizar MEMORY con el estado real;
convenciones de frontend solo si hace falta aclarar el uso de controles comunes.
Sin documentación paralela, migraciones, cambios backend o despliegue. Mantener
compatibilidad de rutas, datos, foco y contratos Inertia. Commit, publicación e
integración requieren sus permisos independientes.

## Riesgos y medidas

Revisión del 02/12/2026: diseño APTO y plan_reviewer PASS, sin bloqueos
técnicos. Ángel aprueba el plan y confirma horas orientativas el 02/12/2026.

- Las extracciones pueden cambiar CSS descendiente: mover reglas con su
  consumidor y comprobar temas/estados, especialmente Field y menús.
- No desmontar controles al cambiar busy o tono; referencias apuntan al nodo
  nativo. Los hooks mantienen una sola operación y limpian listeners/peticiones.
- Tokens compartidos pueden afectar al feedback aplazado: comprobar regresión
  visual/funcional sin modificar ActionFeedback o NoticeStack.
- No ampliar la lista para resolver defectos ajenos; registrar lo encontrado.

## Plan del delta funcional 2500 / 14 / búsqueda dinámica

### 1. Límite y paginación

- CollectionRatingForm: maxLength 2500 en la nota y ayuda visible «Máximo 2500
  caracteres», asociada al textarea con useId/aria-describedby que Field ya
  transmite y combina con sus errores. Mantener note/score, envío, autoría y errores.
- CollectionController y ReadingController: cambiar solo validación note
  max:5000 a max:2500; mismas reglas present/nullable/string. No migrar ni cortar
  notas antiguas. Al guardar una valoración con nota antigua más larga, el
  servidor rechaza la nota conservando los valores persistidos y los escritos.
- CollectionController.index: paginate(14) para Películas y Series. Conservar
  orderByDesc watched_on/id, metadatos de paginación, URLs y redirect a última
  página válida. No modificar CollectionGrid ni adaptar el tamaño al viewport.
- Actualizar pruebas MvpTest/ReadingsTest para aceptar 2500 y rechazar 2501,
  incluir conservación de notas antiguas >2500 tras un guardado rechazado.
  Ajustar fixtures de paginación en MvpTest/SeriesTest a 15 entradas para
  verificar 14+1, orden, anterior/siguiente y redirect de página inexistente.

### 2. Temporización compartida, peticiones especializadas

Crear `useLiveSearch` en hooks, compartido por los tres buscadores existentes:
CatalogSearchForm, ReadingSearch y PlaceSearch. No unificar sus protocolos,
datos, resultados o flujos en un buscador universal.

- Contrato: recibe query, contextKey, enabled, allowEmpty (false por defecto),
  onSearch(term), onInvalidate(), onReset() y onQueryChange(value). Expone change(value),
  searchNow(), cancel(), onCompositionStart y onCompositionEnd. No posee query,
  resultados, peticiones, errores o estado de guardado de las páginas.
- change cancela inmediatamente temporizador y petición mediante onInvalidate,
  después actualiza el texto mediante onQueryChange. Cada consumidor limpia
  sus resultados/errores de búsqueda y su indicador de carga al cambiar texto;
  no limpia formularios de alta ni datos guardados.
  onInvalidate solo aborta/retira recursos y nunca llama setState. onReset es
  la limpieza visual separada: se llama desde change y el cuerpo del efecto
  al cambiar contexto/habilitación, nunca desde su cleanup de desmontaje.
  Los callbacks se mantienen en refs; resetear carga no modifica enabled.
- Efecto solo por query/contextKey/enabled/composición: si enabled y term.trim
  tiene al menos un carácter (o allowEmpty), programa onSearch tras 350 ms.
  Referencias a callbacks vigentes evitan reprogramar por cada render de carga.
- cancel invalida temporizador y petición sin consultar. Cleanup al desmontar
  solo cancela recursos: no actualiza estado ni publica avisos. Cambios de modo,
  categoría, colección o identidad de estantería cancelan antes de continuar.
- searchNow cancela el temporizador y ejecuta una sola consulta inmediata válida;
  si esa misma consulta ya está pendiente no crea otra petición. Tras terminar
  o fallar se permite reintento explícito del mismo término. El botón conserva
  texto y semántica; Enter sigue usando el submit del formulario.
  onSearch devuelve la promesa de búsqueda. El hook registra clave contexto+
  término y generación en refs para deduplicar esa búsqueda en curso; al acabar
  solo la generación vigente libera su clave. cancel invalida esa generación.
  No se usa loading/busy del consumidor como enabled: abortaría su propia consulta.
- Composición: cancelar al comenzar, no programar mientras esté activa y
  programar al finalizar con event.currentTarget.value. change mantiene una
  ref del valor de entrada y omite eventos posteriores con el mismo valor;
  así el onChange posterior a compositionEnd no cancela ni duplica el único
  timer final. Conservar foco y nodo del input. Verificarlo en navegador, ya
  que tests del temporizador puro no prueban el orden de eventos DOM.
- Usar una utilidad pequeña `createSearchDebouncer` en utils para schedule,
  flush y cancel con timers inyectables. El hook usa esa única temporización;
  los tests Node pueden verificar colapso S→Sh y Enter sin duplicación con reloj
  controlado. Sin dependencias ni infraestructura JSX nueva.
- Cada consumidor conserva un solo AbortController vigente. onInvalidate lo
  aborta y retira. Después de await fetch y await JSON, antes de publicar y en
  catch/finally, exigir no abortado y request.current === controller. Un finish
  antiguo no borra el estado ocupado de la petición nueva.
  contextKey es una cadena estable, no un objeto creado en cada render.

### 3. Integración por buscador

| Buscador | Contexto / habilitación | Particularidades que se conservan |
| --- | --- | --- |
| CatalogSearchForm (Películas/Series) | moviesUrl; habilitado fuera de manual, guardado y revisión de coincidencias | search acepta term en vez de leer el evento; q por URLSearchParams. onSearch del padre solo al lanzar consulta real. Selección cancela antes del alta; misma búsqueda TMDB, no filtro local de prefijos. |
| ReadingSearch | url + category + volume.id; habilitado fuera de composición, sin depender de busy | Mantener endpoints búsqueda/ficha y dos pasos de Cómics. Elegir colección cancela búsqueda previa y actualiza volumen/query; el efecto inicia sus números una sola vez, sin llamada inmediata duplicada. allowEmpty solo si ya hay colección. Cambiar colección vuelve al estado sin consulta vacía. Paginar cancela debounce y usa results.term, página y volumen, sin reiniciar a página1 por el render. Elegir ficha cancela antes de fetch de detalle, sin alternar enabled ni tocar query/contexto, para que un cleanup posterior no aborte esa nueva petición de ficha. |
| PlaceSearch | url de la estantería | Conserva q, direcciones y selección existentes. Vacío borra resultados y mensaje; búsqueda vacía no llega al backend. Seleccionar cancela consulta pendiente antes de onSelect; no altera geocodificación inversa ni selección del mapa. |

Los inputs continúan editables durante la búsqueda para permitir S→Sh y
cancelación. Las operaciones de alta/guardado siguen bloqueadas como antes.
Cambios programáticos de modo, colección o selección deben limpiar el estado
visual de búsqueda de su dueño, evitando spinners persistentes tras abort.

### 4. Errores, cuotas y compatibilidad

- Mantener errores q junto al campo y generales mediante el feedback existente;
  no refactorizar ActionFeedback/NoticeStack. Carga accesible y vacío se anuncian
  sin mover foco. Respuesta obsoleta/abort no notifica ni restaura resultados.
- Ante 429 informar mediante el mensaje común, terminar la carga vigente y
  conservar el error hasta nueva acción/edición. No auto-reintentar, no bucle
  de efectos, no incremento de límites: Lecturas/Sitios20/min y audiovisuales
  60/min. Una edición posterior es una nueva consulta tras 350 ms; no se promete
  que la cancelación recupere cuota. Mantener Buscar/Enter para reintento.
- No tocar endpoints, permisos, datos persistidos, .env, TLS, claves, catálogos
  externos, dependencias ni migraciones. Los 14 afectan solo listado guardado
  audiovisual; no los resultados de proveedores ni la colección de Lecturas.

### 5. Verificación y registro

CA-10: pruebas HTTP de límites/autoría, entrada y notas previas conservadas en
tres colecciones. CA-11: pruebas de 14+1 y redirects en Películas y Series.
CA-12–CA-14: Node con temporización controlada y guardias de respuesta, más
checklist humana S→Sh/borrar/componer/Enter/reintento/429/contexto en todos los
proveedores, paginación y dos pasos de Cómics, alta/selección sin doble envío.
Reutilizar tests Frontend existentes para feedback y peticiones obsoletas;
añadir solo pruebas de los nuevos invariantes puros. Ninguna prueba Node se
presenta como ejecución DOM.

Ejecutar PHPUnit con PHP8.5/SQLite memoria, Node, build y diff check. Formatear
solo archivos modificados. Si se detiene Vite propio para build, restaurarlo y
comprobar Laravel, módulos y CORS. Registrar en spec.md lo aplicado, archivos/
responsabilidades y resultados reales; tasks distingue realizado de pendiente.
Las horas siguen orientativas y la validación visual pendiente no se inventa.
Esta entrega solo planifica: no se marca realizado ni se modifica código.

Contraste de diseño/técnico de solo lectura realizado: se concretan separación
entre cancelación silenciosa y limpieza visual, búsqueda vs selección,
deduplicación por clave/promesa, única consulta al elegir volumen y composición
de texto. No introduce una puerta SDD ni cambia las decisiones de Ángel.
