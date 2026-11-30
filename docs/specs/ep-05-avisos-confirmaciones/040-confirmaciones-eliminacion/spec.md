---
id: "040"
title: "Sustituir confirmaciones nativas de eliminación"
status: completed
---

# 040 — Sustituir confirmaciones nativas de eliminación

**GitHub Projects: `1` h estimadas.**

Inicio: 30/11/2026, 10:42 CET.
Fin: 30/11/2026, 11:45 CET.
US [#54](https://github.com/elkio-studio/UsTwo/issues/54),
épica [EP-05 #27](https://github.com/elkio-studio/UsTwo/issues/27).
Rama: feat/confirmaciones-eliminacion, desde dev bc54011.
Sprint 3 es una previsión aportada, no una asignación ni estimación técnica validada.
Referencia: [avisos de invitaciones 039](../039-confirmar-invitaciones/spec.md).

## Problema y objetivo

Hay cuatro window.confirm para borrar estanterías, salir de ellas o retirar
acceso. Su aspecto depende del navegador y no identifica siempre la estantería.
Sustituirlos por una confirmación propia que identifique la acción y su destino,
permita cancelar sin modificar datos y comunique el resultado conocido,
conservando autorización y reglas existentes.

## Alcance incluido

| Flujo | Ubicación actual | Identificación necesaria |
|---|---|---|
| Borrar estantería | ShelfManagementMenu | Nombre de la estantería y consecuencias |
| Salir de estantería | ShelfManagementMenu | Nombre de la estantería |
| Salir de estantería | AccountShelves | Nombre de la estantería seleccionada |
| Retirar acceso | ShelfMembers | @usuario y estantería de la que se retira |

Salida y retirada de acceso son operaciones de pertenencia, no borrados de
contenido. Ángel aprueba incluir estos cuatro flujos para sustituir las
confirmaciones nativas actuales, sin ampliar a otros borrados.

## Alcance excluido

- Cambiar permisos, autenticación, validaciones o cascadas de borrado.
- Retirar invitaciones pendientes: actualmente no usa confirmación nativa.
- Rediseñar confirmaciones propias de películas/series, lecturas, sitios/listas
  y deseos/listas; conservar sus pasos y protecciones existentes.
- Ejecutar #55 o migrar todos los avisos de la aplicación a un sistema global.
- Dependencias nuevas, esquema, despliegue, commits o publicación en esta fase.

## Actores

- Propietario: puede borrar su estantería y retirar accesos permitidos.
- Miembro invitado: puede abandonar una estantería desde las ubicaciones actuales.
- Usuario sin permiso: no adquiere capacidad nueva por abrir o manipular el diálogo.

## Flujo principal

1. Activar una de las acciones incluidas abre un diálogo propio, sin petición
   de borrado ni cambios de datos al abrirlo.
2. Mostrar título con acción y nombre/@usuario y explicar consecuencias reales.
3. Foco inicial en Cancelar; mantener recorrido de teclado dentro del diálogo.
4. Cancelar o Escape antes de confirmar cierra y devuelve foco al disparador
   visible, sin enviar la operación.
5. Confirmar con verbo explícito envía una única operación sobre el destino
   mostrado. Mostrar progreso y evitar activaciones repetidas. Durante el envío,
   Confirmar y Cancelar están bloqueados y Escape no cierra ni confirma.
6. Resultado confirmado: cerrar el popup modal, actualizar/navegar como el flujo
   actual y mostrar una notificación independiente abajo a la derecha en
   escritorio (arriba en móvil). El aviso posterior aparece con el popup ya
   cerrado y solo tras obtener un resultado fiable del servidor.
7. Si desaparece el disparador, situar foco en un destino lógico visible de la
   vista resultante, sin buscar controles ocultos dentro de details cerrados.

## Errores y casos límite

- Error conocido de validación, permisos o servidor: no afirmar éxito, mantener
  contexto y explicar el fallo con recuperación posible; no cambiar permisos.
- Transporte o respuesta incierta: no afirmar que se borró ni que se canceló;
  indicar que no pudo confirmarse el resultado y comprobar el estado antes de
  repetir. No reintentar automáticamente.
- Sesión expirada: comunicar la necesidad de acceso sin éxito falso.
- Cambiar de estantería o navegar fuera invalida el contexto del diálogo;
  una respuesta antigua no puede eliminar ni presentar resultado de otro destino.
- El clic sobre el fondo no confirma, borra ni cierra el diálogo.
- Durante envío: bloquear confirmar y cancelar/Escape hasta recibir
  resultado; no presentar cerrar el diálogo como garantía de cancelar en servidor.
  Al finalizar con error, retirar el estado de progreso y permitir cancelar
  o recuperar el flujo sin ejecutar una repetición automática.
- El aviso posterior debe sobrevivir a la navegación legítima de esa operación,
  sin reaparecer por recarga o historial. No modificar el descarte por contexto
  de los avisos de invitación de #53 para resolverlo de forma accidental.

## Reglas conservadas y consecuencias

- Borrar estantería sigue exigiendo propietario y confirmed aceptado. Su cascada
  actual afecta a pertenencias/invitaciones y a las colecciones de películas,
  series, lecturas, sitios/listas y deseos/listas, con sus datos relacionados.
  El texto previo debe informar de contenido compartido eliminado; no limitarse
  al aviso actual que menciona solo películas y valoraciones.
- Retirar acceso sigue reservado al propietario y no permite retirar al propio
  propietario. No elimina la cuenta ni el contenido de la estantería.
- Salir conserva prohibición para propietario y elimina la pertenencia del
  miembro; requerirá otra invitación para regresar. No borra contenido compartido.
- Mantener rutas, destinos de navegación y permisos actuales. Si comunicar
  resultados exige un contrato técnico nuevo, presentarlo antes de depender de él.

## Dirección visual y accesibilidad aprobada

Durante la implementación, Ángel confirma que los avisos de #53 y #54 deben
compartir una única pila visual: cada aviso nuevo aparece debajo y desplaza los
anteriores hacia arriba, sin superposición. Se conservan los relojes y el
descarte por contexto de cada flujo. Los errores del popup siguen en su capa
modal. Este ajuste está limitado a #53/#54 y no amplía la entrega a #55.

Ángel solicita sustituir el texto visible «Cerrar» por una cruz en las
notificaciones. Botón sin marco visible, área mínima 44 × 44 px, nombre
accesible «Cerrar notificación» y foco visible. Aplicar al renderer compartido,
incluidos errores modales, conservando el comportamiento de cierre y foco.

Revisión de diseño/usabilidad por diseno_invitaciones, solo lectura del código:
recomienda diálogo modal propio consistente con los diálogos ya existentes,
acción destructiva roja, foco inicial seguro y retorno de foco verificable.
No acredita observación visual propia ni sustituye aprobación de producto.

Ángel aprueba diálogo rojo para los cuatro flujos: fondo rojo claro saturado,
borde rojo fuerte y texto rojo oscuro contrastado, siguiendo la variante roja
de #039. Esta elección sustituye la alternativa de superficie habitual propuesta
por el revisor; Cancelar conserva identificación clara frente a la acción.

- Sin temporizador en la confirmación previa; no confirmar ni cerrar por tiempo.
- Botones Cancelar y acción concreta: Borrar estantería, Salir o Retirar acceso.
- Título y descripción accesibles, foco visible, Enter no ejecuta borrado
  automáticamente al abrir y Escape no confirma. Sin trampas de teclado.
- Móvil desde 320 px: texto multilínea, acciones/cierre accesibles sin desbordar,
  área segura y contenido desplazable si no cabe. Movimiento reducido respetado.
- Resultado/error expresado en texto, no solo color; contraste de texto >=4.5:1.
- Avisos posteriores rojos para borrado, salida, retirada de acceso y fallos,
  con texto explícito que distingue resultado confirmado, error e incertidumbre.
  Usar el patrón aprobado en #039: escritorio abajo/derecha, móvil arriba,
  umbral 768 px, pila con antiguos arriba/nuevos abajo, cierre y temporizadores
  independientes, pausas por aviso y global por pestaña oculta. Aplicar la
  duración según resultado de #039: éxito 6 s escritorio/4 s móvil y fallo
  10 s escritorio/8 s móvil, sin temporizar el diálogo ni derivar tiempo del color.
  El éxito se anuncia de forma no interruptiva y el fallo como alerta: compartir
  color rojo no debe convertir un resultado correcto en un error semántico.
  Conservar el resultado de esta operación al navegar a su destino legítimo,
  sin reproducirlo por recarga/historial ni alterar invitaciones u otros avisos.
  Esta reutilización queda limitada a #54 y no da por ejecutada #55.

## Criterios de aceptación

- **CA-01:** Cada acción incluida identifica su destino mediante nombre y, para
  retirada de acceso, @usuario; explica su consecuencia sin confundir salir,
  borrar contenido o eliminar una cuenta.
- **CA-02:** Abrir/cancelar/Escape antes del envío no generan petición de cambio
  ni alteran datos. Confirmar actúa una sola vez sobre el destino mostrado,
  sin doble envío mientras se procesa. Confirmar/Cancelar quedan bloqueados
  durante envío, Escape no cierra y el fondo nunca confirma ni cierra. Al
  recibir error se recuperan las acciones sin repetir automáticamente la petición.
- **CA-03:** Resultado confirmado muestra aviso propio explícito; fallos y
  respuestas inciertas no afirman éxito ni cancelación garantizada. El aviso
  se ve tras la navegación de la operación sin reproducirse por historial.
  Se presenta en rojo con el patrón y posiciones de #039, éxito 6/4 s y fallo 10/8 s;
  cada resultado conserva su significado accesible aunque comparta color.
- **CA-04:** Foco inicial en Cancelar, recorrido contenido, cierre sin pérdida
  de foco y destino visible si el disparador desaparece; usable con teclado
  y a 320 px, con descripción y mensajes accesibles.
- **CA-05:** Autorización y cascadas conservadas: miembro/ajeno no borran una
  estantería ni retiran accesos sin permiso; propietario no sale ni se retira
  a sí mismo. Cancelar no modifica persistencia, confirmar conserva el flujo actual.
- **CA-06:** No quedan window.confirm en los flujos finalmente aprobados; los
  flujos excluidos y los avisos de invitaciones conservan su comportamiento.

## Decisiones aprobadas

- Necesidad, cuatro criterios de la US y exclusión de cambios de autorización.
- Rama y preparación de spec autorizadas; no implementación todavía.
- Ángel aprueba los cuatro flujos del inventario y las exclusiones indicadas.
- Diálogo rojo y avisos posteriores con el patrón de #039, visibles tras la
  navegación legítima; reutilización exclusiva de #54 sin migración global #55.
- Cancelar/Escape antes de enviar; durante envío bloqueados, fondo no cierra.
- Ángel aclara que la confirmación es un popup y que, tras confirmar y cerrar,
  aparece la notificación abajo a la derecha. Se conserva la adaptación móvil
  aprobada; es aclaración funcional, no aprobación de contratos técnicos.
- Tras revisión PASS, Ángel aprueba expresamente la spec 040 completa y solicita
  preparar/revisar plan y tareas de #54, sin implementar todavía.
- Ángel valida navegador y CI; el agente realiza código/controles autorizados,
  no usa navegador ni consulta CI. Conservar servidores y datos locales.

## Decisiones pendientes

- Ninguna decisión funcional pendiente. Los contratos técnicos necesarios para
  avisar después de navegar se presentarán en planificación antes de implementarlos.

## Validación prevista y revisión

Inventario y revisión conceptual completados por lectura. Revisar persistencia,
permisos, cancelación sin solicitud, envío único, error/resultado incierto y
contexto cambiado, además de teclado/foco, móvil y avisos tras navegación.
Pruebas automáticas derivadas del repositorio en planificación; usar SQLite
aislada y no tocar datos locales. Ángel aporta validación visual y de CI.
Primera revisión spec_reviewer: BLOCKED por alcance, dirección visual, interacción
durante envío y presentación posterior aún pendientes de decisión. Riesgos no
bloqueantes: recuperación si una solicitud no responde, retorno de foco en
details/disparadores eliminados y texto que refleje la cascada real.
Ángel aprueba después la propuesta que resuelve esos puntos. Segunda revisión
spec_reviewer: PASS, sin bloqueos. Revisión conceptual del delta de diseño:
APTO por lectura, sin contradicciones. Persisten los riesgos no bloqueantes
indicados y el contrato de resultado tras navegación se define en planificación.
Ángel aprueba después esta versión completa y autoriza planificación y revisión.
La aprobación no autoriza implementar ni hacer commits/publicación.

## Cierre de la US #54 — 30/11/2026

Implementación y verificación de T-01–T-06 completadas exclusivamente para #54.
Ángel confirma expresamente que todo funciona bien en local, móvil y teclado,
y solicita cerrar la spec y trasladar su documentación a documentation.
Auditoría final test_reviewer PASS, sin bloqueos; diseño previo/posterior APTO
por lectura. La validación humana es global: no se atribuye al agente uso del
navegador ni ejecución individual de escenarios que Ángel no ha detallado.

Inicio 10:42 CET y fin 11:45 CET del mismo día: 63 minutos transcurridos,
sin descontar pausas. Se aplica el redondeo del proceso: cuatro cuartos completos
y tres minutos restantes, que se redondean hacia abajo. No hay dato de tiempo
efectivo; el valor para GitHub Projects del encabezado es estimado.

Node: 25 pruebas correctas; SharedSpacesTest: 10 pruebas/340 aserciones;
suite PHP: 101 pruebas/2857 aserciones, dos omitidas por requerir PostgreSQL.
PHP 8.5 con SQLite exclusivamente en memoria. Build 718 módulos, formato y
diff correctos. Sin cambios de permisos, datos reales ni dependencias.
Se conservan popup rojo, secuencia cierre → aviso, pila visual #53/#54 con
orden global de llegada y cruz de cierre accesible. Retirar invitaciones
pendientes continúa fuera de alcance por decisión expresa de Ángel.

Cierre funcional y documental; código aún sin commit ni integración en dev.
La solicitud de cierre autoriza el commit/push de estos artefactos en
documentation según el acuerdo permanente. Commit/publicación de código,
integración, CI y borrado de ramas siguen pendientes de sus autorizaciones
y comprobaciones. No se ha consultado CI ni realizado despliegue.
