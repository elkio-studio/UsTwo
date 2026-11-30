---
spec: "039"
status: completed
---

# Tareas — 039

## Ajuste actual — pila simultánea, plan aprobado e implementación solicitada

- [x] **T-06 — Adaptar pila y temporizadores independientes**
  - Criterios: CA-07, CA-08, CA-09.
  - Reutilizar utilidad/hook con array de entradas identificadas, relojes
    independientes desde push, close(id), pausas individuales y global por
    visibilidad. Resize proporcional por entrada y limpieza completa.
  - Evidencia esperada: pruebas Node de dos éxitos/errores con llegadas
    escalonadas, cierre/expiración arbitrarios, simultáneos, pausa de uno sin
    detener otros, hidden antes de push, pausas combinadas y resize pausado.
    Al cerrar/añadir otro, los relojes no se reinician y no quedan timers vivos.

- [x] **T-07 — Renderizar pila responsive y cierre por aviso**
  - Criterios: CA-04, CA-05, CA-06, CA-09.
  - Revisar diseño previo. Adaptar InvitationNotice/CSS e InviteToShelf a lista
    con claves estables, nuevo abajo y antiguos encima. Portal existente,
    contenedor fijo y tarjetas en flujo; móvil superior con crecimiento hacia
    abajo y scroll al exceder altura, también en escritorio.
  - Evidencia esperada: capturas en 320/767/768/escritorio con uno, varios y
    exceso de altura; acceso a todos los cierres, sin descartar ni truncar.
    Mantener colores saturados y estilos de foco/cierre existentes.

- [x] **T-08 — Conservar foco, lectura y anuncios por resultado**
  - Criterios: CA-02, CA-06, CA-07, CA-08, CA-09.
  - Conectar pausa local de puntero/foco, conservar foco del aviso al cambiar
    hermanos y recuperación existente a campo/summary al cerrar el enfocado.
    Scroll no aparta lectura activa. Anunciar solo entradas nuevas una vez,
    incluidas idénticas o varias en una actualización, no cierres/reordenación.
  - Evidencia esperada: teclado, paneles cerrados, entrada nueva sin robo de
    foco, hermano que expira durante lectura y desplazamiento manual; regiones
    status/alert sin duplicar Field. Documentar si no hay lector real.

- [x] **T-09 — Verificar pila y regresión del flujo de invitaciones**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-08, CA-09.
  - Node, build, formato y diff; PHPUnit de SharedSpacesTest aislado en memoria
    para conservar resultado/duplicados/permisos. Navegador con fixtures
    aisladas: éxito, pendiente, fallo, pila y tiempos simultáneos; cambiar
    estantería/atrás/recargar y cancelar una respuesta en curso.
  - Evidencia esperada: matriz vigente por criterio, sin reutilizar la prueba
    histórica de cola secuencial como evidencia de pila. Diseño posterior y
    limitaciones explícitas; no modificar SQLite local, .env ni Supabase.

- [x] **T-10 — Actualizar documentación y auditar el ajuste**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-08, CA-09.
  - README refleja pila/relojes al verificar; conservar historial de la primera
    versión en estos artefactos. Usar ustwo-verify y test_reviewer; cierre del
    ajuste solo con evidencia suficiente, actualizar tiempo/estado según proceso.
  - Evidencia esperada: auditoría final PASS y trazabilidad T-06–T-10/CA-01–09,
    sin implementar #54/#55 ni hacer commit/publicación.

## Evidencias vigentes del ajuste de pila — T-06–T-10

Ángel aprueba el plan actualizado y solicita implementar/verificar solo #53.
Diseño previo APTO; un único agente escritor, sin dependencias ni backend nuevo.

- T-06: createInvitationStack usa entradas por id, reloj/cancelación/pausas
  propios y visibilidad global que persiste tras clear. El hook entrega notices.
  Node: 14 pruebas PASS, incluidas 8 específicas de pila (llegadas escalonadas,
  pausa local/global, clear oculto, resize, cierres arbitrarios, 30 idénticos y
  cancelación de timers). Sustituyen las 5 pruebas de cola secuencial histórica.
- T-07: portal existente, tarjetas en flujo y claves estables, contenedor con
  altura máxima y scroll. IAB principal observa captura escritorio con tres
  avisos simultáneos, antiguos arriba/nuevos abajo (tops 424/516/612 px).
  A 320 × 420, diez avisos activos, región top16/height388, scrollHeight1196,
  scrollTop808 y documentWidth320: sin descarte ni desbordamiento horizontal.
  A 767 px región arriba; a 768 px abajo. Escritorio 1280 × 320: cinco avisos,
  región top24/bottom296/height272, scrollHeight476. Cerrar el id3 deja
  [1,2,4,5] y devuelve foco a INPUT.
