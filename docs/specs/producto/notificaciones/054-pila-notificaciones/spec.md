---
id: "054"
title: "Presentar las notificaciones como una pila desplegable"
status: completed
---

# 054 — Presentar las notificaciones como una pila desplegable

**GitHub Projects: `0.75` h estimadas.**

Inicio: 2026-12-16 17:03:33 CET, Europe/Madrid, UTC+01:00.
Rama: `feat/pila-notificaciones`, desde `dev`
`123932a6ac0d394a45c200b01cb1e3907b6aa71e`.
## Antecedentes

- [041](../041-avisos-reutilizables/spec.md). La pila cambia la presentación del sistema compartido de avisos.
- [039](../039-confirmar-invitaciones/spec.md). La primera entrega mostraba el resultado de enviar una invitación.

## Problema y objetivo

La presentación actual ocupa una lista vertical en escritorio y descarta los
avisos anteriores en móvil. Se quiere una pila compacta que deje reconocer
que hay avisos anteriores y permita leerlos desplegándola. El fondo debe
conservar el marrón de UsTwo bajo una capa semitransparente verde o roja.

Ángel solicita tomar del vídeo únicamente disposición y animación de pila,
sin colores ni estilo neón. El vídeo mencionado no está accesible en el
contexto de esta sesión: no se ha observado ni se certifica fidelidad visual
o temporal a él. El contrato se basa en la descripción escrita; contrastar
la referencia cuando vuelva a estar disponible, antes de afirmar esa fidelidad.

## Alcance incluido

- Presentación plegada y expandida de los avisos comunes, en escritorio,
  móvil y en sus hosts dentro de diálogos.
- Interacción por puntero, tacto y teclado; cierre individual, foco,
  accesibilidad, animación y movimiento reducido.
- Fondo de dos capas reales con semántica actual de éxito, error y borrado.
- Conservación de avisos activos en móvil, relojes independientes, pausas,
  lectura de listas largas y tratamiento de nuevas llegadas.

## Alcance excluido

- Implementación, plan y tareas en esta entrega; aprobación automática,
  commits, staging, push, merge o despliegue.
- Cambios de negocio, emisores, permisos, datos, confirmaciones, textos de
  resultados, navegación o política de errores de campo de 041.
- Historial persistente, recuperación de avisos ya vencidos, notificaciones
  del sistema, nuevos servicios, dependencias o un sistema visual paralelo.
- Copiar neón, tipografía o paleta del vídeo; rediseñar otras listas o diálogos.

## Actores

Usuarios de UsTwo con ratón, teclado, pantalla táctil o lector de pantalla,
tanto en página como en un diálogo activo; usuarios con zoom o preferencia
de movimiento reducido. No cambian sus permisos ni operaciones disponibles.

## Base existente y reglas sustituidas

Inspección de código, sin ejecución ni observación en navegador:

- `NoticeStack/NoticeStack.jsx` agrega fuentes para el host común y conserva
  hosts locales mediante `portalTarget`; no debe crearse otra pila competidora.
- `NoticeStackSurface` usa el umbral de 767 px, posición inferior derecha en
  escritorio y superior en móvil, con ajuste a cabecera y áreas seguras.
  En móvil aplica `notices.slice(-1)` y llama a
  `discardPreviousMobileNotices`, que cierra los anteriores en `noticeStack.js`.
- `NoticeCard` separa `kind` (anuncio/duración) de `tone` (color); sus anuncios
  usan `status`/`alert`. Sus fondos actuales son opacos.
- `useNoticeReading` conserva ancla de lectura, pero su seguimiento actual
  apunta al final; deberá respetar el orden aprobado para la nueva lista.
- `createNoticeStack` mantiene identidad, orden de llegada y tiempo restante;
  pausa por motivos acumulables y documento oculto. `useNoticeStack` conserva
  limpieza por contexto/navegación. Son restricciones de compatibilidad,
  no una elección anticipada de implementación.

Si se aprueba esta spec, sustituye parcialmente 041 en estos puntos:

