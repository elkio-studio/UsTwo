---
spec: "042"
status: completed
---

# Tareas — 042

Ángel solicita implementar el02/12/2026. Implementación, validación humana y
controles finales completados. Cerrada el04/12/2026 con dictamen final PASS.
El aplazamiento de ActionFeedback/NoticeStack fue levantado por petición posterior
de Ángel; los refactors generales T-45/T-46 permanecen fuera del cierre.

- [x] **T-01 — Fijar consumidores y base de regresión** (0.25 h)
  - Criterios: CA-01, CA-03, CA-08.
  - Inventariar superficies/estados, consumidores P1/P2/P3 y selectores CSS
    afectados; revisión previa de diseño. Confirmar comandos/ubicación Node.
  - Evidencia esperada: matriz inicial y límites de extracción contrastados.
- [x] **T-02 — Unificar controles de acción** (0.5 h)
  - Criterios: CA-02, CA-03, CA-04, CA-06, CA-07.
  - ActionButton/ActionLink/IconButton con contratos del plan; migrar acciones
    de formularios/colecciones modificadas, ojo y WishMenu, conservando nodos,
    refs y submit explícito. No migrar interiores del feedback aplazado.
  - Evidencia esperada: consumidores, tonos/estados, referencias y semánticas.
- [x] **T-03 — Compartir vacíos y grupos de acciones** (0.25 h)
  - Criterios: CA-02–CA-05.
  - CollectionEmptyState en Películas/Series/Lecturas y FormActions en
    formularios afectados. Mantener excepciones editoriales y mapa.
  - Evidencia esperada: CSS duplicado retirado y consumidores identificados.
- [x] **T-04 — Extraer los formularios modales de listas** (0.5 h)
  - Criterios: CA-02–CA-08.
  - FormDialog compartido y WishListEditDialog; mantener peticiones,
    validaciones, apertura/cierre y foco propios de cada consumidor.
  - Evidencia esperada: crear/editar, cancelar/Escape, busy, error, éxito,
    reabrir con nombre actual y confirmación/aviso en capa modal.
- [x] **T-05 — Separar ficha y consulta inversa de Sitios** (0.5 h)
  - Criterios: CA-03, CA-05, CA-06, CA-08.
  - PlaceDetails y useReverseGeocoding según plan, sin desplazar coordinación.
  - Evidencia esperada: selección, edición, borrado y respuesta obsoleta no
    aplicada; nombre manual preservado y foco al abrir panel.
- [x] **T-06 — Separar elección de lista del deseo** (0.25 h)
  - Criterios: CA-03–CA-06, CA-08.
  - WishListChoice conservando referencias y validación del padre.
  - Evidencia esperada: sin listas/con listas, crear/cancelar, seleccionar
    recién creada, editar deseo y conservar datos/foco con error.
- [x] **T-07 — Separar búsqueda y alta de Lecturas** (0.5 h)
  - Criterios: CA-03–CA-08.
  - ReadingSearchResults, ReadingManualFields y ReadingSelectionReview;
    paginación local, h2 de revisión, mismo estado y envíos en la página.
  - Evidencia esperada: tres categorías, colección de Cómics, páginas,
    consulta cancelada, manual/catálogo, duplicado, errores y retorno.
- [x] **T-08 — Separar bandeja y colocación de cajones** (0.75 h)
  - Criterios: CA-03, CA-05–CA-08.
  - InvitationMenu/InvitationList en header y DrawerPlacementDialog;
    el delta humano del 03/12 sustituye la bandeja móvil y retira su hook.
    Se conserva movimiento de cajones y respuesta de invitación en sus dueños.
  - Evidencia esperada vigente: apertura/cierre/Escape y foco del menú en header,
    aceptar/rechazar y colocar cajones con operación bloqueada durante envío.
    Arrastre/flechas de la bandeja quedan retirados por decisión humana.
- [x] **T-09 — Compartir presentación de catálogo y metadatos** (0.5 h)
  - Criterios: CA-02–CA-04, CA-06, CA-08.
  - CatalogResult en TMDB/Lecturas y MetadataSection en ambos formularios;
    conservar reglas de campos/comparación. Sin utilidad de cambios ni
    CatalogPagination por no aportar equivalencia adicional demostrada.
  - Evidencia esperada: selección audiovisual opcional, portadas ausentes,
    campos protegidos/editables, versión y cambios de datos intactos.
- [x] **T-10 — Aplicar el acabado visual por superficies** (1.5 h)
  - Criterios: CA-01, CA-04–CA-07.
  - Recorrer todo el inventario de T-01 y corregir espaciado, tipografía,
    alineación, jerarquía, tamaños y defectos de adaptación/accesibilidad
    detectados. Mantener temas/escenas; registrar decisiones nuevas aparte.
  - Evidencia esperada: cada hallazgo enlazado con superficie, ajuste y
    comprobación antes/después por Ángel; nada omitido por falta de extracción.
- [x] **T-11 — Verificar y documentar el resultado** (1 h)
  - Criterios: CA-01–CA-09.
  - Ejecutar build, PHPUnit/Node aplicables y diff check; revisión posterior
    de diseño y ustwo-verify/test_reviewer. Recoger comprobaciones humanas
    específicas y validación expresa de Ángel. Registrar tiempos/excedentes.
    Revisar cero !important, cero hexadecimales nuevos en módulos, contraste de
    tonos y selectores descendientes. En metadatos, comprobar apertura por error.
  - Evidencia esperada: resultados reales por criterio y matriz inferior,
    feedback conforme a los deltas posteriores aprobados, local restaurado si se detuvo Vite.

## Matriz de evidencias consolidada

