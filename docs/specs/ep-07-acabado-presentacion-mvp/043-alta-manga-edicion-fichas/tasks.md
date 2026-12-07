---
spec: "043"
status: completed
---

# Tareas — 043

## Estado de verificación actual

El 07/12/2026 Ángel confirma que ha probado los cambios en local y funcionan,
acepta el resultado y solicita verificación final, cierre si procede y
publicación/integración en dev. Esta aceptación es general: no se le atribuyen
tamaños, teclado o casos excepcionales que no haya detallado.

La evidencia renderizada adicional del agente figura al final de este archivo.
Los BLOCKED y pendientes anteriores describen revisiones previas, no el
resultado de la nueva auditoría solicitada después de obtener esa evidencia.

- [x] **T-01 — Comprobar contexto y diseño antes de implementar**
  - Criterios: CA-01–CA-13.
  - Verificar aprobación del plan, petición explícita de implementación,
    registro Git y revisión de diseño previa. Único escritor principal.
  - Evidencia esperada: comprobaciones y dictamen de diseño sin escritura.
  - Resultado: plan aprobado y solicitud explícita de implementación el
    07/12/2026; rama/registro correctos. `revision_diseno`: PASS previo.
- [x] **T-02 — Dirigir altas de catálogo al detalle conservando altas manuales**
  - Criterios: CA-01, CA-02, CA-03, CA-09.
  - Ajustar `ReadingController::store` y pruebas de redirección existentes,
    distinguiendo selección validada y alta manual. Conservar duplicados.
  - Evidencia esperada: PHPUnit con Manga/Cómics/Libros de catálogo y manuales.
  - Resultado: `store` distingue selección validada y conserva la excepción
    manual de Libros. Pruebas existentes actualizadas y caso adicional para
    Manga/Cómics con selección firmada inválida/caducada, confirmación por
    título, identidad, ausencia de valoración inicial y bloqueo de duplicado.
- [x] **T-03 — Coordinar selección directa, errores y popup de duplicado**
  - Criterios: CA-01, CA-02, CA-03, CA-08, CA-12, CA-13.
  - Cambiar `ReadingCreate` y bloqueo de búsqueda sin desmontarla; conservar
    contexto y selección original. Eliminar `ReadingSelectionReview` y su
    lógica exclusiva, conservando la información de fichas guardadas.
  - Evidencia esperada: build, búsqueda de referencias, doble activación,
    colección/número y recuperación sin revisión, popup confirmar/cancelar.
- [x] **T-04 — Mostrar únicamente metadatos editables de Lecturas**
  - Criterios: CA-04, CA-05, CA-09.
  - Filtrar controles y ocultar sección vacía; conservar cambios/versionado.
    Aplicar a Libros, Manga y Cómics por corrección expresa de Ángel.
  - Evidencia esperada: catálogo con descripción ausente, manual y sin campos
    editables; guardado persistente y pruebas de protección vigentes.
- [x] **T-05 — Coordinar apertura de valoración y datos comunes por ficha**
  - Criterios: CA-06, CA-07, CA-08, CA-09.
  - Coordinar ambas páginas y componentes manteniendo formularios montados,
    errores nuevos y variante de fecha, sin agrupación global de menús.
  - Evidencia esperada: cinco categorías, apertura/cierre mutuo, borradores,
    errores y envíos pendientes; teclado y menús ajenos conservados.
- [x] **T-06 — Retirar ayuda redundante e inventariar notas**
  - Criterios: CA-10, CA-11.
  - Retirar texto e ID/referencia exclusivos; revisar notas de colecciones,
    Sitios y descripción de Deseos. Conservar contador y errores.
  - Evidencia esperada: inventario de campos, actualización del contador,
    0/500/501 y Unicode, asociaciones accesibles sin referencias rotas.
