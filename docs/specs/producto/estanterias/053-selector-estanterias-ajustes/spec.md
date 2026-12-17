---
id: "053"
title: "Selector de estanterías con miniaturas y gestión integrada"
status: completed
---

# 053 — Selector de estanterías con miniaturas y gestión integrada

**GitHub Projects: `2.25` h estimadas.**

Rama autorizada: `feat/selector-estanterias-ajustes`, creada desde dev
`d5dcb824`. Inicio recuperado de la ideación: **12/12/2026 21:07:33 CET**.
Inicio del artefacto conservado: **12/12/2026 21:38:30 CET**.
Cierre: **13/12/2026 21:00:28 CET**. Europe/Madrid, UTC+01:00.
Tramos y pausas reconstruidos al cierre; no se cuenta el tiempo natural transcurrido.

## Antecedentes

- [008](../008-nuestra-estanteria/spec.md). El selector integra la navegación en la escena de la estantería.

## Problema y objetivo

La pantalla inicial separada de selección aporta poco valor al usuario. Integrar
el cambio de estantería en la escena y entrar al iniciar sesión en la última
utilizada, tanto en móvil como en ordenador. Desplazar la gestión a una pestaña
propia del mueble, conservando el diseño cálido y los permisos existentes.

Entrega completada: implementación y verificación conforme a las aprobaciones
registradas, incluida la validación humana final de Ángel. Commit, publicación,
integración y despliegue siguen sujetos a las autorizaciones del flujo Git.

## Estado previo contrastado al definir la spec

- `SpaceController::index` sirve selección sin estantería activa. `show` guarda
  `active_space` en sesión. El acceso autenticado permite visitar `/{shelf}`.
- `SessionController::store` olvida active_space al iniciar sesión y `destroy`
  invalida la sesión; User no tiene una preferencia persistente de estantería.
- Dashboard recibe todas las estanterías con id/nombre/slug, pero posiciones de
  cajones solo de la activa. Las previews necesitan datos visuales mínimos de
  las demás: no basta reducir por CSS la escena actual.
- ShelfManagementMenu combina selector y gestión. Propietario renombra, invita,
  gestiona miembros y borra; otros miembros pueden salir. Esta spec no cambia
  esas autorizaciones. No confundir con propuestas futuras de la investigación046.
- La escena actual tiene ocho huecos: 4 columnas × 2 filas en ordenador y
  2 columnas × 4 filas en móvil. Investigación046 no está implementada.

## Alcance incluido confirmado

- Inicio directo en la última estantería utilizada en ambos dispositivos,
  conservando preferencia tras cerrar sesión **por cuenta**.
- Si no hay última válida, abrir la primera del orden visible personal. Si no hay estanterías,
  mostrar Crear estantería y acceso a aceptar invitaciones cuando las haya.
- En ordenador: panel a la izquierda con una columna de miniaturas y nombres,
  scroll vertical propio y escena completa ajustada hacia la derecha.
- Cada tarjeta es un único control para abrir una estantería. Su interior es
  preview visual sin botones, enlaces, arrastre ni otras funciones internas.
- La preview representa la estantería y distribución de sus cajones. La idea
  del usuario es renderizar el frontend en pequeño; enfoque visual simplificado
  aprobado tras investigación, sin montar la funcionalidad de Shelf.
- Programar solicitud de cambio a **0ms, sin espera artificial, desde la última activación**: una
  nueva selección reinicia la espera y solo se solicita el último destino.
  Valor inicial aprobado por Ángel, ajustable tras prueba y nueva decisión,
  sin cambiarlo automáticamente. Durante la espera sigue visible la actual.
- Distinguir espera previa de carga real al cambiar. Distinguir la estantería actualmente abierta mediante
  borde dorado inspirado en el foco cálido existente, sin confundirlo con foco
  de teclado. No aplicar desaturación como decisión aprobada.
- Pestaña de gestión con icono de llave inglesa, colgando del borde INFERIOR del
  mueble y alineada a la derecha, sin sobresalir por el lateral derecho.
- Pestaña tanto en ordenador como en móvil; en móvil debajo de las cuatro filas.
  No consume un hueco, no es un cajón movible ni pertenece al contenido.