| Superficie | Revisión de código/ajustes | Tamaños y estados comprobados por Ángel | Resultado/pendientes |
| --- | --- | --- | --- |
| Acceso y registro | Acciones compartidas, ojo accesible, campos conservados | Ángel confirma alternancia, errores y acceso; valida acabado final04/12 | Validado por Ángel; regresión backend correcta |
| Tus estanterías y escena | Componentes extraídos, título/lema y controles móviles | Ángel confirma escena, cajones, movimiento, menús y paginación en sus listas de prueba | Validado por Ángel; pruebas de movimiento/foco correctas |
| Gestión, invitaciones, cuenta y créditos | InvitationList en AccountMenu, opciones compartidas y hover | Ángel confirma gestión/cuenta/invitaciones y acabado final | Validado por Ángel; permisos y operaciones cubiertos en PHP |
| Películas y Series | Acciones, metadatos, páginas14/15 y tres columnas móviles | Ángel confirma altas, edición, valoraciones, borrado y paginación; valida acabado final | Validado por Ángel; paginación/regresión backend correctas |
| Lecturas: Libros/Manga/Cómics | Extracciones, búsquedas, Libros hacia detalle y duplicado específico | Ángel confirma catálogos, guardado/detalle/duplicados y acabado final | Validado por Ángel; regresión backend y mensajes correctos |
| Sitios | Panel ajustable, alta desplegable en ambos tamaños y nombre calle/número | Ángel confirma listas/alta/edición, teclado, arrastre, rotación, créditos y último acabado | Validado por Ángel; geocodificación y persistencia cubiertas en PHP |
| Deseos | Selector compacto, estado reversible, listas/acciones sin recuadros | Ángel confirma creación, listas, menús y estado persistente móvil/escritorio | Validado por Ángel; permisos/estado/fallos cubiertos en PHP |
| Confirmaciones y avisos: regresión | Refactor interno, último aviso móvil y retorno a título visible | Ángel confirma cancelar/confirmar, sustitución y cierre, lectura y foco | Validado por Ángel; relojes, orígenes, mensajes y foco cubiertos en Node |

Matriz320/375/767/768/1024/1440: Ángel confirma el04/12 los tamaños adicionales,
teclado/Enter/Escape/zoom200% y teléfono real (teclado, arrastre y rotación).
En su última respuesta confirma también el acabado global y formularios nuevos.
Las pruebas visuales son evidencia humana reportada, no observación de un
navegador del agente; no se afirma medición instrumental de contraste ni una
sesión de lector de pantalla. Las verificaciones automáticas se distinguen al
final de este documento. Los bloques posteriores intermedios son historial.

## Revisiones y aprobaciones

- Spec aprobada por Ángel el 02/12/2026.
- Diseño APTO y plan_reviewer PASS el 02/12/2026, sin bloqueos técnicos.
  Ángel aprueba el plan y solicita implementación el 02/12/2026.
- Total estimado completo: 6.5 h frente a 5 h de la US. Ángel confirma que las
  horas son orientativas; se mantiene todo el inventario sin corte por tiempo.

## Evidencia técnica de implementación — 02/12/2026

- T-01: consumidores revisados en acceso/registro, alta de estantería, cuenta,
  formularios de Películas/Series, Lecturas, Sitios y Deseos. El inventario de
  importaciones de ActionButton/ActionLink identifica los consumidores reales.
  No se migran pestañas, summary, resultados de catálogo o huecos de escena
  a botones genéricos cuando su interacción tiene presentación especializada.
- T-02–T-04: controles con tonos y referencias nativas, grupos de acciones,
  vacíos audiovisuales/Lecturas, FormDialog en crear/editar lista. Eliminado
  CSS duplicado de modales y vacíos. WishListEditDialog mantiene el formulario
  y su petición; id wish-list-creation y ARIA conservados en el alta.
- T-05–T-09: extracciones del inventario presentes, incluyendo hooks de consulta
  inversa y posición de bandeja. La consulta conserva guardia de contexto antes
  de reportar errores; no se aplica respuesta obsoleta. CatalogResult omite
  aria-pressed en Lecturas; MetadataSection recibe open por errores. No se
  añaden CatalogPagination ni utilidad de cambios, según equivalencias del plan.
  Esta evidencia del 02/12 es histórica: el delta del 03/12 retira el hook de
  posición y los gestos de la bandeja, sustituyéndolos por InvitationMenu.
- T-10, ajustes por lectura: selector de estantería de 32 a 44px, coordenadas
  con wrap, controles compartidos, h2 de revisión, títulos de cuenta con wrap,
  cabecera con límites flex y tono de lista activa de Deseos unificado con la tinta cálida usada por
  las otras colecciones. No se acredita
  aspecto real ni ausencia de solapamientos sin la revisión de Ángel.
- Contraste calculado de tokens sólidos: primario claro 8.21:1, primario
  cinema 9.79:1, peligro 6.75:1, secundario cinema 10.87:1. No acredita todos
  los estados/superficies renderizados, foco real o contraste de imágenes.
- Build: npm.cmd run build, código 0, 743 módulos. Vite propio detenido para
  build de producción y restaurado. Laravel /acceso HTTP 200 y módulo principal
  HTTP 200 con Access-Control-Allow-Origin: http://localhost:8000.
