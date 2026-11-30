---
spec: "040"
status: completed
---

# Tareas — 040

Plan completo aprobado por Ángel e implementación de #54 autorizada.
Revisión previa de diseño APTO por lectura; navegador y CI a cargo de Ángel.

- [x] **T-01 — Fijar decisiones técnicas y matriz de regresión**
  - Criterios: CA-01, CA-03, CA-05, CA-06.
  - Comprobar la aprobación registrada de contrato flash/host, extracción de pila
    y diálogo con errores en capa modal/401 acotado. Inventariar las cuatro entradas y sus
    contratos actuales, sin añadir confirmación a operaciones excluidas.
  - Evidencia esperada: decisión humana registrada, plan revisado sin bloqueos
    y rutas/permisos/consecuencias trazados antes de modificar código.

- [x] **T-02 — Compartir la pila sin alterar invitaciones (ajuste aprobado implementado)**
  - Criterios: CA-03, CA-04, CA-06.
  - Extraer render/reloj existente, añadir tono independiente de kind y target
    de portal opcional; conservar hook/contexto y semántica de #53.
  - Evidencia esperada: pruebas Node de relojes/pausas/pila y éxito rojo 6/4 frente
    a fallo rojo 10/8, imports correctos, sin aliases o componentes sin consumidor.
  - Ajuste implementado: NoticeStackProvider local en JournalLayout y
    helper puro de registros por origen/id/orden global de llegada. Reunir la
    presentación de #53/#54, conservando sus pilas y errores modales separados.
  - Verificación adicional CA-03/CA-06: llegadas intercaladas A1/B1/A2 con ids
    locales coincidentes; actualizar/eliminar un origen conserva orden, avisos,
    temporizadores y cierres del otro. Pruebas Node del helper, regresión de
    relojes, build y revisión de diseño; comprobar anuncios/foco sin duplicación.

- [x] **T-03 — Implementar diálogo y coordinación de los cuatro flujos**
  - Criterios: CA-01, CA-02, CA-04, CA-06.
  - Diseño previo; componente/hook acotados, intent por id, Cancelar/Escape,
    bloqueo durante envío, foco y recuperación comprobada, sin cierre por fondo.
    Integrar borrar/salir en menú, salir en cuenta y retirar acceso.
  - Evidencia esperada: cuatro window.confirm retirados, pruebas de cancelación
    sin petición/envío único/error/callback obsoleto y checklist de teclado/foco,
    incluido cerrar un aviso de error conservando el foco dentro del diálogo.

- [x] **T-04 — Comunicar resultado autoritativo tras navegación**
  - Criterios: CA-02, CA-03, CA-05, CA-06.
  - Flash del servidor/host de destino según contrato aprobado; preservar rutas,
    permisos, confirmed y from_account. Tratar no cambio y errores sin éxito
    falso; errores del diálogo visibles en su propia capa y sesión acotada.
  - Evidencia esperada: PHPUnit en memoria de las tres operaciones, permisos,
    no éxito en error, flash efímero, destinos y ausencia de regresión de #53.
    Checklist de Ángel: popup cerrado antes de mostrar la notificación
    independiente abajo/derecha en escritorio y arriba en móvil.

- [x] **T-05 — Verificar flujo, accesibilidad y compatibilidad**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06.
  - Node, PHP seguros, build/formato/diff; revisión de diseño posterior por lectura.
    Entregar checklist a Ángel para móvil/teclado/top layer, cancelar/confirmar,
    error/incertidumbre, navegación/foco e invitaciones conservadas.
  - Evidencia esperada: matriz por criterio, resultados reales y límites; registrar
    su validación manual sin atribuir navegador/CI al agente ni equiparar build a UX.

- [x] **T-06 — Actualizar documentación y auditar cierre de #54**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06.
  - README y evidencias existentes; ustwo-verify/test_reviewer. Cerrar solo con
    evidencia suficiente, fechas/horas desde 10:42 CET y cálculo según proceso.
    Documentación a documentation al cierre según autorización permanente.
  - Evidencia esperada: auditoría PASS, validación humana registrada y pendientes
    externos precisos; sin #55 ni commit/push de código/integración no autorizados.

## Evidencia de implementación y controles locales

30/11/2026, 11:12 CET. Sin fin de US: queda validación humana.