| Regla de 041 o conducta actual | Nuevo contrato |
| --- | --- |
| «Una pila visible, antiguos arriba y nuevos abajo […] sin superposiciones» | Superposición intencional solo plegada; más reciente delante. Lista expandida sin solapamiento según flujos siguientes. |
| Dirección visual: fondo verde claro/rojo claro y texto oscuro asociados | Base marrón y capa semitransparente por tono; texto contrastado sobre la composición real. Se conservan significado y distinción `kind`/`tone`. |
| CA-06 remite al patrón anterior de pila/orden/móvil/contraste | Los criterios de 054 reemplazan esa parte de presentación; siguen vigentes cierre, accesibilidad, relojes y contexto modal de 041. |
| Código móvil muestra uno y cierra los anteriores | Se conservan todos los avisos activos hasta cierre individual, vencimiento válido o limpieza legítima de contexto; plegar/cambiar de viewport no los elimina. |

El descarte móvil es una conducta del código actual, no una regla aprobada
de 041: contradice su exigencia de scroll sin descartar avisos. No se modifica
el estado histórico `completed` de 041. Hasta aprobación e implementación de
054, esta propuesta no describe funcionalidad disponible.

Las dos capas de cada aviso son una indicación posterior específica de Ángel
para estas notificaciones; no modifican la norma de listas limpias de
`docs/convenciones-frontend.md` para el resto de la interfaz.

## Flujo principal confirmado

1. Un resultado válido genera su aviso mediante el sistema existente. Con
   varios avisos activos, el más reciente ocupa el frente de la pila plegada.
2. Escritorio (desde 768 px): se mantiene abajo a la derecha y los anteriores
   asoman por encima. Entrar con el puntero expande una lista vertical; salir
   permite plegarla con transición suave. Existe también acceso por teclado.
3. Móvil (hasta 767 px): se mantiene arriba, respetando la cabecera y el área
   segura actuales. Los anteriores asoman hacia abajo. Tocar la pila abre una
   lista con el más reciente arriba y los más antiguos debajo.
4. La cruz cierra exclusivamente su aviso. No despliega ni pliega por
   propagación del toque/clic; no ejecuta una acción de negocio.
5. Se puede volver a plegar al retirar el puntero en escritorio y tocar fuera
   en móvil, o mediante el teclado sobre la región. Leer, desplegar y
   plegar conservan anuncios accesibles, pausas y contexto de diálogo.

## Decisiones de interacción confirmadas

Ángel confirma P-01 con la precisión de cantidad visible y acepta P-02 a P-04
el 16/12/2026. Se conservan sus identificadores para trazabilidad, sin
alternativas pendientes. Tras consolidarlas y revisarlas, Ángel aprueba el conjunto.

- **P-01 — Orden y controles.** En escritorio expandido, antiguos arriba y
  reciente abajo, junto al ancla inferior; en móvil, reciente arriba y antiguos
  debajo. En ambos viewports mostrar hasta tres avisos plegados: el reciente
  completo y dos fragmentos detrás. Con exactamente dos avisos, mostrar el
  reciente completo y un fragmento claramente distinguible; no simular un
  tercero. Con más de tres, el límite es visual y no descarta avisos. Por ajuste
  posterior expreso de Ángel, se eliminan por completo los botones de mostrar
  y plegar, incluidos los ocultos, en todos los dispositivos. La propia región
  comunica cantidad y estado en su nombre accesible y permite operar por teclado.
  El toque en la pila abre y tocar fuera pliega en móvil. Con un solo aviso, tarjeta normal sin
  fragmentos ni controles de grupo; con cero, no hay pila ni controles.
  Mantener el acabado de UsTwo y sus acciones discretas. Escritorio despliega
  por hover; móvil requiere toque/clic para desplegar todos los avisos.
  Los fragmentos se distinguen por geometría aunque coincidan tono o texto.
- **P-02 — Teclado, foco y plegado.** Región con tabIndex0, nombre accesible de
  cantidad/estado e instrucciones, sin botones de grupo ni aria-expanded sobre
  role=region. Enter/Espacio alternan solo al enfocar la propia región; no
  interceptan la activación de cruces. Con uno no hay expansión. El foco dentro de la pila
  mantiene visibles sus controles y evita el plegado automático al salir el
  ratón. En escritorio, abrir explícitamente deja la lista abierta hasta plegado explícito;
  abrir solo por hover permite plegar al salir si no hay foco dentro. Escape
  desde la pila expandida la pliega y devuelve el foco a la propia región,
  consumiendo ese evento sin cerrar el diálogo. Fuera de la pila se conserva
  el Escape del diálogo. En móvil no se requiere hover ni gesto; tocar fuera
  pliega sin bloquear la acción original del destino tocado ni el diálogo.
  Al plegar con foco en una tarjeta posterior, devolverlo a la región antes
  de ocultarla. Se mantiene el modo combinado aceptado.