- Móvil conserva acceso al selector mediante el botón de estantería existente;
  no se ha aprobado la columna lateral para móvil. El botón superior queda
  solo para cambiar/crear; la gestión se traslada a la pestaña inferior.
- Crear estantería ocupa un apartado inicial siempre arriba del selector,
  no después del listado: en ordenador es la primera entrada del panel, incluso
  si todavía no hay ninguna miniatura. Nunca depender de una estantería previa.
  En móvil el selector también permite crear y cambiar; conservar creación en
  el estado vacío. No colocar Crear como pie debajo de todas las miniaturas.
- Pestaña inferior abre pop-up con la gestión existente, usando la presentación
  de diálogo común. Se trasladan acciones/formularios actuales, no sus permisos.
- Orden inicial por creación: primera creada arriba, segunda debajo, etc.
  El usuario puede arrastrar una preview para cambiar su posición en el listado.
  Es reordenación de navegación, distinta de mover cajones entre huecos.
  El orden manual se guarda **por cuenta**, compartido entre dispositivos de
  esa persona sin cambiar el orden de otros miembros.
- Nuevas estanterías se añaden al final del orden personal. Alternativa al
  arrastre: controles Subir/Bajar separados del enlace de navegación.
  Ajuste posterior solicitado por Ángel: flechas separadas del texto y
  posiciones fijas, Subir a la izquierda y Bajar a la derecha del grupo.
  Solo aparecen las acciones con destino disponible. Al pulsar la zona de
  la estantería se cierra el panel izquierdo abierto y se ejecuta la acción pulsada.
- El panel de miniaturas se limita a la vista de estantería en esta entrega;
  no se incorpora a fichas ni páginas de colecciones.
- Preview frontend visual simplificada aprobada, con fondo/elementos estáticos
  y datos mínimos; no instancia funcional de Shelf ni capturas guardadas.

## Alcance excluido

Personalización del artista, nuevos fondos/colores editables, secciones extra,
cambios de permisos, nuevas colecciones, capturas externas de páginas, servicios
de pago, credenciales, eliminación de datos para migrar ni implementación053.
La compatibilidad visual futura orienta la preview, no autoriza personalización.

## Actores

Usuario autenticado con cero, una o varias estanterías; propietario y miembro
invitado, conservando sus permisos distintos; visitante sin sesión.

## Flujo principal propuesto

1. Iniciar sesión. Resolver la última estantería permitida y abrir su URL actual.
2. Mostrar la escena y, en ordenador, el panel izquierdo con selección actual.
3. Activar una tarjeta: señalar destino pendiente y programar con0ms desde última
   activación. Al siguiente turno, solicitar y mostrar «Abriendo…». Cada selección previa
   reinicia el temporizador. Cambiar borde dorado solo tras apertura correcta.
4. En móvil, cambiar mediante el selector actual; mismo inicio en última usada.
5. Activar la pestaña inferior para acceder a las acciones autorizadas de la
   estantería abierta dentro del pop-up de gestión.
6. Arrastrar una preview a otra posición reorganiza el listado, sin abrir la
   estantería al soltar ni modificar su contenido o el orden de sus cajones.

## Flujos alternativos y errores

- Última ausente, eliminada o sin permiso: abrir la primera disponible sin
  revelar datos ajenos ni bucles. Sin estanterías: Crear siempre disponible y
  acceso a aceptar invitaciones si existen; no volver a selección como paso normal.
- Fallo de carga: conservar acceso a la estantería anterior, comunicar el error
  con feedback común y permitir reintentar. No marcar como abierta una fallida.
- Cambios A→B dentro del mismo turno: solicitar soloB al ejecutarse el temporizador
  de0ms. Si A ya comenzó, cancelar e invalidar su resultado. No se garantiza evitar
  peticiones entre clics de turnos distintos. Mismo contrato para teclado y móvil.
- Si hay petición en curso al elegir otro destino, invalidar su resultado para
  que no reemplace la última elección; cancelar petición si es posible, sin
  prometer detener procesamiento de servidor. Se respeta espera del nuevo destino.