- T-01: cuatro entradas inventariadas y contratos conservados. Spec/plan
  aprobados expresamente; diseño previo APTO. No se amplía a #55.
- T-02: NoticeStack y noticeStack comparten presentación/relojes; useNoticeStack
  conserva el descarte por contexto/historial de invitaciones. Tono separado de
  kind y target de portal explícito. Sin dependencias añadidas.
- T-03: ShelfActionDialog y useShelfActionConfirmation integrados en menú,
  miembros y cuenta. Gate síncrono evita doble envío/cancelación durante petición
  y descarta callbacks obsoletos. Scope e historial limpian el estado visible.
  Foco inicial Cancelar; alternativa dentro del diálogo si está deshabilitado.
- T-04: tres operaciones emiten shelfActionResult solo tras ejecutar el cambio;
  id UUID, etiquetas del servidor y already_absent sin nombres ajenos. Host
  específico en JournalLayout espera al cierre real antes de avisar/enfocar el
  título. 401 acotado a los DELETE aprobados. Sin cambios de autorización,
  cascadas, confirmed, from_account ni retirada de invitaciones.
- `node --test tests/Frontend/*.test.js`: 22 correctas. Incluye las ocho pruebas
  anteriores de pila, éxito rojo 6/4 frente a error rojo 10/8, contrato, gate,
  cancelación/envío único/reintento/contexto obsoleto y alternativas de foco
  simuladas. Las simulaciones no prueban el foco nativo del navegador.
- PHP 8.5.12 ya instalado, con extension_dir corregido solo en el proceso y
  pdo_sqlite. Sin configuración cacheada; APP_ENV=testing, DB_CONNECTION=sqlite,
  DB_DATABASE=:memory:, DB_URL vacío. `vendor/bin/phpunit --filter SharedSpacesTest
  --testdox`: 10 pruebas/340 aserciones correctas. `vendor/bin/phpunit`: 101
  pruebas/2857 aserciones, 2 omitidas que requieren PostgreSQL; ninguna fallida.
  Datos reales, .env y servidores locales conservados.
- `npm.cmd run build`: correcto, 718 módulos. No equivale a validación visual.
- `git diff --check`: correcto. Sin window.confirm en las cuatro entradas ni
  !important en CSS nuevo. Artefactos de build ignorados, índice vacío.
- Diseño posterior: APTO por lectura tras corregir estado visible al cambiar
  scope y alternativa de foco dentro del diálogo durante procesamiento.
- Auditoría final test_reviewer: BLOCKED. Además de la comprobación manual,
  identifica descarte de #54 en navegación con estado preservado y superposición
  de las pilas de #53/#54. Se vuelve a implementación: host de #54 limpia ahora
  en cada navegación nativa antes de consumir el resultado nuevo; #53 conserva
  su política anterior. La superposición requiere ajustar el plan aprobado:
  Ángel aprueba una pila visual compartida solo para #53/#54, con aviso nuevo
  debajo de los anteriores y manteniendo los contextos/relojes independientes.
  La auditoría de cierre deberá repetirse tras resolver estos pendientes.
- Tras reparar el descarte: Node 22/22, build 718 y diff correctos; formato
  corregido con Prettier. Diseño revisa clearOnNavigate por lectura sin hallar
  otro bloqueo; no emite APTO global mientras quede la superposición. La
  comprobación real del orden de navegación permanece en el checklist de Ángel.
- Ajuste de pila visual aprobado por Ángel, plan revisado PASS y diseño previo
  APTO. NoticeStackProvider local combina únicamente registros de presentación
  por origen/id/orden estable; conserva stacks y callbacks propios. Una región
  del documento para #53/#54; los errores con target dialog no se registran.
  Pruebas nuevas comprueban A1/B1/A2, ids locales coincidentes, actualización
  estable, cierre dirigido y retirada de un origen sin alterar reloj/pausa del
  otro. Una secuencia privada de llegada, sin almacenar avisos/relojes comunes,
  conserva el orden incluso al agrupar publicaciones de React; prueba específica
  A1/B1/A2 publicada por lotes. Node 25/25, build 718, formato y diff correctos
  tras el ajuste; PHP no cambia.
