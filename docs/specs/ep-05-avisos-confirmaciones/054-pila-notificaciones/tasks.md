---
spec: "054"
status: completed
---

# Tareas — 054

**Cierre funcional: completed.** T-01 a T-08 completadas con código, controles
automáticos, revisión de diseño APTO y test_reviewer PASS tras la validación
humana global final de Ángel en móvil/escritorio. Esa aceptación resuelve el
BLOCKED histórico por falta de prueba humana que se conserva más abajo.
No afirma ejecución individual de lector, zoom, movimiento reducido ni cada
caso de la matriz. Los límites de evidencia se conservan expresamente.
Actualizados README/spec/tasks/MEMORY. Sin staging, commits, push, merge,
publicación documental ni consulta de CI; cierre Git externo pendiente.

Implementación autorizada por Ángel. Único agente escritor: principal.
Revisores de solo lectura.
Orden de dependencias: T-01 → T-02 → T-03 → T-04 → T-05 → T-06 → T-07 → T-08.
Ángel aprueba plan/tareas y solicita implementación el 16/12/2026, sin commits,
push ni merge. Delta móvil incorporado por indicación posterior: sin botones
visibles en tacto, toque fuera pliega y la apertura táctil consume cooldown.
Pruebas de navegador reservadas a Ángel; el agente no vuelve a abrirlo/manejarlo.

- [x] **T-01 — Confirmar integración y preparar regresiones del contrato**
  - Criterios: CA-01, CA-07, CA-08, CA-12.
  - Revisar hosts, retorno de foco, consumidores de tokens y pruebas actuales;
    reemplazar pruebas que exigen descarte móvil por retención. Mantener pruebas
    del motor con avisos simultáneos: su política individual no cambia.
  - Evidencia esperada: casos Node para IDs/fuentes, 0/1/2/3/20, orden y retención,
    kind/tone, duración y no reinicio. Sin nuevos paquetes ni contratos backend.

- [x] **T-02 — Componer pila responsive y controles de expansión**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-10.
  - Adaptar NoticeStackSurface y NoticeCard: uno completo y hasta dos fragmentos,
    dos distinguibles si hay dos, contador total, lista ordenada por viewport,
    hover escritorio y toque móvil. Retirar slice/descarte móvil y utilidad
    obsoleta. Mantener portal, cabecera/áreas seguras y host de diálogo.
  - Evidencia esperada: estados y orden en ambos tamaños/hosts; cierre no
    propaga apertura ni plegado, ningún aviso perdido por límite visual.

- [x] **T-03 — Integrar pausas y ciclo de vida por identidad**
  - Criterios: CA-07, CA-08, CA-12.
  - Aplicar motivos de grupo, apertura explícita y cobertura con API existente;
    atender entradas nuevas, desmontaje y cambio de host sin liberar otras
    causas. Conservar proporción resize, limpieza por contexto y relojes.
  - Evidencia esperada: pruebas con reloj controlado de causas solapadas,
    cobertura/reanudación, error/éxito rojo, cierre arbitrario y contexto;
    recorrido de integración que confirme consumo solo sin pausas.

- [x] **T-04 — Completar teclado, foco, anuncios y ancla de lectura**
  - Criterios: CA-02, CA-03, CA-05, CA-07, CA-09, CA-10.
  - Implementar Enter/Espacio/Escape local, retorno sin reapertura accidental,
    transición a uno/cero, coordinación con closeNotice/focusNoticeReturn,
    ocultación de controles cubiertos y anuncios únicos keyed. Actualizar
    useNoticeReading para ambos órdenes y cambios durante lectura.
  - Evidencia esperada: teclado y lector de pantalla con aviso cubierto,
    3→2→1→0, Escape modal, llegada/cierre al leer desplazado y cierre del propio
    aviso ancla con alternativa estable de lectura; foco visible y
    sin desplazamiento indebido al fondo o a otra tarjeta.