- **P-03 — Lectura y relojes.** En escritorio, pausar todos los avisos activos
  de ese host mientras se interactúa por puntero o foco, o permanece abierta
  explícitamente. En móvil, por ajuste posterior expreso de Ángel, abrir por
  toque no pausa: los avisos consumen su restante y desaparecen al vencer.
  Se conserva la pausa de accesibilidad por foco de teclado y documento oculto.
  Pausar además los avisos cubiertos en
  plegado hasta que sean legibles al frente o en lista; evitar que caduquen
  sin oportunidad de lectura. Reanudar solo el tiempo restante cuando no
  quede ninguna causa de pausa. No reiniciar relojes al desplegar, plegar,
  recibir avisos o redimensionar. El cooldown previsto consume tiempo solo
  cuando no queda ninguna causa de pausa. Un cubierto continúa con su tiempo
  restante al exponerse, sin reiniciarlo ni eliminar todos al vencer el del
  frente. Esto puede prolongar la permanencia total y no
  convierte la pila en historial persistente.
- **P-04 — Movimiento y color.** Transiciones de 150–250 ms, sin rebotes ni
  destellos, con continuidad espacial al entrar, salir y cambiar el frente.
  Movimiento reducido: estado final inmediato, sin desplazamiento ni escala.
  Reutilizar marrón y paleta semántica de UsTwo; opacidad de superposición
  entre 25 % y 45 %, ajustada al contraste, sin fijar aún tokens o valores finales.

## Reglas, errores y casos límite

- Base marrón opaca y, encima, una capa verde/roja con alfa estrictamente
  entre cero y uno. No basta un borde, un color opaco premezclado o bajar la
  opacidad del aviso entero: el texto y los controles conservan opacidad.
  Ambas capas cubren la superficie del aviso sin que la decorativa intercepte
  pulsaciones. El marrón debe contribuir visiblemente al resultado.
- Verde: éxitos de crear/enviar/guardar/actualizar. Rojo: fallos y resultados
  destructivos. Borrado correcto sigue siendo `status` y duración de éxito;
  nunca `alert` por ser rojo. Mantener textos completos y semántica accesible.
- Duraciones nominales: éxito 6 s escritorio/4 s móvil; error 10 s/8 s.
  Mantener pausa por documento oculto y motivos simultáneos; el cambio de
  breakpoint conserva la proporción restante como ahora. P-03 amplía las
  pausas, sin cambiar estos valores ni la limpieza de contexto.
- Una llegada nueva no roba el foco ni pliega la lista. Si se está leyendo
  desplazado, conserva el aviso ancla y su posición, sin saltar al extremo.
  Cambiar de viewport no elimina ni duplica avisos ni sus anuncios.
- Los fragmentos cubiertos son indicios visuales, no zonas de cierre o foco
  ocultas. La navegación de lectura no expone texto visualmente tapado como
  si estuviera desplegado; los anuncios de llegadas siguen disponibles una
  vez por aviso, incluso si nace cubierto. Desplegar/reordenar no los repite.
- Cerrar el aviso enfocado lleva al control de cierre visible de otro aviso
  o a la propia región. Si solo queda uno, al cierre de ese aviso; si no
  queda ninguno, a un destino lógico visible del contexto previo. No enviar
  foco al body, a controles ocultos o fuera de un diálogo activo. Llegadas y
  vencimientos ajenos no desplazan el foco actual.
- La lista expandida tiene altura limitada al espacio disponible y scroll
  interno; todas las tarjetas, mensajes largos y cruces son alcanzables sin
  scroll horizontal desde 320 px ni controles tapados al ampliar al 200 %.
  El teclado permite plegar desde la región y Escape desde cualquier tarjeta;
  en móvil se mantiene toque fuera. No hay un límite
  de avisos que descarte elementos por capacidad visual.
- En diálogos se conservan host local, top layer y contención del foco. No
  se duplica un mismo aviso en el host global; no se interactúa con el fondo
  inerte ni se deja la pila detrás del backdrop. Las superficies conservan
  su posición responsive dentro del espacio utilizable del diálogo.