- Pulsar la estantería actual durante la espera cancela el cambio pendiente y
  no solicita de nuevo la actual. Desmontar/salir de la vista cancela temporizador.
- La espera solo afecta al selector; no retrasa login, enlaces directos,
  atrás/adelante, apertura de cajones ni pestaña de gestión.
- Acceso por enlace directo, atrás/adelante, renombrado y borrado: conservar
  autorización y URLs coherentes; no redirigir un enlace válido a otra estantería
  simplemente porque exista una preferencia. Concretar al planificar.
- Preview no disponible: propuesta de representación neutra con nombre y
  enlace funcional, sin bloquear navegación. No mostrar pantalla vacía rota.
- Fallo al guardar orden: comunicar error y conservar o recuperar el orden
  confirmado; no presentar como persistido un orden que el servidor rechaza.
- Sin permisos de edición: conservar solo acciones actuales permitidas; la
  pestaña no habilita renombrado, invitaciones o borrado a miembros invitados.

## Reglas y requisitos de diseño

- Sidebar desplaza el conjunto de la escena, no solo el dibujo del mueble:
  cajones y hitboxes deben mantenerse alineados. No tapar luna, velas o controles.
- Scroll lateral no debe obligar a recorrer todo el documento para encontrar
  una estantería. Mantener la elegida identificable y nombres legibles.
- Pestaña anclada al marco, no a la esquina del viewport. Reservar espacio
  inferior y foco sin recortes por overflow; área pulsable al menos44×44px,
  etiqueta accesible «Gestionar estantería» y ayuda visible al enfocar/pasar ratón.
- Dorado identifica selección; foco visible distinto y estado de carga accesible
  con contexto. Previews decorativas sin duplicar la lectura del nombre.
- No montar acciones, consultas de catálogo, mapa interactivo, arrastre o efectos
  continuos dentro de cada preview. Reutilización visual no significa montar
  varias instancias funcionales de Shelf ni duplicar IDs o tabulaciones.
- No añadir librerías o esquema físico de preferencia sin aprobar la alternativa.
- El arrastre de previews no cambia pertenencias ni permisos. Alternativa
  aprobada: Subir/Bajar desde controles hermanos del enlace de navegación.
- Crear permanece arriba y fuera de los elementos reordenables. Distinguir
  clic para abrir, scroll y arrastre; soltar/cancelar no debe navegar. Mostrar
  origen/destino sin confundirlos con borde dorado de la estantería activa.
  Autoscroll de listas largas y Escape se concretarán con la interacción.
  No extender arrastre al selector móvil sin decisión específica; se investiga
  primero para la columna de previews de ordenador.
- Verificación visual por Ángel; agentes no abren navegador ni consultan CI.

## Alternativas anteriores descartadas o sustituidas

No se eligen galería independiente de5×3 ni4×2, franja inferior, selector en el
título, puerta o cajón de ajustes ocupando un hueco. La dirección actual es
columna izquierda en ordenador y pestaña inferior en ambos dispositivos.
La propuesta de conservar gestión exclusivamente en el header móvil queda
sustituida por la pestaña móvil. No se ha decidido conservar o retirar la ruta
de selección como respaldo; no borrar aún su implementación.

## Criterios de aceptación

- **CA-01:** tras cerrar sesión e iniciar de nuevo, se abre la última estantería
  utilizada a la que se mantiene acceso, en móvil y ordenador, según D-01/D-02.
- **CA-02:** ordenador muestra una columna izquierda de miniaturas/nombres con
  scroll independiente; escena a su derecha sin solapamiento ni descuadre.
- **CA-03:** preview muestra aspecto/distribución; ningún control interno es
  enfocable o interactivo. Solo la tarjeta navega; no carga funcionalidades de
  colecciones. Método visual simplificado aprobado en D-06; mediciones de peso
  y coste se definirán en el plan sin atribuir tiempos no medidos.
- **CA-04:** actual tiene borde dorado y semántica de selección; carga tiene
  indicador distinto de la espera. Error no selecciona destino fallido ni pierde navegación.
- **CA-05:** pestaña cuelga debajo y alineada a derecha del marco en escritorio
  y móvil, nunca por el lateral ni dentro de los ocho huecos; puede alcanzarse
  con teclado y puntero y no queda recortada.