- [x] **T-05 — Aplicar capas de color, transiciones y límites de lista**
  - Criterios: CA-01, CA-04, CA-06, CA-09, CA-11.
  - Ajustar módulos CSS con base marrón y sobrecapa verde/roja alfa 25–45 %,
    texto opaco, tokens específicos si necesarios y sin !important. Transición
    reversible 150–250 ms, inmediata con movimiento reducido; altura utilizable,
    scroll y control de plegado alcanzable, objetivos 44 × 44 px.
  - Evidencia esperada: inspección de capas y medidas de contraste por tono/host;
    capturas 320/390/767/768/1280 px y zoom 200 %, 20 mensajes largos,
    movimiento normal/reducido y confirmaciones sin regresión visual.

- [x] **T-06 — Ejecutar verificaciones y recopilar evidencias por criterio**
  - Criterios: CA-01 a CA-12.
  - Ejecutar Node, build y diff check indicados en plan; recorridos de puntero,
    tacto, teclado, lector, navegación y diálogo según matriz. Registrar medios
    reales y distinguir validación humana de observación del agente.
  - Evidencia esperada: resultado por criterio, fallos y limitaciones explícitos;
    sin declarar PASS visual por build, código o vídeo no observado.

- [x] **T-07 — Revisar diseño final y verificar con el flujo SDD**
  - Criterios: CA-01 a CA-12.
  - Reutilizar revisor de diseño en solo lectura y aplicar ustwo-verify con
    test_reviewer; Impeccable solo como crítica/auditoría, sin reparaciones
    automáticas. Principal corrige dentro de alcance y repite controles afectados.
  - Evidencia esperada: dictámenes y trazabilidad CA/prueba/evidencia, sin
    bloqueos abiertos ni certificación de medios no comprobados.

- [x] **T-08 — Actualizar documentación existente y registrar cierre**
  - Criterios: CA-12; evidencias de CA-01 a CA-11.
  - Tras implementación/verificación autorizadas, actualizar README, spec,
    tareas y MEMORY con estado real, tramos/pausas y pendientes externos.
    No cambiar 041 ni generar documentación duplicada.
  - Evidencia esperada: diff documental coherente; Git/publicación/CI humano
    identificados por separado, sin ejecutarlos mediante esta tarea.

## Evidencias de implementación y verificación — historial y límites

**Actualización de validación humana final:** Ángel confirma expresamente
«Lo he probado en móvil y escritorio y funciona bien» sobre el resultado final,
tras eliminar completamente los botones. Solicita completar revisión final,
sin commits, push ni merge. Es aceptación humana global en ambos dispositivos,
no un informe de cada caso del checklist ni evidencia de observación del agente.
Diseño/usabilidad final: APTO por lectura y confirmación humana global, sin
bloqueos deterministas. Auditoría test_reviewer PASS, sin bloqueos de cierre
funcional; sustituye el BLOCKED histórico documentado debajo. Pruebas60/60 y build anteriores vigentes:
no cambió código desde su ejecución; diff check documental repetido.

Delta final por petición explícita de Ángel: eliminados los botones de mostrar
y plegar en ambos viewports, también los ocultos. Retirados JSX, CSS, textos,
refs y relación ARIA que solo usaban. La región conserva teclado con foco
visible, nombre accesible de cantidad/estado e instrucciones; Intro/Espacio
solo alternan en la propia región, Escape pliega sin activar el diálogo.
T-02/T-04/T-05 se interpretan con ese delta, sustituyendo sus referencias a
control de grupo por región. Revisión previa de diseño APTO por lectura.
60/60 pruebas Node, build y diff check correctos tras el cambio. Sin navegador.
Diseño posterior APTO por lectura, sin bloqueos deterministas nuevos.
test_reviewer conserva BLOCKED solo por evidencias manuales heredadas;
no identifica un fallo nuevo de la retirada de botones. No se cierran tareas.

