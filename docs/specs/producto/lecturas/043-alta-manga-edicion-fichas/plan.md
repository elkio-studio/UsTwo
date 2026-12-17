---
spec: "043"
status: approved
---

# Plan técnico — 043

## Resumen

Implementar la especificación aprobada el 07/12/2026 dentro de los componentes
y contratos actuales Laravel/Inertia/React, con un único agente escritor.
Sin dependencias nuevas, migraciones, cambios de proveedor o rediseño.
Ángel aprueba este plan y solicita implementar todos los cambios el 07/12/2026.

## Componentes afectados

- `ReadingCreate`: coordinar todas las altas de catálogo sin vista previa.
- `ReadingSearch` y, si hace falta para bloqueos, `ReadingSearchResults`:
  conservar el contexto de búsqueda durante el envío y mostrar carga.
- `ReadingSelectionReview`: eliminar componente, import y lógica exclusiva.
  Conservar `ReadingInformation`, utilizado por `ReadingDetail`.
- `ReadingController::store`: dirigir las altas de catálogo al detalle creado,
  conservando la redirección actual de las altas manuales por categoría.
- `ReadingMetadataForm`: mostrar solo campos de `editableMetadata`, siguiendo
  el patrón ya existente en `MovieMetadataForm`; ocultar sección vacía.
  Aplicar el filtrado a todas las lecturas: Libros, Manga y Cómics, según
  corrección expresa solicitada por Ángel durante implementación.
- `ReadingDetail`, `CollectionEntryDetail`, `CollectionRatingForm`,
  `ReadingMetadataForm`, `MovieMetadataForm` y `MetadataSection`: coordinar
  apertura de los dos formularios por ficha.
- `CollectionRatingForm`: retirar ayuda estática y su ID/referencia sobrantes.
  Revisar notas de `PlaceForm` y descripción de `WishForm`, ya con contador.
- Por ajuste posterior de Ángel, `Field` inicia los textarea con una fila,
  respetando cualquier `rows` explícito, y `global.css` retira el mínimo de
  6rem: heredan el mínimo de control de 44px y mantienen `resize: vertical`.
  No se añade máximo de altura ni se recorta contenido, y no cambian inputs.
- `MetadataSection`: por ajuste solicitado durante prueba local, presentar su
  explicación con `--cinema-muted`, `--font-size-compact` e interlineado 1.5,
  mediante clase del módulo propio; sin transparencia ni cambios en errores.
- Por ajuste posterior de Ángel, los botones de guardar metadatos/fecha
  comunican `aria-busy` según el envío. El módulo existente de `ActionButton`
  aplica cursor normal únicamente al deshabilitado con `aria-busy="false"`,
  con especificidad suficiente frente a la regla global, sin `!important`.
- `tests/Feature/ReadingsTest.php`, pruebas existentes pertinentes y documentos
  de cierre de la spec. No crear un subsistema de formularios nuevo.

## Contratos, datos e interfaces

- Mantener endpoints, payloads, selección firmada y caducidad actuales.
  Usar `selection` presente y validada para distinguir alta de catálogo;
  no decidir la nueva redirección únicamente por `category`.
- `ReadingCreate` conserva la búsqueda montada en modo catálogo. Recibe
  `{ reading, selection }`, envía esa selección mediante `useFeedbackForm`
  y mantiene un bloqueo inmediato frente a selecciones/envíos repetidos.
  Pasar el estado de guardado a la búsqueda para deshabilitar selección,
  cambio de colección y cambio a manual mientras corresponda.
- Conservar `query`, colección, número y resultados al fallar o cancelar
  confirmación. Elegir colección de cómics continúa siendo navegación de
  búsqueda; solo `/catalogo/ficha` con un resultado concreto inicia el alta.
- Tratar `confirm_title` en la respuesta del intento actual, sin depender de
  un segundo clic sobre «Guardar lectura». Abrir el popup común existente
  una vez terminado el intento; confirmar reenvía la selección original con
  `confirm_title: true`, cancelar libera la búsqueda sin crear registro.
  No reutilizar selecciones antiguas ni dejar transformaciones en otro envío.