- T-08: cada tarjeta monta su región status/alert vacía y anuncia su resultado
  una vez; claves id evitan remontar hermanos. Sin doble alert de Field.
  IAB: mantener foco en id1 durante 10.5 s deja solo ese aviso, hermanos
  caducan; cierre devuelve INPUT y con panel cerrado devuelve SUMMARY.
  Router temporal con 1.5 s de retraso: nueva respuesta conserva foco en id14
  mientras añade id15. Pila larga desplazada para leer id1: nueva entrada
  mantiene su top20 y scrollTop0 (maxScroll328), sin apartar la lectura.
- CA-08: con esa latencia, cambiar de estantería durante envío deja cero avisos;
  volver atrás también deja cero. Cancelación y descarte comprobados realmente.
- Regresión backend: PHP 8.5.12, SharedSpacesTest PASS, 6 pruebas/255 aserciones,
  APP_ENV testing, SQLite :memory:, DB_URL vacía y sin configuración cacheada.
  Backend y permisos permanecen sin cambios respecto a la primera versión.
- `npm.cmd run build`: PASS, 713 módulos. Prettier de todos los archivos del
  delta y `git diff --check`: PASS. Sin referencias al gestor secuencial antiguo.
- Servidor18053 y SQLite/router sintéticos retirados. .env/SQLite local y
  Supabase intactos. No se usa Brave ni se detienen local8000/Vite5173 del usuario.

Limitaciones: no escucha con lector real (sí roles y ciclo por tarjeta revisados);
IAB no reproduce pestaña efectivamente oculta (pausas globales y entradas
ocultas verificadas con reloj controlado). No atribuir esas pruebas como reales.
No hay animación nueva que requiera variante de movimiento reducido.
Revisión posterior de diseño APTO por lectura y evidencias comunicadas;
sin observación visual propia del subagente. Auditoría test_reviewer: PASS,
sin bloqueos; ocho pruebas específicas de pila ejecutadas además por el auditor.
T-09/T-10 completadas; cierre registrado en spec.md. Límites de lector y
visibilidad real conservados explícitamente. Local 8000 y Vite 5173: HTTP 200
después de retirar el entorno temporal. Sin staging, commit ni publicación.

## Primera versión — tareas y evidencias históricas completadas

- [x] **T-01 — Contrato de resultado de invitación y pruebas backend**
  - Criterios: CA-01, CA-02, CA-03, CA-08.
  - Confirmar API instalada, emitir resultado efímero tras transacción y
    distinguir nueva/pendiente conservando validación y permisos.
  - Evidencia esperada: diff acotado y PHPUnit en memoria con resultados,
    una pendiente tras repetición y ausencia de éxito en fallos.

- [x] **T-02 — Cola, tiempos y ciclo de vida de avisos de invitación**
  - Criterios: CA-07, CA-08, CA-09.
  - Hook de contexto con cola, reloj restante, pausas combinadas, responsive,
    descarte de contexto, listeners/timers limpios y pruebas Node pertinentes.
  - Evidencia esperada: pruebas de duraciones, cola, pausas simultáneas,
    cambios de viewport/contexto y respuestas tardías, sin duplicar lógica.

- [x] **T-03 — Conectar formulario y aviso accesible responsive**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-09.
  - Contrastar diseño con lo aprobado antes de editar interfaz. Implementar
    resultado actual, guardia doble envío, estado Enviando y reset confirmado;
    verde/rojo, posiciones, cierre y foco, sin migrar #54/#55.
  - Evidencia esperada: revisión previa, CSS/tokens coherentes sin !important,
    contrato consumido una vez y errores asociados sin doble anuncio.

- [x] **T-04 — Verificar comportamiento, seguridad y diseño terminado**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-08, CA-09.
  - Build, Node y PHPUnit seguros; flujo principal y fallos, permisos,
    persistencia, red/sesión, cola, historial y contexto. Móvil 320/767,
    frontera 768 y escritorio, teclado/foco/anuncios/contraste/movimiento.
  - Evidencia esperada: resultados por criterio con capturas y controles
    realmente realizados, revisión de diseño posterior y limitaciones explícitas.