16/12/2026: T-02 a T-05 implementadas; casillas pendientes hasta completar sus
evidencias interactivas. T-06/T-07 en verificación y T-08 con documentación
actualizada, sin cierre funcional. Ninguna prueba manual final se atribuye al agente.

- `node --test tests/Frontend/*.test.js`: 60 pruebas, 60 PASS, 0 fallos.
  Incluye retención/orden, fuentes con IDs coincidentes, pausas acumuladas,
  tiempos nominales, apertura táctil móvil que consume cooldown y plegado que
  conserva el restante de cubiertos. Son pruebas puras, no pruebas DOM.
- `npm.cmd run build`: correcto tras el delta móvil y ajuste final de geometría.
- `git diff --check`: correcto. Formato mediante Prettier instalado en la
  extensión VS Code, sin instalar dependencias. Sin cambios en .env ni backend.
- Impeccable `context --target ...NoticeStackSurface.jsx`: ejecutado; se usa
  el contexto real aprobado de UsTwo, sin crear PRODUCT/DESIGN ni activar hooks.
  `detect --json` sobre JSX/CSS de tarjetas y superficie: `[]`, sin hallazgos
  mecánicos. Auditoría/crítica de referencias locales de solo lectura.
- Navegador antes de que Ángel se reservara las pruebas: fixture aislada sin
  cuentas/backend, escritorio con tres/hover/salida y móvil390×844 con dos,
  tres, expansión, Escape y cierre3→2; sin errores/warnings de consola. Estas
  observaciones preceden al delta final móvil y no lo certifican. Servidor
  temporal de la fixture detenido; build final de la aplicación disponible.
- Revisión de diseño por lectura: primer resultado BLOCKED por foco ante
  nueva llegada/hover con foco previo; corregidos con focusHold. Medición por
  expansión/viewport y foco2→1 también corregidos. Revisión posterior APTO
  por lectura, sin bloqueos deterministas; conserva pendientes manuales.

La tabla siguiente conserva las limitaciones de cobertura específica, incluso
con la aceptación humana global de móvil/escritorio. No atribuye mediciones
ni recorridos que Ángel no haya detallado.

| Criterios | Evidencia técnica y alcance de validación humana |
| --- | --- |
| CA-01/CA-04 | Node orden/retención/cantidades; código responsive y cruces44px. Ángel valida globalmente móvil/escritorio; no detalla tamaños320/767/768/1280. |
| CA-02/CA-03/CA-05 | Código y revisión de foco/hover/toque fuera/teclado, sin botones de grupo. Validación humana global del resultado; no se atribuyen recorridos individuales de Escape modal y 3→2→1→0. |
| CA-06 | Dos capas CSS, alfa0.35 y texto opaco; contraste aritmético9.56:1/10.29:1. Aceptación visual humana global; no hay medición de capturas por host. |
| CA-07/CA-08 | Node comprueba kind/tone/duraciones/pausas/cooldown móvil; anuncios estables revisados por código. Sin evidencia específica de lector/foco virtual. |
| CA-09/CA-10 | Ancla/scroll/portal revisados por código y aceptación humana global; no consta prueba específica20 mensajes/zoom200%/cierre de ancla o recorrido modal. |
| CA-11 | Transiciones200ms y movimiento reducido inmediato por CSS; aceptación humana global, sin prueba específica de preferencia reducida. |
| CA-12 | Pruebas existentes de feedback/contexto y diff acotado; aceptación humana global sin afirmar recorrido individual de navegación/historial. |

Ángel se reserva expresamente navegador y prueba manual. No se consultó CI.
Auditoría final test_reviewer: BLOCKED por evidencias manuales reservadas a
Ángel y tareas cuya aceptación depende de ellas. No identifica un bloqueo
determinista nuevo de código. Señaló MEMORY desactualizada durante la revisión;
el addendum confirma ese bloqueo documental resuelto. Se mantienen pendientes
de integración/lector/foco/scroll/responsive y navegación. No marcar spec/tareas
completed sin la evidencia restante.