- [x] **T-07 — Verificar implementación y revisar diseño final**
  - Criterios: CA-01–CA-13.
  - Build, Node, PHPUnit y diff check según plan; matriz de interacción en
    móvil/escritorio y revisión de diseño de solo lectura del resultado.
    Aplicar `$ustwo-verify` y solicitar `test_reviewer` con evidencia por CA.
  - Evidencia esperada: resultados reales, dictámenes y límites declarados;
    pendientes de interfaz bloquean el cierre si faltan controles necesarios.
- [x] **T-08 — Registrar cierre y pendientes externos**
  - Criterios: CA-01–CA-13.
  - Tras verificación completa, actualizar spec/tasks/MEMORY y README cuando
    corresponda. Registrar fechas y tiempo según proceso SDD.
  - Evidencia esperada: trazabilidad por criterio y estado documental fiel.
    Sin staging, commit, push ni despliegue por esta tarea.

## Evidencias de implementación y controles — 07/12/2026

- T-03: implementada alta de todas las lecturas desde selección; búsqueda
  montada, bloqueo inmediato, popup con selección original y eliminación de
  `ReadingSelectionReview`. `onSuccess` enfoca el h1 de la ficha mediante RAF.
  Pendiente verificar interacción renderizada y recuperación de contexto.
- T-04: `ReadingMetadataForm` filtra por `editableMetadata` en
  las tres categorías y retorna null sin campos. Servidor/versionado sin cambios.
  Pendiente comprobación visual y guardado desde interfaz.
- T-05: estado exclusivo local en `ReadingDetail` y `CollectionEntryDetail`,
  callbacks de toggle y apertura en nueva respuesta de error. Formularios
  montados. Pendientes interacción real, teclado y borradores.
- T-06: eliminados texto/ID/referencia redundantes en `CollectionRatingForm`.
  Inventario `PlaceForm`/`WishForm`: ya tienen contador de 500 sin ayuda
  redundante. `Field` y `textLimit` intactos. Pendiente comprobar asociación
  accesible y contador en interfaz.
- `npm.cmd run build`: PASS, última ejecución 1.04 s tras añadir foco.
- `node --test tests/Frontend/*.test.js`: 47 correctas, 0 fallos. Pruebas de
  utilidades, no ejecución DOM ni evidencia de interacción React.
- PHP 8.5.12 independiente, `-c php.ini`, `-d extension_dir=.../ext`,
  `-d extension=pdo_sqlite`, `vendor/bin/phpunit --colors=never`: 130 pruebas,
  3590 aserciones, 0 fallos, 2 omitidas heredadas; SQLite en memoria según
  `phpunit.xml`. Duración PHPUnit 10.884 s. La pasada previa focalizada de
  Lecturas/metadatos/feedback: 36 pruebas, 1249 aserciones correctas.
- Prettier instalado con la extensión VSCode: aplicado al JSX modificado y
  check correcto. Primer comando incluyó por error el archivo eliminado,
  informó ausencia; el check posterior se limitó a archivos existentes y pasó.
- `git diff --check`: PASS. Búsqueda en `resources/js` sin referencias a
  `ReadingSelectionReview`, «Revisar ficha» ni «Máximo 500 caracteres».
- `revision_diseno`: revisión de código favorable sin bloqueos confirmados;
  delta de foco PASS por inspección. No hay observación renderizada.
- Motor Impeccable no instalado; se consultaron contexto y referencias locales
  sin descarga, instalación ni reparaciones automáticas.
- Autorización de servidor temporal con base aislada y datos ficticios
  solicitada a Ángel, con alternativa de validación manual. Pendiente respuesta;
  no se ha arrancado servicio ni realizado comprobación de navegador.
- La spec conserva estado approved y T-03–T-08 no se cierran mientras falten
  sus evidencias necesarias. No se modifican `.env` ni la base de uso local.
- Auditoría `revision_final043` (`test_reviewer`): **BLOCKED** por falta de
  comprobación renderizada, sin defecto funcional confirmado por lectura.
  CA-06–CA-08/CA-13 requieren alternancia, borradores, validación, operaciones
  pendientes, popup, foco y móvil/escritorio; los demás CA mantienen sus
  controles de interfaz pendientes además de la evidencia automatizada.
  No se marca spec completed ni se realiza cierre documental.