- Conservación de 041: errores de campo solo bajo su control, identidad y
  deduplicación por operación, resultados tras navegación propia y limpieza
  por cambio legítimo de contexto; no se vuelve a publicar un mensaje vencido.

## Criterios de aceptación

Las referencias P trazan decisiones aceptadas. Ángel aprueba expresamente
esta versión consolidada el 16/12/2026 y solicita plan y tareas, sin implementar.

- **CA-01:** Con tres avisos consecutivos, en escritorio la pila plegada está
  abajo/derecha, el tercero delante y fragmentos de los anteriores por encima;
  en móvil está arriba y los fragmentos van hacia abajo. Respeta cabecera y
  áreas seguras. Plegar y cambiar de tamaño no cierran avisos activos.
- **CA-02:** Entrar/salir con puntero despliega/pliega suavemente en escritorio.
  **P-02:** salir no pliega con foco dentro ni tras apertura explícita. El
  trayecto entre tarjetas/controles no provoca pliegues intermedios.
- **CA-03:** Tocar la pila en móvil muestra todos los avisos activos en orden
  reciente a antiguo de arriba abajo. No hay botones de mostrar/plegar,
  visibles ni ocultos, en ningún dispositivo; tocar fuera en móvil pliega sin
  bloquear la acción original. La región mantiene acceso por teclado. La cruz solo cierra
  el seleccionado, en ambos estados, y no provoca el plegado.
- **CA-04 (P-01/P-02):** El orden expandido de escritorio es antiguo a reciente;
  con tres o más avisos hay uno completo y dos fragmentos; con dos, uno
  completo y un fragmento claramente visible, en ambos viewports. Hay contador
  exacto de avisos activos en el nombre accesible de la región, sin botones
  de grupo. La región tiene foco visible; las cruces conservan objetivos
  de al menos 44 × 44 px. Con uno/cero
  se aplica el estado definido en P-01, sin controles sin función.
- **CA-05 (P-02):** Tab/Shift+Tab, Enter/Espacio y Escape permiten recorrer,
  desplegar y plegar con foco visible y sin activar controles cubiertos.
  Escape en la pila no cierra el diálogo; fuera conserva su comportamiento.
  Cierre y plegado conservan el foco según las reglas anteriores, incluso
  al quedar un único aviso y al vaciarse la pila. Intro/Espacio en una cruz
  solo la activan; no alternan el estado de la pila.
- **CA-06:** Inspección de estilos y captura sobre la composición final
  verifican dos capas reales, base marrón y sobrecapa semitransparente verde
  o roja perceptible, sin reducir opacidad de texto/controles. Contraste del
  texto al menos 4.5:1 y controles/foco al menos 3:1 contra su entorno en
  ambos tonos y hosts. **P-04:** validar el intervalo aceptado de alfa;
  cualquier ajuste fuera de él requiere decisión de Ángel.
- **CA-07:** Éxito verde, fallo rojo y borrado correcto rojo mantienen textos,
  `kind`/`tone`, anuncios `status`/`alert` y tiempos nominales. Cada llegada se
  anuncia una vez; expandir, plegar, redimensionar o recibir otra no repite
  anuncios anteriores, incluidos avisos cubiertos y los del diálogo.
- **CA-08 (P-03):** Relojes con tiempos controlados verifican pausas por
  puntero/foco y apertura explícita en escritorio, foco de teclado en móvil,
  cobertura plegada y pestaña oculta. La apertura táctil móvil deja consumir
  el restante de cada aviso y retirarlo individualmente al vencer;
  retirar una causa no reanuda si queda otra. Reanudar conserva restante;
  no hay vencimiento de avisos cubiertos ni reinicio por presentación.
- **CA-09:** Con 20 avisos y mensajes multilínea, scroll interno permite leer
  y cerrar todos, con plegado alcanzable según dispositivo, a 320 px y con zoom 200 %. Una
  nueva llegada mantiene foco/ancla durante lectura. No se descarta por
  cantidad ni se superponen tarjetas en el estado expandido.
- **CA-10:** En un diálogo activo, expansión/cierre/plegado/anuncios funcionan
  dentro de su host sin duplicados, fondo interactuable ni fuga del foco;
  se conservan flujo de errores de campo y protecciones de 041.
- **CA-11 (P-04):** Con movimiento normal se verifica continuidad de entrada,
  expansión, plegado y cierre en 150–250 ms, sin saltos al invertir la acción;
  con movimiento reducido no hay desplazamiento ni escala y todos los
  estados/controles conservan funcionalidad.
