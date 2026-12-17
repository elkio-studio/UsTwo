---
id: "046"
title: "Investigación de ampliación y personalización de estanterías"
status: completed
---

# 046 — Investigación de ampliación y personalización de estanterías

**GitHub Projects: `0.75` h estimadas.**

Épica [#98](https://github.com/elkio-studio/UsTwo/issues/98), historia
[#122](https://github.com/elkio-studio/UsTwo/issues/122). Sprint 3, size XL,
estimación del encargo: 3 h, distinta del tiempo trabajado.
Inicio de investigación: **2026-12-10 17:13:23 CET,
Europe/Madrid, UTC+01:00**, marca startedAt del primer turno de esta tarea
recuperada del chat. Precisa la primera lectura observada del reloj (17:13:33).
Cierre: **2026-12-10 20:47:45 CET, Europe/Madrid, UTC+01:00**.
Tramos y pausa descontada al final; no se usa el intervalo calendario completo.

## Problema y objetivo

Investigar cómo ampliar los huecos de una estantería compartida y permitir
personalización futura, conservando su identidad visual y sus colecciones.
Entregar alternativas, modelo propuesto, riesgos y evidencias con presupuesto
0 EUR, sin cerrar el diseño ni implementar Alpha.

## Alcance incluido

Layout y modelo actuales, secciones con scroll, redistribución, persistencia,
migración, permisos, capas, catálogo de elementos y rendimiento. Este documento
concentra el estudio: no existe un informe paralelo. Preparar cuestiones para
Rafa y el futuro artista; registrar lo aún no contrastado.

## Alcance excluido

Código de producción, prototipo integrado, migraciones, cambios de datos,
instalaciones, servicios de pago, credenciales y modificaciones de `.env`.
Sin plan/tasks de implementación, diseño artístico final, catálogo contratado
ni aprobación automática de las propuestas de arquitectura.

## Actores

Ángel decide y aprueba el estudio. El agente investiga; los revisores son de
solo lectura. Propietario y miembros del espacio son actores del producto;
los permisos de crear/eliminar secciones se comparten entre todos los miembros,
sin cambiar por ello las reglas actuales de administración del espacio. Rafa y el futuro artista pueden
contrastar distribución y restricciones gráficas, sin exigir una aprobación
adicional de Rafa para el cierre por Ángel. No se ha contactado con ellos.

## Decisiones confirmadas por Ángel

1. Conservar la estantería actual. De base existe **una sola sección**.
2. Un botón permite crear otra sección de estantería **vacía, debajo**. No
   aparece una segunda sección hasta esa acción. Las secciones pertenecen al
   mismo espacio compartido; no crean otra entrada en «Tus estanterías».
3. Cada sección dispone de **ocho huecos**: escritorio **cuatro columnas y dos
   filas**; móvil **dos columnas y cuatro filas**.
4. Escritorio usa scroll snap entre secciones para asentarse en una sección.
5. Móvil empieza también con snap, como decisión **provisional**. Se evaluará
   su comodidad en dispositivos reales; podrá proponerse scroll normal después.
6. Un único cajón por tipo en todo el espacio, aunque tenga dos secciones.
7. Máximo **dos secciones** en total; inicialmente sigue existiendo una.
8. Todos los miembros del espacio pueden crear y eliminar secciones. No se
   reserva esta gestión al propietario. No implica cambiar permisos de
   invitaciones, miembros o eliminación del espacio completo.
9. Se pueden mover cajones entre secciones. Durante el arrastre con ratón,
   acercarlo al borde superior permite pasar de la segunda a la primera sin
   soltar el cajón y colocarlo allí. El traslado está aprobado en ambos sentidos;
   el disparador inferior equivalente se propone, pendiente de concretar.
10. La personalización visual se aplaza hasta colaborar con el artista que
    el equipo está contactando. Priorizar funcionalidad con la presentación
    existente; no implementar ahora catálogo, selector de fondos ni decoración.
    El artista aportará recursos y orientación visual para montarlos después.
11. Persistir el espacio compartido y sus miembros, sus una o dos secciones y
    la ubicación de cada cajón. Se aprueba la separación conceptual explicada:
    espacio, secciones y posiciones; mover un cajón no duplica su contenido.
    El esquema físico, migraciones y contratos concretos se definirán después.
12. La primera sección se crea automáticamente. La segunda puede crearse por
    acción explícita en cualquier momento, aunque la primera esté vacía.
    Ambas pueden permanecer vacías. Esta decisión sustituye la condición 8/8
    y el borrado automático al quedar vacía: no se aplican.
13. La ampliación permite preparar y evaluar la disposición aunque el catálogo
    actual no llene ocho huecos. No hace falta inventar tipos ni duplicarlos.
14. La eliminación manual se ofrece mediante un botón **«Eliminar sección»**.
    No se fija su ubicación; Ángel pide expresamente dejarla abierta. Solo se
    permite eliminar una sección **vacía y cuando existe otra sección**. Nunca
    eliminar la última ni una ocupada. Para borrar el conjunto se utiliza la
    acción de eliminar la estantería, conservando sus permisos existentes.
15. Para eliminar un cajón ya colocado, arrastrarlo hasta una zona de
    **papelera/eliminar**, como en la pantalla de inicio de un móvil. Sustituye
    al botón convencional propuesto; no se fija ubicación para la zona.
    Ángel confirma que la eliminación **borra todo el contenido de ese cajón**;
    la propuesta anterior de conservar su colección queda descartada. Soltarlo
    en la papelera abre un aviso de que todo su contenido se borrará, con
    confirmación explícita y cancelación antes de ejecutar la eliminación.
    Cancelar conserva cajón y datos. **Cualquier miembro** puede eliminar
    cajones y todo su contenido tras confirmar, aprobado expresamente por Ángel.
16. Investigar y documentar, sin implementar ni cerrar el diseño.

No se ha aprobado interceptar la rueda con JavaScript ni se garantiza que cada
gesto mínimo avance exactamente una sección. Los controles concretos de gestión
y los umbrales de cambio de sección durante arrastre quedan por diseñar.

## Flujo principal previsto y errores

El usuario abre el espacio y ve su sección inicial con los cajones existentes.
La acción de añadir sección crea y persiste un bloque vacío en ese espacio,
con sus ocho huecos; el scroll permite llegar a él con el layout del dispositivo.
La ubicación exacta del botón, la navegación tras crearlo y la colocación de
cajones en otra sección requieren diseñar sus controles; el traslado está aprobado.

La futura implementación deberá resolver permisos insuficientes, límite
alcanzado, doble envío, hueco ocupado, cambios simultáneos y fallo de guardado.
No mostrar una sección como guardada si falla la petición. Eliminar una sección
no debe borrar colecciones implícitamente. No hay borrado automático por
estar vacía. El servidor debe rechazar eliminar una sección ocupada o la
última, incluso si la pantalla del usuario estaba desactualizada. No confundir retirar una posición con
borrar las fichas del cajón.
Cambiar orientación o tamaño conserva identidades y posiciones lógicas; no
duplica cajones ni redistribuye los datos según el dispositivo.

Al soltar un cajón en la papelera, mostrar el cajón afectado y el aviso de
borrado de todo su contenido; confirmar ejecuta y cancelar conserva el estado.
Los datos son compartidos: el aviso debe aclarar que afecta al espacio, no solo
al usuario que arrastra. Esta claridad es propuesta de revisión, no texto final.
La eliminación no debe dispararse por pasar sobre la papelera ni por recoger el
cajón. Revisar concurrencia con aportaciones/movimientos de otros miembros y
alcance de cascadas, notas, valoraciones y archivos antes de implementar. No se
elimina automáticamente la sección que queda vacía. La alternativa accesible
al arrastre y los estados de fallo quedan para concretar con la interacción.

### Confirmación y notificación existentes: reutilización obligatoria

Por indicación expresa de Ángel, todo borrado de este alcance requiere el
popup existente, tanto cajón como sección; no crear un diálogo paralelo.

- **Popup que debe abrirse:**
  [`ActionConfirmation.jsx`](../../../../../resources/js/components/ActionConfirmation/ActionConfirmation.jsx).
  Es el componente común de confirmación, con Cancelar/confirmar, estado de
  procesamiento, diálogo modal y foco inicial en Cancelar.
- **Entrada al flujo:** `useActionFeedback().confirm(...)` de
  [`ActionFeedback.jsx`](../../../../../resources/js/components/ActionFeedback/ActionFeedback.jsx),
  coordinado por
  [`useActionConfirmation.js`](../../../../../resources/js/hooks/useActionConfirmation.js).
  Ejemplo existente de borrado de estantería en
  [`ShelfManagementMenu.jsx`](../../../../../resources/js/pages/Dashboard/SpaceMenu/ShelfManagementMenu/ShelfManagementMenu.jsx).
- **Textos comunes:**
  [`feedbackMessages.js`](../../../../../resources/js/utils/feedbackMessages.js).
  Adaptar el catálogo al cajón y a la sección; el popup de cajón debe advertir
  expresamente que todo su contenido será borrado. No se presupone que los
  textos ni todos los tipos nuevos de recurso estén implementados actualmente.
- **Notificación posterior:**
  [`NoticeStack.jsx`](../../../../../resources/js/components/NoticeStack/NoticeStack.jsx),
  montado por `ActionFeedback`, recibe el resultado de servidor mediante el
  contrato existente
  [`ActionResult.php`](../../../../../app/Support/ActionResult.php)
  y `flash.actionResult`. Ampliar acciones/tipos admitidos donde corresponda
  durante implementación, sin inventar una segunda vía de avisos.

Flujo de cajón: soltar en papelera → abrir `ActionConfirmation` con aviso de
borrado completo → confirmar → ejecutar borrado en servidor → tras éxito
confirmado, actualizar cajón/contenido y mostrar notificación de borrado correcto
mediante `NoticeStack`. Confirmar no equivale a éxito: no avisar antes de que
termine. Cancelar no envía borrado; ante fallo no mostrar éxito ni quitar datos
como si se hubiera completado. Flujo de sección: botón «Eliminar sección» →
mismo popup → confirmación → servidor comprueba vacía y existencia de otra →
borrado y notificación de éxito. Mantener permisos del espacio completo.

Inspección estática de estos archivos realizada para esta investigación;
no se han modificado componentes, textos, rutas ni contratos de producción.

## Estado actual y reutilización

Inspección estática del repositorio el 10/12/2026:

| Área | Evidencia actual | Implicación |
| --- | --- | --- |
| Escena | `resources/js/pages/Dashboard/Shelf/Shelf.jsx` y `Shelf.module.css`: una escena, ocho huecos, layouts 4×2 y 2×4; fondos horizontal/vertical. | Reutilizar composición y elementos; hace falta contener varias escenas. |
| Datos | `app/Models/Space.php` y migraciones: cinco columnas `movie_slot`, `series_slot`, `places_slot`, `reading_slot`, `wish_slot` en `spaces`. | Cada tipo tiene una posición o null; no existe identidad de sección. |
| Contenido | Colecciones vinculadas a `space_id`; películas/series identificadas dentro del espacio. | Separar presentación de contenido permite conservar fichas e IDs. Repetir colecciones del mismo tipo requiere investigación adicional de rutas y claves. |
| Movimiento | `SpaceController::moveDrawer`: posiciones esperadas, transacción, bloqueo y permuta; destino 1–8. | Reutilizar protección frente a conflictos; ampliar contrato a sección y hueco. |
| Permisos | `SpaceController::lockShelf` comprueba pertenencia; gestión de espacio tiene controles de propietario. | No confundir edición visual con autorización: hoy los miembros pueden mover. Definir permisos nuevos en servidor. |
| Interacción | Spec036 y refactor038: ratón, pulsación táctil, teclado, cancelación y geometría. | No sustituir silenciosamente lo aprobado; revisar destinos, foco y cancelación al navegar entre bloques. |

Los índices 1–8 solos dejan de identificar un destino global. Propuesta:
identidad estable de sección + hueco; no usar índice de array como identidad
persistida. Mantener el mismo orden lógico y de lectura en ambos layouts.
El CSS actual conmuta por orientación portrait, no por una clasificación de
dispositivo. Móvil horizontal y ventanas estrechas de ordenador necesitan
concretarse; la media query actual no acredita ese requisito completo.

## Alternativas técnicas y modelo propuesto

Todas las alternativas siguientes evitan servicios y dependencias de pago.
Son propuestas para revisión, no decisiones de implementación.

| Alternativa | Ventajas | Limitaciones |
| --- | --- | --- |
| Añadir sección por tipo a las columnas actuales | Cambio incremental; conserva contratos parcialmente. | Multiplica columnas al añadir tipos; catálogo y orden de secciones difíciles de representar. |
| Documento JSON de layout por espacio | Estructura compacta y flexible, pocas tablas. | Validación relacional, concurrencia, migración y búsquedas dependen más de aplicación; no basta con guardar JSON arbitrario del cliente. |
| Secciones y posiciones normalizadas | Identidad, orden y huecos explícitos; mejores restricciones e incorporación de tipos futuros. | Más relaciones, migración y adaptación de contratos; debe concretarse después de decidir repetición y permisos. |

**Recomendación:** dirección normalizada: un espacio tiene secciones ordenadas;
cada posición relaciona un cajón con una sección y un hueco. Mantener contenido
por espacio; no crear una copia de sus películas al mover un cajón. Exigir
unicidad de sección/hueco y pertenencia al mismo espacio. Al admitirse un único cajón
por tipo, imponer también unicidad de espacio/tipo; esta unicidad ya está
confirmada por Ángel. Ángel confirma después de la explicación la separación conceptual de espacio,
secciones y posiciones. Esto no aprueba nombres de tablas, claves ni migraciones.

Migración propuesta: crear una sección inicial por espacio existente y trasladar
sus posiciones conservando null, orden y contenido; no crear una sección extra.
Comprobar posiciones repetidas o inválidas antes de transformar; informar del
impedimento sin corregir ni descartar datos silenciosamente. Probar SQLite y
PostgreSQL y diseñar reversibilidad sin perder secciones nuevas. Mutaciones
atómicas y control de revisión/posiciones esperadas evitan sobreescrituras; el
esquema, bloqueo e idempotencia concretos quedan para otra especificación.

### Scroll, redistribución y accesibilidad

Comparación: CSS Scroll Snap nativo conserva scroll y evita una dependencia;
scroll normal ofrece mayor libertad pero no satisface la preferencia actual de
asentamiento; navegación controlada por JavaScript da más control de gestos a
costa de conflictos con trackpad, táctil, teclado y accesibilidad.
Se recomienda **CSS nativo**, con una escena por sección y controles accesibles
por concretar. `scroll-snap-type` regula el ajuste y `scroll-snap-stop` puede
evitar saltar puntos, pero la física depende del navegador; no equivalen a
«un pequeño gesto = una página». Fuentes:
[MDN snap type](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-type),
[MDN snap stop](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-stop).

Propuestas de revisión: mantener visibles cabecera y foco sin recortes; evitar
scroll anidado que atrape al usuario; comprobar zoom, teclado, barra dinámica y
orientación móvil. Si la sección supera el viewport, todo su contenido debe
seguir siendo alcanzable. Respetar movimiento reducido al definir transiciones.
Crear una sección debe anunciar el resultado y ofrecer un destino de foco
comprensible, sin cambiarlo ante un error.

Movimiento entre secciones y cambio al borde superior durante arrastre de ratón
confirmados por Ángel. El snap nativo no implementa por sí solo esta conducta:
hace falta lógica específica durante el gesto, distinta de interceptar la rueda.
Revisar hit-testing, mediciones y
selectores que solo distinguen `slot`. Además de teclado, la operación de
arrastrar necesita alternativa de puntero sin arrastre conforme a
[WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
El traslado amplía lo aprobado en036; conservar cancelación y demás modalidades.
Propuestas aún sin aprobar: zona de activación y breve espera para evitar cambios
accidentales, impedir cambios repetidos hasta salir del borde, mantener la pieza
recogida al desplazarse, recalcular destinos y cancelar sin guardar con Escape.
Diseñar traslado equivalente accesible por teclado y táctil; el gesto de ratón
no demuestra su funcionamiento en móvil.

### Capas, catálogo y rendimiento

**Alcance actualizado por Ángel:** la personalización se implementará más
adelante, con el artista. La comparación siguiente queda como referencia de
viabilidad futura, no como requisitos de la primera ampliación funcional ni
como decisión de catálogo o ajustes compartidos. El contraste artístico pendiente
no bloquea definir la ampliación; no se presume realizado.

Recomendación inicial: mantener DOM/CSS y assets locales, sin motor canvas ni
editor libre. Separar visualmente fondo, estructura, frentes de cajón,
decoración y controles; decoraciones no deben interceptar clics ni tapar foco o
texto. Las capas definitivas se contrastarán con el artista.

Alternativas de catálogo: manifiesto versionado en código (simple, curado,
requiere despliegue para ampliar) frente a catálogo en BD (más flexible,
necesita administración, validación y permisos). Recomendar inicialmente un
catálogo curado con IDs válidos, sin subidas ni URLs arbitrarias. Guardar
selecciones por ID, no CSS libre; resolver un asset retirado con valor por
defecto. Visibilidad compartida o personal, elementos permitidos, anclajes,
colisiones y variantes siguen pendientes.

Contrato gráfico propuesto para el futuro artista: variantes horizontal y
vertical, marco seguro para ocho huecos, anclajes, transparencias, escala,
capas, contraste, tamaños/peso y procedencia/licencia de cada asset. No se han
contratado obras ni verificado licencias nuevas. Coste técnico adicional 0 EUR
con herramientas existentes; el trabajo artístico futuro no se presume gratuito.

Medición estática: fondos actuales `escena-horizontal.webp` 58 764 bytes y
`escena-vertical.webp` 46 606 bytes; `lomos-lecturas.webp` 534 200 bytes. El peso
de archivo no mide memoria decodificada, fluidez ni coste de pintar. Reutilizar
URLs evita transferencias duplicadas innecesarias, pero repetir escenas y
animaciones puede aumentar renderizado. Recomendar limitar animaciones fuera
de vista y medir antes de introducir virtualización, que complicaría foco y
geometría. El límite aprobado acota la prueba a dos secciones y dieciséis
huecos; aún falta medir un presupuesto de rendimiento. Validar con teléfono
real antes de afirmar viabilidad de ejecución.

## Pruebas y evidencias o impedimentos

**P-01:** `node --test tests/Frontend/shelfMovement.test.js`, ejecutado el
10/12/2026: **5 pruebas correctas, 0 fallos**. Verifica distancias, candidato de
gesto, límites geométricos, flechas y liberación/cancelación del sistema actual.
No prueba DOM, snap, varias secciones, persistencia ni rendimiento.

**P-02:** inspección de controladores, modelos, JSX/CSS, migraciones y tamaños
de assets anteriores. Confirma la necesidad de ampliar datos y destinos;
no se ejecutaron migraciones ni consultas a datos de uso.

Impedimentos explícitos: sin prototipo de varias secciones, pruebas de navegador,
teléfono, lector de pantalla o benchmark; sin arte definitivo ni contraste con
Rafa/artista. No se atribuye a las pruebas existentes una validación de Alpha.
Para implementar: verificar migración, aislamiento entre espacios, autorización,
doble creación, conflictos, borrado seguro, responsive, zoom, foco y snap táctil.

## Criterios de aceptación del estudio

- **CA-01:** comparar alternativas de layout, datos y catálogo, con fuentes,
  coste 0 EUR y limitaciones explícitas: apartados de alternativas y capas.
- **CA-02:** inventariar arquitectura y reutilización, proponiendo persistencia,
  migración, permisos y concurrencia sin cambiar datos: estado actual/modelo.
- **CA-03:** registrar pruebas o impedimentos, distinguiendo inspección, pruebas
  actuales y validaciones futuras: P-01/P-02 e impedimentos.
- **CA-04:** documentar decisiones de secciones y responsive, riesgos de scroll,
  accesibilidad y rendimiento, sin cerrar diseño: decisiones/scroll/capas.
- **CA-05:** presentar recomendación y cuestiones para revisión conjunta;
  registrar que el contraste externo no se ha realizado y obtener aprobación
  de Ángel del estudio con sus límites antes del cierre.

## Decisiones pendientes y recomendación

| Cuestión | Recomendación inicial | Alternativa / consecuencia |
| --- | --- | --- |
| Alcance físico del borrado | Precisar relaciones, cascadas y archivos en la especificación de implementación. | Cualquier miembro puede borrar cajón y todo su contenido con confirmación; permisos ya aprobados. No afectar otros tipos ni espacios. |
| Orden y foco tras eliminar | Conservar el orden de las secciones restantes y llevar foco a un control existente. | El borrado ya está decidido: manual, solo vacía y si existe otra. Concretar presentación de la superviviente sin cambiar su identidad. |
| Cambio durante arrastre | Cambio por borde superior aprobado; concretar activación inferior, umbrales y alternativas táctil/teclado. | No fijar tiempos ni gestos móviles sin probar. |
| Esquema físico de datos | Concretar tablas, restricciones y migración en la especificación de implementación. | La separación conceptual y los datos a persistir ya están aprobados; su diseño físico no. |

Para cerrar **esta investigación** basta resolver las decisiones que Ángel
quiera fijar ahora y aceptar expresamente las demás como propuestas diferidas,
además de registrar revisiones y límites del contraste externo. No es necesario
diseñar todos los controles, contratar artista ni implementar para cerrar el
estudio. Antes de implementar sí deben concretarse reglas y contratos afectados.

## Revisión y cierre

Revisión de diseño y usabilidad de solo lectura el 10/12/2026: **PASS para
documentar el estudio**, sin bloqueos de investigación. Propone nombres
accesibles por sección, destinos compuestos, distinguir añadir sección de
añadir cajón y decidir foco tras crear. Confirma la ambigüedad de selectores
1–8 y el cambio actual por orientación. El gesto táctil tras recoger puede
prevenir scroll; convivencia con snap y traslado entre secciones sin probar.
Sin navegador ni aprobación de diseño definitivo.
Revisión spec_reviewer el 10/12/2026: **PASS**, sin bloqueos para el estudio
revisable. Riesgos: tiempos por reconstruir, contraste externo pendiente y
ausencia de pruebas de varias secciones, migración y rendimiento. Sus notas
de orientación y diseño quedan incorporadas arriba. PASS no aprueba decisiones.
Delta posterior de Ángel: máximo dos secciones, un cajón por tipo, creación y
eliminación por cualquier miembro y cambio entre secciones durante arrastre.
Revisión conceptual de diseño del delta: **PASS**, sin navegador. Recomienda
una transición por entrada al borde, conservar el origen y guardar solo al
depositar en destino válido; cancelación y error conservan posiciones confirmadas.
Comprobar clipping y capas de la copia visual fixed al cambiar de sección.
Estos detalles son propuestas pendientes de concretar, no implementación validada.
Actualización posterior de Ángel: personalización aplazada hasta el artista;
separación conceptual de espacio, secciones y posiciones confirmada, conservando
miembros y contenido. No es autorización de implementar ni aprobación de esquema
físico. La revisión inicial PASS no se atribuye a este delta posterior.
La revisión de diseño detectó contradicción en la propuesta intermedia de
exigir 8/8 y borrar secciones vacías. Ángel la sustituye expresamente: primera
automática, segunda por acción sin requisito de ocupación y ambas pueden quedar
vacías sin autoborrado. La falta de ocho tipos deja de bloquear la ampliación.
Revisión conceptual de este último delta: **PASS**, sin navegador ni
implementación; elimina las contradicciones anteriores. Persisten los riesgos
de concurrencia, destino eliminado durante un gesto, foco y equivalencia
táctil/teclado, y las decisiones de borrado manual. El bloqueo intermedio
queda superado y no representa una regla vigente.
Botón «Eliminar sección» confirmado por Ángel sin ubicación fijada. Revisión
conceptual del control: **PASS**, sin navegador. Propone asociarlo claramente
a su sección, identificar el destino accesible y conservar/restaurar foco
según éxito o fallo. Posteriormente Ángel confirma el borrado manual solo
si la sección está vacía y existe otra; las políticas de ocupada/última quedan
resueltas. Revisión conceptual de esta condición: **PASS**, sin navegador;
comprobar ambas condiciones atómicamente en servidor y conservar foco/contexto.
El control de eliminar cajones se actualiza por petición de Ángel: arrastre a
papelera, sin ubicación fijada. Revisión conceptual del gesto: **PASS para el
estudio**, sin navegador. Propone feedback de destino, actuar solo al soltar,
cancelación, evitar conflicto con bordes de navegación y alternativas accesibles.
Después Ángel confirma borrado de todo el contenido y aviso previo; la propuesta
anterior de conservarlo queda descartada. Documentar confirmación/cancelación;
revisión del delta destructivo: **PASS para documentar**, sin navegador;
identificar el cajón y alcance compartido, validación atómica y sin éxito anticipado. Sin implementación ni borrado real.
Ángel exige reutilizar popup común y notificación posterior para todo borrado
del alcance. Componentes y flujo referenciados arriba; revisión conceptual
**PASS**, sin implementación ni comprobación de navegador.
Ángel confirma expresamente que cualquier miembro puede eliminar cajones y su
contenido con confirmación y aprueba el cierre de la investigación el 10/12/2026.
La aprobación acepta el estudio con sus propuestas diferidas e impedimentos:
no aprueba esquema físico, diseño final ni autoriza implementación o publicación.
Auditoría final documental por **test_reviewer: PASS**, sin bloqueos de
investigación. CA-01–CA-05 con evidencia o impedimentos declarados; horario,
redondeo, diff y enlaces correctos. Investigación completada, sin plan/tasks
de producción ni cambios de aplicación.

## Cierre y tiempo estimado por tramos

Fuente: startedAt/completedAt de los turnos de este chat para046, recuperados
mediante read_thread; cierre mediante reloj UTC convertido a Europe/Madrid.
Se excluyen por completo intervalos sin conversación de 15 minutos o más,
además de pausas explícitas; intervalos menores se incluyen según la regla
acordada, sin atribuirles medición exacta del trabajo personal.

| Tramo, 10/12/2026, CET (UTC+01:00) | Inicio | Fin | Duración |
| --- | --- | --- | --- |
| Inicio de investigación | 17:13:23 | 17:14:02 | 39 s |
| Definición, decisiones, documentación y cierre | 20:04:17 | 20:47:45 | 43 min 28 s |

Pausa descontada íntegra: **17:14:02–20:04:17, 2 h 50 min 15 s**.
No se han comunicado otras pausas y no hay otro hueco entre turnos que alcance
15 minutos en estos tramos. Total estimado antes de redondear: **44 min 7 s**.
Redondeo SDD una sola vez: dos cuartos completos y resto de 14 min 7 s;
corresponde subir al siguiente cuarto. No se incluyen045 ni tareas previas.

Controles documentales: git diff --check correcto y siete enlaces relativos
existentes. P-01 conserva cinco pruebas actuales correctas; sin nuevas pruebas
de producción porque no se ha implementado. Los límites de snap, móvil,
rendimiento, migración y contraste externo permanecen declarados. Los detalles
de datos, interacción y arte pasan a la fase futura, no a pendientes de código
de este estudio. No hay autorización de commit, push ni integración.
