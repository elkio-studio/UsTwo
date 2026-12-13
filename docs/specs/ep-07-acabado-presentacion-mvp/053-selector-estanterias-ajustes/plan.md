---
spec: "053"
status: approved
---

# Plan técnico — 053

La versión anterior fue aprobada e implementada sin abrir navegador. La revisión
actual incorpora el delta de panel plegable, aprobado por Ángel para implementar.

## Resumen

Entrada directa a la última estantería autorizada, navegación integrada,
previews visuales sin funcionalidad, orden personal y gestión bajo el mueble.
Sin dependencias nuevas. Las propuestas técnicas y visuales siguientes se
someten a aprobación de este plan; no implementarlas todavía.

## Componentes afectados

- Migración aditiva; User y su relación spaces; SpaceController, entrada de
  sesión y rutas autenticadas. Adaptar creación/aceptación para orden personal.
- ShelfDashboard/ShelfPicker: entrada vacía, composición desktop y selector móvil.
- ShelfChoices: navegación común para sidebar y móvil, contador de selección
  pendiente/carga y creación inicial fuera de elementos reordenables.
- Nuevo ShelfPreview JSX/CSS junto a componentes Dashboard: representación
  visual sin hooks funcionales, canvas, enlaces o diálogos internos.
- Nuevo panel de navegación JSX/CSS en Dashboard; hook de navegación y utilidad
  temporal comprobable con reloj inyectado; hook/funciones de orden si procede.
- Shelf y ShelfManagementMenu: pestaña inferior y pop-up de gestión, reusando
  FormDialog/RenameShelf/InviteToShelf/ShelfMembers y feedback existente.
- JournalLayout/Shelf CSS: espacio lateral e inferior, sin afectar colecciones.
- Tests PHP y Node existentes más casos053; documentos053 y MEMORY.

## Contratos, datos e interfaces propuestos

### Persistencia personal y migración

1. Añadir `users.last_space_id` nullable con FK a spaces y null al borrar.
   No incluirlo en fillable de formularios públicos ni en props globales.
2. Añadir `space_user.position` entero nullable, inicializado para membresías
   existentes en orden spaces.id ascendente por usuario. Ordenar por posición,
   luego id; nulos al final de forma explícita compatible SQLite/PostgreSQL.
3. La migración no modifica cajones, contenido, nombres ni pertenencias.
   Procesar por usuarios sin cargar todo el conjunto en memoria. Comprobar FK.
4. Crear estantería y aceptar invitación asignan posición después de la última
   del usuario receptor. Rechazar, retirar acceso y salir conservan reglas
   actuales. Borrar no necesita renumerar a todos: mantener orden relativo.
   Reordenar y cualquier alta/retirada de membresía comparten transacción y
   bloqueo de la fila del usuario afectado; leer/validar orden y membresías
   después de adquirirlo. Si afecta a varios usuarios, bloquear IDs en orden
   estable. Revalidar permisos dentro de la transacción y usar reintento de
   deadlock conforme al patrón existente; no calcular max+1 fuera del bloqueo.
5. Si last_space_id ya no pertenece al usuario, ignorarlo y resolver primera
   del orden visible; no consultar ni presentar datos privados de ese espacio.

### Entrada y navegación

- `/` sigue siendo entrada autenticada: redirige a la última permitida o primera
  ordenada. Solo sin estanterías sirve estado vacío con Crear y menú de cuenta
  para aceptar invitaciones. No eliminar ruta raíz ni enlaces existentes.
- `/{slug}` mantiene acceso directo, autorización y metadatos de la ficha actual.
  No hacer que la preferencia invalide enlaces, historial o renombrados.
- Mantener sesión active_space para contratos heredados; preferencia persistente
  independiente de invalidación de sesión. GET no escribe last_space_id en BD.
- Proponer `PUT /mi/estanteria-activa`, JSON `{space_id}`, respuesta204: verifica
  sesión/pertenencia y persiste solo para el usuario autenticado. Se confirma
  desde cliente tras una navegación a estantería completada y todavía vigente,
  también acceso directo/inicial e historial; nunca por una respuesta obsoleta.
- Serializar confirmaciones en una utilidad de módulo local de navegación de
  estanterías, estable por cuenta durante la vida de la aplicación Inertia:
  no crear una cola nueva al remontar ShelfDashboard en cada GET. Si A ya se
  estaba guardando y después abreB, B se guarda después. No abortar una escritura
  enviada suponiendo que servidor la canceló. Solo encolar la elección vigente;
  una respuesta vieja no encola ni cambia preferencia. Validar acceso otra vez
  en servidor. Entre dispositivos, última confirmación completada prevalece.