- **CA-12:** Navegación propia conserva el resultado una vez; limpieza de
  contexto, historial y desmontaje mantienen las reglas de 041. La revisión
  de cambios confirma ausencia de nuevas dependencias, persistencia,
  operaciones de negocio o modificaciones de confirmaciones.

## Decisiones aprobadas

Indicaciones de Ángel en esta solicitud: disposición y expansión responsive,
dirección de fragmentos por viewport, reciente delante, orden móvil, acceso
por teclado, cierre individual, plegado móvil claro, dos capas de color con
marrón visible, conservación de semántica, diálogos, anuncios, pausas,
foco, áreas táctiles, listas largas y movimiento reducido.

Autorizada y realizada solo la creación de la rama desde dev y el registro
Git local. Ángel acepta P-01 a P-04 con la precisión de hasta tres avisos
visibles plegados en ambos viewports y dos si solo existen dos, confirma
órdenes, hover/toque y cooldown nominal vigente. La aceptación del resto
incluye las pausas de P-03. Posteriormente aprueba expresamente el conjunto
consolidado y solicita planificación y revisión, sin implementar todavía.

## Decisiones pendientes

Delta final expreso de Ángel: eliminar completamente mostrar/plegar en todos
los dispositivos, incluso versiones ocultas. Sustituye la excepción anterior
de botones móviles revelados con teclado y los controles de escritorio.
Implementado sin botones de grupo: teclado sobre región, con foco visible y
descripción de cantidad/estado/instrucciones. Diseño del delta revisado antes
y después: APTO por lectura. Auditoría test_reviewer: sin nuevos fallos
deterministas; BLOCKED conserva únicamente las evidencias manuales heredadas.
Pruebas60/60, build y diff check correctos. Tramo2026-12-16
17:41:44–17:43:44 CET, Europe/Madrid, UTC+01:00, intervalo2min por reloj local;
no acredita tiempo efectivo medido. No se abrió navegador ni se hizo commit.

Delta expreso durante implementación (16/12/2026): Ángel retira los botones
visibles de mostrar/plegar en móvil y elige «Los avisos siguen consumiendo su
tiempo y desaparecen; tocar fuera pliega la lista». Sustituye la pausa por
apertura táctil de P-03 y el control visible móvil de P-01/CA-03. Se mantienen
pausas de accesibilidad y pestaña oculta, cruz individual, acceso por teclado,
diálogos y todas las reglas de escritorio. Revisión de diseño del delta: APTO
como dirección por lectura; implementación en revisión. El toque fuera no
intercepta acciones de la pantalla ni habilita el fondo inerte del diálogo.

Ángel se reserva las pruebas de navegador y prohíbe al agente abrirlo o manejarlo
desde ese momento. Las evidencias visuales previas son parciales, anteriores
al delta móvil; no acreditan el resultado final. Pendiente validación humana.

- Ninguna decisión funcional pendiente que impida planificar: conjunto
  consolidado aprobado expresamente por Ángel. Después aprueba plan/tareas
  y solicita implementación sin commits, push ni merge. Implementación realizada,
  validación humana global recibida y auditoría final PASS; cierre completado.
- Vídeo de referencia no accesible: pendiente contrastar disposición y
  animación si se requiere fidelidad adicional a la descripción escrita.
- Detalles técnicos, tokens finales y estrategia de pruebas se tratarán en
  planificación después de aprobar el contrato, sin nuevas dependencias por
  inferencia ni cambios globales de paleta con efectos colaterales.

## Revisión y validación

Se aplican `ustwo-spec`, `ustwo-git-flow`, `ui-ux-pro-max` y `frontend-design`
en definición. Consulta local `keyboard focus disclosure --domain ux`:
resultados pertinentes sobre foco visible y no oculto; se usan como guía,
no como aprobación de decisiones. Impeccable corresponde a la verificación
posterior según el proceso, no se ejecuta una implementación ni auditoría visual.