- Conservar `useFeedbackForm` y la pila común de fallos generales. Revisar
  su interacción con el popup y `onFinish` sin ampliar el contrato global
  del adaptador por defecto. Los fallos de ficha/guardado vuelven a búsqueda.
- Estado de apertura local en cada página de detalle: `null`, valoración o
  metadatos. Pasar apertura y callback a los formularios; mantenerlos montados
  para conservar borradores y peticiones. No usar el grupo global de menús.
- Los formularios notifican un nuevo resultado de validación que requiere
  apertura. No mantener efectos que fuercen abrir por el mero hecho de que
  siga existiendo un error. Sincronizar el toggle nativo con el estado sin
  que el cierre del panel anterior cierre el recién abierto.
- `MetadataSection` admite las props de apertura y evento a través de su
  contrato actual. Conservar su summary alternativo de fecha de visionado.
- Filtrar campos visibles sin alterar permisos del servidor, cálculo de
  cambios ni `metadata_version`. No enviar campos protegidos ocultos.
- El popup no expone callback de cancelación al formulario. No dejar un
  bloqueo local dependiente de ese callback inexistente: terminar el bloqueo
  de envío antes de abrir el diálogo modal y capturar la selección original
  en su acción. El diálogo existente bloquea la interacción con la búsqueda
  hasta confirmar/cancelar; comprobar su cierre y restauración de foco.
- Retirar `hintId`, `useId` y `aria-describedby` exclusivos de la ayuda
  redundante en valoración. `Field` mantiene su contador y asociación accesible
  de contador/errores; no cambiar su límite Unicode ni ocultar errores reales.

## Fases de implementación

1. Comprobar registro Git, diff, contexto aprobado y revisión de diseño previa.
2. Alta directa: distinguir origen en servidor, coordinar búsqueda/envío/popup
   y eliminar la revisión previa y sus referencias ejecutables.
3. Simplificar campos de edición de Libros, Manga y Cómics manteniendo reglas por procedencia.
4. Coordinar desplegables de ambas páginas de detalle y apertura ante errores.
5. Retirar ayuda redundante y comprobar el inventario de notas del usuario.
6. Ejecutar controles automatizados y pruebas de interacción proporcionadas;
   revisión de diseño del resultado y `$ustwo-verify` con `test_reviewer`.
7. Registrar evidencias reales y cierre documental si todo cumple, dejando
   expresos los controles no ejecutados y las acciones externas pendientes.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
|---|---|
| CA-01 | PHPUnit con catálogos simulados para alta de Manga y Cómics: redirección al ID creado. Comprobar en interfaz selección → detalle → valoración. |
| CA-02 | Mantener pruebas de identidad externa, pertenencia y recopilatorio; probar selección de colección sin alta y doble activación durante envío. |
| CA-03 | Probar duplicado externo/título, selección inválida/caducada y fallo de persistencia con base de pruebas; en interfaz comprobar recuperación y aviso correcto. |
| CA-04 | Libro, manga y cómic de catálogo con solo descripción editable: guardar y recargar; pruebas de protección existentes y control visual de campos. |
| CA-05 | Lectura manual de cada categoría, catálogo parcialmente editable y catálogo sin campos editables; verificar formulario y payload sin protegidos. |
| CA-06 | Alternar en las cinco categorías, incluidas edición de fecha y sección ausente: nunca dos abiertas y posibilidad de cerrar ambas. |
| CA-07 | Borradores en ambos sentidos, fallo de validación y petición pendiente mientras se pliega; comprobar datos, mensajes y resultado. |
| CA-08 | Interfaz en móvil (390 px) y escritorio (1280 px), teclado, Enter/Espacio en summaries, foco tras navegación/popup y ausencia de desbordamiento. |
| CA-09 | PHPUnit de redirecciones manuales por categoría y regresión de Libros/Películas/Series; comprobar que menús ajenos no participan. |
| CA-10 | Inventario de notas de las cinco colecciones, Sitios y descripción de Deseos: escribir/borrar y comprobar solo N / 500 como ayuda permanente. |
| CA-11 | Conservar pruebas de `textLimit`, probar 0/500/501 y Unicode; comprobar etiquetas, contador y errores asociados sin IDs inexistentes. |
| CA-12 | Buscar componente/imports/renderizados y lógica exclusiva retirada; build y recorrer carga/éxito/error en las tres lecturas sin revisión. Las referencias históricas documentales se conservan. |
| CA-13 | Popup de título: confirmar selección original o cancelar; error/caducidad conserva consulta/colección/número; bloquear selecciones/modo durante peticiones. |