## Corrección durante prueba local

Ángel detecta campos importados visibles en Manga/Cómics y solicita ocultarlos.
Se elimina la condición exclusiva de Libros y se muestran únicamente campos de
`editableMetadata` en las tres categorías. Si no queda ninguno, se oculta la
sección. Se simplifican controles visibles, conservando bloqueo de envío,
validación, cálculo de cambios y `metadata_version`. Diseño previo PASS.
La petición autoriza este delta; no modifica el resto del alcance ni autoriza Git.

Controles del delta: Prettier PASS; build en directorio temporal PASS (822 ms),
sin interrumpir Vite; módulo JSX servido por Vite HTTP 200 sin condición por
categoría; diff check PASS. Diseño posterior PASS por inspección.
`test_reviewer` no detecta defectos del delta, conserva BLOCKED de cierre por
validación renderizada pendiente, incluyendo CA-04–CA-05 en Manga/Cómics.

Ángel admite retirar o atenuar la explicación sobre datos protegidos. Se
conserva como anotación secundaria en `MetadataSection`, clase de su módulo
propio con tokens existentes de color atenuado y tamaño compacto, interlineado
1.5. Diseño previo favorable; build temporal PASS (818 ms), Vite CSS HTTP 200
y Prettier PASS tras aplicar formato. No cambia validación ni campos; pendiente
contrastar jerarquía en la interfaz real con el resto de la verificación visual.

Ángel solicita eliminar el cursor de espera de «Guardar datos comunes» cuando
está bloqueado sin cambios. Se añade `aria-busy` según `form.processing` a los
botones de metadatos de Lecturas y Películas/Series (incluida fecha). CSS del
botón compartido usa cursor normal solo para disabled con aria-busy false;
durante envío conserva espera. Bloqueo, opacidad y reglas de guardado intactos.
Revisión previa de diseño favorable. Pendiente comprobar cursor renderizado
en ambos estados dentro de la verificación visual aún abierta.

Controles del cursor: build temporal PASS (815 ms), CSS Vite HTTP 200,
Prettier final y diff check PASS. Diseño posterior PASS por inspección: sin
cambios en disabled, con espera preservada durante envío. Sin observación
renderizada ni nuevas pruebas de servidor para este ajuste de presentación.

Ángel solicita compactar todos los campos multilínea conservando el tirador
para ampliarlos. `Field` usa una fila inicial (rows explícito prevalece) y
`global.css` retira min-height 6rem; sigue vigente el mínimo de control 44px
y resize vertical sin máximo. No se alteran valor, contador, límites ni inputs.
Diseño previo favorable. Pendiente comprobar altura, expansión y edición de
notas largas en interfaz dentro de la verificación visual abierta.

Controles del campo compacto: build temporal PASS (1.11 s), módulos Field y
CSS Vite HTTP 200, Prettier final y diff check PASS. Cambio limitado a una
prop y retirada de la altura mínima anterior, sin pruebas nuevas que dupliquen
el CSS ni repetición de pruebas de servidor ajenas al ajuste.

## Verificación final — 07/12/2026

- PHP 8.5.12, `vendor/bin/phpunit --colors=never`, opciones independientes
  de php.ini/ext y PDO SQLite descritas arriba: **130 pruebas, 3590 aserciones,
  0 fallos, 2 omitidas heredadas**, 12.040 s. Base en memoria de phpunit.xml.
- `node --test tests/Frontend/*.test.js`: **47 correctas, 0 fallos**.
- Prettier instalado con VSCode, check sobre todos los JSX/CSS modificados y
  el módulo nuevo: **PASS**. `git diff --check`: **PASS**.
- Build mediante `npm.cmd run build -- --outDir <directorio temporal único>`:
  **PASS**, última pasada **1.04 s** después de corregir foco del popup.
  Se usó salida temporal para conservar Vite en funcionamiento y no sustituir
  los recursos locales mientras Ángel prueba. Sin dependencias nuevas.