- [x] **T-05 — Documentar y auditar el cierre de #53**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-08, CA-09.
  - Actualizar README y evidencias existentes; usar ustwo-verify y test_reviewer.
    Completar estado solo tras verificación suficiente, registrar inicio/cierre
    y horas según proceso, conservar pendientes externos en MEMORY.md.
  - Evidencia esperada: auditoría final PASS y trazabilidad de criterios;
    sin atribuir ejecución de #54/#55 ni realizar commit/publicación.

## Evidencias iniciales históricas (antes de recuperar el entorno)

Ángel aprueba el plan completo y solicita implementar/verificar solo #53.
Revisión de diseño previa: APTO. Implementación por un único escritor.

- T-01: implementado resultado flash created/already_pending tras transacción;
  prueba añadida de persistencia/repetición, validación, miembro sin permiso,
  ajeno y sesión caducada. Excepción de autenticación limitada a POST Inertia
  de invitaciones en bootstrap/app.php devuelve 401 legible, sin redirección
  que oculte el resultado. Falta ejecutar PHPUnit: no marcar tarea verificada.
- T-02: cinco pruebas específicas de cola/reloj correctas, incluidas pausas
  simultáneas, cambio proporcional de viewport y descarte. Son pruebas puras
  con reloj controlado; no prueban eventos reales de navegador.
- T-03: portal exclusivo, tokens, anuncio, foco y formulario implementados.
  Field permite silenciar solo aquí su anuncio automático conservando asociación.
  Revisión posterior detecta campo disabled como destino de foco: corregido con
  comprobación de disponibilidad y readOnly durante envío. Identidad de operación
  y contexto descartan respuestas canceladas/antiguas. Verificación visual pendiente.
- `node --test tests/Frontend/*.test.js`: 11 pruebas correctas, 0 fallos.
- `npm.cmd run build`: correcto, 713 módulos.
- Prettier de la extensión instalada aplicado a JS/JSX/CSS modificados.
- `php -l` de controlador, bootstrap y SharedSpacesTest: correcto con PHP 8.2;
  solo acredita sintaxis, no compatibilidad/ejecución con Laravel/PHPUnit.
- Contraste calculado entre tokens texto/fondo: verde 9.20:1 y rojo 8.75:1;
  no es una medición de píxeles renderizados. Sin animaciones nuevas.
- `git diff --check`: correcto. Sin dependencias, migraciones, commit ni publicación.

### Bloqueos iniciales de entorno (resueltos posteriormente)

- PHP 8.5 documentado en LOCALAPPDATA/UsTwo/php/8.5 no existe. La ruta real
  comprobada fuera del sandbox tampoco existe. Solo se localiza PHP 8.2.12 de
  XAMPP, incompatible con el stack. No instalar herramientas ni ejecutar
  PHPUnit con esa versión. No se han tocado SQLite local, .env ni Supabase.
- Intento de navegador integrado a http://127.0.0.1:8000: ERR_CONNECTION_REFUSED.
  No se ha usado Brave. No hay servidor de aplicación disponible para comprobar
  flujos, móvil 320/767/768, teclado, lector, red, sesión, historial y permisos
  en integración real. Motor local Impeccable no disponible: auditoría manual
  de sus referencias, sin instalación ni resultado de detector atribuido.
- CA-01/02/03: implementación y pruebas backend escritas, ejecución pendiente.
  CA-04: tokens/contraste calculado; apariencia real pendiente. CA-05/06:
  implementación por lectura, responsive/foco/anuncios reales pendientes.
  CA-07/09: reloj/cola puros verificados; integración DOM pendiente.
  CA-08: guardias implementadas; navegación/respuestas tardías reales pendientes.
- T-04 y T-05 no completadas; spec sigue approved. No cerrar US sin evidencias.

Revisión de diseño posterior: APTO por lectura tras corrección de foco; sin
hallazgos bloqueantes de código, sin acreditar visual/teclado/lector reales.
Auditoría test_reviewer: BLOCKED por falta de PHPUnit con PHP 8.5 y de
integración real para CA-01–CA-03 y CA-05–CA-09. No detecta ampliación a
#54/#55, dependencias, migraciones ni secretos. T-01/T-04/T-05 pendientes;
no cerrar la US hasta recuperar el entorno y completar las evidencias.

## Reanudación de verificación — 30/11/2026

### Entorno recuperado sin instalaciones

PHP 8.5.12 se encuentra en
`C:/Users/Angel J Ragel/AppData/Local/Packages/OpenAI.Codex_2p2nqsd0c76g0/LocalCache/Local/UsTwo/php/8.5/php.exe`.
El php.ini apunta a la ruta antigua: override por proceso de extension_dir a
la carpeta ext de esa instalación, sin modificar archivos de PHP ni el PATH.
Se verifican versión y módulos sin avisos, incluido pdo_sqlite. La primera
ejecución en sandbox no puede abrir autoload; ejecución elevada autorizada
resuelve el acceso. No faltaban binarios ni fue necesario instalar nada.