Revisión obligatoria de diseño y usabilidad encargada al subagente `diseno`,
con contrato de solo lectura y sin atribuir observación visual. Resultado:
APTO como dirección para draft, sujeto a aprobación humana de propuestas.
Sus propuestas de control explícito, orden por viewport, hover con foco,
Escape local, dos fragmentos/contador, pausas de grupo y cubiertos, scroll
anclado y contraste compuesto se recogen en P-01 a P-04 y las reglas.
Se incorpora su indicación: Tab sale normalmente de la pila y respeta el
confinamiento del diálogo; orden visual y recorrido de teclado son coherentes.
Riesgos pendientes de evidencia real: repetición de anuncios por remontes,
foco tapado, expiración cubierta, saltos de scroll, Escape que cierre también
el diálogo y tinte imperceptible u opaco. La revisión no aprueba decisiones.
Revisión `spec_reviewer`: BLOCKED por decisiones humanas pendientes P-01 a
P-04. Confirma que no bloquean entregar este draft para revisión de Ángel,
pero sí considerarlo resuelto para planificación. No señala otros bloqueos
documentales. Riesgos no bloqueantes: vídeo inaccesible, permanencia prolongada
al pausar cubiertos y evidencias futuras de contraste, anuncios, foco y ancla.
Tras decidir Ángel, incorporar sus decisiones y repetir la revisión para PASS;
Ese primer dictamen no otorgaba aprobación humana ni PASS a aquella versión.

Segunda revisión de diseño y usabilidad del delta: APTO para draft por lectura
de indicaciones, sin navegador ni vídeo observado. Confirma órdenes, cantidad
visible, hover/toque y aceptación de las pausas. Incorpora la precisión del
cooldown solo sin causas de pausa y fragmentos distinguibles por geometría.
Segunda revisión spec_reviewer: PASS, sin bloqueos, tras incorporar las
decisiones aceptadas P-01 a P-04. En ese momento quedaba pendiente aprobación
humana del conjunto, concedida después por Ángel. Riesgos no bloqueantes:
vídeo inaccesible, permanencia
prolongada por pausas y futura evidencia de contraste, foco, anuncios y ancla.

La futura validación combinará pruebas de relojes/orden/identidad con
recorridos de puntero, tacto, teclado y lector de pantalla; capturas de ambos
tonos/hosts, tamaños, zoom y movimiento reducido. Esto es un contrato de
evidencias, no un plan de implementación ni pruebas ya ejecutadas.

## Cierre y tramos de trabajo

Especificación abierta; cierre final pendiente de implementación y verificación
autorizadas en fases posteriores. Inicio de tramo de definición registrado
arriba mediante reloj local del sistema. Tramo documental: 2026-12-16
17:03:33–17:06:10 CET, Europe/Madrid, UTC+01:00; duración registrada 2 min
37 s, sin pausas comunicadas en ese intervalo. Fuente: reloj local de las
operaciones de esta sesión; no acredita tiempo efectivo medido. No se
atribuyen horas de implementación ni un cierre a esta entrega draft.

Segundo tramo documental: 2026-12-16 17:13:09–17:14:32 CET,
Europe/Madrid, UTC+01:00; intervalo registrado 1 min 23 s mediante reloj
local, sin pausa comunicada. No acredita tiempo efectivo medido; no se
calcula aún estimación de cierre. Conservado el inicio original.

Planificación iniciada el 2026-12-16 17:15:24 CET, Europe/Madrid, UTC+01:00,
tras aprobación expresa del conjunto. Fin del tramo documental: 2026-12-16
17:17:52 CET, Europe/Madrid, UTC+01:00; intervalo registrado 2 min 28 s
por reloj local, sin pausa comunicada y sin atribuir tiempo efectivo medido.
Plan draft y tareas pending revisados: diseño APTO y plan_reviewer PASS,
sin bloqueos por lectura. Pendiente aprobación humana del plan. No hay
autorización de implementación ni cierre funcional.

## Implementación y verificación parcial — registro histórico

Ángel aprueba plan/tareas y solicita implementar. Implementación iniciada el
2026-12-16 17:18:52 CET, Europe/Madrid, UTC+01:00. Dirección de diseño del
plan revisada antes de implementar. Cambios realizados por único escritor.
Revisiones de diseño del resultado y del delta móvil de solo lectura: APTO
tras corregir foco ante nuevas llegadas y hover con foco previo. No equivale
a evidencia de uso final. Pruebas y matriz de pendientes en tasks.md.

