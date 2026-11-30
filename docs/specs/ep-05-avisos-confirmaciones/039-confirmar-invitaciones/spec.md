---
id: "039"
title: "Confirmar el resultado de las invitaciones"
status: completed
---

# 039 — Confirmar el resultado de las invitaciones

**GitHub Projects: `1.25` h estimadas.**

Inicio: 30/11/2026, 00:25 CET.
Fin: 30/11/2026, 01:43 CET.
US [#53](https://github.com/elkio-studio/UsTwo/issues/53),
épica [EP-05 #27](https://github.com/elkio-studio/UsTwo/issues/27).
Rama autorizada: feat/confirmar-invitaciones, desde dev b5e4813.
Sprint 3 es una previsión aportada, no una asignación ni estimación técnica validada.

## Problema y objetivo

El formulario vacía el usuario tras una respuesta correcta, pero no comunica
el resultado. Informar dentro de UsTwo de la invitación persistida, de una
invitación ya pendiente o del fallo, sin afirmar éxitos que no se conocen.
Reutilizar el flujo de invitaciones existente.

## Alcance incluido

- Avisos posteriores al envío de invitaciones de una estantería.
- Resultado diferenciado para invitación nueva y pendiente existente.
- Estado de envío y prevención de envíos repetidos; conservar permisos y datos.
- Presentación verde/roja, posición responsive y accesibilidad definidas abajo.
- Registrar la dirección común solicitada para todas las alertas/notificaciones
  de UsTwo, diferenciándola de la migración del resto de consumidores.

## Alcance excluido

- Rediseñar la interfaz o cambiar destinatarios, aceptación, retirada y permisos.
- Sustituir confirmaciones previas de eliminación (#54).
- Dar por migrados todos los avisos de la aplicación al cerrar #53: la extensión
  general corresponde a #55. División confirmada por Ángel; ahora solo se
  prepara y desarrolla #53, sin ejecutar #54 ni #55.
- Dependencias nuevas, servicios externos, commits, publicación o despliegue.

## Actores

- Propietario: envía invitaciones y recibe su resultado.
- Destinatario: conserva la invitación pendiente mediante el mecanismo actual.
- Usuario sin permiso: no puede invitar ni obtiene confirmación de éxito.

## Flujo principal

1. El propietario introduce el nombre de usuario y envía con botón o teclado.
2. Mientras se procesa, se muestra «Enviando…» y se bloquea otro envío.
3. Tras confirmar la persistencia, se muestra «Invitación enviada a @usuario»
   y se vacía el campo, sin cerrar automáticamente el contexto ni mover el foco.
4. El aviso aparece abajo a la derecha en escritorio y arriba en móvil.

## Flujos alternativos y errores

- Pendiente existente: «Ya hay una invitación pendiente para @usuario»;
  no crear otra ni afirmar que se envió una nueva. Presentación verde como
  confirmación del estado existente, con texto que distingue el resultado.
- Validación: conservar usuario, mostrar el error asociado al campo y comunicar
  el fallo en el aviso rojo sin duplicar innecesariamente anuncios accesibles.
  Mantener la privacidad del mensaje actual para destinatarios no invitables.
- Transporte o respuesta incierta: «No se ha podido confirmar el envío.
  Comprueba las invitaciones pendientes antes de volver a intentarlo».
  No afirmar que no se guardó ni reintentar automáticamente.
- Permiso perdido o sesión expirada: no mostrar éxito; comunicar que no pudo
  completarse la acción o que debe volver a iniciar sesión, según el resultado.
- Un resultado anterior no puede atribuirse a otro usuario o estantería ni
  reaparecer por navegar atrás, recargar o recibir una respuesta posterior.

## Reglas de negocio y casos límite

- Mantener autenticación y autorización de propietario en servidor.
- Una invitación pendiente por destinatario y estantería, incluso ante doble
  activación o solicitudes repetidas; comprobar persistencia y permisos.
- El servidor actual usa transacción, bloqueo de estantería y firstOrCreate;
  comprobar su garantía real antes de decidir si necesita cambios técnicos.
- Mostrar éxito solo a partir del resultado confirmado del servidor.
- «Cooldown» se interpreta aquí como tiempo visible del aviso, no como un
  nuevo límite de frecuencia para invitar, confirmado por Ángel.

## Dirección visual confirmada por Ángel

Esta dirección se solicita para todas las alertas/notificaciones de UsTwo:

- Confirmación, éxito y creación: borde verde oscuro o fuerte, fondo verde
  claro y texto verde con contraste suficiente.
- Borrado y fallo: borde rojo oscuro o fuerte, fondo rojo claro y texto rojo
  con contraste suficiente. El texto distingue borrado completado de fallo.
- Escritorio: abajo a la derecha, con tamaño notable.
- Móvil: arriba, con tiempo visible menor que en escritorio pero legible.
- Éxito/confirmación: 6 segundos en escritorio y 4 en móvil.
- Fallos: 10 segundos en escritorio y 8 en móvil; no permanecen indefinidamente.
- Móvil: ancho de viewport inferior a 768 px; escritorio: desde 768 px.
- Botón «Cerrar» accesible para retirar el aviso antes de que venza su tiempo.
- Pausar la cuenta atrás mientras el puntero está sobre el aviso, el foco de
  teclado está dentro; la pausa afecta solo a ese aviso. Pestaña en segundo
  plano pausa todos. Cada aviso reanuda su tiempo restante cuando cesan todas
  sus causas de pausa y tiene su propio botón de cierre.
- Avisos activos simultáneos, antiguos arriba y nuevos abajo. En escritorio,
  pila anclada abajo a la derecha: la nueva entrada desplaza las anteriores
  hacia arriba. Cada aviso inicia su temporizador independiente al aparecer.
- En móvil, pila superior que crece hacia abajo mientras hay espacio. Si
  supera la altura disponible, desplazamiento vertical para acceder a todos,
  también en escritorio; no descartar avisos para limitar la cantidad.
- La última indicación sustituye la propuesta anterior de aviso junto al
  formulario y permanencia hasta el siguiente intento.

No confundir confirmación previa con aviso posterior. Una confirmación previa
que pide una decisión no debe ejecutar la acción ni aceptarse por temporizador.
Su tratamiento pertenece a #54 y no se implementa mediante esta spec.

## Propuestas de diseño incluidas en la aprobación completa

Revisión obligatoria del subagente diseno_invitaciones: realizada en definición
y repetida tras la indicación visual de Ángel, solo por lectura, sin navegador.
Recomienda preservar tipografía e identidad existentes y propone:

- Escritorio: ancho 360–420 px, margen 24 px y texto 16 px.
- Móvil: ancho disponible con márgenes 12–16 px y respeto del área segura;
  cierre de al menos 44 × 44 px; altura adaptada al contenido sin truncarlo.
- Anunciar éxitos de forma no interruptiva y fallos como alerta, sin usar
  únicamente color; respetar movimiento reducido y contraste de texto 4.5:1.
- Mantener errores corregibles asociados al campo; el aviso no los sustituye.

Los tamaños y recomendaciones de accesibilidad de esta sección quedan aprobados
con la especificación completa. Duraciones, pausa/cierre, pila y
umbral responsive ya están aprobados en la sección anterior.

## Criterios de aceptación

- **CA-01:** Una invitación nueva confirmada muestra el aviso verde con el
  destinatario correcto; la invitación persiste y aparece en el flujo actual.
- **CA-02:** Validación, falta de permiso, sesión expirada y fallo de transporte
  no afirman éxito; comunican el resultado conocido y conservan la entrada
  cuando el formulario sigue disponible para corregir o reintentar.
- **CA-03:** Repetir una invitación pendiente informa de su existencia sin
  duplicarla; doble activación y solicitudes repetidas conservan una pendiente.
- **CA-04:** Avisos de esta historia respetan borde fuerte, fondo claro y texto
  contrastado verde/rojo y distinguen el resultado mediante texto explícito.
- **CA-05:** Escritorio muestra el aviso abajo a la derecha y móvil arriba;
  a 320 px no hay desbordamiento horizontal, truncado ni cierre inaccesible.
- **CA-06:** Se puede enviar y cerrar con teclado, con foco visible y sin robo
  de foco al aparecer; resultado anunciado y errores asociados al campo.
  Cada botón «Cerrar» retira solo su aviso sin reiniciar los tiempos de otros.
  La entrada de avisos nuevos no aparta un aviso enfocado ni relee toda la pila.
- **CA-07:** Sin interacción ni pausa, el aviso de éxito/confirmación desaparece
  tras 6 s en escritorio y 4 s en móvil; el de fallo tras 10 s y 8 s,
  respectivamente. Cooldown no impone una restricción adicional al envío.
  Por debajo de 768 px se aplica móvil; desde 768 px, escritorio. Puntero
  sobre un aviso o foco dentro pausan solo su temporizador; pestaña en segundo
  plano pausa todos. Cada reloj comienza al aparecer su aviso y solo reanuda
  el restante cuando cesan todas sus causas de pausa. Añadir otro aviso no
  reinicia ni prolonga los tiempos de los ya presentes.
- **CA-08:** Cambiar de estantería, recargar o navegar atrás no reproduce ni
  atribuye resultados antiguos; permisos y bandeja actual no sufren regresiones.
- **CA-09:** Los avisos activos se muestran simultáneamente en orden de llegada,
  antiguos arriba y nuevos abajo, sin esperar al cierre del anterior. En
  escritorio, cada entrada nueva en la base desplaza los anteriores hacia
  arriba. En móvil la pila superior crece hacia abajo mientras quepa; cuando
  excede la altura disponible se puede recorrer con desplazamiento vertical,
  también en escritorio, sin truncar contenido ni hacer cierres inaccesibles.
  El cambio de contexto descarta todos los avisos antiguos.

## Decisiones aprobadas

- Ángel autoriza crear la rama y redactar esta especificación.
- Reutilizar invitaciones actuales, distinguir nueva/pendiente/fallo y mostrar
  el estado de envío, conservando la entrada en caso de error.
- Dirección visual común verde/roja y posiciones escritorio/móvil indicadas.
- División confirmada: solo #53 en esta entrega; #54 y #55 quedan fuera.
- Duraciones 6/4 s para éxito y 10/8 s para fallo, escritorio/móvil.
- Cooldown significa tiempo visible del aviso.
- Cierre manual y pausas por puntero, foco dentro y pestaña en segundo plano.
- Umbral responsive de 768 px. La cola secuencial de la primera versión queda
  sustituida por pila simultánea, antiguos arriba/nuevos abajo.
- Ángel confirma la propuesta móvil con desplazamiento y los temporizadores
  independientes, y solicita actualizar/revisar la spec solo para #53.
- Las aprobaciones de spec/plan e implementación de la primera versión constan
  en su cierre. Ángel aprueba después el ajuste completo de la spec y solicita
  actualizar y revisar plan/tareas. Posteriormente aprueba el plan actualizado
  y solicita implementar/verificar T-06–T-10 exclusivamente para #53.

## Decisiones pendientes

- Ninguna. Ajuste completo de la spec aprobado por Ángel. #54/#55 siguen fuera.

## Validación prevista y estado de revisión

Comprobar éxito, validación, pendiente existente, doble envío, persistencia,
permisos entre estanterías, sesión expirada y resultado incierto. Verificar
escritorio/móvil, teclado, anuncio accesible, contraste, temporizador y cambios
de contexto. Derivar comandos del repositorio en planificación; sin modificar
datos locales ni ejecutar migraciones en definición.

La revisión de diseño es conceptual, no acredita comportamiento visual real.
Primera revisión spec_reviewer: BLOCKED por alcance, duración e interpretación
de cooldown. Ángel resuelve esos tres puntos. Segunda revisión: BLOCKED por
pausa/cierre, presentación de avisos consecutivos y umbral móvil/escritorio
pendientes de decisión. Ángel aprueba después la cola, el umbral de 768 px,
el botón de cierre y las pausas descritas. Tercera revisión: PASS, sin bloqueos.
Riesgos no bloqueantes: conservar foco al cerrar y avanzar la cola, pausas
simultáneas, respuestas tardías y limpieza por contexto. Tamaños y recomendaciones
de accesibilidad se sometieron a aprobación conjunta. En esa revisión seguía draft;
el PASS por sí solo no implica aprobación humana. Después Ángel aprueba la
spec completa y autoriza planificación y revisión, sin implementación.

## Cierre de la primera versión (antes del ajuste de pila)

Ángel aprueba después el plan completo y solicita implementar y verificar
exclusivamente #53. Inicio: 30/11/2026, 00:25 CET. Cierre: 30/11/2026,
01:06 CET. Tiempo transcurrido: 41 minutos, estimado sin descontar pausas;
redondeo al cuarto de hora según el proceso. Evidencias en tasks.md.

Revisión final de diseño APTO por lectura y evidencias del agente principal;
test_reviewer PASS, sin bloqueos. Backend 97 pruebas/2772 aserciones, 2 omitidas
por requerir PostgreSQL aislado; frontend 11 pruebas; build/formato/diff correctos.
Flujos reales y posiciones móvil/escritorio comprobados con SQLite sintética.
Límites no bloqueantes: lector real, pestaña efectivamente oculta en IAB y
respuesta deliberadamente lenta no ejercitados; no atribuir esas verificaciones.
Sin instalaciones, migraciones nuevas, commit ni publicación. #54/#55 fuera.

## Ajuste visual posterior solicitado por Ángel

El 30/11/2026 solicita mayor saturación porque el fondo del aviso apenas se
percibe en su captura. Se intensifican únicamente los seis tokens de los avisos:
verde fondo #86efac, borde #15803d, texto #064e3b; rojo fondo #fca5a5,
borde #b91c1c, texto #7f1d1d. Contraste texto/fondo 6.92:1 y 5.28:1;
borde/fondo 3.57:1 y 3.41:1. Revisión de diseño previa APTO. Se conservan
estructura, comportamiento, posiciones y alcance exclusivo #53.

## Ajuste definido: avisos simultáneos

Ángel solicita que se vean todos los avisos, el nuevo aparezca abajo y empuje
los anteriores hacia arriba. Esta indicación sustituye la cola secuencial
aprobada en la primera versión. Ajuste posteriormente implementado y verificado
tras aprobación del plan y solicitud expresa de Ángel.

Revisión conceptual de diseño y usabilidad realizada por diseno_invitaciones,
solo lectura. Ángel confirma el comportamiento móvil y los temporizadores
independientes de la propuesta. Definición para esta revisión:

- Tiempo independiente por aviso desde que aparece, manteniendo 6/4 s para
  éxito y 10/8 s para fallo. Puntero/foco pausan solo ese aviso; pestaña oculta
  pausa todos. Cerrar elimina únicamente el aviso elegido.
- Escritorio conserva anclaje inferior derecho; nuevos en la base, antiguos
  encima. Si exceden el espacio disponible, región con desplazamiento vertical
  en lugar de descartar avisos o permitir que salgan de la pantalla.
- Móvil conserva posición superior: antiguos arriba/nuevos abajo, creciendo
  hacia abajo mientras quepan; al llenarse, desplazamiento vertical para
  acceder a todos. No crecer por encima del borde superior de la pantalla.
- No mover el foco ni apartar automáticamente un aviso que se esté leyendo;
  anunciar únicamente el nuevo resultado, sin releer todos los anteriores.
- El desplazamiento conserva foco y legibilidad; respetar movimiento reducido
  si se incorpora una transición. No se exige una animación nueva ni se
  prescribe su duración en esta fase. Sin librerías nuevas ni cambio de alcance.

Revisión de diseño del delta: APTO por lectura, sin bloqueos. Revisión
spec_reviewer del delta: PASS, sin bloqueos. Riesgos a verificar: conservar
el aviso enfocado dentro de la región desplazable y comprobar legibilidad
y acceso al cierre de avisos que requieren desplazamiento mientras sus
temporizadores independientes transcurren. No acredita pruebas visuales.
Ángel aprueba este ajuste completo y solicita adaptar y revisar el plan y las
tareas exclusivamente para #53. En esa fase aún no autorizaba implementar;
posteriormente aprueba el plan actualizado y solicita ejecutar T-06–T-10.

## Cierre de la US #53 — 30/11/2026

Cierre vigente: 30/11/2026, 01:43 CET. Inicio original de la US conservado:
30/11/2026, 00:25 CET. Tiempo transcurrido total: 78 minutos, sin descontar
pausas, redondeado al cuarto de hora según proceso; sustituye la estimación
de la primera versión. No hay dato de tiempo efectivo.

T-06–T-10 completadas exclusivamente para #53. Auditoría test_reviewer PASS,
sin bloqueos; diseño previo/posterior APTO por lectura y evidencias del agente
principal. Node 14 pruebas correctas (8 de pila), SharedSpacesTest 6 pruebas/
255 aserciones con PHP 8.5 y SQLite en memoria, build 713 módulos, formato y
diff correctos. Pila/scroll, foco/lectura, pausas independientes, cierre por id
y descarte de respuestas retrasadas comprobados en navegador aislado.
Límites no bloqueantes: sin escucha con lector real ni ocultación efectiva en
IAB; los relojes globales y entradas ocultas se verifican con reloj controlado.
Entorno de pruebas retirado, local 8000 y Vite 5173 conservados y con HTTP 200.

Ángel confirma que el resultado se ve bien en local. Con su autorización se
crea el commit `3f40a03` — `feat: confirmar invitaciones con avisos apilados (#53)` —
y se publica `feat/confirmar-invitaciones` en origin. Después autoriza la
integración mediante avance rápido en dev y el push de dev: `dev` y
`origin/dev` quedan en `3f40a039cd5ea2fc38e7febd44407e6c18209641`.

Implementación, verificación local e integración completadas. El CI se activa
con el push a dev; su resultado queda pendiente de confirmación de Ángel.
El agente no consulta GitHub ni usa el navegador. La rama de implementación
se conserva en local y origin, pendiente de autorización para borrarla.
Sin despliegue ni cambios de #54/#55. Esta actualización documental del cierre
se prepara en docs/cierre-us53 y aún no está publicada.