- **CA-06:** móvil permite cambiar de estantería sin panel lateral y gestionar
  mediante pestaña en pop-up; el selector superior solo cambia o crea.
- **CA-07:** cero estanterías y pérdida de acceso tienen salida útil sin revelar
  datos privados ni bucles. Alta sigue disponible según D-02/D-03.
- **CA-08:** renombrar, invitar, miembros, salir y borrar conservan permisos,
  confirmación/feedback y datos existentes; URL directa válida sigue funcionando.
- **CA-09:** nombres largos, muchas estanterías, teclado, scroll y bordes de
  viewport se verifican en ambos formatos; propuesta de breakpoint/layout en
  el plan para validar antes de implementar.
- **CA-10:** sin orden manual se muestra orden de creación ascendente; arrastrar
  previews cambia posiciones sin navegar, mueve la tarjeta y no sus cajones,
  y errores de persistencia no afirman éxito. Orden por cuenta, altas nuevas
  al final y controles Subir/Bajar accesibles.
- **CA-11:** Crear está siempre al inicio del selector y sigue disponible sin
  estanterías ni miniaturas; el estado vacío permite crear y acceder a las
  invitaciones existentes, sin depender de un mueble abierto.
- **CA-12:** con reloj controlado, activarA y luegoB en el mismo turno no solicitaA;
  al ejecutar el temporizador de0ms solo solicitaB. La fase pendiente
  mantiene escena actual y estado distinguible de carga. Volver a actual o
  desmontar cancela el pendiente; resultado antiguo no sustituye elección reciente.

## Decisiones aprobadas

Las descritas en alcance confirmado son decisiones expresas del chat. Rama
aprobada aparte. Ángel aprueba después la especificación completa y solicita
preparar plan y tareas; no hay aprobación de plan ni implementación. En la
definición previa Ángel confirma
persistencia de última por cuenta, fallback primera disponible, estado vacío,
creación arriba, gestión en pop-up, selector móvil solo cambiar/crear y arrastre
de previews con orden inicial por creación. Después acepta recomendaciones de
fallback por orden visible, nuevas al final, Subir/Bajar, panel solo escena y
preview visual simplificada; inicialmente confirma1segundo de espera (sustituido
por0ms en el ajuste posterior aprobado),
ajustable tras pruebas sin autorización de cambiarlo por inferencia.

## Decisiones pendientes y recomendaciones para Ángel

| ID | Decisión | Resolución o detalle restante |
|---|---|---|
| D-01 | RESUELTA: última por cuenta. | Conservar ID y validar acceso; esquema físico en plan. |
| D-02 | RESUELTA: primera del orden visible personal o estado vacío con crear/invitaciones. | `/` como entrada sin paso habitual de selección. |
| D-03 | RESUELTA: Crear siempre arriba del selector, sin depender de miniaturas. | Reusar alta actual, también accesible desde móvil sin estantería abierta. |
| D-04 | RESUELTA: gestión en pop-up común, acciones y permisos conservados. | Actual ShelfManagementMenu es details; reusar sus formularios dentro de FormDialog en la futura implementación, no afirmar que hoy existe ese pop-up específico. |
| D-05 | RESUELTA: botón móvil solo cambiar/crear y panel solo en vista de estantería. | Breakpoint/layout se concretarán con propuesta antes de implementar. |
| D-06 | RESUELTA: preview frontend visual simplificada. | Ángel acepta recomendación; tamaños/mediciones y límites de investigación siguen aplicando. |
| D-07 | RESUELTO: creación ascendente inicial, arrastre manual, persistencia por cuenta, nuevas al final y Subir/Bajar. | Reordenar móvil no se presupone; selector móvil conserva su función de cambio/creación. |
| D-08 | RESUELTA:0ms por ajuste posterior expreso de Ángel; cancelar e invalidar destinos anteriores. | Diferenciar espera/carga, conservar actual; contrato CA-12, incluir prueba de selecciones rápidas. |

## Investigación aislada de previews (sin implementación)