Actualizar las pruebas de redirección de catálogo en `ReadingsTest.php` sin
cambiar las expectativas manuales. Ampliar casos significativos en archivos
existentes; no instalar un runner DOM ni presentar pruebas Node de utilidades
como evidencia de interacción React. La coordinación de componentes y foco
requiere comprobación en interfaz renderizada.

Controles derivados del repositorio: `npm.cmd run build`,
`node --test tests/Frontend/*.test.js`, PHPUnit usando PHP 8.5 independiente,
configuración SQLite en memoria de `phpunit.xml` y `git diff --check`.
Ejecutar primero las pruebas de Lecturas y metadatos/feedback relacionadas;
después una pasada de la suite PHP y frontend existente. No repetir sin una
razón nueva. Verificar versión/ruta PHP según README, sin editar `.env`.

La comprobación renderizada se realizará con la web local y datos de prueba
autorizados; si requiere arrancar servicios o escribir datos de la base de uso,
acordar primero ese alcance. Si no está disponible, registrar el pendiente y
pedir evidencia a Ángel; no afirmar validación visual ni completar el cierre
con controles necesarios pendientes.

## Documentación

- Actualizar `tasks.md`, estado de spec y `MEMORY.md` con evidencia real.
- Actualizar la descripción vigente de Lecturas en README si documenta el
  flujo modificado; no reescribir specs históricas cerradas ni crear informes
  paralelos. Conservar trazabilidad de la nueva spec respecto de la 020.

## Despliegue y compatibilidad

- Sin migraciones ni servicios nuevos. Compatibilidad con fichas, IDs,
  valoraciones y datos existentes; conservar la política DT-007.
- Build de producción local como control. Push, integración, despliegue y
  commits quedan fuera; requieren sus permisos específicos posteriores.
- Un único escritor. Revisores de diseño, plan y verificación solo leen.

## Riesgos y medidas

- Desmontar búsqueda pierde colección y consulta: mantenerla montada.
- `confirm_title` exige un popup tras respuesta asíncrona: esperar fin del
  envío, capturar selección original y comprobar cancelación/confirmación.
- Doble envío o cambio de modo: bloqueo inmediato además del estado visual.
- Desplegables nativos y React pueden desincronizarse: tratar apertura/cierre
  por identidad, comprobar errores nuevos y no desmontar los formularios.
- Campos heredados largos: conservar conteo y posibilidad de reducción de
  `Field`; quitar una ayuda estática no cambia validación ni contenido.
- Limitaciones de evidencia: separar inspección de código, pruebas servidor,
  utilidades Node e interacción real en el informe de verificación.

## Revisiones

El 07/12/2026, `revision_diseno` y `revision_plan043` (`plan_reviewer`)
emiten **PASS**, sin bloqueos. Revisión de documentos y código, sin navegador
ni implementación. Riesgos registrados: eventos tardíos de toggle, selección
original/transformaciones en popup asíncrono, cancelación sin callback público
y alcance inicialmente limitado a Libros del componente compartido (ampliado
expresamente después por Ángel a Manga/Cómics). Se explicitan
estas precauciones en el contrato anterior. Aprobado expresamente por Ángel
el 07/12/2026, junto con solicitud explícita de implementación.