- PHPUnit SharedSpacesTest: PASS, 6 pruebas y 255 aserciones.
- Suite PHPUnit completa: PASS, 97 pruebas, 2772 aserciones, 2 omitidas porque
  los dos casos de seeder de producción exigen PostgreSQL aislado. PHP 8.5.12,
  APP_ENV testing, SQLite :memory:, DB_URL vacía, sin configuración cacheada.
- Entorno de navegador en 127.0.0.1:18053, SQLite sintética separada de la local,
  sesiones de prueba en esa misma base y fixtures qa53owner/guest/other.
  Router temporal fuerza assets compilados sin modificar public/hot existente.
  Servidor detenido, router y SQLite temporales eliminados al terminar.

### Controles reales de navegador integrado

El agente principal observa DOM, capturas y estilos calculados en IAB, sin Brave:

- CA-01/03: envío mediante Enter muestra éxito con destinatario correcto;
  repetir muestra pendiente existente. Listado saliente conserva una entrada
  por invitado; persistencia/garantía backend cubiertas también por PHPUnit.
- CA-02: usuario inexistente muestra rojo y conserva entrada; caducar solo las
  sesiones de la base temporal produce aviso explícito de sesión expirada;
  detener el servidor de prueba produce resultado incierto, sin éxito ni
  bloqueo del formulario, y conserva qa53guest en el campo.
- CA-04/05: captura escritorio 1280 × 720, aviso 420 × 84 abajo/derecha;
  captura móvil 320 × 740, aviso rojo arriba en (16,16), 273 × 108, texto
  multilínea y scrollWidth 305, sin desbordamiento horizontal. Colores calculados
  coinciden con tokens; texto 16 px. Frontera 767: top16; 768: bottom24.
- CA-06: Enter envía y cierra; foco vuelve a INPUT con paneles abiertos,
  SUMMARY «Editar estantería» con interior cerrado y SUMMARY «Estantería» con
  exterior cerrado. Portal no cierra paneles al usarlo. Regiones status/alert
  contienen el resultado; Field conserva descripción sin otro role alert.
  No se ha utilizado lector de pantalla: no afirmar escucha real de anuncios.
- CA-07: fallo escritorio desaparece tras 10011 ms; móvil tras 8061 ms,
  tolerancia de observación del navegador. Éxito móvil desaparece sin interacción
  dentro de 6 s. Foco mantiene fallo visible después de 8.5 s en móvil;
  puntero mantiene éxito visible después de 4.5 s. Pausas combinadas y ajuste
  proporcional verificadas con reloj unitario. IAB mantiene document.hidden
  false incluso al abrir otra pestaña: pausa real por visibilidad no reproducida.
- CA-08: cambiar estantería descarta aviso; volver atrás no lo reproduce.
  Guardias de cancelación/contexto revisadas; no se ha forzado respuesta tardía
  con servidor lento. Recarga carga assets nuevos sin avisos antiguos.
- CA-09: dos resultados sucesivos presentan primero pendiente existente; cerrar
  muestra el error en espera, sin sustituir el primero ni mostrar dos a la vez.

### Reparaciones durante la implementación retomada

Revisión previa del delta de diseño APTO en ambos casos:

1. getClientRects conserva geometría en details cerrado: corregir recuperación
   de foco comprobando activeElement después de intentar campo y summaries.
   Los tres destinos se comprueban después en navegador, como se describe arriba.
2. Quitar invite.hasErrors de open en ShelfManagementMenu evita que limpiar un
   error cierre el panel. Se conserva editing/rename.hasErrors. Error seguido
   de éxito mantiene ambos panels abiertos: [true,true].

Build posterior a reparaciones: PASS, 713 módulos. Formato aplicado y diff
sin errores. Sin cambios de dependencia/esquema, ni datos de usuario reales.
Reauditoría final test_reviewer: PASS, sin bloqueos. Resueltos los bloqueos
iniciales por ejecución backend e integración real. Diseño posterior APTO por
lectura y evidencias. T-04/T-05 completadas y spec cerrada a las 01:06 CET.
Persisten solo los límites no bloqueantes de lector real, ocultación efectiva
de pestaña y servidor deliberadamente lento, sin atribuirlos como probados.
Sin autorización de commit/publicación; no se han ejecutado.