Inspección del frontend y tamaño de archivos reales, sin navegador, captura,
instalación ni modificación de imágenes. No acredita tiempo de carga real.

| Alternativa | Reutilización y coste | Limitaciones |
|---|---|---|
| Preview visual frontend simplificada | Elegida tras aprobación de Ángel: fondo y elementos estáticos posicionados según slots; comparte imágenes/CSS y datos mínimos de las estanterías. | Necesita separar representación visual de comportamiento y comprobar fidelidad. Layout/DOM crecen con cantidad de tarjetas. |
| Shelf completo reducido con CSS | Reutiliza el componente directamente. | Descartar como propuesta: Shelf monta hooks de arrastre, formulario, diálogo y enlaces; ShelfSlot incluye GlobeSurface con canvas. Desactivar clic por CSS no elimina efectos, foco ni coste. |
| Captura guardada por estantería | Una imagen por tarjeta y pocos nodos DOM. | Captura, almacenamiento, actualización tras cambios y control de acceso; nueva infraestructura si se genera en servidor. No aprobada ni necesaria como primer enfoque. |

Archivos candidatos actuales medidos por longitud en disco:

- escena-horizontal.avif:26.538 bytes.
- cajon-madera-192.webp:10.138 bytes.
- globo-sitios-160.webp:19.464 bytes.
- lomos-lecturas-640.webp:79.658 bytes.
- caja-deseos-256.webp:18.268 bytes.
- tarjeta-enlace-125.webp:5.040 bytes.

Total de estos seis recursos únicos: **159.106 bytes (~155,4 KiB)**, sin contar
JS/CSS, fuentes, otras variantes, peticiones, memoria de decodificación ni DOM.
No son159KB por estantería: las URLs comunes permiten reutilizar recursos;
el trabajo de composición sí aumenta por tarjeta. El navegador puede escoger
variantes diferentes según el contexto; no se promete este peso como descarga
exacta final ni LCP. No reutilizar el globo con canvas para la miniatura: imagen
estática. La preview no incorpora consultas de catálogos ni contenido privado
de fichas; solo apariencia y posición de cajones de estanterías autorizadas.

Datos actuales: lista lateral solo recibe id/name/slug; habrá que añadir los
cinco slots visuales por estantería permitida. No solicitar miembros, invitaciones
salientes, películas o notas para pintar las previews. Evitar consultas por cada
miniatura: propuesta de recoger posiciones junto a la lista existente.

Para el futuro plan: compartir datos de composición y estilos cuando aporte
valor, sin introducir modo preview en Shelf que siga ejecutando hooks ocultos.
Mantener el markup no interactivo dentro de un único control de navegación.
Generar variantes aún menores solo si mediciones justifican el cambio; no se
han creado ahora. Render cerca de viewport si hace falta tras medir. Presupuesto
de tiempos, tamaño de tarjetas y cantidad de prueba se fijarán con aprobación
antes de certificar rendimiento. No hay un benchmark ni prototipo visual medido.

No se solicita decidir tamaños de píxel triviales todavía. Ancho del panel,
proporción de preview, breakpoint y separación se propondrán con evidencia de
layout; cualquier decisión UX significativa se valida antes de implementar.

## Revisión de diseño y especificación

### Ajuste visual solicitado durante la revisión humana

Ángel aporta captura del primer resultado y solicita lateral más estrecho,
sin superponerse a la escena/cabecera y claramente diferenciado de la estantería.
Tras una primera reducción de14 a11rem, Ángel concreta la distribución definitiva:
**aside15% y área principal85%**, como dos espacios independientes. La escena,
cabecera, título, lema y ajustes se centran dentro de la segunda columna, sin
contar el aside. Fondo sólido y borde distinguen la navegación del mueble;
no superponer columnas mediante posiciones absolutas o compensaciones de margen.
Se conserva selector compacto y móvil, sin cambios de persistencia o navegación.
Esta distribución sustituye las medidas anteriores del plan.