- Contexto de cuenta/sesión actualizado al navegar mediante el punto existente
  de app.jsx: logout o cambio de cuenta invalidan callbacks y destinos todavía
  no enviados. Una escritura enviada termina sin aplicar avisos a otra cuenta;
  conservar su encadenamiento por cuenta hasta completar, incluso si se vuelve
  a iniciar sesión con la misma cuenta. No enviar un destino encolado antiguo
  bajo las nuevas cookies. Desmontar el timer del selector no destruye esta cola.
- Reusar patrón fetch JSON same-origin y XSRF ya existente en wishRequest,
  sin reutilizar su nombre específico para estanterías ni refactorizar Deseos.
  Fallo de preferencia se comunica: no afirmar que quedó guardada; scene actual
  puede seguir abierta. No enviar preferencia en cada render o clic pendiente.

### Espera y cargas

- Hook de selector común: fase idle/pending/loading, destino y generación.
- Solo activación del selector programa0ms desde última activación, sin espera artificial. No enviar
  router.visit, prefetch ni solicitud de destino antes del vencimiento. Cada
  activación sustituye destino y temporizador; la escena actual permanece.
- Volver a la actual cancela pendiente; desmontar, historial o navegación ajena
  al selector limpian timer y cancelan/invalida petición propia. Ctrl/cmd/clic
  auxiliar conservan semántica de enlace y no pasan por el debounce de la pestaña.
- Al vencer, navegar con Inertia a slug existente, capturando cancel token.
  Nueva elección invalida generación inmediatamente y cancela solicitud anterior;
  sus callbacks no actualizan escena, borde ni preferencia. La integración debe
  impedir también el commit de página antigua, no solo ignorar onSuccess.
- Prueba con respuesta cancelada que aun termina y selección nueva durante
  petición: si el mecanismo Inertia no impide commit obsoleto, detener esa
  parte y ajustar contrato técnico antes de darla por terminada.
- Diferenciar «Se abrirá…» de «Abriendo…», un único anuncio contextual accesible.
  No aplicar espera a login, rutas directas, atrás/adelante, cajones o ajustes.

### Orden

- `PUT /mi/estanterias/orden`, JSON `{ids, expected_ids}`, respuesta204.
  Validar IDs únicos y conjunto exacto de membresías actuales, sin aceptar
  IDs ajenos. Transacción con bloqueo de usuario y comparación de expected_ids
  contra orden actual. Conflicto409: conservar/recuperar orden confirmado y
  comunicar que ha cambiado; recargar lista actual. Sin último guardado ciego
  entre dos pestañas que editan el orden. Doble envío bloqueado mientras guarda.
  El bloqueo es el mismo que usa creación/aceptación/retirada de membresías,
  para que no cambie el conjunto tras validar expected_ids antes del guardado.
- Arrastre de la tarjeta desde zona dedicada a ese fin: no anidar controles
  en el enlace de abrir, no arrastrar cajones de la preview ni Crear.
- Reusar criterio pointer de movimiento existente sin reutilizar el hook de
  cajones con semántica distinta. Umbral local para distinguir clic y arrastre,
  destino visible, Escape cancela, autoscroll limitado al panel. Finalizar no
  dispara apertura ni debounce. No captura permanente del scroll de columna.
- Subir/Bajar son controles hermanos con etiquetas que nombran la estantería;
  mismo guardado, restauración de foco y anuncio que al arrastrar.
  Mantener destino de foco válido cuando la acción usada queda deshabilitada
  al llegar al primer/último lugar; enfocar el control de la misma tarjeta que
  siga disponible y anunciar nombre/posición.
- Orden editable solo en panel desktop en esta entrega; selector móvil muestra
  el mismo orden personal. Nuevas se agregan al final y Crear permanece arriba.

### Previews y consultas

- Lista autorizada incorpora id/name/slug y cinco posiciones visuales; no N+1
  por miniatura, películas, miembros, invitaciones o catálogos para preview.
- Extraer solo descriptores visuales compartidos (tipo/posición/etiqueta/imagen)
  del array existente de Shelf a utilidad local Dashboard. No refactor global.
  Reusar geometría de8huecos mediante variables CSS compartidas o estilo común
  acotado, manteniendo idéntica composición entre escena y preview.