Controles automáticos: 60/60 pruebas Node, build y diff check correctos;
detector mecánico Impeccable sin hallazgos. Sin backend, migraciones,
dependencias nuevas, cambios de .env, staging, commits, push, merge o CI.
Cálculo sRGB de tokens actuales (base #2d1812, alfa0.35, texto #f2e4cf):
verde #15803d compuesto [36.6,60.4,33.05], contraste9.56:1; rojo #b91c1c
compuesto [94,25.4,21.5], contraste10.29:1. Es comprobación aritmética,
no medida de captura ni certificación visual de marrón perceptible por host.

Ángel se reserva pruebas de navegador y el agente deja de manejarlo desde su
instrucción. No se declaran completos los CA con evidencia manual pendiente.
Spec approved y tareas in_progress; no hay cierre funcional todavía.

Auditoría final test_reviewer: BLOCKED únicamente por evidencias finales
reservadas a Ángel y aceptación de tareas dependientes; el hallazgo documental
de MEMORY quedó resuelto y confirmado en addendum. No se declara PASS final.
Fin de este tramo de implementación/verificación: 2026-12-16 17:32:04 CET,
Europe/Madrid, UTC+01:00; intervalo registrado 13 min 12 s desde17:18:52,
sin pausa comunicada, fuente reloj local. No acredita tiempo efectivo medido
ni cierre de especificación. La restricción de navegador de Ángel se conserva
para siguientes turnos. No hay commits, push ni merge.

## Revisión final tras validación humana

Ángel confirma «Lo he probado en móvil y escritorio y funciona bien» sobre el
resultado final sin botones de grupo y solicita completar la revisión final,
sin commits, push ni merge. Se registra como aceptación humana global; no
acredita cada prueba del checklist, lector, zoom, contraste capturado o
movimiento reducido de forma individual. La matriz de tasks.md distingue
evidencia automática, revisión estática y alcance de la confirmación humana.
Diseño/usabilidad final: APTO por lectura, sin bloqueos deterministas; el
revisor no usó navegador. Auditoría test_reviewer: PASS, sin bloqueos para
cierre funcional; resuelve el BLOCKED histórico por falta de aceptación humana.
Código sin cambios desde60/60 Node y build correctos. Diff check correcto.

## Cierre funcional final

Cierre: 2026-12-16 17:47:41 CET, Europe/Madrid, UTC+01:00. Spec y tareas
completed; plan permanece approved. Cierre por implementación y verificaciones
descritas, diseño APTO, test_reviewer PASS y aceptación humana global del
resultado final. No se convierte la confirmación global en una lista de
pruebas ejecutadas: se conservan los límites de lector, zoom, movimiento
reducido, tamaños exactos, contraste visual por host y vídeo no observado.

Tramo final de revisión: 2026-12-16 17:46:52–17:47:41 CET, Europe/Madrid,
UTC+01:00, intervalo49s por reloj local. Reconstrucción estimada por conversación:
inicio original17:03:33 y cierre17:47:41, con los tramos expresos anteriores y
los huecos de conversación menores de15min incluidos según la regla vigente.
No consta pausa expresa ni intervalo sin conversación de15min o más; no se
descuentan pausas inventadas. Los huecos incluidos entre tramos son:

| Fecha16/12/2026, CET Europe/Madrid UTC+01:00 | Duración |
| --- | --- |
| 17:06:10–17:13:09 | 6min59s |
| 17:14:32–17:15:24 | 52s |
| 17:17:52–17:18:52 | 1min |
| 17:32:04–17:41:44 | 9min40s; incluye soporte local de pruebas y retirada de fixture |
| 17:43:44–17:46:52 | 3min8s |

Fuentes: reloj local de las operaciones y conversación de esta sesión; ausencia
de pausa comunicada. No es tiempo efectivo medido. Se suma la reconstrucción
y se redondea una sola vez al cuarto de hora según el proceso; valor para
GitHub Projects al principio del documento.

Por instrucción expresa de Ángel, este cierre no ejecuta commits, push ni
merge ni publicación documental. Permanecen pendientes externos de Git y
eventual CI humano; no se consultó CI ni se modificó el registro Git activo.

Autorización Git posterior: Ángel acepta el mensaje propuesto y solicita crear
el commit, publicar la rama e integrarla en dev. La sincronización documental
se realiza en la misma operación según el proceso. El CI lo comprueba Ángel:
el agente no lo consulta. Esta autorización posterior sustituye la restricción
de commits/push/merge solo para ese cierre; no incluye main ni borrar ramas.