Revisiones de ideación previas solo lectura confirmaron anclaje al mueble,
espacio inferior, foco y permisos. Consulta ui-ux-pro-max «navigation current
page loading»: ubicación actual identificable, URL coherente y navegación sin
ocultar contenido. frontend-design: refinamiento del mundo cálido existente,
sin nueva identidad ni documentos paralelos. Revisión consolidada de diseño:
coherente con lo confirmado, sin contradicciones identificadas. Recomienda
resolver persistencia/alternativas de acceso antes del plan; validar ancho y
breakpoint sin achicar ni desalinear cajones; reservar espacio inferior para
foco y pestaña; distinguir selección, foco y carga más allá del color; acceso
a Crear con listas largas y comprobar scroll de teclado. Coste de previews
investigado arriba. Revisión de diseño del delta: coherente con decisiones,
añade cautelas de click/drag/scroll y alta fuera del orden reordenable, recogidas
arriba. Revisión spec_reviewer actualizada: **BLOCKED para aprobación y plan**
por D-02/D-05/D-06/D-07/D-08. Su nota sobre separación móvil pendiente quedó
corregida: el botón superior solo cambia/crea. Después de la revisión Ángel
confirma también orden por cuenta y acepta las recomendaciones restantes de
producto. Inicialmente añade espera reiniciable1.000ms (sustituida por0ms). Revisión de diseño del delta recomienda
distinguir espera/carga, cancelar al elegir actual y no navegar tras arrastrar;
recogido arriba. Tras corregir residuos de redacción sobre preview y momento
de validar layout, revisión spec_reviewer actualizada: **PASS, sin bloqueos**.
D-01 a D-08 resueltas. Ángel aprueba expresamente esta versión completa y pide
preparar plan y tareas. Plan e implementación no autorizados por esa aprobación.
Layout/breakpoint se proponen en el plan y se validan antes de implementar;
coste de preview pendiente de medición. Sin código ni pruebas visuales ejecutadas.

### Ajuste posterior aprobado: respuesta inmediata y ajustes

#### Panel lateral plegable: ajuste aprobado

Ángel solicita poder mostrar y ocultar el aside mediante un tirador con la forma
de semióvalo del mapa móvil, adaptado al lateral izquierdo. Al ocultarlo quiere
ver la estantería aprovechando el ancho liberado.

Propuesta para ordenador: panel abierto ocupa15% y escena85%, como áreas
independientes; cerrado ocupa0% y escena100%, centrada en su nuevo espacio.
Tirador a media altura, unido al borde derecho del panel cuando está abierto y
al borde izquierdo de la pantalla cuando está cerrado. Activación por clic y
teclado, nombre accesible, aria-expanded/aria-controls, foco visible y controles
ocultos fuera del recorrido de teclado. Respetar movimiento reducido.

Ángel confirma el estado inicial oculto, para ver la estantería a todo el ancho.
Ángel aprueba expresamente este ajuste, sin guardar el estado del panel y
manteniendo el selector móvil existente. No incorpora arrastre del tirador.
Este delta todavía no está implementado; su plan y tareas requieren aprobación.

Revisión de diseño de solo lectura: sin bloqueos de la propuesta. El tirador
debe permanecer fuera del contenido ocultable, con objetivo mínimo44px. Cerrar
cancela un arrastre pendiente y devuelve el foco al tirador; un guardado de orden
que termine después no debe enfocar una tarjeta oculta. No se cancelan escrituras
ya enviadas por plegar el panel. No copiar el redimensionado por arrastre del mapa.

Por petición posterior de Ángel, las miniaturas omiten las etiquetas de los
cajones (Películas, Series, Sitios, Lecturas y Deseos). Se conserva el nombre
de la estantería debajo de cada preview y las etiquetas de la escena principal.

Ángel cambió la espera a0ms y confirmó que la apertura resulta rápida. Sustituye
el valor inicial de1.000ms: solo se agrupan elecciones dentro del mismo turno;
las peticiones anteriores ya iniciadas se cancelan e invalidan.
La miniatura de Sitios incorpora la textura terrestre en color, estática, sin
canvas ni interacción. El inventario inicial de159.106bytes corresponde a seis
recursos y no incluye esta textura compartida con la escena principal.
Distribución confirmada: Guardar nombre junto a su campo, Invitar junto al suyo,
X accesible arriba a la derecha y Borrar/Salir en zona separada al pie. En móvil
estrecho los formularios se apilan. Se conservan permisos y confirmaciones.
Revisión de diseño posterior sin bloqueos de código; aspecto y teclado pendientes
de comprobación humana, sin abrir navegador ni consultar CI.