- ShelfPreview presenta fondo y elementos estáticos; globo como imagen, libros
  y caja sin enlaces/canvas/efectos. Contenedor decorativo aria-hidden; enlace
  exterior obtiene nombre por texto. Ancho/alto/aspect-ratio reservan espacio.
- Reutilizar candidatos de159.106bytes compartidos sin prometer descarga final.
  Las previews del lateral usan composición horizontal4×2 uniforme; móvil no
  muestra previews en su selector. No generar capturas, miniaturas guardadas,
  assets nuevos ni servicio de imágenes como primera implementación.
- Tras build, informar recursos seleccionados y payload con0/1/10/30estanterías
  de prueba aisladas; comprobar número constante de consultas de la lista.
  Registrar diferencias de DOM/bytes, no presentarlas como LCP o tiempo de red.
  Fidelidad/render/percepción quedan a revisión humana, sin navegador del agente.

## Propuesta visual concreta para aprobar con el plan

- Panel solo en escena, visible desde **64rem en orientación horizontal**;
  medidas iniciales14rem y posterior11rem sustituidas por petición expresa:
  **aside15% y área principal85%**, columnas reales del workspace. Stage contiene
  JournalLayout y escena completa, centrados solo dentro del85%. En anchos menores o vertical
  se ofrece selector superior compacto, sin columna que estreche los cajones.
  Conservar composición de escena actual según orientación (4×2 /2×4).
- Crear como primer apartado fijo del panel, fuera de la zona scroll y del
  listado reordenable. Miniaturas16:9, nombre debajo hasta2líneas con nombre
  completo accesible; no truncar el nombre del enlace para lectores de pantalla.
- Panel con alto disponible del viewport y scroll vertical de lista; escena
  usa columna restante. Mover fondo, hitboxes y elementos juntos; no translate
  aislado del dibujo. Foco de teclado visible distinto del borde dorado actual.
  Aside fuera de JournalLayout con tokens propios; sin offsets para compensar
  el lateral. Controles del aside en2columnas hasta72rem y3desde72rem para
  mantener44px y scrollbar. Separación visual mediante superficie sólida y borde.
- Pestaña bajo marco inferior alineada derecha en ambos formatos, nunca más
  allá del borde lateral. Área mínima44×44px e icono SVG de llave inglesa,
  etiqueta Gestionar estantería y ayuda al hover/foco. Reservar al menos3.5rem
  debajo del mueble y evitar recorte. No cuenta entre8huecos.
  Ese espacio se reserva en el cálculo del contenedor de escena, no solo como
  margen del botón; comprobar también móvil horizontal.
- En escritorio retirar selector/gestión superior redundantes de la escena;
  en compacto/móvil el botón superior solo cambia/crea. Pestaña abre FormDialog
  titulado Ajustes de estantería con formularios actuales según permisos.
- Proveedor de feedback/modal y confirmación de borrado/salida se conservan,
  incluyendo cierre técnico temporal y retorno al modal como en052. No mover
  foco al header mientras el popup de ajustes siga activo.
- Sin estanterías: Crear claramente visible y menú de cuenta/invitaciones,
  sin fingir escena existente ni desplegar preview vacía como estantería real.

Estas medidas son propuestas del plan, no decisiones ya aprobadas por la spec.
Validación humana móvil/escritorio necesaria; si no encajan, proponer ajuste
antes de cambiar distribución significativa durante la implementación.

## Fases de implementación

1. Migración, preferencias y orden autenticados; cobertura de aislamiento.
2. Composición visual estática y panel con creación y selección.
3. Debounce, cancelación, persistencia confirmada y arrastre/Subir/Bajar.
4. Gestión modal/pestaña y entrada vacía en ambos formatos.
5. Regresiones, build, mediciones aisladas, revisiones y validación humana.

## Estrategia de pruebas y criterios

