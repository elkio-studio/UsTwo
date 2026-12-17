---
id: "042"
title: "Rediseñar y ajustar la interfaz del MVP"
status: completed
---

# 042 — Rediseñar y ajustar la interfaz del MVP

## Referencias y seguimiento

- US [#79](https://github.com/elkio-studio/UsTwo/issues/79) y tarea
  [#97](https://github.com/elkio-studio/UsTwo/issues/97).
- Épica de acabado visual y presentación del MVP; la demo y sus materiales
  (#63) se preparan en otra tarea.
- Sprint 2; estimación de la US: 5 h. No es esfuerzo adicional de la épica.
- Inicio de especificación: 02/12/2026. Aprobada expresamente por Ángel el
  02/12/2026; autoriza preparar plan y tareas, no implementar.
- Hora de referencia de inicio: **19:55 CET del 02/12/2026**, según la creación
  local de este archivo (19:55:42). Ha habido una parones entre medias, antes de decirme las horas enteras para Github revisa cuando hemos estado hablando y cuenta esas horas como reales de trabajo, La conversación y el análisis previos
  comenzaron antes; su hora exacta no está disponible en este registro.

## Problema y objetivo

Las superficies del producto han crecido con composiciones propias y elementos
equivalentes que repiten presentación. Se necesita consolidar su coherencia
visual y facilitar su mantenimiento conservando los recorridos existentes.
Ángel prioriza reutilizar botones y otros elementos mediante textos y variantes
simples de tono, y dividir las vistas en componentes de responsabilidad clara,
con nombres lógicos que faciliten encontrarlos y editarlos después.

## Alcance incluido

- Revisar acceso y registro, Tus estanterías y la escena de estantería,
  gestión de miembros e invitaciones, Mi cuenta y créditos.
- Revisar Películas, Series, Lecturas (Libros, Manga y Cómics), Sitios y
  Deseos: listados, detalle, búsqueda, altas, edición y acciones existentes.
- Revisar layouts, navegación, campos, botones/enlaces de acción, menús,
  selectores, vacíos, confirmaciones, avisos y estados de interacción.
- Armonizar tonos, tipografía, espaciado, alineación, jerarquía y tamaños
  conservando la identidad y las composiciones aprobadas.
- Reutilizar elementos equivalentes y extraer piezas de las vistas afectadas
  cuando separen una responsabilidad real o eliminen repetición. Esta
  petición de Ángel incluye ese refactor local en el alcance de la futura
  implementación, sujeto a las aprobaciones SDD posteriores.
- Comprobar adaptación, accesibilidad y regresión de los recorridos afectados.

## Alcance excluido

- Nuevas funcionalidades, rutas, contratos, dependencias, fuentes externas,
  arquitectura o cambios del modelo de datos y permisos.
  Excepción expresa: delta funcional 2500/14/búsqueda dinámica aprobado el
  03/12/2026, descrito más adelante. No añade rutas, dependencias ni migraciones.
  Las peticiones posteriores del 04/12 añaden paginación móvil15, alta de Libros
  hacia su ficha, sustitución inmediata de avisos móviles y cambio de estado
  Pendiente/Comprado de Deseos mediante PATCH de estado. Este último reutiliza
  la columna existente; no añade migraciones ni cambia permisos.
- Rebranding, nuevos temas, reconstrucción de escenas o rediseño integral
  de recorridos. No se añaden animaciones ni efectos no esenciales.
- Reorganización global de carpetas, extracción indiscriminada de cada bloque
  JSX, framework de componentes o abstracciones para necesidades futuras.
- Preparación de la demo pública, datos y materiales de presentación (#63).
- Cambiar los contratos de ActionFeedback/NoticeStack fuera de las peticiones
  expresas posteriores de Ángel: refactor interno y sustitución inmediata de
  avisos móviles. Se conservan navegación, semántica y foco según estos deltas.

## Actores

- Visitante que inicia sesión o se registra.
- Persona autenticada, propietaria o miembro de estanterías, que utiliza las
  colecciones según los permisos existentes.
- Ángel, responsable del trabajo, de aprobar las decisiones y de validar
  el resultado final de la US.

## Dirección visual y composición

Se conserva la identidad vigente, atendiendo a las specs posteriores cuando
actualizan la 006: recibidor cacao/luna/lino (009), estantería de madera y luz
cálida (008), colecciones y fichas existentes, mapa/panel de Sitios (017) y
composición de Deseos (035). Georgia y tipografía del sistema se mantienen.
Los tokens y temas siguen en `global.css`; los módulos contienen CSS propio
consumiendo tokens según la spec 011 y las convenciones de frontend vigentes.

Se mantienen los temas actuales, incluido `cinema` en las páginas que ya lo
utilizan. Armonizar significa compartir roles visuales, no imponer idéntica
composición a contenidos distintos. Estantería conserva ambas orientaciones;
Sitios conserva mapa/panel y su apertura móvil aprobada.

Propuesta para revisión: mantener cabecera, retorno, título e introducción
como jerarquía reconocible; situar la acción principal junto al encabezado del
contenido cuando la composición existente lo permita. Distinguir acciones
primarias, secundarias y destructivas, con mensajes y etiquetas explícitos.
Las excepciones de cada colección se conservan cuando tienen función real.

## Reutilización y tamaño de componentes

- Compartir una implementación para acciones equivalentes. El texto y el tono
  se configuran sin copiar JSX/CSS; el tono no determina qué operación se envía.
- Conservar la semántica: navegar sigue siendo un enlace y ejecutar una acción
  sigue siendo un botón. La reutilización respeta tipo de botón, estado ocupado,
  deshabilitado, nombre accesible y foco.
- Favorecer composición y pocas opciones explícitas frente a un componente
  universal con numerosas banderas o decisiones específicas de cada colección.
- Usar variantes enumeradas cuando corresponda, evitando combinaciones de
  booleanos visuales. Botones, enlaces y `summary` mantienen implementaciones
  semánticas distintas aunque compartan su tratamiento visual.
- Extraer formularios, menús o secciones con una responsabilidad identificable;
  no fijar un máximo arbitrario de líneas ni crear envoltorios sin propósito.
- Mantener cerca del consumidor las piezas exclusivas y situar las compartidas
  en el ámbito común más próximo, conforme a las convenciones existentes.
- Usar nombres por función y vocabulario del proyecto, evitando nombres vagos
  como `Common`, `Generic`, `Part1` o `Section2`. Los nombres del inventario
  siguiente describen las responsabilidades previstas; el plan concretará su
  ubicación e interfaces sin ampliar esas responsabilidades.
- Reutilizar primero `Field`, layouts, tarjetas, confirmaciones y avisos que ya
  existen. Se conserva el contrato funcional de la spec 041 salvo los deltas
  posteriores expresamente aprobados para ActionFeedback y NoticeStack.

## Inventario de extracciones y prioridades

La revisión se basa en código y documentación, no en observación visual. Las
líneas indican el tamaño observado al preparar este borrador; no son un umbral
para dividir componentes. Las prioridades ordenan la futura ejecución, no
autorizan omitir silenciosamente las restantes ni implementar antes del plan.

### Prioridad 1 — Elementos compartidos y duplicaciones demostradas

| Pieza | Consumidores previstos | Responsabilidad y límite |
| --- | --- | --- |
| `ActionButton` | Formularios y acciones de colecciones | Botón nativo con texto/contenido y tono enumerado `primary`, `secondary` o `danger`. Conserva `type`, deshabilitado, eventos, referencia y foco; no posee peticiones ni reglas de negocio. |
| `ActionLink` | Añadir en Películas/Series, Lecturas y Deseos; navegación equivalente | Comparte tratamiento visual con las acciones, conservando el enlace y su navegación. No se fusiona con el botón mediante banderas o `as`. |
| `IconButton` | Visibilidad de contraseña y disparadores de menús equivalentes | Botón con nombre accesible obligatorio, SVG decorativo y objetivo de 44 × 44 px. No sustituye `summary`, el hueco de estantería ni el cierre interno de `NoticeStack`, aplazado. |
| `CollectionEmptyState` | `WatchedCollection` y `ReadingsView` | Mensaje y superficie de vacío actualmente repetidos. Deseos solo lo reutiliza si conserva su composición; no absorbe mapa, estantería ni fallos del catálogo. |
| `FormDialog` | Crear lista en `WishListForm` y editar lista en `WishListActions` | Estructura de diálogo, título accesible y superficie, con CSS actualmente casi idéntico. Cada consumidor conserva petición, estado y reglas; se preservan apertura, Escape, bloqueo y retorno de foco. No sustituye `ActionConfirmation`. |
| `FormActions` | Deseos, alta de Lecturas y formularios de listas | Distribución adaptable de Guardar/Cancelar por composición, sin asumir que Cancelar es botón o enlace. Si únicamente comparte reglas de espaciado, se resuelve con CSS común en lugar de un envoltorio JSX. |

### Prioridad 2 — Dividir las vistas con responsabilidades diferenciadas

| Origen observado | Extracción prevista | Responsabilidad que permanece en el origen |
| --- | --- | --- |
| `PlacesView` (331 líneas) | `PlaceDetails`: nombre, coordenadas, nota y acciones; `useReverseGeocoding`: petición inversa, cancelación, respuesta obsoleta y nombre sugerido | Coordinación mapa/formulario/selección, guardado, borrado y foco. El hook no se apropia del formulario completo. |
| `WishForm` (192 líneas) | `WishListChoice`: selector de lista, error asociado y disparador de creación | Datos del deseo, validación final, envío, listas disponibles y retorno de foco mediante referencias al control real. |
| `ReadingSearch` (190 líneas) | `ReadingSearchResults`: resultados, vacío y controles de paginación de catálogo | Peticiones, cancelación, volumen de Cómics elegido, consulta de ficha y foco. |
| `ReadingCreate` (175 líneas) | `ReadingManualFields` y `ReadingSelectionReview` | Modo manual/catálogo, selección, confirmación de duplicados y guardado. La revisión de ficha conserva foco y corrige el salto de encabezado `h1` → `h3`. |
| `WishListActions` (169 líneas) | `WishListEditDialog`, apoyado en `FormDialog` | Menú y coordinación de edición/eliminación; la edición conserva sus errores y versión vigente del nombre. |
| `Invitations` (202 líneas) | `InvitationList` y `useInvitationTrayPosition` | Datos de Inertia y respuesta/confirmación. El hook encapsula posición, puntero y teclado de la bandeja, sin generalizar el movimiento de cajones. |
| `Shelf` (230 líneas) | `DrawerPlacementDialog` | Escena, operación única de movimiento, apertura animada y navegación; no se crea un cajón universal por tipo. |

### Prioridad 3 — Reutilización adicional condicionada a equivalencia real

- `CatalogResult`: compartir portada, título/contexto y selección entre
  resultados audiovisuales y de Lecturas, conservando el estado seleccionado
  audiovisual y la semántica nativa. Los buscadores mantienen sus protocolos y
  recorridos; si el contrato exige banderas por dominio, se mantienen piezas
  especializadas y se comparte únicamente el tratamiento visual.
- Metadatos de `MovieMetadataForm` y `ReadingMetadataForm`: compartir sección
  visual y, cuando se conserve su comparación actual, una utilidad pequeña de
  cambios. Los campos, obligatoriedad, normalización, editabilidad y versión
  permanecen explícitos por dominio; no se introduce un generador universal.
- La paginación de catálogo puede separarse como `CatalogPagination` solo si
  tiene consumidores con el mismo contrato. No se mezcla la paginación por
  botones de búsqueda con la navegación por enlaces del listado guardado.

### Aplazado y piezas que se conservan

- `ActionFeedback` (329 líneas) y `NoticeStack` (229 líneas) se dejan para
  trabajo posterior por decisión de Ángel. No se extraen hooks internos,
  tarjetas, regiones ni se migran sus controles en esta US.
- `PlacesMap` conserva su integración con Leaflet. No se divide por tamaño.
- Se aprovechan `Field`, layouts, `CollectionCard`, `CollectionGrid`,
  `CollectionInformation`, `CollectionReviews` y `ActionConfirmation` existentes.
- No se crean catálogo, formulario, selector, panel o cajón universales con
  ramas por dominio. Tampoco se extraen envoltorios sin responsabilidad propia.

## Flujo principal

### Ajuste aprobado durante validación local — 03/12/2026

Ángel rechaza la carpeta que mezcla archivos de Invitations con InvitationList.
Se corrige a `components/Invitations/InvitationMenu/` y
`components/Invitations/InvitationList/`, cada componente con sus estilos propios.
Confirma expresamente un único botón de invitaciones en el header, antes del
menú de cuenta: sustituye la bandeja flotante y elimina su arrastre/flechas y
el hook asociado, que quedan fuera de la entrega vigente. No crea otro sistema
de notificaciones: sigue mostrando invitaciones y sus respuestas existentes.

Ángel confirma sustituir el select de estantería (selección azul del SO) por
una lista desplegable de enlaces de UsTwo: superficie lino, tinta cacao y activa
ámbar con indicación textual. La pieza de enlaces se comparte con el índice de
estanterías; crear estantería sigue solo en el índice. Las reglas anteriores de
conservar movimiento de la bandeja se consideran sustituidas por este delta.

El menú conserva nombre/cantidad accesibles, contador, errores visibles,
cancelación/confirmación existentes y cierre por Escape con retorno al botón.
El selector conserva navegación real y marca aria-current. A 320 px los paneles
deben caber y permitir scroll con listas largas. Sin header sticky ni nuevas
funcionalidades. Revisión previa de diseño de solo lectura realizada.

Ángel solicita después ajustar el recibidor a dos mitades equilibradas, con
marca y formulario centrados en sus columnas y en un mismo eje vertical de
centrado. En móvil se conserva la composición apilada. También solicita
corregir el contraste del CTA Crear estantería, usar foco cálido de la paleta
en lugar de azul y separar Estantería activa de Salir. Son ajustes de CSS y
tokens existentes, sin cambiar interacciones. El límite de nombres, actualmente
100 caracteres, se estudia como propuesta; no se cambia sin confirmar el valor
y su tratamiento para estanterías existentes.

1. La persona entra o se registra y accede a sus estanterías.
2. Abre una estantería y una colección, reconociendo navegación, controles y
   jerarquía comunes con las diferencias propias de su contenido.
3. Consulta, crea o edita según el recorrido vigente; los campos, acciones y
   resultados equivalentes se presentan de forma consistente.
4. Vuelve a su colección o estantería conservando el comportamiento actual.

## Flujos alternativos y errores

- Vacíos, ausencia de coincidencias e imágenes ausentes conservan orientación
  y acciones existentes, sin añadir contenido o comportamientos nuevos.
- Los errores de campo permanecen junto al control; los generales, éxitos y
  confirmaciones conservan la presentación y reglas aprobadas en la spec 041.
- Procesamiento bloquea los envíos repetidos según el comportamiento vigente;
  cancelar/Escape, retorno de foco y conservación de datos no se alteran.
- Con textos largos, zoom o viewport estrecho, la información y las acciones
  siguen disponibles. Con movimiento reducido se conserva la alternativa actual.

## Reglas y límites de ejecución

- Matriz de comprobación: anchos de 320, 375, 767, 768, 1024 y 1440 px;
  Estantería y Sitios se revisan además en ambas orientaciones. Los tamaños
  exactos y casos comprobados se registran como evidencia, no se presuponen.
- Prioridad de ejecución: elementos compartidos, formularios/acciones,
  defectos de distribución y accesibilidad; después las divisiones de prioridad
  2 y la reutilización condicionada de prioridad 3. El plan debe comprobar la
  viabilidad del conjunto. Ángel confirma al aprobar el plan que las horas son
  orientativas y no limitan la ejecución del inventario completo.
- La revisión abarca el inventario completo. Se registran duración real y
  desviaciones respecto a la estimación, sin diferir piezas por superar 5 h.
  Las ampliaciones de alcance siguen requiriendo decisión humana.
- No se modifican `.env`, datos locales ni reglas de negocio para esta tarea.
  El delta aprobado cambia únicamente las reglas documentadas de longitud de
  nota y tamaño de página; no autoriza alterar datos guardados o permisos.
- Ángel realiza las comprobaciones en navegador según la memoria operativa;
  el agente aporta controles de código y pruebas, sin atribuirse observación
  visual. Ángel debe confirmar la validación final.

## Criterios de aceptación

- **CA-01:** Todas las superficies del inventario se revisan y se registra su
  resultado, ajustes realizados y pendientes; conservan identidad, temas y
  composiciones aprobados.
- **CA-02:** Acciones equivalentes de las superficies modificadas reutilizan
  presentación y estados; sus textos y tonos se cambian mediante opciones
  explícitas sin duplicar la implementación visual. Enlaces y botones mantienen
  su semántica y las operaciones/condiciones existentes.
- **CA-03:** Las extracciones tienen responsabilidad y consumidores identificados,
  nombres descriptivos y ubicación coherente. No introducen envoltorios triviales,
  dependencias o un componente universal con reglas de negocio de las colecciones.
  El inventario de prioridades tiene trazabilidad en el plan y en la verificación:
  cada pieza figura realizada, resuelta mediante CSS o diferida por decisión
  humana justificada. El refactor posterior solicitado de ActionFeedback y
  NoticeStack conserva sus contratos y se verifica por regresión.
- **CA-04:** Campos, acciones, menús, selectores, vacíos y estados equivalentes
  comparten jerarquía, espaciado y roles de color. Cualquier excepción se explica
  por su función; confirmaciones y avisos preservan el contrato de la spec 041.
- **CA-05:** En la matriz acordada no hay desplazamiento horizontal de página,
  recortes de información o acciones, ni solapamientos que impidan leer o actuar.
  Se prueban nombres/títulos largos, contenidos vacíos y paneles/diálogos abiertos.
- **CA-06:** Los controles modificados funcionan por teclado con foco visible;
  los paneles no lo ocultan completamente y los diálogos conservan Escape y
  retorno útil. Los objetivos táctiles modificados alcanzan 44 × 44 px y los
  iconos de acción disponen de nombre accesible.
- **CA-07:** Texto habitual y etiquetas de controles mantienen contraste mínimo
  4,5:1; errores/selección no se comunican solo mediante color. El zoom al 200 %
  no pierde información/acciones y se respeta movimiento reducido.
- **CA-08:** El build y las pruebas de regresión aplicables pasan. Se comprueban
  los recorridos afectados de navegación, formularios, permisos, movimiento de
  cajones, pestañas, mapa y feedback según los componentes modificados; la
  evidencia distingue controles automáticos, lectura y comprobación humana.
- **CA-09:** Ángel revisa y valida expresamente el resultado. Los
  excedentes de alcance/tiempo quedan identificados para decisión separada.
- **CA-10:** Películas, Series y Lecturas aceptan notas de hasta 500 caracteres
  y rechazan 501 en servidor; el formulario aplica el mismo máximo (decisión
  posterior de Ángel que sustituye el límite inicial de 2500). Se
  conservan autoría, puntuación, datos persistidos y entrada ante errores.
  Las notas antiguas no se truncan; siguen visibles y requieren reducirse si
  exceden el nuevo límite al volver a guardar esa valoración.
- **CA-11:** Películas y Series muestran hasta 14 entradas por página en
  escritorio y 15 en el viewport de tres columnas (hasta37rem), por decisión
  posterior de Ángel. A375px se muestran cinco filas de tres. Los enlaces y
  redirecciones conservan per_page; al adaptar inicialmente se conserva página,
  y al cambiar de tamaño se vuelve a la primera. Orden y permisos se conservan.
- **CA-12:** Los buscadores de Películas, Series, Libros, Manga, Cómics y Sitios
  consultan automáticamente tras 350 ms sin escribir, desde un carácter, salvo
  Libros: mínimo de 3 letras decidido por Ángel tras los errores del proveedor. Enter
  o Buscar ejecutan inmediatamente sin duplicar la consulta programada. Vacío
  limpia/cancela salvo el número opcional de una colección de Cómics elegida.
- **CA-13:** Cambiar texto/contexto, seleccionar resultado, pasar a modo manual
  o desmontar invalida temporizador y petición anterior. Solo la respuesta
  vigente modifica resultados, errores o carga; abortar no genera avisos. La
  composición de texto espera a finalizar y no se pierde foco mientras se escribe.
- **CA-14:** Se conservan feedback y límites actuales de API. Un 429 se informa
  sin reintentos temporizados, sin elevar cuotas y sin borrar datos guardados.
  Se puede volver a consultar editando texto o usando la acción explícita.

## Decisiones confirmadas para este borrador

- Ángel autoriza el 02/12/2026 preparar la spec 042 con el alcance propuesto:
  inventario actual completo, refinamiento de identidad, matriz de tamaños y
  límite de 5 h; la spec se revisa antes de implementar.
- Prioridad expresa: reutilización configurable por tonos/textos y componentes
  pequeños, fáciles de editar, con nombres claros y lógicos.
- Rama autorizada: `feat/rediseno-interfaz-mvp`, desde `dev` en `c3b3644`.
- Ángel solicita incorporar el inventario de extracciones y sus prioridades,
  aplazar `ActionFeedback` y `NoticeStack` y revisar la spec completa antes
  de pasar al plan. Esta petición no aprueba la spec completa.
- Ángel aprueba el plan el 02/12/2026 y aclara que las horas son orientativas;
  se conserva el inventario completo sin un corte obligatorio a las 5 h.

## Revisión de diseño y usabilidad

El subagente `revision_diseno_us79` revisó código y documentación en modo de
solo lectura durante la definición. Recomendó consolidar la identidad,
armonizar acciones/vacíos/formularios y cubrir móvil, teclado, foco y capas.
Advirtió del tamaño del inventario frente a 5 h y de preservar las composiciones
de Estantería y Sitios. No realizó observación visual. Las recomendaciones
genéricas de landing o rebranding del buscador local de diseño se descartaron
por no corresponder al producto ni a la identidad aprobada.

En la revisión del delta solicitado por Ángel, recomendó promover piezas con
consumidores reales y la misma responsabilidad, usar variantes enumeradas y
conservar los nodos interactivos, referencias y ciclo de foco. La descomposición
se limita a vistas afectadas y duplicaciones demostradas, priorizando acciones,
vacíos y grupos de formulario. Estas recomendaciones delimitan el borrador;
el inventario anterior recoge las extracciones para su revisión humana antes
de la planificación. El subagente contrastó también ese inventario, recomendando
priorizar duplicaciones de acciones/vacíos/modales, conservar las semánticas y
aplazar la infraestructura de feedback. No se atribuye comprobación visual.

## Aprobaciones y decisiones de continuación

### Forma de trabajo indicada por Ángel — 03/12/2026

Para el resto de esta tarea se suspende por instrucción expresa de Ángel la
secuencia de puertas SDD: cuando pida un cambio, se aplica y se documenta aquí
como realizado, con alcance y comprobación real. No se piden aprobaciones
adicionales de spec/plan para cada ajuste. Se mantienen las restricciones de
seguridad, Git y las revisiones de diseño; no se extiende esta excepción a otras
tareas. La planificación inicial se solicitó sin implementar. Ángel solicitó después
su implementación explícita y su continuación; el resultado consta al final.

### Delta funcional aprobado — 03/12/2026

Ángel aprueba expresamente esta versión del delta y solicita preparar el plan
y las tareas, sin implementarlo todavía. El resto de la spec conserva su estado.

- Comentarios de valoración: máximo 2500 caracteres, en lugar de 5000. Aplicar
  a Películas, Series y Lecturas, que comparten el formulario de valoración.
  Validación coherente en cliente/servidor, sin truncar ni migrar notas guardadas.
  Las notas antiguas permanecen visibles; al guardar una valoración con una
  nota mayor de 2500 se pide reducirla, sin pérdida del valor persistido si falla.
  Esto incluye guardar solo la puntuación si el formulario conserva una nota
  antigua de más de 2500: será necesario reducirla para guardar la valoración.
- Películas y Series: 14 entradas fijas por página, conservando orden, URLs,
  retornos y permisos. Con siete columnas una página llena contiene dos filas
  de siete. No se garantiza fila completa en otros anchos ni en la última página;
  no se crean rellenos ni se duplica contenido. Lecturas mantiene la presentación
  y paginación de su colección guardada; su búsqueda de catálogo sí cambia.
- Búsqueda automática desde un carácter en Películas, Series, Libros, Manga,
  Cómics y Sitios. Propuesta técnica: pausa de 350 ms tras escribir, trim,
  cancelación inmediata al cambiar consulta/contexto y aceptación solo de la
  respuesta vigente. Vacío limpia resultados y cancela; excepción: colección
  de Cómics elegida admite número vacío según el flujo existente.
- Es una nueva consulta al proveedor por el texto vigente, no un filtro solo
  sobre los resultados anteriores ni una garantía de coincidencia por prefijo.
  Mantener Enter/Buscar como acción inmediata/reintento. No buscar al montar
  con consulta vacía, durante composición de texto, en modo manual o al guardar.
  Seleccionar ficha, cambiar categoría/colección o desmontar cancela pendientes.
- Conservar carga, vacío, errores de campo y feedback común. Abort y respuestas
  obsoletas no generan avisos. Conservar límites de API y throttling existentes;
  ante 429 no reintentar automáticamente ni elevar cuotas. Cambiar consulta o
  reintentar es explícito; no se añaden servicios ni dependencias.
  El error 429 se conserva sin reintento temporizado; una edición posterior
  constituye una nueva consulta según la pausa acordada. El plan debe comprobar
  el caso de cuota agotada: cancelar no devuelve peticiones ya consumidas.
- Verificar secuencias S → Sh, borrado/vacío, respuesta desordenada, cambio de
  modo/desmontaje, Enter sin petición duplicada, error/reintento y Cómics en
  dos pasos. Probar límites 2500/2501 y persistencia previa conservada; paginación
  14+1, orden y navegación; mantener todas las garantías de aislamiento.

El delta funcional se ha aplicado según el registro siguiente. La separación visual título/año
y la ocultación de campos protegidos sí se corrigen dentro del acabado aprobado.
Ángel confirma conservar solo «Cambiar fecha de visionado» cuando es el único
campo editable; siguen vigentes metadata_version y envío solo de cambios.

Revisión spec_reviewer del delta: PASS el 03/12/2026, sin bloqueos para
aprobación humana. Advierte sobre cuotas con búsqueda desde un carácter y la
compatibilidad de notas antiguas. Esa revisión no constituía aprobación humana;
la aprobación y solicitud de planificación posteriores constan arriba.

Revisión inicial `spec_reviewer`: PASS el 02/12/2026, sin bloqueos. Señala como riesgo
el inventario frente a 5 h y pide concretar en el plan las excepciones de
composición. Este resultado no aprueba la especificación.

- Ángel aprueba expresamente esta versión completa el 02/12/2026 y solicita
  preparar plan y tareas sin implementar todavía.
- Revisión SDD de esta actualización: `spec_reviewer` PASS el 02/12/2026,
  sin bloqueos. Mantiene el riesgo de exceder 5 h y exige verificar ambos
  consumidores de `FormDialog`, además de la regresión del feedback existente.
- El plan concretará interfaces, ubicación y tareas del inventario aprobado;
  cualquier ampliación estructural requiere decisión de Ángel.


## Delta realizado — 03/12/2026

Por solicitud explícita de implementación y continuación de Ángel:

- CA-10: CollectionRatingForm limita la nota a 2500 y muestra ayuda asociada.
  CollectionController y ReadingController validan max:2500. No hay migración
  ni truncado de notas antiguas: siguen visibles; enviar una nota antigua de
  3000 devuelve error conservando entrada y persistencia, incluso al cambiar
  puntuación. Pruebas HTTP de 2500/2501 y conservación en las tres colecciones.
- CA-11: CollectionController pagina Películas y Series con 14 entradas fijas.
  Pruebas con 15 verifican 14+1 y orden; el redirect fuera de rango se conserva.
  La cuadrícula responsive no cambia; dos filas de siete requieren siete columnas.
- CA-12–CA-14: useLiveSearch y createSearchDebouncer comparten solo temporización:
  350 ms desde un carácter, trim, envío inmediato con Buscar/Enter y deduplicación
  de la consulta en curso. Integrado en CatalogSearchForm (Películas/Series),
  ReadingSearch (Libros/Manga/Cómics) y PlaceSearch (Sitios).
  Cada consumidor conserva sus peticiones y usa AbortController con guardias de
  identidad tras fetch/JSON y en catch/finally. Cambiar texto/contexto, seleccionar,
  cambiar modo o desmontar cancela pendientes sin avisos de abort.
  Composición suspende consultas hasta finalizar; los inputs mantienen su nodo.
  Cómics mantiene colección→número, vacío permitido solo con colección elegida
  y paginación explícita sin reprogramar página 1. Sitios conserva mapa/inversa.
  No hay nuevos endpoints, dependencias, cuotas ni reintentos automáticos de 429.
- ActionFeedback y NoticeStack permanecen sin modificaciones internas.

Comprobaciones: PHPUnit con PHP 8.5.12/SQLite memoria: 108 pruebas, 3197
aserciones, 2 omitidas; Node: 38 correctas. Los cuatro tests nuevos ejercitan
solo el temporizador puro: colapso, flush, cancelación y ausencia de bucle;
no prueban React, DOM, red real ni composición. Build correcto, formato y diff
check correctos. PHP local /acceso y Vite /@vite/client + módulo useLiveSearch
responden HTTP200; CORS permite localhost:8000. .env permanece intacto.
La primera ejecución de PHPUnit detectó una comprobación nueva ubicada en otra
prueba; se corrigió y la suite completa pasó.

Pendiente humano: interacción real de todos los proveedores, Enter/IME, estados
de cuota/errores, foco, móvil, selección, Cómics y mapa. La matriz previa y la
validación de Ángel (CA-09) siguen abiertas; esta entrega no cierra la spec.


Revisión posterior de diseño/usabilidad `revision_diseno_us79`: APTO por lectura,
sin bloqueos concretos. Confirma separación cancelación/estado, deduplicación,
flujo de Cómics y ayuda asociada; no observó DOM, IME, foco, anuncios ni responsive.


Auditoría final test_reviewer: sin bloqueos técnicos del delta; cierre BLOCKED
únicamente por T-18/matriz humana/CA-09 pendientes. Se amplían las pruebas de
anterior/siguiente y redirect fuera de rango en ambas colecciones; suite final
108 pruebas/3197 aserciones/2 omitidas. Las expectativas se ajustaron a las URLs
absolutas reales de Laravel, conservando el contrato existente.


## Ajustes tras la prueba de Ángel — 03/12/2026

Ángel confirma búsqueda dinámica en Películas/Series/Manga, limpieza al borrar,
Enter y paginación14+1; el mapa funciona. Reporta errores con Libros y coincidencias
parciales de Cómics/calles. Solicita prefijo de número (1→1/10/11…), notas de Sitios
a500 e integrar las invitaciones en el desplegable del usuario retirando el botón.
Decide expresamente mantener la búsqueda geográfica sin preferencia de país.

Cambios realizados:

- **CA-15 — Invitaciones dentro de cuenta.** AccountMenu incorpora InvitationList
  en su único details, contador contextual accesible y badge solo si hay pendientes.
  Se elimina InvitationMenu y su botón de JournalLayout. Se mantienen aceptar,
  confirmar rechazo, reapertura ante error (incluido onError repetido), Escape,
  cierre exterior, foco al summary tras éxito y panel adaptable con scroll.
  Son invitaciones existentes; no se añade otro sistema de notificaciones.
- **CA-16 — Sitios500.** PlaceForm y store/update de PlaceController limitan nota a
 500 con ayuda asociada. No se truncan datos: nota antigua700 sigue visible y en BD;
  para volver a guardar esa edición se reduce. Pruebas500/501 en alta y edición,
  entrada conservada tras error y compatibilidad de nota antigua.
- **CA-17 — Búsquedas parciales.** Open Library respondió422 al q=ha indicando mínimo
  tres caracteres. ReadingCatalog usa el parámetro title con sufijo wildcard para
  búsqueda de título parcial, manteniendo campos/offset/12 resultados del catálogo.
  Consulta real ha devuelve12. Comic Vine search buscaba términos completos;
  se sustituye por volumes con filter=name y offset: hu y spide devuelven12 reales.
  Comic Vine issue_number:1 es exacto y 1* no devuelve resultados. Para el prefijo se
  recorren páginas de100 del volumen ordenadas por id, cache15min por página, filtrando
  todos los números por inicio de texto. Se detiene al tener página+una coincidencia
  siguiente o agotar el volumen. Se pagina el conjunto filtrado de12, sin filtrar
  solo la página visible ni inventar hasMore. Vacío mantiene el listado existente.
  Prueba con130 números comprueba cruce de página, siguientes, última y cache;
  la consulta real1 devuelve1/10/11/12. Colecciones grandes pueden necesitar varias
  llamadas en frío; se mantienen cuotas/errores, sin reintentos automáticos.
- **CA-18 — Precisión de calles sin sesgo geográfico.** Geoapify ya interpretaba la
  calle en query.parsed.street, pero el resultado era solo ciudades llamadas Córdoba.
  Cuando reconoce calle se comparan términos normalizados con el campo street,
  descartando localidades y calles distintas antes de combinar search/autocomplete.
  Se conservan búsqueda de ciudades/POI e inversa. No se añade bias ni filtro de país.
  La consulta original sin país queda sin coincidencia precisa; con España devuelve
  únicamente Calle Isla Tabarca, 14011 Córdoba, España. Se orienta a incluir país y se
  explica el vacío preciso. No se promete resolver direcciones ambiguas sin contexto.

Fuentes de contrato consultadas: [Open Library Search API](https://openlibrary.org/dev/docs/api/search)
y [Geoapify Geocoding API](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/).
Los comportamientos concretos de Comic Vine anteriores se comprobaron por petición
real, no se infieren de documentación inaccesible. No se registraron claves.

Verificación técnica: PHP8.5.12/SQLite memoria112 pruebas,3233 aserciones,2 omitidas;
Node38 correctas; build correcto. Revisión de diseño previa por subagente de solo
lectura: menú único, contador contextual, foco/errores/scroll y conservación de notas.
Sin navegador: queda pendiente validar render e interacciones del menú, nombres
largos/móvil/zoom, errores repetidos, resultados de los buscadores y notas500 en local.
Las confirmaciones de Ángel anteriores no cierran los ajustes nuevos ni CA-09.


La revisión de diseño posterior detectó el foco antes del cierre del diálogo y
riesgo de descargas simultáneas. Corregidos: AccountMenu programa la restauración
en un frame que espera al cierre de la confirmación y cancela el frame al desmontar.
Cada página remota de números usa un lock de caché (10s, espera máxima7s, petición6s)
antes de remember15min; timeout produce error recuperable, sin resultados parciales.
Esto evita duplicar la misma descarga concurrente, pero no elimina el coste inicial
de recorrer una colección grande ni cancela necesariamente trabajo PHP al abortar
el navegador. La prueba de caché no constituye una prueba multiproceso.
Auditoría test_reviewer: sin bloqueos técnicos, cierre pendiente por T-23/matriz/CA-09.


Revisión puntual posterior de diseño: APTO por lectura tras corregir foco y lock,
sin bloqueos nuevos; quedan explícitamente pendientes foco DOM y contención real.


## Simplificación del desplegable de estanterías — 03/12/2026

Ángel rechaza la composición con nombre activo duplicado y selección amarilla.
Aplicado: se elimina el details selector anidado y su resumen repetido; el menú
Estantería muestra directamente «Tus estanterías» y ShelfChoices. La activa aparece
una sola vez, con aria-current/Actual, peso y borde/línea cálidos sobre fondo suave
en lugar del amarillo. Se conserva el mismo componente de enlaces del índice.
Salir queda en un grupo separado con divisor y espacio; acciones y roles conservados.
Escape cierra el menú exterior y devuelve foco a su summary. Se mantienen los resets
de la lista para evitar interferencias con los estilos de miembros.

Revisión previa de diseño por lectura: APTO; recomienda preservar esos resets y
no depender solo del color. Build y diff correctos. Pendiente observación humana
del resultado, teclado, scroll, móvil y nombres largos; no se usó navegador.


Diseño posterior APTO por lectura: estructura, cascada, navegación, separación y
foco coherentes; sin observación DOM. Laravel /acceso, Vite y módulo del selector
HTTP200 con CORS localhost8000; Prettier y diff check correctos.


## Ajustes de interfaz, longitudes y proveedores — 03/12/2026

Ángel valida cambio de estantería, aceptación/rechazo de invitaciones, búsqueda
de Cómics por prefijo, resto de Deseos y aislamiento de valoraciones entre autores.
Reporta diferencias de menús, CTA desalineados, hover claro poco visible, selector
nativo de listas y errores de Libros/calles. Solicita todos los textos largos
editables a500 y títulos a50; esto sustituye expresamente notas2500 y nombres100.
Durante el diagnóstico aprueba Libros desde3 letras para evitar consultas muy cortas.

- **CA-19 — Menús y acciones coherentes.** JournalLayout aporta los tokens comunes
  de textura/gradiente/borde/texto/foco; AccountMenu adopta el acabado del menú
  Estantería. Conservan estructuras/anchos por responsabilidad. Formularios
  Nombre/Invitar con columnas flex y CTA alineados al fondo, también con error.
  Borrar estantería y Rechazar usan ActionButton danger con rojo oscuro/texto lino;
  Aceptar usa success verde oscuro. No cambian confirmaciones ni permisos.
  Hover de enlaces/acciones claras usa un tono cálido más oscuro, incluido activo.
- **CA-20 — Selección de listas reutilizada.** SelectField se usa en Deseos y Sitios,
  sustituyendo los select nativos azules. Disclosure details/summary con radios
  nativos, nombre visible/leyenda, error asociado, selección textual, Escape/foco,
  cierre por pérdida de foco y opciones con scroll. No se declaran roles de
  combobox/listbox incompletos. Padres validan lista vacía y enfocan summary;
  Crear lista de Deseos conserva su flujo/modal y sus referencias.
- **CA-21 — Contenido editable50/500.** En cliente y servidor: nombres de estanterías
  y listas de Sitios/Deseos, nombre de sitio y títulos manuales/editables de
  Películas/Series/Lecturas/Deseos máximo50. Notas de valoración en las tres
  colecciones, nota de Sitios, descripción de Deseos, sinopsis audiovisual editable
  y descripción de Lecturas editable máximo500. Se excluyen credenciales, nombre
  personal, autoría, URL, búsquedas, ids/selecciones y normalización de metadatos
  importados. No cambian columnas ni se truncan datos existentes/protegidos.
  Una edición por diff puede conservar un valor antiguo no modificado; formularios
  que envían el objeto completo exigen reducir los valores antiguos antes de guardar.
  Field recibe showCount explícito en textos largos500: contador abajo a la derecha,
  asociado por aria-describedby, sin anuncio en cada tecla. textLimit cuenta Unicode,
  bloquea ampliaciones sobre el límite y permite reducir legado; no corta datos.
  Los títulos50 no muestran contador; conservan etiqueta y error de límite.
- **CA-22 — Invitación duplicada comprensible.** Miembro existente recibe «Ese
  usuario ya está invitado y forma parte de esta estantería» bajo username.
  Desconocido conserva mensaje genérico. Invitación pendiente mantiene outcome
  idempotente y texto «Ese usuario ya está invitado», sin duplicar registros.
- **CA-23 — Libros y precisión geográfica.** Se reprodujo el fallo contra el endpoint
  local autenticado mediante sesión temporal eliminada después: h agotó tiempo,
  ha tuvo errores intermitentes y harry respondió. No era solo una prueba del servicio.
  Ángel decide mínimo3 solo para Libros. UI comunica el mínimo y no consulta/permite
  Buscar antes; servidor rechaza con error q sin contactar proveedor. q usa título
  escapado con prefijo y se cachean respuestas correctas15min, sin cachear fallos,
  sin reintentar429 ni aumentar cuotas. Prueba real local: har12/HTTP200 ~2s,
  repetida12/~95ms y harry12/HTTP200. El proveedor aún puede fallar en otras consultas.
  Geoapify consulta20 candidatos y filtra calle/CP explícito antes de limitar a5.
  No devuelve Madrid/otras ciudades con CP distinto de14011. No hay preferencia ni
  filtro de país; inversa conserva su contrato. La consulta sin país queda vacía:
  el proveedor no da una coincidencia precisa. «calle Isla de Tabarca, 14011 Córdoba,
  España» devuelve5 resultados de14011. No se afirma resuelto el caso ambiguo sin país;
  ayuda y vacío orientan añadir contexto o elegir punto en mapa.

Evidencia: PHPUnit PHP8.5.12/SQLite memoria119 pruebas,3323 aserciones,2 omitidas;
Node40 correctas (Unicode/límites/legado puros incluidos), build correcto y diff check.
Pruebas nuevas/actualizadas de50/51 y500/501 cubren altas/edición, distintas colecciones,
nombres/listas, notas antiguas y metadata por diff; CP erróneo descartado y mínimo3
sin petición remota. Sesión temporal y script diagnóstico eliminados, .env intacto.
ActionFeedback y NoticeStack siguen sin cambios internos.

Revisión previa y posterior de diseño por subagente en solo lectura: APTO estático.
Tokens: texto lino/success6.66:1, lino/danger5.52:1 y tinta/hover7.75:1 según cálculo
del revisor; no acredita textura renderizada. Pendientes: teclado/selección/foco real,
móvil/zoom, contadores y texto en pantallas, nuevas reglas de legado y validación
visual final de Ángel. No se usó navegador ni se da por cerrada CA-09.

Auditoría final test_reviewer de CA-19–CA-23: sin bloqueos técnicos por lectura;
el cierre continúa BLOCKED únicamente por evidencia DOM/matriz/CA-09 pendiente.
Al retomar se revalidó HTTP200 de Laravel, Vite y módulos SelectField/Field/
ReadingSearch, con CORS localhost8000. No se repiten suites ya correctas sin cambios
de implementación posteriores que lo justifiquen.


## Correcciones tras validación de escritorio — 03/12/2026

Ángel confirma menús, alineación de gestión, tonos/hover, invitación repetida,
límite500 y títulos50. Reporta que no puede elegir listas en Deseos/Sitios,
falta espacio antes de Guardar sitio, error literal validation.max.string,
texto ambiguo de Libros y espera excesiva en calles. Móvil no lo está revisando:
sigue pendiente, sin atribuirle validación responsive.

- **CA-24 — Selección de listas fiable.** Se sustituye el radio de SelectField por
  botones type=button con aria-pressed dentro de fieldset/legend, manteniendo Actual.
  El fallo era compatible con el cierre por blur antes de completar la activación
  del radio; es diagnóstico de código, no reproducción DOM. Se elimina onBlur:
  pointerdown/focusin exterior cierra sin robar foco, con cleanup de listeners.
  Click actualiza el id, cierra y enfoca summary; Escape conserva retorno de foco.
  Deseos y Sitios siguen compartiendo la pieza y validando lista vacía en sus padres.
  Se requiere nueva comprobación humana del click real en ambas pantallas.
- Marca de estantería activa aumentada de3 a7px, con texto Actual/aria-current y
  mismo padding. Lista de Sitios incorpora margen inferior1rem antes de Guardar.
- **CA-25 — Textos de validación claros.** lang/es/validation.php incorpora max.string,
  min.string y atributos humanos; nota sobre500 devuelve «El campo nota no puede
  superar 500 caracteres» y conserva el dato previo. Las reglas no traducidas
  antes siguen fuera de este ajuste; no se copia vendor ni se modifica .env.
  Libros muestra «Escribe al menos 3 letras para buscar libros», aplicable tanto
  a Buscar como a búsqueda al escribir. No cambia el mínimo3 ni la pausa350ms.
- **CA-26 — Reducir espera evitable de calles.** La investigación midió por separado,
  para la dirección completa, search3975ms/1 resultado y autocomplete6769ms/timeout.
  El controlador anterior esperaba ambos si había menos de5 coincidencias: una
  coincidencia útil quedaba retenida para completar sugerencias.
  Ahora devuelve search si tiene cualquier resultado y consulta autocomplete solo
  con vacío. Cache del resultado correcto (incluido vacío) por consulta trim/lowercase
  con clavehash durante5min; excepciones/429/5xx no se cachean y se permite reintentar.
  No hay nuevos proveedores, país preferido, paralelismo, cuotas ni cambios de filtros
  calle/CP o límite20 antes de devolver5. La inversa no cambia.
  Endpoint local autenticado medido después: HTTP200/1 resultado3217ms en frío y99ms
  al repetir. Las condiciones externas pueden variar: no se garantiza ese tiempo
  en todas las primeras consultas ni se resuelve la ambigüedad geográfica sin contexto.
  Un vacío en frío aún puede necesitar las dos llamadas; cache lo reutiliza5min.
  Abortar en navegador no garantiza detener una petición upstream ya iniciada.

Verificación: PHPUnit PHP8.5.12/SQLite memoria122 pruebas,3333 aserciones,2 omitidas;
Node40, build y diff check correctos. Pruebas nuevas: coincidencia primaria sin
autocomplete, repetición cacheada con una llamada total, error429 no cacheado y
traducción ES exacta. La primera suite detectó una expectativa antigua de error
para una consulta ya cacheada; se separó la consulta de fallo y pasó la suite completa.
No se presenta el build ni Node como prueba de click/DOM. Sesión temporal y script
de medición eliminados. ActionFeedback/NoticeStack/.env intactos.

Revisión previa y posterior de diseño por lectura: estructura y foco coherentes;
la revisión detectó la misma prueba obsoleta de cache y se corrigió. Pendientes
humanos: selección efectiva de lista, espacios, marca activa y textos en escritorio.
Móvil/zoom/matriz y CA-09 continúan pendientes.


Diseño puntual final: corregida la expectativa cacheada, sin otros bloqueos por
lectura. HTTP200 revalidado de Laravel, Vite y módulos SelectField/ReadingSearch,
con CORS localhost8000; script de medición ausente. Clic DOM y móvil pendientes.

## Resultados de Sitios sin recuadro — 03/12/2026

Ángel confirma en escritorio la marca activa, selección/guardado de Deseos,
lista recién creada, espaciado, teclado, mensaje de longitud, Libros, mejora de
latencia y correspondencia en mapa. En Sitios pide retirar el recuadro de los
resultados de búsqueda de la captura; no se extiende a Buscar/Guardar.
No se atribuye una confirmación específica de guardado de listas de Sitios
que no esté expresada; la revisión móvil sigue pendiente.

Aplicado: PlaceSearch.module.css local presenta resultados de texto sin borde,
fondo ni sombra estáticos; hover cálido/subrayado, con neutralización explícita
de la sombra heredada de ActionButton. Mantiene lista semántica, botón typebutton,
área de44px, foco visible global y el mismo onSelect/cancelación. Se conserva
ActionButton compartido y no cambian API, datos ni estilos de otras acciones.

Revisión previa de diseño por lectura APTO; build693ms, formato/diff correctos.
Laravel, Vite y módulos JSX/CSS de PlaceSearch responden HTTP200 con CORS correcto.
Sin cambios de lógica no se repiten PHPUnit/Node: última evidencia122/3333/2omitidas
y Node40. Falta observar este nuevo acabado en pantalla; CA-09/móvil siguen abiertos.

Revisiones posteriores de diseño y técnica: sin bloqueos por lectura; cascada
encapsulada y foco conservado. El cierre sigue pendiente de validación humana.


## Dirección de Sevilla y validación de escritorio — 03/12/2026

Ángel confirma guardar un sitio en su lista, metadatos protegidos, errores/
cancelación, roles y valoraciones separadas, contenido largo de menús, teclado,
zoom100/200 y recorrido completo en escritorio. Indica que no tiene valores
antiguos fuera de los límites; no se interpreta como autorización para borrar,
truncar o migrar datos. La comprobación móvil sigue pendiente.

El incidente de «grupo Naciones, 41, 41008 Sevilla» se investigó con el proveedor:
search devolvió la dirección exacta con confianza1 en5384ms; autocomplete agotó6s.
Otro intento search reducido también agotó6s; una consulta estructurada respondió
en4307ms, sin que eso justifique introducir un parser de direcciones nuevo.
La inversa de las coordenadas de la captura devolvió la misma dirección en384ms.
No se detectó rechazo de esa coincidencia por los filtros de calle/CP.

Se ofreció ampliar búsqueda textual a8s. Ángel decide expresamente mantener6s
y reintentar mediante Buscar. Se conserva timeout/cache/pausa350ms y no se añaden
reintentos automáticos. Comprobación posterior del endpoint local autenticado:
dirección exacta HTTP200/5920ms y repetición200/102ms; inversa200 para el mismo punto.
La latencia variable queda como riesgo conocido y abierto, no como fallo resuelto:
un primer intento futuro puede superar6s y necesitar reintento.

Aplicado únicamente en el feedback:
- PlaceSearch usa geocodingSearch: no se pudo completar búsqueda, texto conservado,
  pulsar Buscar o elegir punto en mapa.
- useReverseGeocoding usa geocodingReverse: no se pudo obtener nombre del punto,
  coordenadas conservadas y posibilidad de escribir nombre.
- Los textos viven en feedbackText para que el catálogo común los reconozca.
  ActionFeedback/NoticeStack permanecen sin cambios internos.
- PlaceForm y CollectionRatingForm muestran solo «Máximo 500 caracteres»; se
  mantienen contador/aria-describedby, límites, datos y pruebas de preservación.

Pruebas: Node41 (mensajes distintos/reconocidos), PHPUnit123/3339/2omitidas con
PHP8.5.12 (fallo de conexión y reintento explícito de misma dirección sin cacheerror),
build y formato/diff correctos. Sesión temporal y script eliminados. No se usó
navegador. Diseño pre/post por lectura sin bloqueos; no se atribuye estabilidad
externa ni prueba DOM por esos resultados.


## Confirmación de escritorio y revisión final — 03/12/2026

Ángel confirma que funciona la dirección de Sevilla, aparece el mensaje de error
y aparece la ayuda simplificada de las notas. La validación de escritorio queda
registrada y T-39 completada; no acredita pruebas móviles.

Por indicación expresa de Ángel, se retira la validación de Rafa como requisito,
tarea o dependencia de cierre de esta spec. CA-09 y los artefactos asociados
requieren únicamente la validación de Ángel. Esta decisión sustituye la condición
anterior y no elimina las comprobaciones móviles aún pendientes.


## Reorganización y refactor de componentes — 03/12/2026

Ángel solicita expresamente mover InvitationList y AccountMenu directamente a
components y eliminar sus agrupadores vacíos Invitations/Journal. Pide sustituir
el color literal de ActionConfirmation y refactorizar ActionFeedback/NoticeStack:
esta petición levanta el aplazamiento anterior, sin autorizar cambios de contrato.
Autoriza subir components y después añade hooks, layouts y pages/Account al mismo
bloque parcial. Pregunta por Shelf.jsx y se refactoriza localmente; Dashboard no
se incluye en la publicación hasta que lo indique.

Aplicado:
- AccountMenu e InvitationList en sus carpetas raíz, relativos y JournalLayout
  actualizados; solo se eliminan carpetas verificadas vacías dentro del workspace.
- Backdrop usa color-mix de palette-black55%/transparente, equivalente al negro55%
  anterior y siguiendo el patrón ya existente.
- ActionFeedback conserva contexto, visit/review, scope/epoch, router y guards;
  useActionConfirmation posee confirmación/gate/ask/cancel/execute/reset/invalidate.
  reset actualiza estado vivo; invalidate al desmontar solo invalida el gate.
  useActionNotices posee pilas/documento/modal, report/receive, target, cierre y
  cancelación de frames. Se conserva epoch→reset→clear→receive y aceptación tardía
  del id, navegación propia/ajena, history, callbacks/promesas y foco.
- NoticeStack conserva exports default/Provider y registro de fuentes; NoticeCard
  mantiene anuncio50ms, roles, pausas, cierre44px y CSS extraído sin alterar reglas.
  NoticeStackSurface conserva portal/región, CSS/media767 y useNoticeReading
  mantiene useLayoutEffect, following/ancla y handlers de lectura.
- Shelf compone escena, movimiento/placement y diálogo; ShelfSlot devuelve el
  mismo div/data-slot/data-drawer/aria/tabIndex sin wrapper y el mismo orden de
  cajones/globo/libros/deseos/añadir. globeHovered permanece único en Shelf.
  useDrawerOpening extrae literalmente guardas, pathname,220ms y cleanup. El CSS
  de la escena no cambia y se comparte deliberadamente para mantener selectores.

Controles: Node41, build728ms, grafo109 módulos sin imports ausentes, formato/diff
correctos; Laravel/Vite y módulos nuevos HTTP200/CORS correcto. CSS de Shelf sin
diff y CSS de avisos dividido desde las reglas originales. No se repite backend
al no cambiarlo en este refactor. Revisiones pre/post de diseño y técnica solo de
lectura: sin regresiones técnicas concretas. No acreditan DOM: quedan por probar
portales/foco, confirmación de dos pasos, avisos diferidos/pause/ancla y movimiento
de cajones con teclado/drag/touch tras esta extracción. Móvil/CA-09 no se cierran.

## Revisión móvil de Ángel — 04/12/2026, 375 × 667

Prueba realizada en emulación de iPhone SE desde DevTools; no acredita Safari
en un dispositivo real. Ángel confirma acceso, menús, estanterías, invitaciones,
cajones, paginación, fichas/formularios, confirmaciones y revisión general.

Indicaciones recibidas, implementadas y pendientes de volver a validar en pantalla:
- Reducir la escala de textos en móvil y bajar la escena de estantería para
  separar título/subtítulo y aprovechar el espacio inferior.
- Mostrar al menos tres portadas por fila a 375 px.
- Revisar el alta desde Libros: actualmente seleccionar abre una revisión con
  Guardar lectura; Ángel espera un comportamiento equivalente al de Películas.
- Rehacer la composición móvil de Deseos.
- Sitios debe usar el ancho disponible y llegar al borde inferior; su panel
  debe superponerse desde abajo al mapa, con separación para Abrir panel.

Propuestas aprobadas por Ángel e implementadas: avisos compactos con un
único mensaje visible y acceso a los restantes; Deseos en fichas verticales,
con título, precio/estado y usuario separados. Mantener campos a 16 px y áreas
táctiles de 44 px al compactar la interfaz.

Implementación del delta móvil:
- Escala móvil: base15 px, títulos30 px, secundarios14 px, inputs16 px;
  controles conservan mínimo44 px. Estilos acotados por media queries.
- Estantería en flujo móvil bajo cabecera/título/lema, con altura mínima para
  conservar los controles. CollectionGrid muestra tres columnas a375 px y
  títulos de dos líneas visuales, conservando el texto completo en el enlace.
- Deseos reutiliza SelectField en móvil y conserva navegación de escritorio;
  cada ficha separa título/menú, precio/estado, autor y descripción plegable.
  Tras borrar una lista, el foco vuelve a un control visible.
- Sitios ocupa todo el ancho y la altura hasta abajo; panel inferior absoluto
  con máximo70% y scroll propio. Abrir/cerrar no reduce el mapa. El enlace de
  vuelta queda dentro del panel móvil, y el botón tiene separación del mapa.
- Avisos: uno visible en móvil, contador, relojes pausados para los que esperan,
  sin montar anuncios ocultos. Banda bajo altura medida del header; portales
  modales usan margen propio. Mensajes completos con scroll si exceden el alto
  máximo, cierre44 px y safe areas. Escritorio conserva el apilado anterior.
- Libros guarda al seleccionar ficha con la selección recibida, conservando la
  revisión ante errores y la confirmación de duplicados. Este comportamiento
  también se aplica en escritorio; manga y cómics conservan su flujo.

Verificación: Node42 correctas (incluye reloj de aviso en espera), build789ms
y diff sin errores. Revisión estática de diseño pre/post sin hallazgos finales.
No acredita Safari real, teclado virtual, rotación, scroll del panel ni apariencia
a375×667: requieren nueva validación de Ángel. No se cierra la spec.

Corrección tras prueba de Ángel: la escena de estantería desaparecía en móvil,
dejando el fondo y un control aislado. Se sustituye el contenedor móvil con
contención de tamaño/grid/flex por un bloque con ancho explícito y escena al
100% con su aspect-ratio existente. Su altura deriva de esa proporción, sin
depender de cqw/cqh del padre; fondo y ocho huecos conservan la misma geometría.
Los contenedores internos de cajones mantienen sus unidades relativas.
Si cabecera y nombre requieren más espacio, se permite scroll vertical en vez
de colapsar la escena o solaparla. Escritorio conserva el tamaño anterior.
La captura de Ángel invalida la disposición anterior. Ángel confirmó después
la escena, título, lema y cajones corregidos a375×667; esta evidencia humana
no se atribuye al build ni a pruebas automatizadas.

## Estado consolidado para revisión de cierre — 04/12/2026

Este apartado sustituye las descripciones intermedias de los ajustes siguientes:

- Estantería móvil: título dentro de la parte superior de la escena, lema bajo
  el mueble; controles de añadir más pequeños visualmente con objetivo44px.
- Avisos móviles: el nuevo sustituye inmediatamente al anterior, descartándolo;
  no hay contador ni cola visible. Escritorio conserva el apilado. Se conserva
  foco útil al reemplazar, cerrar o abandonar la pila.
- Libros: seleccionar guarda y abre la ficha creada. Un registro de catálogo
  repetido indica que ya está guardado, sin crear una copia. El duplicado por
  título conserva confirmación; Manga/Cómics mantienen su flujo.
- Deseos: listado compacto sin tarjetas decorativas; menús sin recuadro.
  Pendiente/Comprado es un botón persistente y reversible en móvil/escritorio,
  autorizado por pertenencia a la estantería. El selector cerrado muestra solo
  el título; abierto, solo opciones con Actual/marca lateral; elegir lo cierra.
- ChoiceLinks reutiliza la presentación de opciones de estanterías y Deseos,
  conservando enlaces semánticos y los consumidores existentes.
- Sitios móvil: mapa hasta los bordes, panel inferior ajustable por arrastre,
  controles de teclado y cierre al reducirlo casi del todo. Tirador cerrado
  centrado al borde inferior: ancho64px, altura visual16px y objetivo44px.
- Al abrir el panel se muestran listas desplegables y sus sitios; el buscador y
  el alta están detrás de Añadir sitio. La lista se elige primero mediante
  PlaceListChoice; sus campos externos conservan asociación y validación de
  formulario. Edición y selección de punto en mapa abren el formulario.
- Acciones de listas de Sitios sin recuadros: añadir, opciones, editar/eliminar.
- El nombre sugerido usa calle y número, sin la dirección completa. Dirección
  completa de resultados y coordenadas se conservan; búsqueda usa caché v2.
  No se cambian ni truncan nombres manuales o registros existentes.
- La norma visual prioritaria para listas/acciones se registra en
  docs/convenciones-frontend.md. Excluye expresamente el formulario de Sitios,
  campos/selectores de formulario y diálogos; no solicita migrar toda la web.

Ángel ha confirmado en escritorio y en emulación375×667 los recorridos reportados
de acceso, estanterías/cajones, invitaciones, colecciones, paginación14/15, Libros,
Deseos, avisos y panel/listas/formulario de Sitios. Confirmó la versión final
del tirador y el acceso a créditos antes de los últimos cambios de nombres.
El ajuste calle/número y la retirada del borde de Editar/Eliminar lista se
implementaron después de su último caso; no consta nueva prueba específica.

Ángel pide cerrar la spec. La auditoría de solo lectura devuelve BLOCKED:
CA-08 no tiene build/regresión del estado final y CA-05–07 no tienen toda la
matriz acordada acreditada. Los resultados históricos (PHP123/3339, dos omitidas;
Node42; build tras corregir Shelf) preceden cambios funcionales posteriores.
Por instrucción vigente de Ángel no se han vuelto a ejecutar pruebas ni build;
diffcheck correcto al preparar este cierre. No se usa navegador ni se consulta CI.
La emulación no acredita teclado/rotación/Safari en un dispositivo real.

T-45/T-46 (nuevos refactors generales de PlacesView/ReadingSearch) permanecen
diferidos expresamente y no son requisitos del cierre actual. No se modifica
el plan histórico ni se marca completed mientras siga pendiente resolver la
verificación final o aceptar expresamente las excepciones correspondientes.

### Confirmación humana posterior y último ajuste de escritorio

Ángel confirma en el local: nombre sugerido solo calle/número, estado persistente
de Deseos también en escritorio, los tamaños adicionales solicitados, teclado y
zoom200%, y los casos de teléfono real (teclado, arrastre y rotación). Esta
confirmación sustituye los pendientes humanos anteriores para esos casos;
no se atribuye al agente observación de navegador ni medición de contraste.

El único defecto reportado es visual: añadir/editar/eliminar listas de Sitios
conservaban recuadros en escritorio porque el estilo se limitaba a móvil.
Se retira esa limitación de las reglas de PlaceLists; las acciones quedan sin
recuadro en todos los anchos. Los campos del formulario conservan sus bordes,
según la exclusión aprobada del estilo de listas. Falta observar esta corrección
tras el cambio. CA-08 sigue sin controles automáticos del estado final.

Ángel aclara después que el estilo limpio debe aplicarse ahora a toda la web,
no únicamente al listado de Sitios. Se migra la base de botones/enlaces/iconos,
los controles de navegación/menús/paginación/pestañas y los listados de cuenta,
valoraciones y resultados de catálogos: sin recuadro ni relleno permanente,
con separadores cuando corresponde, selección y hover/foco perceptibles.
Los tonos se expresan mediante texto por superficie (principal, éxito, peligro)
para mantener legibilidad al retirar sus fondos. Los campos/selectores de
formulario, superficies y excepciones de confirmación/diálogos y los gráficos
aprobados de estantería/mapa se conservan. Se registra T-59 y se actualizan las
convenciones. Ángel valida posteriormente esta ampliación y los formularios en
su última respuesta. La validación no se hereda de estilos anteriores. La
restricción de pruebas vigente entonces se revoca en la autorización final.

Ángel amplía después el estilo limpio a los campos de todos los formularios,
exceptuando únicamente Iniciar sesión y Crear cuenta (aclaración expresa de
«login o create»). JournalLayout hereda variables de controles transparentes,
sin marco y con línea inferior; global.css y SelectField consumen estas
variables, conservando el estilo anterior como fallback para AccessLayout.
También se retira el marco de los formularios de gestión de estanterías.
Etiquetas, errores, selección, foco, tamaños, validación y asociaciones de
campos permanecen; no se altera estructura de datos ni peticiones.
Las superficies de diálogos y confirmaciones se conservan. T-60 queda validada
por Ángel en su última respuesta; los controles finales figuran a continuación.

## Verificación final y cierre solicitado — 04/12/2026

Ángel confirma el acabado final («1. Funciona»), autoriza crear/ejecutar pruebas
de frontend y backend y pide cerrar cuando sean correctas. Esta autorización
sustituye expresamente la restricción anterior de no ejecutar pruebas/build.

- Frontend: **47 pruebas correctas**, incluidas regresiones de foco y nombre de
  duplicado, y avisos móviles con dos orígenes, relojes pausados y cancelados.
- Backend: PHP8.5.12, SQLite en memoria, **129 pruebas/3545 aserciones, 0 fallos**.
  Dos pruebas de DeploymentTest se omiten porque requieren PostgreSQL aislado
  para el seeder de producción, ajeno al cambio de interfaz/local SQLite.
- Compilación Vite correcta en806ms; Vite local restaurado al terminar.
- Diffcheck correcto; sin !important ni hexadecimales en módulos CSS.
- Nuevas pruebas HTTP cubren tamaño14/15, parámetros y redirecciones, Libros
  hacia detalle/duplicado, permisos/errores/idempotencia de estado de Deseos y
  sugerencias de calle/número/caché/inversa sin alterar nombres manuales.

Las expectativas anteriores se actualizan donde la decisión aprobada cambió
el contrato (URLs per_page y destino de Libros), sin eliminar comprobaciones
de permisos, contenido o persistencia. El detalle está en tasks.md.
La evidencia visual y de teclado/dispositivo es la reportada por Ángel;
el agente no automatiza navegador/CI ni afirma pruebas DOM mediante Node.
No se modifica .env ni la base de uso local. T-45/T-46 quedan fuera del cierre
por aplazamiento humano expreso; el plan original permanece como referencia histórica.

**Cerrada el04/12/2026.** Dictamen final de test_reviewer: **PASS**, sin bloqueos,
tras revisar implementación, pruebas y documentación consolidada. Se cumple la
condición de cierre de Ángel (validación humana y pruebas correctas). CA-08 queda
acreditado con los controles actuales; T-11/T-57 completadas. Las omisiones de
PostgreSQL y el origen humano de la evidencia visual quedan explícitos.
Este cierre es documental/local: no implica commit, push, merge, despliegue ni
cierre de issues remotas.

## Corrección posterior al cierre — búsqueda de Sitios (04/12/2026)

Por indicación de Ángel, cada alta nueva abre el buscador vacío, sin conservar
la dirección del sitio anterior. Al cerrar el formulario se desmonta el buscador,
cancelando su espera y petición pendientes. Los errores al guardar conservan
los datos mientras el editor permanece abierto.

Se retira el botón Buscar de Sitios y su texto de carga duplicado. Se mantiene
la búsqueda al escribir, un único estado «Buscando ubicaciones…» y Enter para
enviar o reintentar la consulta. No cambia el límite de seis segundos ni la
búsqueda sin preferencia de país.

Se elimina también el texto superior «Máximo 500 caracteres» de la nota de
Sitios: el contador inferior conserva el límite visible y su descripción
accesible, sin duplicar la indicación. El límite sigue siendo de 500 caracteres.

El botón de crear lista en Sitios muestra `+` cerrado y `−` mientras el
formulario está abierto. Su etiqueta accesible cambia a «Cerrar creación de
lista» en ese estado, conservando `aria-expanded` y el comportamiento de cierre.

La sugerencia de nombre prioriza el nombre del establecimiento proporcionado
por Geoapify; si falta o está vacío, usa calle y número, sin código postal,
ciudad ni país. Se aplica a búsqueda e inversa y no modifica nombres guardados
o introducidos manualmente. El botón `⋯` de las listas incorpora el hover suave
compartido por sus acciones, sin fondo permanente.

Las listas de Sitios se presentan de creación más reciente a más antigua,
tanto en el listado como en sus selectores. Editar una lista no cambia su
posición. Por indicación posterior de Ángel, los sitios dentro de cada lista
también se ordenan del último añadido al más antiguo, sin cambiar al editarlos.

El selector de lista de Añadir deseo reutiliza el despliegue compacto de
Sitios: al abrir muestra las opciones sin cabecera duplicada, destaca la actual
y al seleccionar se cierra mostrando el nombre elegido. Mantiene foco y Escape.