- Diseño posterior de pila compartida APTO por lectura: identidad, cierres,
  pausas, scroll/lectura y anunciadores estables; portal modal separado.
  Segunda auditoría test_reviewer: sin defectos técnicos bloqueantes por lectura;
  cierre BLOCKED únicamente por validación humana pendiente en T-05/T-06.
  Último ajuste de llegada ratificado por diseño APTO y test_reviewer:
  sin nuevos bloqueos técnicos; el BLOCKED sigue limitado a validación manual
  y cierre documental. Cifras definitivas registradas arriba: Node 25/25.
- Ajuste visual solicitado después: «Cerrar» sustituido por cruz SVG decorativa,
  botón accesible de mínimo 44 × 44 px sin marco y con foco visible. Sin cambios
  de callbacks, relojes o lógica. Build, Prettier y diff correctos; diseño APTO
  y auditoría sin bloqueos técnicos por lectura. Comprobación visual de Ángel
  pendiente, junto al resto de T-05/T-06.

## Trazabilidad y guía de validación manual entregada

| Criterio | Evidencia local | Guía de revisión humana |
|---|---|---|
| CA-01 | Título/consecuencias por acción y destino capturado por id | Legibilidad de nombre largo y @usuario, escritorio y 320 px |
| CA-02 | Gate, PHPUnit de mutaciones/destinos, confirmed y miembros ausentes | Abrir/cancelar/Escape sin cambios; doble clic y bloqueo con red lenta |
| CA-03 | Flash efímero, mensajes/contrato, reloj semántico y portal modal | Popup cerrado antes del aviso; error de red/401/419/403/404/500 sin éxito falso |
| CA-04 | dialog/showModal, foco comprobado y alternativas; diseño APTO por lectura | Tab/Shift+Tab, Escape, foco inicial/retorno, cerrar error durante reintento |
| CA-05 | PHPUnit de propietario/miembro/ajeno, salida y cascadas existentes | Accesos en dos cuentas cuando aplique |
| CA-06 | Cuatro confirm retirados; pruebas anteriores #53 conservadas | Invitaciones, avisos/pila, navegación Atrás/Adelante y recarga sin repetición |

Guía entregada a Ángel. Al cierre confirma globalmente que todo funciona bien
en local, móvil y teclado; no se registra una ejecución individual de cada
escenario de esta guía ni se atribuye al agente esa comprobación.

- Cruz de cierre visible en avisos verdes/rojos y errores modales, accesible
  con teclado y táctil; se conserva la devolución de foco.

- Probar borrar estantería de prueba, salir desde menú y desde Mi cuenta,
  retirar acceso: destino y consecuencias correctos; cancelar no modifica.
- Recorrer con teclado: Cancelar inicial, Tab/Shift+Tab contenido,
  Escape cancela antes del envío; fondo no cierra. Durante petición, no doble
  envío ni cancelación; error permite reintento explícito.
- Confirmar secuencia popup → cierre → aviso independiente rojo en destino,
  abajo/derecha en escritorio y arriba en móvil; éxito 6/4 s, fallo 10/8 s.
- En error, aviso visible dentro de capa modal y foco dentro al cerrarlo,
  incluso si se reintenta mientras el aviso anterior sigue visible.
- Comprobar 320 px, nombres largos, scroll, pausas y cierre por teclado;
  cambiar de estantería/historial descarta contexto anterior sin callbacks tardíos.
- Atrás/Adelante/recarga no repiten resultado; invitaciones conservan su
  comportamiento, pila y errores. Revisar permisos con cuentas de prueba.
- Retirar acceso e invitar antes de caducar el aviso: una sola pila, orden
  global de llegada (nuevo debajo), cierres y temporizadores independientes;
  cambiar contexto de invitación no retira ni reinicia los avisos del otro flujo.

El agente no ha abierto navegador ni consultado CI. Sin respuesta de red, el
procesamiento sigue bloqueado según la decisión aprobada; no se añadió timeout.

## Resultado final de cierre

30/11/2026, 11:45 CET: Ángel confirma funcionamiento correcto en local, móvil y
teclado y solicita el cierre. test_reviewer PASS, sin bloqueos. T-05 se completa
con controles locales y validación humana global; T-06 con README/artefactos
actualizados y auditoría final. Inicio y cálculo de duración en spec.md.
Dos pruebas PostgreSQL omitidas y ausencia de simulaciones manuales detalladas
se conservan como límites, sin atribuir al agente navegador o CI.
Publicación documental autorizada automáticamente en documentation.
El código permanece sin commit ni integración; no se cierra CI ni se borran ramas.