| Criterio | Evidencia prevista |
|---|---|
| CA-01 | PHP: cerrar/login conserva preferencia por cuenta; otro cliente/dispositivo obtiene la misma; otro usuario no la comparte; fallo no guarda destino. Node: remonteA→B conserva cola; logout/cambio de cuenta invalida destinos/callbacks antiguos sin invertir escrituras enviadas. |
| CA-02 | Código/build, payload de lista y revisión humana sidebar/escena sin solapes en escritorio. |
| CA-03 | Prueba del markup estático sin enlaces internos, canvas ni efectos; queries/payload para1/10/30; preview conserva slots del caso de prueba. |
| CA-04 | Node reloj controlado y transporte falso: espera/carga, cancelación, error, respuesta antigua, selección actual y notificación. |
| CA-05 | Revisión humana y CSS de pestaña inferior ambos formatos, target/foco/espacio reservado; ninguna posición de cajón ocupada. |
| CA-06 | PHP props y revisión humana selector móvil solo cambio/creación y popup de gestión según permisos. |
| CA-07 | PHP: última nula/borrada/no miembro, primera por orden personal, ninguna y acceso a Crear/invitaciones. |
| CA-08 | SharedSpacesTest/ActionFeedbackTest y regresiones existentes: miembros, invitación, rename, delete, leave, URL directa y confirmaciones. |
| CA-09 | Matriz humana390×844,844×390,1024×768,1366×768: teclado, nombres largos,30items, scroll y borde inferior. Agente no abre navegador. |
| CA-10 | PHP: orden inicial/backfill, personal, nuevas al final, conflicto y payload ajeno; Node mover/cancelar/supresión de clic; humano drag/Subir/Bajar. |
| CA-11 | Código/PHP estado vacío y creación; humano Crear fijo arriba, fuera del orden y accesible con listas largas. |
| CA-12 | Node reloj inyectado: temporizador0ms, A→B en el mismo turno sustituye destino, actual cancela, desmontar limpia, respuesta en curso no compromete estado antiguo ni confirma preferencia. |

Comandos de scripts reales: `npm.cmd run build`; Node `--test` para casos de
tests/Frontend pertinentes; PHP85 `vendor/bin/phpunit` (filtros reales053,
SharedSpacesTest, ActionFeedbackTest, EntryPointsTest, PageMetadataTest y MvpTest),
`git diff --check`. Ampliar a suite completa tras tocar entrada/esquema para
detectar impactos. No consultar CI ni instalar herramientas.
Pruebas de migración sobre SQLite aislado; PostgreSQL solo si hay entorno de
pruebas aislado disponible, nunca Supabase de despliegue. Si falta, documentar
impedimento sin afirmar compatibilidad ejecutada. Sin cambiar .env.

## Documentación

Actualizar tasks con evidencias por criterio, limitaciones y pendientes humanos;
MEMORY solo estado para continuar. Registrar decisiones técnicas de persistencia
si el plan se aprueba, sin duplicar la spec. Registrar tramos/pausas reales.
No completar spec sin los criterios visuales y funcionales observados.

## Despliegue y compatibilidad

No migrar datos reales ni desplegar por aprobación de plan. Migración es aditiva
y necesita copia previa en despliegue; validar permisos del rol de aplicación
para nuevas columnas sin ampliar privilegios globales. Confirmar estrategia de
reversión conservando datos: retirar solo campos nuevos cuando proceda, no
revertir migraciones históricas destructivas. Mantener URLs públicas/privadas,
robots y sitemap existentes. Publicación/commit/integración requieren su permiso.

## Riesgos y medidas

- Datos/preferencia desactualizados: validar membresía en cada operación y
  respetar orden vigente; no usar información recibida del cliente como permiso.
- Captura de respuesta vieja: cancelación y generación controlan navegación;
  confirmación persistente separada y serializada, estable entre remontes y
  aislada por cuenta/sesión, evita escrituras invertidas y fugas de contexto.
- Arrastre confundido con apertura: handle y supresión de clic, pruebas de timer.
- Coste preview: sprites compartidos y markup estático, sin canvas o Shelf con
  hooks ocultos; medir coste sin inventar cifras de experiencia de usuario.
- Layout absoluto actual: refactor acotado del contenedor de escena para reservar
  sidebar/espacio inferior, sin alterar coordenadas internas o cajones.

## Revisión de diseño del plan

Solo lectura, sin bloqueos para someterlo a aprobación. Medidas14rem/1rem/64rem
son propuestas que deben comprobarse en1024×768. Crear fuera del scroll y orden,
foco válido en extremos de Subir/Bajar y espacio inferior real del contenedor
recogidos arriba. No acredita render ni sustituye validación humana.

## Revisión técnica del plan

plan_reviewer **PASS** tras concretar cola estable entre remontes y protocolo
transaccional común con membresías. Sin bloqueos restantes. Ángel aprueba el
plan y las tareas y solicita implementar sin navegador. Tareas in_progress;
la aprobación no autoriza commit/publicación ni acredita verificación visual.

### Ajuste posterior aprobado