Criterios del ajuste aprobado:
- **CA-13:** en ordenador el panel empieza oculto en cada montaje/entrada nueva,
  sin cookies, almacenamiento del navegador ni persistencia en servidor. Abrir
  lo reparte15%/85%; cerrar libera el ancho y centra la escena en100%.
- **CA-14:** tirador lateral de semióvalo siempre alcanzable, clic/teclado,
  nombre Mostrar/Ocultar estanterías, aria-expanded/controls y foco visible.
  Panel oculto sin controles enfocables; plegar termina arrastre pendiente y
  ningún guardado asíncrono devuelve el foco al contenido oculto.
- **CA-15:** móvil conserva el selector vigente; sin tirador desktop visible ni
  cambio en sus flujos. Movimiento reducido respetado y sin superposición de
  panel/escena en ordenador, salvo el propio tirador en su borde.

## Cierre y tiempo trabajado

Ángel confirma expresamente haber comprobado los recorridos pendientes con
resultado correcto: navegación y orden, teclado y panel, ajustes/confirmaciones,
móvil y cambio de formato. Se registra como evidencia humana; el agente no ha
abierto el navegador ni consultado el CI. Auditoría final test_reviewer: **PASS**,
sin bloqueos. CA-01 a CA-15 cubiertos por implementación, pruebas y esta validación.
PHP:176 pruebas/4.912 aserciones, sin fallos y2 omisiones PostgreSQL aislado;
Node:57 correctas; build:793 módulos correcto; diff check correcto. Las dos
omisiones se conservan como limitación, sin afirmar concurrencia real PostgreSQL.

Fuente temporal: JSONL local del chat `01a25aaa-4917-7362-876a-0019626fcde0`,
mensajes de usuario y finales/eventos de fin de turno. Horas mostradas a segundos,
convertidas de UTC a Europe/Madrid (CET, UTC+01:00). Se recupera el inicio de
ideación anterior a la creación del artefacto, sin sustituir la marca de este.

| Fecha | Inicio CET | Fin CET | Duración estimada | Trabajo |
| --- | --- | --- | --- | --- |
| 12/12/2026 | 21:07:33 | 21:33:32 | 00:25:59 | Ideación de navegación, miniaturas y ajustes; turno interrumpido al cambiar de tarea. |
| 12/12/2026 | 21:38:06 | 22:03:38 | 00:25:32 | Rama, definición, spec/plan/tareas y comienzo de implementación. |
| 13/12/2026 | 13:04:40 | 13:33:31 | 00:28:51 | Reanudación de implementación y verificación, hasta cambiar al incidente Supabase. |
| 13/12/2026 | 13:42:58 | 14:16:34 | 00:33:36 | Local, layout, ajustes, previews y etiquetas; fin de turno por límite de uso. |
| 13/12/2026 | 20:38:45 | 21:00:28 | 00:21:43 | Reanudación, panel plegable, validación humana y cierre documental. |

Suma reconstruida antes de redondear: **02:15:41**. Se redondea una sola vez en
cuartos de hora según proceso SDD; el valor para Projects figura al principio.
Los intervalos inferiores a15min entre turnos se incluyen en la estimación;
no se presenta esta suma como cronómetro de actividad efectiva exacta.

Exclusiones:
- 12/12 21:33:32–21:38:06: cierre/integración y limpieza de la rama anterior,
  trabajo de otra tarea; excluido aunque no alcanza15min.
- 12/12 22:03:38–13/12 13:04:40: pausa nocturna,15:01:02.
- 13/12 13:33:31–13:42:58: incidente independiente de Supabase y tiempo hasta
  reanudar el local de053; excluido09:27, sin atribuirlo a la spec.
- 13/12 14:16:34–20:38:45: pausa de06:22:11, descontada íntegra.

El cierre documental no equivale a commit, publicación, integración o despliegue.
Esas acciones siguen sujetas al flujo Git y a sus autorizaciones específicas.