- Navegador IAB mediante CUA, sin Brave. Laravel temporal en 127.0.0.1:8013,
  SQLite y sesiones en directorio temporal exclusivo, cuentas/fichas ficticias,
  catálogos simulados con Http::fake y sin peticiones reales a proveedores.
  Las migraciones se aplicaron solo a esa base aislada. El servidor temporal
  está detenido, la pestaña cerrada y el viewport restaurado. Laravel 8000 y
  Vite 5173 pedidos por Ángel siguen activos. `.env` y base habitual intactos.
- Los primeros ajustes del harness temporal (middleware y simulación de error)
  no son cambios de aplicación ni se presentan como defectos del producto.

| Criterios | Evidencia final y límites |
|---|---|
| CA-01–CA-02 | UI real con catálogo simulado: Manga nuevo → detalle id7, Cómic colección → número4 → detalle id9, sin revisión. Botones/búsqueda/manual bloqueados durante petición. PHPUnit cubre redirecciones, identidad y única ficha. |
| CA-03 | UI: duplicado externo de cómic muestra aviso y conserva colección/número4/resultados. PHPUnit cubre selección inválida/caducada, título, duplicado externo y persistencia fallida. No se afirma fallo de red real del proveedor. |
| CA-04–CA-05 | Libro importado: solo Descripción y guardado persistente al volver a abrir. Manga importado: solo Descripción; manga completo: sección de metadatos ausente, valoración disponible. Cómic importado: solo Autoría/Descripción ausentes. Manuales de las tres categorías mantienen campos. PHPUnit protege procedencia y versionado. |
| CA-06–CA-07 | Diez recorridos en cinco categorías × 1280/390 px: Enter/Espacio abren valoración/metadatos mutuamente y conservan borradores. Variante fecha de Series incluida. Error de valoración simulado durante envío con metadatos abiertos: abre solo valoración, conserva borrador; alternar después no la reabre continuamente. |
| CA-08 | Foco visible outline solid en summaries con teclado; sin desbordamiento horizontal en diez recorridos. Alta directa y confirmación enfocan H1 destino. Cancelar/Escape enfocan H1 origen tras corrección mínima descrita debajo. Capturas observadas en móvil y escritorio; viewport restaurado. |
| CA-09 | PHPUnit conserva rutas de altas manuales por categoría y regresión de colecciones. Exclusividad local solo en las dos páginas y formularios montados; no cambia agrupación de menús ni permisos. |
| CA-10–CA-11 | UI: contador500/500 y referencias accesibles válidas; intento501 se rechaza conservando500 y muestra error real. Node cubre Unicode y reducción de textos heredados largos. Inventario de notas de las cinco colecciones y campos de Sitios/Deseos sin ayuda redundante; Sitios/Deseos se revisan por código, sin una segunda prueba de mapas/servicios. |
| CA-12 | Componente eliminado y búsqueda sin referencias ejecutables a ReadingSelectionReview/Revisar ficha. UI de alta, duplicado y recuperación sin esa vista; información de detalles conservada. |
| CA-13 | UI: popup por título de manga cancela sin alta y conserva consulta/resultados; confirmar crea selección original id8. Duplicado externo de cómic conserva colección/número. Invalidación/caducidad respaldadas por PHPUnit y bloqueo inmediato por refs revisado en código. |

Otros ajustes aceptados: anotación secundaria calculada en DOM a 14px y color
rgb(224,188,160); botón sin cambios disabled/aria-busy=false/cursor default y
enviando disabled/aria-busy=true/cursor wait. Textareas iniciales44px;
500 caracteres editables con scroll interno. Tirador nativo comprobado:44→174px,
conserva174px al alternar formularios. Sin overflow horizontal en móvil.