Aplicar el ajuste de0ms y la distribución de ajustes confirmada por Ángel en
la sección «Ajuste posterior aprobado: respuesta inmediata y ajustes» de spec.md.
Globo estático en color y acciones reubicadas implementados; Node57 pruebas y
build correctos. Revisión de diseño sin bloqueos de código; validación visual y
de teclado a cargo del usuario, pendiente.

## Delta: panel lateral plegable

Estado de este delta: **approved**, implementación solicitada por Ángel.
La aprobación previa del plan solo cubre el trabajo anterior. Spec del delta
aprobada expresamente por Ángel; sin persistencia y sin cambios al selector móvil.

### Fase 1: composición y estado (CA-13, CA-15)

- ShelfDashboard mantiene estado React local inicialmente false y useId para el
  panel. No añadir claves a preferencias, endpoints, migraciones ni dependencias.
- Mantener ShelfNavigation montado para conservar orden y operaciones en curso.
  Al ocultarlo usar hidden/inert según el contenedor existente, sin CSS que anule
  hidden; no dejar enlaces ni controles accesibles por teclado o lectores.
- Solo desktop actual (min64rem y landscape): panel abierto15% y stage85%; cerrado
  panel sin ancho y stage100%. Mantener centrado de cabecera, título y escena en
  stage; retirar la columna oculta, sin reservar15% vacío. Selector móvil actual
  conserva disponibilidad; su acceso no depende del estado desktop.
- Estado efímero durante el montaje, no se recuerda entre entradas nuevas. No
  forzar cierre por cada actualización de props de Inertia ni añadir persistencia.

### Fase 2: tirador y coordinación (CA-14)

- Tirador botón fuera del contenido ocultable, centrado verticalmente en viewport,
  unido al borde izquierdo cerrado y al borde del panel abierto. Reutilizar forma,
  tokens y chevrón del semióvalo de PlacesView, orientados al lateral; no importar
  el mapa ni su lógica de arrastre/redimensionado. Objetivo mínimo44px.
- aria-controls apunta al panel, aria-expanded refleja estado y nombre cambia
  Mostrar/Ocultar estanterías. Mantener foco visible; al cerrar devolver foco al
  tirador antes de ocultar cualquier descendiente enfocado.
- Pasar visibilidad desktop a ShelfNavigation. Plegar limpia su arrastre, frame de
  autoscroll y captura de puntero si existe; no cancela escrituras enviadas ni una
  apertura de estantería ya solicitada. Al terminar move(), enfocar tarjeta solo
  si el panel sigue visible; consultar referencia actual para evitar cierre obsoleto.
- Sin transición de geometría inicialmente: reajuste directo evita movimiento
  innecesario y respeta movimiento reducido sin nuevas animaciones.

### Fase 3: comprobación y documentación (CA-13 a CA-15)

- Node: pruebas de las decisiones asíncronas que se extraigan a lógica comprobable
  solo si hace falta; no crear pruebas que se limiten a copiar CSS o markup.
- Build y diff check. Backend sin cambios: no repetir PHP salvo impacto detectado.
- Usuario verifica desktop1024×768 y1366×768: entrada oculta, apertura/cierre,
  reparto/centrado, scroll, selección, Crear y foco. Prueba plegar durante arrastre
  y durante guardado de orden. Teclado Enter/Espacio/Tab y foco visible.
- Usuario verifica390×844 y844×390: selector móvil intacto, sin tirador lateral ni
  hueco reservado. Comprobar también movimiento reducido y cambio de viewport.
- Revisión de diseño posterior y test_reviewer solo lectura; documentar evidencias
  y límites en tareas. Sin navegador del agente, consulta CI ni publicación.

Riesgos: foco tardío tras guardar orden, drag activo al ocultar, hidden sobrescrito
por CSS desktop, panel ausente para lector de pantalla en estado abierto y el
reajuste de escena absoluta. Las medidas anteriores cubren estos puntos.

### Revisión del delta

plan_reviewer: PASS; revisión de diseño: sin bloqueos para aprobación humana.
Visibilidad efectiva significa abierto y breakpoint desktop activo: al pasar a
móvil cancelar arrastre/autoscroll y, si foco estaba en panel o tirador, moverlo
a un control visible del selector móvil. También comprobar esta visibilidad
vigente dentro del callback que restaura foco tras guardar orden.
La revisión no autoriza implementación ni certifica render o teclado.

Ángel aprueba expresamente el plan y las tareas del delta y solicita implementar
sin abrir navegador.