- Node: node --test tests/Frontend/*.test.js, 34/34 correctas.
- PHPUnit con PHP 8.5.12 y SQLite memoria: 108 pruebas, 3145 aserciones,
  2 omitidas (seeders de producción), sin fallos. Se requirió permiso fuera del
  sandbox por lectura de vendor/autoload.php. No se modificó .env/BD local.
- Prettier de la extensión instalada aplicado; diff check correcto. Sin nuevas
  dependencias ni pruebas JSX instaladas. Pruebas existentes cubren contratos
  y lógica compartida; no sustituyen interacción DOM de las extracciones.
- Revisión posterior de diseño: APTO técnico por lectura, sin bloqueos. No
  constituye observación visual ni aprobación del producto.
- Pendientes: matriz visual completa, teclado/foco/zoom/movimiento reducido,
  ambos modales, geocodificación, menú de invitaciones y colocación, validación Ángel.
  La spec no se cierra ni se registra duración final hasta resolverlos.

## Verificación retomada — 03/12/2026

- El último intento del 02/12 de detener Vite no se ejecutó: falló la revisión
  automática de permisos por cuota de uso, no por una valoración de riesgo.
- Comprobadas las instancias locales: PHP de UsTwo y Vite escuchan solo en
  loopback `::1`, puertos 8000 y 5173. PHP CLI confirma 8.5.12.
- Vite de esta tarea se detuvo para el build final y se restauró después.
  `npm.cmd run build`: código 0, 743 módulos.
- `node --test tests/Frontend/*.test.js`: código 0, 34 pruebas correctas.
- PHPUnit con PHP 8.5.12, extension_dir local y pdo_sqlite: código 0,
  108 pruebas, 3145 aserciones y 2 omitidas, 20.532 s. La advertencia de límite
  del catálogo pertenece al caso simulado de rate limit, no a un fallo de suite.
- Prettier instalado, `--check` sobre todos los archivos de recursos modificados
  y nuevos: correcto. `git diff --check`: correcto. Sin reglas `!important` ni
  hexadecimales en módulos. Diff vacío en ActionFeedback y NoticeStack.
- Local tras restauración: `http://localhost:8000/acceso` HTTP 200 y módulo
  `http://localhost:5173/resources/js/app.jsx` HTTP 200; la comprobación CORS
  con origen localhost:8000 devuelve el permiso correspondiente. Esto comprueba
  transporte y entrega de módulos, no montaje de React ni interacción visual.
- No se modificaron código, .env, datos locales ni dependencias durante esta
  verificación. T-10/T-11 continúan pendientes de evidencias humanas y CA-09.
- Auditoría `test_reviewer` del 03/12/2026: **BLOCKED para cierre**, sin
  bloqueos técnicos detectados. Faltan la matriz visual/interactiva de T-10/T-11
  y la validación expresa de Ángel (CA-09). Los resultados automáticos
  y la revisión estática no sustituyen esos controles; spec continúa approved
  y tareas in_progress, sin fecha de cierre ni duración final.

## Correcciones de validación local — 03/12/2026

Ángel confirma funcionalmente alternar acceso/registro, mostrar/ocultar
contraseña y errores; crear/renombrar estanterías, abrir menús y guardar
credenciales; cajones e invitaciones. No se han indicado los tamaños exactos
ni el resto de recorridos, por lo que no se completa toda la matriz ni CA-09.
Reporta centrado del formulario, contraste de Crear estantería, foco azul y
falta de gap antes de Salir. Solicita corregir esos cuatro puntos mientras
continúa probando. La reducción del límite de nombres queda solo propuesta.

Ajustes aplicados a esa petición: AccessLayout con dos columnas iguales y
marca/formulario de máximo 29rem centrados en cada celda; una columna hasta
42rem. Texto cacao para CTA sobre lino en el índice (contraste de tokens
11.59:1). Foco general marrón cálido y ámbar en shelf, conservando outline y
overrides de los otros temas (6.04:1 en claro y 13.24:1 sobre pared shelf sólida;
no acredita contraste sobre todas las texturas reales). Margen de 1rem solo
entre selector y botón Salir. Revisión previa y posterior de diseño APTO por
lectura. Build correcto, formato y diff check correctos; Vite restaurado y
Laravel/JS HTTP200 con CORS correcto. No se repiten suites backend/Node por
este delta exclusivo de CSS. Pendiente comprobación visual en anchos
intermedios, registro alto/pantalla baja y foco sobre fondos/capas.
Auditoría del delta CSS por test_reviewer: sin bloqueos técnicos nuevos;
BLOCKED para cierre por matriz humana y CA-09 todavía pendientes.

Propuesta de nombre: bajar de 100 a 40 caracteres, sin recortar datos existentes.
No aplicada ni aprobada: permanecen ambos maxLength y ambas reglas backend en
100. Si se confirma, hay que acordar la compatibilidad con nombres existentes
que superen 40 y verificar creación/renombrado por frontend y backend.

- Ángel confirma lista de enlaces de UsTwo y único botón de invitaciones en el
  header. Delta de spec/plan registrado antes de implementar. Revisión previa
  de diseño de solo lectura: propuesta viable, riesgos de foco/capas/móvil.
- Estructura corregida: Invitations solo agrupa InvitationMenu e InvitationList,
  con JSX/CSS propios; sin importación de CSS cruzada. Retirados los archivos
  del nivel agrupador y useInvitationTrayPosition, ya sin consumidores.
- JournalLayout coloca InvitationMenu antes de AccountMenu. Panel anclado bajo
  el header, contador y SVG de sobre, Escape y foco al summary, error visible.
  Ya no existe botón flotante ni arrastre. No es un header sticky.
- ShelfChoices compartido por índice y selector; enlaces con aria-current y
  «Actual». Selector desplegable lino/tinta/ámbar, sin selección azul nativa.
  AddShelf permanece solo en el índice. Textos largos con wrap y panel con scroll.
- APIs: causa comprobada cURL77 por ruta inexistente de curl.cainfo en el
  php.ini trasladado a LocalCache. El PEM existente junto a PHP8.5 funciona.
  Reiniciado solo PHP local con -d curl.cainfo y openssl.cafile a esa ruta;
  sin editar .env, php.ini, claves ni código backend, con TLS habilitado.
- Consultas reales con esa configuración: TMDB20, Libros12, Manga25, Cómics12,
  búsqueda de sitios3. Una tesela Geoapify devuelve HTTP200 image/png con origen
  localhost:8000. Esto no acredita renderizado de Leaflet en el navegador.
- Build posterior: 744 módulos, código0. Node34/34. Vite propio restaurado,
  Laravel/acceso y módulo principal HTTP200 y CORS localhost:8000 correcto.
  No se repite PHPUnit por este delta exclusivamente frontend/arranque; su
  ejecución previa del mismo día sigue vigente para backend sin cambios.
- Revisión posterior de diseño APTO por lectura. Corregida reapertura ante
  errores idénticos mediante callback por respuesta; diff check limpio.
  Auditoría del delta sin regresiones técnicas bloqueantes detectadas; cierre
  pendiente por la matriz humana y CA-09. Sigue pendiente la
  matriz humana actualizada: selector por enlaces y menú en header, ya sin
  pruebas de arrastre/flechas de bandeja. La spec sigue sin cerrar.

## Validación de Películas y siguientes ajustes — 03/12/2026

Ángel confirma alta de catálogo/manual, valoración, protección y edición de
metadatos, validación con datos conservados, cancelación/confirmación de borrado
y navegación paginada. No indica tamaños de comprobación; no completa CA-09.
Reporta unión de título/año en resultados y ruido visual de controles protegidos.

Decisiones expresas posteriores: máximo de comentario 2500 caracteres,
14 entradas fijas por página audiovisual y búsqueda automática en todos los
catálogos y Sitios. La paginación no depende del viewport: con siete columnas
se verán dos filas completas en páginas llenas; la última puede quedar incompleta.
El límite de nombres de estantería de 40 sigue solo propuesto.

Acabado aplicado: CatalogResult separa título y contexto en bloques con 0.2rem
de margen. MovieMetadataForm muestra solo campos editables; si únicamente queda
watched_on, presenta Cambiar fecha de visionado/Guardar fecha. MetadataSection
admite textos opcionales conservando defaults de Lecturas. Se preservan apertura
por error, metadata_version, datos y permisos. Diseño posterior APTO por lectura,
Prettier y diff check correctos, build correcto y local Laravel/JS HTTP200.
Pendiente comprobación humana de esos estados. No se repiten suites backend por
este acabado sin cambios backend.
Auditoría test_reviewer del acabado: sin regresiones técnicas bloqueantes;
cierre BLOCKED por matriz humana y CA-09. Verificar fecha-only, ficha manual,
errores/conflicto de versión y resultados largos de Lecturas en móvil.

El delta funcional 2500/14/búsqueda automática fue aprobado expresamente por
Ángel el 03/12/2026. Plan y tareas preparados por su solicitud, sin implementar.
Por su instrucción para esta tarea se abandonan nuevas puertas SDD: cuando pida
un cambio se ejecuta y se registra en la spec como realizado y verificado. Posteriormente Ángel solicita implementación y continuación; el delta queda
aplicado con evidencia técnica y revisión humana pendiente.

## Tareas del delta aprobado — implementación realizada

Se mantienen las tareas previas y su evidencia. T-12–T-17 implementadas y
comprobadas técnicamente; las interacciones reales quedan en T-18. T-12/T-13 son independientes; T-15–T-17 dependen de
T-14; T-18 depende del conjunto. ActionFeedback y NoticeStack siguen aplazados.

- [x] **T-12 — Aplicar el límite de 2500 a notas de valoración**
  - Criterios: CA-08, CA-10.
  - Ajustar CollectionRatingForm, CollectionController y ReadingController;
    ayuda del máximo, validaciones de ambos lados y contrato actual de envío.
    No recortar notas antiguas ni cambiar puntuación, autoría o metadatos.
  - Evidencia prevista: 2500 aceptado/2501 rechazado en Películas, Series y
    Lecturas; error conserva entrada y persistencia, incluida una nota antigua
    >2500. Guardar esa valoración exige reducirla, aun cambiando solo puntuación.
- [x] **T-13 — Paginar Películas y Series de 14 en 14**
  - Criterios: CA-08, CA-11.
  - Cambiar paginate(12) a 14 en CollectionController; actualizar fixtures y
    expectativas de MvpTest/SeriesTest conservando el orden y las URLs.
  - Evidencia prevista: 15 entradas producen 14+1, previous/next correctos y
    página fuera de rango redirige; vacíos, borrado y aislamiento sin cambios.
- [x] **T-14 — Crear temporización compartida de búsqueda**
  - Criterios: CA-03, CA-12, CA-13.
  - createSearchDebouncer y useLiveSearch según contratos del plan; 350ms,
    cancelación, flush/Enter, composición, contexto y callback vigente. El hook
    no posee consulta, datos ni AbortController del consumidor.
  - Evidencia prevista: Node con timers controlados: S→Sh una sola ejecución,
    Enter cancela la programada, cancelar/desmontar no ejecuta, ninguna edición
    vacía no permitida consulta. La ausencia de reprogramación por render de
    carga se contrasta por lectura de dependencias y comprobación humana, no
    se atribuye a los tests Node de la utilidad.
- [x] **T-15 — Integrar búsqueda dinámica audiovisual**
  - Criterios: CA-06, CA-08, CA-12–CA-14.
  - CatalogSearchForm acepta término explícito y conecta el hook; cancelar al
    editar, guardar, seleccionar, cambiar modo o desmontar. Comprobar controller
    vigente tras fetch/JSON y en catch/finally. Mantener Buscar/Enter y alta manual.
  - Evidencia prevista: ambas categorías, un carácter, vacío, respuesta lenta
    fuera de orden, error/reintento/429, composición, selección sin doble alta.
- [x] **T-16 — Integrar búsqueda dinámica de Lecturas**
  - Criterios: CA-06, CA-08, CA-12–CA-14.
  - ReadingSearch conserva endpoints y dueños de estado; integrar hook con
    categoría/volumen/contexto, cancelación por selección y paginación explícita.
    Elegir colección consulta sus números una vez; vacío permitido solo entonces.
  - Evidencia prevista: Libros/Manga/Cómics, volumen→número, cambiar colección,
    página2 sin rebote a1, respuesta vieja descartada, errores/429 y foco estable.
- [x] **T-17 — Integrar búsqueda dinámica de Sitios**
  - Criterios: CA-06, CA-08, CA-12–CA-14.
  - PlaceSearch conecta el mismo hook conservando direcciones y selección;
    cancelar al cambiar texto/contexto y seleccionar. No tocar mapa ni inversa.
  - Evidencia prevista: consulta corta/larga, borrar, seleccionar sin respuesta
    tardía que reponga resultados, error/reintento/429 y selección de mapa intacta.
- [x] **T-18 — Verificar y documentar el delta realizado**
  - Criterios: CA-01, CA-04–CA-14.
  - PHPUnit con PHP8.5/SQLite memoria, Node, formato, build y diff check;
    conservar/restaurar local y comprobar HTTP/módulos/CORS. Revisión de diseño
    y evidencia humana de interacción, sin convertirlas en otra puerta SDD.
  - Evidencia prevista: resultados reales por tarea y spec actualizada como
    cambiado solo después de aplicarlo. Matriz previa/CA-09 no se dan por cerradas
    con controles automáticos. Sin dependencias, migraciones, cambios de cuotas
    ni modificaciones internas de ActionFeedback/NoticeStack.




### Evidencia de ejecución del delta

T-12: límite cliente/servidor2500, ayuda accesible y pruebas2500/2501; notas
antiguas3000 visibles, error conserva entrada y BD en Películas/Series/Lecturas.
T-13: fixtures15, páginas14+1 en ambas colecciones; orden y redirect conservados.
T-14–T-17: hook/temporizador compartido e integraciones en los tres buscadores;
cancelación y guardias de identidad revisadas por lectura, sin cambiar protocolos.
T-18 parcialmente realizada: PHPUnit108/3197/2omitidas, Node38, build/formato/diff
correctos. Laravel/Vite/módulo HTTP200 y CORS localhost8000. Tests Node no son
pruebas DOM: IME, teclado, solicitudes reales, 429 y flujos quedan para Ángel.
No se cierra T-18 ni T-10/T-11 hasta evidencia humana correspondiente.




Revisión de diseño posterior: APTO estático, sin bloqueos concretos; mantiene
pendientes los escenarios humanos anteriores. No se usó navegador.




Auditoría final test_reviewer: sin bloqueos técnicos del delta; cierre BLOCKED
únicamente por T-18/matriz humana/CA-09 pendientes. Se amplían las pruebas de
anterior/siguiente y redirect fuera de rango en ambas colecciones; suite final
108 pruebas/3197 aserciones/2 omitidas. Las expectativas se ajustaron a las URLs
absolutas reales de Laravel, conservando el contrato existente.




## Ajustes de validación aplicados — 03/12/2026

- [x] **T-19 — Integrar invitaciones en AccountMenu.** Único desplegable, InvitationList,
  contador accesible, Escape/foco/reapertura de errores y panel responsive; botón separado
  y componente InvitationMenu retirados. CA-15; comprobación DOM pendiente.
- [x] **T-20 — Reducir nota de Sitios a500.** Cliente/servidor, ayuda,500/501,
  alta/edición y legado700 preservado. CA-16; pruebas HTTP correctas.
- [x] **T-21 — Corregir búsqueda parcial y prefijo.** Libros title*, Cómics volumes/name,
  números por prefijo con recorrido/cache paginado completo. CA-17; pruebas130 números
  y consultas reales ha/hu/spide/1 correctas.
- [x] **T-22 — Evitar falsas coincidencias de calles.** Filtrar términos de street
  cuando el proveedor reconoce calle, preservar ciudad/POI/inversa y no sesgar país.
  CA-18; prueba sintética sin bias/filtro y real con/sin España. Original sin país
  no resuelta; con España devuelve calle correcta. Ayuda/vacío actualizados.
- [x] **T-23 — Validación humana de estos ajustes.** Menú aceptar/rechazar/errores,
  móvil/foco/zoom; Libros y Cómics parciales/prefijo/paginación; calles con contexto;
  nota500. No se marca completada con suites o inspección estática.

Evidencia técnica: PHPUnit112/3233/2omitidas, Node38, build correcto. .env intacto,
sin migraciones/dependencias ni cambios internos ActionFeedback/NoticeStack.
La validación de Ángel confirma dinámicas audiovisuales/Manga, borrar, Enter,
14+1 y mapa del delta anterior; Libros/Cómics/calles se corrigen en esta entrega.




Revisión posterior: foco corregido para esperar cierre del diálogo antes del
summary, con limpieza del frame al desmontar; descargas de números coordinadas
por lock de caché por página, timeout recuperable. Coste inicial/latencia en
colecciones grandes documentado, sin test multiproceso ni falsa garantía de cancelación.
Auditoría final sin bloqueos técnicos; cierre pendiente humano.




- [x] **T-24 — Simplificar selector de estanterías.** Lista directa sin details/nombre
  duplicado, activo suave con Actual/aria-current, salida separada y Escape exterior.
  Revisión previa de diseño APTO, formato/build/diff correctos. Pendiente validación
  visual de Ángel junto a T-23; sin cambios de backend, rutas ni roles.




## Nueva validación y ajustes aplicados — 03/12/2026

- [x] **T-25 — Unificar menús, CTA y hover.** Tokens de madera comunes en JournalLayout,
  formularios de gestión alineados, rojo/verde en acciones y hover cálido más oscuro.
  CA-19; diseño pre/post APTO por lectura. Contraste calculado, render pendiente.
- [x] **T-26 — Reutilizar selector de listas.** SelectField en Deseos/Sitios con radios,
  error/etiqueta/Escape/foco y validación de vacío en ambos padres. CA-20.
- [x] **T-27 — Límites50/500 y contador.** Cliente/servidor, contenido editable excluyendo
  auth/URL/autor/búsquedas/importados; Unicode y reducción de legado. CA-10/CA-21.
  Tests de límites, persistencia y aislamiento; textos largos con showCount.
- [x] **T-28 — Mensaje de invitación repetida.** Miembro descrito, pendiente idempotente
  y desconocido genérico. CA-22; prueba del mensaje de miembro existente.
- [x] **T-29 — Libros mínimo3 y precisión de CP.** Decisión expresa de Ángel, q título
  escapado/caché15min; mínimo replicado en UI/servidor. Geo20 candidatos, filtro de CP
  antes de5, sin sesgo de país. CA-23; endpoint real con sesión temporal, har/harry200,
  CP distinto descartado; la dirección ambigua sin país aún no la resuelve proveedor.
- [x] **T-30 — Validar este delta en pantalla.** Menús/CTA/hover, listas vacías/selección,
  contadores500, títulos50 y legado, Libros desde3, calle completa con país; móvil/teclado/zoom.
  Conserva T-23/matriz/CA-09 abiertos donde no haya evidencia humana concreta.

Regresión: PHP119/3323/2omitidas, Node40 y build correcto. No se atribuye ejecución DOM.
La confirmación de Ángel cubre cambios de estantería, invitaciones, Cómics, resto de
Deseos e independencia de valoraciones; no valida automáticamente estos ajustes nuevos.

Auditoría final de CA-19–CA-23: sin bloqueos técnicos por lectura. Cierre BLOCKED
solo por DOM/matriz responsive/CA-09 pendientes. Al retomar, Laravel, Vite y módulos
SelectField/Field/ReadingSearch responden HTTP200 con CORS localhost8000.




## Correcciones de selector y latencia — 03/12/2026

- [x] **T-31 — Reparar selección de listas.** SelectField usa botones typebutton/
  aria-pressed, sin cierre por blur; exterior pointerdown/focusin con cleanup,
  click/Escape retornan foco. CA-24; falta validar click real en Deseos y Sitios.
- [x] **T-32 — Marca activa y separación.** Marca7px y margen1rem lista→Guardar sitio.
- [x] **T-33 — Mensajes comprensibles.** Validación ES max/min/atributos, nota501 con
  texto exacto; hint Libros sin «automática». CA-25.
- [x] **T-34 — Investigar y reducir espera de calles.** Medición search3975ms/1 y
  autocomplete6769ms/timeout; fallback solo vacío y cache5min. Endpoint después
  3217ms frío/99ms repetido. CA-26, pruebas sin llamada extra/hit/error no cacheado.
- [x] **T-35 — Revisar estas correcciones en escritorio.** Seleccionar/guardar lista,
  Escape/exterior, gap, marca, mensaje de longitud, hint y tiempo percibido de calles.

Regresión122/3333/2omitidas, Node40, build/formato/diff correctos. Una expectativa
obsoleta de error sobre consulta cacheada fue corregida. Los puntos1–4/6–7 de Ángel
validan el acabado previo en escritorio; no sustituyen T-35. Móvil queda expresamente
pendiente por ahora; sin declaración de cierre de matriz o CA-09.

Auditoría final CA24–26: sin bloqueos técnicos; cierre pendiente humano T-35/matriz/
CA-09. El local y módulos modificados responden HTTP200 con CORS correcto.

- [x] **T-36 — Resultados de Sitios sin recuadro.** CSS local sobre ActionButton:
  transparente, sin borde/sombra; hover cálido y subrayado, foco y44px conservados.
  Build/formato/diff y localHTTP200 correctos; observación visual del cambio pendiente.

Última confirmación de escritorio de Ángel: marca activa, selección/guardado de
Deseos y nueva lista, gap, teclado, mensaje de longitud, Libros, latencia y mapa.
T-35 conserva pendiente la confirmación específica de guardado de lista en Sitios
si no se había expresado; no se infiere de la petición estética sobre resultados.
Móvil continúa pendiente. No se repiten suites backend por este cambio de CSS.




## Última validación de escritorio y dirección de Sevilla — 03/12/2026

Ángel confirma punto2 (guardar Sitios),4–10 (metadata, errores/cancelación,
aislamiento/roles, menús largos, teclado, zoom, recorrido) de la última checklist.
El punto3 no tiene casos antiguos locales; no se purgan datos. T-35 queda validada
en su alcance de escritorio; T-36/nueva dirección requieren su comprobación visual
donde no haya confirmación expresa. Móvil/matriz y CA-09 no quedan cerrados.

- [x] **T-37 — Diagnosticar Grupo Naciones41Sevilla.** Coincidencia exacta del proveedor
  y endpoint local200/5920ms; repetida102ms e inversa200. Se reproduce timeout variable,
  no defecto de filtro. Ángel elige6s+Buscar frente a ampliación8s.
- [x] **T-38 — Diferenciar errores y simplificar ayuda.** Mensajes de búsqueda/inversa
  reconocidos por feedbackText, datos conservados; ayudas soloMáximo500.
- [x] **T-39 — Comprobar el reintento de esa dirección en pantalla.** Riesgo de proveedor
  intermitente aceptado con6s, sin afirmar eliminación de timeouts futuros.

Node41, PHP123/3339/2omitidas, build/formato/diff correctos. Diseño pre/post sin
bloqueos por lectura. No se altera lógica de proveedor ni tiempos ni datos existentes.

Auditoría final T37–38: sin bloqueos técnicos; permanecen T39, móvil y CA-09.
Laravel/Vite y módulos modificados HTTP200, CORS correcto; script temporal ausente.




## Validación de escritorio confirmada — 03/12/2026

Ángel confirma dirección de Sevilla, mensaje de error y ayuda de notas; T-39
completada y escritorio validado según los casos reportados. Móvil pendiente.

Por instrucción de Ángel se elimina la revisión de Rafa como tarea/requisito de
cierre. T-11 conserva las comprobaciones técnicas y la validación de Ángel;
no depende de otra persona. La spec permanece abierta por la revisión móvil.




## Refactor solicitado y publicación por carpetas — 03/12/2026

- [x] **T-40 — Aplanar componentes y corregir backdrop.** AccountMenu/InvitationList
  en raíz, imports actualizados, agrupadores vacíos retirados y negro55% vía token.
- [x] **T-41 — Dividir ActionFeedback.** useActionConfirmation/useActionNotices según
  responsabilidades, orden de navegación y cleanup conservados.
- [x] **T-42 — Dividir NoticeStack.** NoticeCard/NoticeStackSurface, CSS separado
  sin cambiar reglas y useNoticeReading con layout effect; exports compatibles.
- [x] **T-43 — Dividir Shelf localmente.** ShelfSlot y useDrawerOpening, mismo DOM,
  estados,220ms y CSS de escena; fuera de la publicación actual de carpetas.
- [x] **T-44 — Regresión interactiva tras estas extracciones.** Portales, foco,
  pausas/ancla de avisos, confirmación dos pasos y arrastre/teclado de cajones.

Node41, build728ms, grafo109/0 imports ausentes, formato/diff y localHTTP200/CORS.
Revisiones estáticas pre/post sin regresiones concretas; sin navegador/DOM.
La validación de escritorio anterior se conserva como evidencia previa, no como
prueba de ejecución posterior del refactor.

Publicación autorizada: commit d97ff970 en feat/rediseno-interfaz-mvp con
components/hooks/layouts/pages/Account. 47 rutas exactas preparadas, 46 archivos
contabilizados por Git al detectar un rename; grafo del índice100/0 imports
ausentes. Shelf/ShelfSlot permanecen locales, fuera de ese commit.

Actualización de publicación — 04/12/2026: el commit 1b77038d publica las páginas
Dashboard (incluidos Shelf/ShelfSlot), Login, MovieCreate, MovieDetail, Movies,
Places, Readings y Wishes, además de app/Http y app/Services. Remoto verificado.
Las 41 pruebas de frontend pasan. T-44, T-45, T-46 y la validación móvil siguen
pendientes; publicar los archivos no acredita esas comprobaciones.

## Ajustes móviles aprobados — 04/12/2026

- [x] **T-47 — Compactar tipografía y recolocar estantería móvil.** Campos16px,
  controles44px y escena bajo cabecera/título.
- [x] **T-48 — Tres portadas y nueva composición de Deseos.** Selector compartido,
  fichas verticales y retorno de foco a control visible.
- [x] **T-49 — Mapa móvil y panel inferior superpuesto.** Ancho completo, alto
  estable y scroll propio del panel.
- [x] **T-50 — Avisos compactos móviles.** Decisión final: el nuevo sustituye
  inmediatamente al anterior, sin contador ni cola visible; ubicación según
  header/portal y foco conservado.
- [x] **T-51 — Guardar Libros desde selección.** Conserva revisión ante fallo y
  confirmación de duplicados; manga/cómics sin cambios.
- [x] **T-52 — Revalidar en375×667 y dispositivo real.** Ángel confirma los casos
  reportados de rotación, teclado, avisos, cajones, Deseos, mapa/panel y Libros.
  No se atribuye una sesión de lector de pantalla no ejecutada.

Controles del delta: Node42, build789ms y diffcheck correctos. Revisión de diseño
solo de lectura sin hallazgos finales. No se publica este delta sin solicitud.
Local comprobado: HTTP200 en localhost:8000/acceso y localhost:5173/@vite/client.

- [x] **T-53 — Corregir colapso de escena móvil reportado por Ángel.** Ancho
  explícito, flujo de bloque y proporción de escena; se retira la dependencia
  del tamaño del contenedor móvil. T-52 sigue abierta para validar la corrección.
  Node42 y diffcheck correctos; build de la corrección completado en1,03s.
  Revisión estática pre/post sin nuevos hallazgos; sin comprobación visual.

## Consolidación y solicitud de cierre — 04/12/2026

- [x] **T-54 — Completar ajustes móviles solicitados.** Título/lema de escena,
  controles pequeños, páginas15, selector Deseos, estado Pendiente/Comprado,
  Libros hacia detalle y mensaje de duplicado; panel arrastrable de Sitios,
  listas primero, alta desplegable/lista al principio y acciones sin recuadro.
- [x] **T-55 — Nombre sugerido de Sitios.** Calle/número en vez de dirección
  completa, caché nueva y sin modificar datos existentes. Confirmado por Ángel
  en su última revisión del local.
- [x] **T-56 — Documentar estilo prioritario.** Convenciones de frontend para
  listas/acciones sin recuadros, aprobado por Ángel; formulario excluido.
- [x] **T-57 — Resolver verificación final y cerrar.** Validación humana y
  controles automáticos correctos; dictamen final PASS y cierre el04/12/2026.

Validación humana recogida: escritorio y emulación375×667, con confirmaciones
expresas de los recorridos reportados y sus correcciones. Estantería/tirador,
paginación15, Libros/duplicados, Deseos/estado, avisos y panel/listas/formulario
de Sitios se confirmaron durante la conversación. El último nombre calle/número
y los botones Editar/Eliminar sin borde no tienen nueva prueba específica.
No se acredita dispositivo real ni todos los anchos320/375/767/768/1024/1440.

T-45/T-46 quedan como seguimiento diferido fuera del cierre actual por petición
expresa de Ángel; no se marcan realizados. T-52 recoge una validación375 parcial,
no toda la matriz ni el dispositivo real. T-10/T-11 y las verificaciones humanas
anteriores se resolverán en el cierre final sin inventar casos no ejecutados.

Se conserva la instrucción de no ejecutar pruebas/build. No se renuevan los
resultados históricos ni se presentan como evidencia del estado actual.
Diffcheck correcto. No se publica ni se cierran issues remotas en esta tarea.

## Última validación del local y ajuste de escritorio

Ángel confirma los puntos1,3,4,5,6 de la última lista: nombre calle/número,
Pendiente/Comprado persistente en escritorio, tamaños320/767/768/1024/1440,
teclado/Enter/Escape y zoom200%, y comprobaciones en teléfono real de teclado,
arrastre y rotación. Se incorpora como evidencia humana reportada; el agente
no ha observado navegador, dispositivo ni mediciones de contraste.

- [x] **T-58 — Acciones de listas de Sitios sin recuadro también en escritorio.**
  El reporte del punto2 mostró que las reglas solo estaban en el breakpoint
  móvil. Se aplican a todos los anchos, sin cambiar campos/formulario, eventos,
  objetivo táctil ni foco. Ángel confirma después el acabado global final.

La evidencia anterior de tamaños/dispositivo pendiente queda sustituida por
esta confirmación. T-52 se considera validada por Ángel en los casos reportados;
los controles automáticos actuales de CA-08 siguen pendientes, sin ejecutarlos
contra su instrucción. No se marca completed todavía.

- [x] **T-59 — Aplicar el estilo limpio a toda la web por petición de Ángel.**
  Base compartida de acciones sin borde/relleno permanente; menús, navegación,
  pestañas, paginación, opciones de estanterías/Deseos, resultados de catálogo,
  listas de cuenta, valoraciones y vacíos adaptados. Tonos de texto por tema,
  selección y foco conservados. Campos/selectores de formulario, confirmaciones,
  superficies de diálogos y gráficos de estantería/mapa conservan sus excepciones.
  Validación visual final confirmada por Ángel; controles finales registrados abajo.

- [x] **T-60 — Formularios limpios salvo acceso/registro.** Variables heredadas
  en JournalLayout y consumidas por campos y SelectField: fondo transparente,
  línea inferior, sin marco. El fallback conserva Iniciar sesión/Crear cuenta.
  Las demás altas no están excluidas. Etiquetas/errores/foco y funcionalidad
  intactos; marcos de gestión retirados y convenciones actualizadas.
  Validación visual final confirmada por Ángel; controles finales registrados abajo.

## Verificación técnica final autorizada — 04/12/2026

Ángel confirma «1. Funciona» para los últimos ajustes visuales y pide crear y
ejecutar pruebas tanto frontend como backend y cerrar cuando den OK. Esta
autorización revoca la restricción anterior de no ejecutar pruebas/build.

Primera ejecución: un fallo Node por un doble de document anterior al título
móvil y cuatro expectativas PHP desactualizadas (URLs con per_page y alta de
Libros hacia detalle). Se actualizan según las decisiones aprobadas, conservando
las comprobaciones de contenido, permisos y número de registros.

Cobertura añadida:
- Node: título visible frente al oculto, ausencia de título, duplicado específico
  frente a fallo genérico, sustitución móvil de avisos pausados, cancelación de
  sus relojes, orígenes con ids locales coincidentes y política de escritorio.
- PHP: páginas15 para Películas/Series, per_page persistente, páginas fuera de
  rango y límite inválido; Wish status reversible/idempotente, miembro/autoría,
  datos no editados, valores inválidos, otra estantería, baja y fallo de escritura;
  nombres de Sitios con calle/número (incluido0), fallbacks, dirección completa,
  caché, consulta inversa y preservación de nombres manuales. Libros verifica
  detalle creado y duplicado sin inserción adicional, conservando Manga/Cómics.

Resultados del estado final:
- node --test tests/Frontend/*.test.js: **47 correctas, 0 fallos**.
- PHP8.5.12 con phpunit.xml y SQLite en memoria, vendor/bin/phpunit --colors=never:
  **129 pruebas, 3545 aserciones, 0 fallos, 2 omitidas**.
- Omisiones: DeploymentTest57/112 requieren un PostgreSQL aislado para el seeder
  de producción; no cubren ni bloquean este delta de interfaz/local SQLite.
- npm run build: **correcto, 806ms**. Vite restaurado después de compilar.
- Local: HTTP200 en localhost:8000/acceso, localhost:5173/@vite/client y
  localhost:5173/resources/js/app.jsx después de restaurar Vite.
- git diff --check: correcto; sin !important ni colores hexadecimales en módulos.

La política móvil de retirada de avisos se extrae mínimamente a una utilidad
existente para probar los relojes/orígenes; no cambia presentación ni contratos.
Revisión de diseño posterior sin hallazgos. No se automatiza navegador ni CI;
la evidencia DOM procede de Ángel. No se toca .env ni la base de uso local.
El plan original se conserva como histórico aprobado, sin reabrir puertas SDD.
Dictamen final documental de test_reviewer: **PASS**, sin bloqueos. Se completan
T-11/T-57 y se marca la spec completed el04/12/2026, según la condición de cierre
de Ángel. Las dos omisiones PostgreSQL son no bloqueantes y quedan registradas.

## Seguimiento diferido fuera del cierre

- [ ] **T-45 — Refactorizar PlacesView.** Aplazado por Ángel; no implementar ahora.
- [ ] **T-46 — Refactorizar ReadingSearch.** Aplazado por Ángel; no implementar ahora.

Estas dos tareas no forman parte del alcance de cierre aprobado y no se marcan
como implementadas. Tras el cierre, Ángel autoriza expresamente publicar todos
los cambios pendientes en feat/rediseno-interfaz-mvp, incluidas pruebas y
documentación. Esta publicación no incluye merge, despliegue ni cierre de issues.