La nueva comprobación detectó un defecto de foco al cancelar el popup:
su origen era BODY tras deshabilitar el resultado. Se volvió puntualmente a
implementación aprobada, con revisión previa de diseño favorable. Antes de
abrir la confirmación, ReadingCreate enfoca H1 con preventScroll; el mecanismo
existente captura/restaura ese origen. Repetidos Cancelar y Escape en UI:
ambos devuelven H1 «Añadir manga» conservando consulta «Manga» y resultados.
La corrección se limita al popup de duplicado de Lecturas. Build/formato/diff
repetidos después del cambio; la suite PHP no se repite por una línea de foco.

Dictámenes finales `revision_diseno` y `revision_final043` (`test_reviewer`):
**PASS**, sin bloqueos. Resuelven los BLOCKED históricos anteriores con la
nueva evidencia registrada. Ambos revisan código/evidencia de solo lectura,
sin atribuirse navegación propia. La validación manual general de Ángel se
mantiene separada de las comprobaciones específicas del agente principal.

T-03–T-07 completadas con la matriz anterior. T-08: cierre local registrado en
spec.md y MEMORY.md; README no documenta el flujo modificado y no necesita
cambio. Pendientes las operaciones Git externas y CI, no la implementación.

## Cierre Git autorizado

Ángel autoriza expresamente el commit con estas 19 rutas y este mensaje,
y después publicar la rama, integrar por avance rápido en dev y publicar dev.

Rama de trabajo: `fix/alta-manga-edicion-fichas`. Commit final autorizado:
`fix: unificar altas de lecturas y edición de fichas`.

Preparar únicamente estas rutas literales, revisar el diff staged y crear
un único commit; tras su éxito, retirar las dos claves del registro activo:

```text
MEMORY.md
app/Http/Controllers/ReadingController.php
resources/css/global.css
resources/js/components/ActionButton/ActionButton.module.css
resources/js/components/CollectionRatingForm/CollectionRatingForm.jsx
resources/js/components/Field/Field.jsx
resources/js/components/MetadataSection/MetadataSection.jsx
resources/js/components/MetadataSection/MetadataSection.module.css
resources/js/pages/MovieDetail/CollectionEntryDetail/CollectionEntryDetail.jsx
resources/js/pages/MovieDetail/MovieMetadataForm/MovieMetadataForm.jsx
resources/js/pages/Readings/ReadingCreate/ReadingCreate.jsx
resources/js/pages/Readings/ReadingDetail/ReadingDetail.jsx
resources/js/pages/Readings/ReadingMetadataForm/ReadingMetadataForm.jsx
resources/js/pages/Readings/ReadingSearch/ReadingSearch.jsx
resources/js/pages/Readings/ReadingSelectionReview/ReadingSelectionReview.jsx
tests/Feature/ReadingsTest.php
docs/specs/ep-07-acabado-presentacion-mvp/043-alta-manga-edicion-fichas/spec.md
docs/specs/ep-07-acabado-presentacion-mvp/043-alta-manga-edicion-fichas/plan.md
docs/specs/ep-07-acabado-presentacion-mvp/043-alta-manga-edicion-fichas/tasks.md
```

Publicación/integración solicitada: publicar esa rama en origin, cambiar a dev,
integrar con `git merge --ff-only fix/alta-manga-edicion-fichas` y publicar dev.
Comprobar refs remotas antes de actuar; si aparece divergencia, detenerse sin
fetch/pull/rebase/reset/stash, resolver conflictos ni forzar. No crear commit
de merge. Observar después CI de dev. Sin despliegue ni borrado de ramas.

Inspección previa: índice vacío; rama y registro coinciden, base y dev local
`3543838d1c85bf41abfb3bf11aad0d3cf3db6c5e`. `git ls-remote` confirma origin/dev
en ese mismo commit y ausencia de rama remota de trabajo al preparar el cierre.
Estas comprobaciones son de solo lectura. El permiso concreto posterior se
registra al inicio de esta sección. El resultado externo se comprueba mediante
refs de Git y CI; esta documentación describe la secuencia autorizada, no
afirma anticipadamente su ejecución.
