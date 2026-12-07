---
id: "043"
title: "Unificar el alta de lecturas y simplificar la edición de fichas"
status: completed
---

# 043 — Unificar el alta de lecturas y simplificar la edición de fichas

**GitHub Projects: `1.75` h estimadas.**

Inicio: 7 de diciembre de 2026, 20:55 CET.
Solicitud directa de Ángel, sin issue ni historia de usuario asociada.
Relacionada con las specs [020](../../ep-02-libros-y-mangas/020-alta-lecturas/spec.md),
[023](../../ep-02-libros-y-mangas/023-valorar-lecturas/spec.md),
[025](../../ep-06-gestion-contenido-metadatos/025-edicion-metadatos/spec.md)
y [042](../042-redisenar-ajustar-interfaz-mvp/spec.md).

## Problema y objetivo

Seleccionar un manga o cómic en el catálogo lleva a «Revisar ficha» y exige
«Guardar lectura», mientras Libros guarda al seleccionar y abre su detalle.
Además, la edición de lecturas muestra campos protegidos como controles
deshabilitados, y los formularios de valoración y datos comunes pueden estar
abiertos simultáneamente.

En las notas de valoración también aparece «Máximo 500 caracteres.» junto
al contador `N / 500`, duplicando la información del límite. Ángel solicita
revisar todos los campos donde se escriben notas del usuario y conservar
únicamente el contador como indicación permanente del límite.

Se busca añadir manga y cómics con la misma interacción directa de Libros, mostrar
solo controles editables en Libros, Manga y Cómics y permitir como máximo uno de los
dos formularios abierto en cada ficha. Son cambios de comportamiento y UX:
corresponde el flujo SDD completo.

Esta versión incluye el cuarto cambio solicitado: eliminar esa ayuda
redundante de las notas, conservando el contador y la validación actuales.

## Alcance incluido

- Alta de manga y cómics desde resultados: guardar al seleccionar y abrir la ficha
  guardada, desde la que se puede introducir puntuación y comentario.
- Eliminar el componente `ReadingSelectionReview` y sus referencias ejecutables,
  incluyendo imports y lógica dedicada exclusivamente a presentar esa revisión.
  Ninguna categoría de Lecturas utiliza esa vista, tampoco durante el envío
  ni para recuperarse de errores. Se conserva `ReadingInformation`, utilizado
  por el detalle de las fichas guardadas.
- En Libros, Manga y Cómics, ocultar los controles de metadatos protegidos. En el ejemplo
  comunicado, con título, autoría y fecha importados y descripción ausente,
  mostrar únicamente Descripción.
- Exclusividad entre «Tu valoración» y la edición de datos comunes en
  Películas, Series, Libros, Manga y Cómics. Incluye la variante
  «Cambiar fecha de visionado» de Películas y Series.
- Estados de envío, error, duplicados, teclado y conservación de borradores
  relacionados con estas interacciones.
- Por petición posterior de Ángel durante prueba local, reducir la altura
  inicial de todos los campos multilínea de la web (notas/descripciones),
  manteniendo redimensionado vertical manual, contenido completo, contador
  y edición. Vacíos parten de una fila con el mínimo de control existente.
- En «Guardar datos comunes» y su variante de fecha, conservar el botón
  deshabilitado sin cambios, usando cursor normal en lugar de espera.
  El cursor de espera se reserva al envío. Ajuste solicitado por Ángel
  durante la prueba local, sin cambiar las condiciones de guardado.
- Presentar la explicación de protección del catálogo como anotación secundaria,
  con color atenuado y tamaño compacto de los tokens existentes, conservando
  legibilidad. Ángel admite retirarla o atenuarla durante la prueba local;
  se conserva como ayuda discreta.
- Revisar las notas de Películas, Series, Libros, Manga, Cómics y Sitios,
  además de la descripción escrita por el usuario en Deseos: en sus campos
  editables de 500 caracteres, dejar solo el contador `N / 500` como ayuda
  permanente de longitud y retirar cualquier texto equivalente redundante.

## Alcance excluido

- Cambiar proveedores, búsquedas, APIs externas, datos o permisos.
- Modificar el alta manual o la elección de colección, número y recopilatorio
  en la búsqueda de Cómics.
- Recortar campos editables de fichas manuales o permitir modificar datos
  protegidos. Se conserva DT-007 y la política de la spec 025.
- Cambiar reglas de puntuación, comentario, concurrencia o guardado.
- Cambiar límites de longitud, forma de contar caracteres o eliminar errores
  de validación que explican un intento de superar el límite.
- Convertir las páginas de detalle en modales o rediseñar su apariencia.
- Coordinar los desplegables de ficha con menús u otros desplegables.
- Crear issues, publicar, desplegar o realizar commits.

## Actores

- Miembro de una estantería con permisos actuales para añadir y editar fichas
  y para guardar su propia valoración.

## Flujo principal

1. El miembro busca un libro, manga o cómic en el catálogo de su estantería.
   En Cómics, elegir una colección permite buscar su número o recopilatorio;
   solo seleccionar una ficha concreta inicia el alta.
2. Selecciona un resultado. La aplicación inicia el alta sin presentar una
   pantalla de revisión ni exigir confirmación ordinaria adicional.
3. Mientras guarda, muestra el estado de envío y evita envíos repetidos.
4. Tras el éxito, abre el detalle de la lectura creada, conservando el aviso de
   resultado existente. Allí están disponibles puntuación y comentario.
5. En una ficha, abrir «Tu valoración» cierra la edición de datos comunes;
   abrir esta última cierra «Tu valoración». Se pueden cerrar ambos.
6. En un libro, manga o cómic, la edición común presenta solo los campos que el miembro
   puede modificar. Los datos protegidos siguen visibles en la información
   de la ficha, sin repetirse como controles bloqueados.
7. Al escribir una nota, el contador muestra y actualiza `N / 500`, sin
   repetir debajo «Máximo 500 caracteres.» ni otra ayuda estática equivalente.

## Flujos alternativos y errores

- Un identificador externo ya presente en la estantería bloquea el alta con
  el aviso existente. Una coincidencia solo de título conserva el popup
  excepcional: confirmar guarda la selección original y cancelar permite
  continuar desde la búsqueda sin crear una ficha.
- Una selección caducada o inválida permite volver a elegir. Un fallo de
  búsqueda conserva la alternativa manual. Un fallo de guardado muestra
  error y permite reintentar o elegir otra ficha desde la búsqueda sin afirmar
  éxito. Se conserva el contexto de búsqueda disponible (consulta, colección
  y número de cómic), sin recuperar la vista «Revisar ficha».
- Un error de validación abre el formulario afectado y cierra el otro.
  El miembro puede alternar después entre ellos y el error sigue disponible
  al reabrir el formulario, sin forzar su reapertura continuamente.
- Plegar un formulario conserva los valores escritos durante la permanencia
  en la ficha; no guarda, descarta ni envía sus cambios.

## Reglas de negocio y casos límite

- Un manga sigue representando una serie completa. El alta conserva
  proveedor, identidad externa y metadatos recibidos, sin crear valoración
  hasta que el miembro la guarde.
- Cada cómic o recopilatorio sigue siendo una ficha independiente; seleccionar
  la colección no crea una lectura ni se añaden sus números automáticamente.
- El cambio de navegación tras el alta se limita a manga y cómics de catálogo;
  el alta manual conserva su comportamiento actual.
- Durante la consulta de la ficha seleccionada y su guardado se indica carga
  y se impiden envíos repetidos o cambios de selección/modo que puedan crear
  un registro inesperado. La revisión previa no se usa como estado de carga.
- Los duplicados se comprueban dentro de la estantería actual con las reglas
  vigentes; las demás estanterías no se ven afectadas.
- Los formularios de Libros, Manga y Cómics conservan los campos manuales editables. Una
  descripción importada sigue protegida; una ausente o manual mantiene la
  edición permitida. Si no queda ningún campo editable, no se muestra la
  sección ni un botón de guardar sin utilidad.
- La exclusividad es local a los dos formularios de cada ficha, también
  cuando la sección se abre para mostrar errores. Las operaciones en curso
  conservan sus bloqueos y resultados al plegar el formulario.
- Se conserva la composición, tipografía, paleta y estilo de campos y
  acciones de las convenciones de frontend. No se añaden controles nuevos
  para gestionar los desplegables.
- Eliminar la ayuda redundante no deja referencias accesibles a elementos
  inexistentes. El contador y los errores conservan su asociación con el
  campo. Los campos que ya muestran solo el contador mantienen ese patrón.

## Criterios de aceptación

- **CA-01:** Seleccionar un resultado concreto válido de Manga o Cómics guarda una única ficha
  en la estantería actual y abre su detalle, sin «Revisar ficha» ni una
  confirmación ordinaria. Desde ese detalle se puede guardar puntuación y nota.
- **CA-02:** La ficha creada conserva identidad externa y metadatos; aparece
  en su categoría tras recargar. Repetir la acción durante el envío no duplica
  el alta. Elegir una colección de cómics no guarda ninguna lectura; elegir
  su número o recopilatorio concreto guarda solo esa ficha.
- **CA-03:** Duplicado externo, coincidencia de título, selección inválida o
  caducada y fallo de guardado conservan sus protecciones y una recuperación
  utilizable, sin avisos de éxito falsos ni pérdida de la alternativa manual.
- **CA-04:** En Libros, Manga y Cómics, si solo falta la descripción, la edición muestra solo Descripción;
  título, autoría y fecha protegidos no aparecen como controles. Se puede
  guardar la descripción y verla tras recargar sin alterar los otros datos.
- **CA-05:** Los campos manuales editables de Libros, Manga y Cómics siguen disponibles;
  los protegidos no se pueden modificar. Si no hay campos editables, la sección
  de edición común no aparece. La información de la ficha conserva sus datos.
- **CA-06:** En Películas, Series, Libros, Manga y Cómics, abrir cualquiera
  de los dos formularios cierra el otro. Ambos pueden quedar cerrados.
  La variante «Cambiar fecha de visionado» cumple la misma exclusividad.
- **CA-07:** Escribir en un formulario, abrir el otro y volver al primero
  conserva los valores sin guardarlos. Un error abre únicamente el afectado;
  se puede alternar después sin perder borrador ni mensajes de validación.
- **CA-08:** Selección, alternancia y guardado son utilizables con toque y
  teclado, con foco visible y errores asociados. En móvil y escritorio los
  cambios no introducen desbordamientos ni controles inaccesibles. El foco
  tras el alta permite identificar la ficha abierta.
- **CA-09:** Libros, Películas y Series conservan su alta directa vigente;
  las altas manuales conservan su flujo actual. La exclusividad no cierra
  menús ajenos ni cambia reglas de autoría, permisos o guardado.
- **CA-10:** En los campos editables de notas de Películas, Series, Libros,
  Manga, Cómics y Sitios y en la descripción de Deseos, el límite permanente
  se comunica únicamente mediante `N / 500`; no aparece «Máximo 500 caracteres»
  ni ayuda estática equivalente. El contador se actualiza al escribir o borrar.
- **CA-11:** El contador y los errores siguen asociados al campo, sin
  referencias accesibles rotas. Se conservan el límite actual de 500, la forma
  vigente de contar y los errores reales por superar el máximo; quitar la
  ayuda no modifica notas guardadas ni sus reglas de validación.
- **CA-12:** No existe el componente `ReadingSelectionReview` ni quedan imports,
  renderizados o lógica exclusiva de esa revisión en el código de aplicación.
  En Libros, Manga y Cómics no aparece «Revisar ficha» durante carga, éxito,
  duplicados o errores. Sus detalles guardados siguen mostrando su información.
- **CA-13:** Ante coincidencia de título, confirmar el popup guarda la selección
  original y cancelar no crea una ficha. Duplicado externo, selección caducada
  o fallo de guardado permiten continuar en búsqueda conservando su contexto
  disponible, sin vista de revisión. Carga y bloqueos evitan cambios de modo
  o selección que provoquen altas inesperadas durante peticiones pendientes.

## Decisiones aprobadas

- Ángel solicita los tres cambios y confirma el alcance resumido en la
  conversación: ocultar campos bloqueados en Libros conservando los editables
  de fichas manuales y cerrar mutuamente los dos desplegables.
- El 07/12/2026 autoriza crear `fix/alta-manga-edicion-fichas` desde `dev`,
  registrar la tarea Git y preparar esta especificación. No aprueba todavía
  este artefacto ni autoriza plan o implementación.
- Posteriormente solicita incorporar la revisión global de las notas y
  retirar la ayuda estática redundante, dejando el contador `N / 500`.
- Amplía el alta directa a Cómics y solicita eliminar por completo la vista
  «Revisar ficha» y su código, también para los demás caminos que la usan.

- Durante implementación, Ángel indica expresamente que el filtrado de campos
  protegidos y la sección vacía deben aplicarse también a Manga y Cómics.
  Solicita corregirlo; esta indicación amplía CA-04–CA-05 a todas las lecturas
  y autoriza implementar ese delta conservando la política por procedencia.

## Revisión de diseño y usabilidad

Revisión de definición encargada al subagente `revision_diseno`, de solo
lectura, según `docs/proceso-sdd.md`. Basada en código y documentación;
sin navegador ni validación visual de la aplicación renderizada.

- Confirma la discrepancia tanto en la selección del cliente como en la
  redirección del servidor; ambos deben satisfacer CA-01.
- Recomienda filtrar por campos editables, siguiendo el formulario existente
  de Películas, para evitar recortar la edición manual aprobada.
- Propone ocultar la sección vacía, conservar borradores al plegar, mantener
  semántica y foco de teclado y abrir el formulario con errores.
- Advierte que la exclusividad debe limitarse a los dos formularios y no
  reutilizar una agrupación global que afecte a menús ajenos.

Las indicaciones directas de Ángel y la política vigente se distinguen de
las propuestas anteriores: estas últimas se incluyen para su aprobación
como parte de esta versión draft, sin constituir decisiones autónomas.

Revisión de esta versión por `revision_diseno`: **PASS**, sin bloqueos,
el 07/12/2026. Riesgos a verificar durante implementación: borradores,
reapertura por errores persistentes, exclusividad local y recuperación del alta.

Ampliación de notas revisada por `revision_diseno`: **PASS**, sin bloqueos,
el 07/12/2026, antes de incorporar este delta. La ayuda redundante se encuentra
en `CollectionRatingForm`, compartido por Películas, Series y Lecturas.
Sitios y Deseos ya usan contador sin esa ayuda. `Field` ya asocia el contador
y los errores al campo. La revisión recomienda conservar esa asociación y
los errores reales del límite. Evidencia de código, sin comprobación visual.

Ampliación de alta directa de Cómics y retirada de la vista revisada por
`revision_diseno`: **PASS**, sin bloqueos, antes de incorporar el delta.
Se incluyen criterios de selección concreta de cómic, recuperación desde
búsqueda y popup excepcional sin revisión previa. Riesgos: perder el contexto
de búsqueda, confirmar otra selección o crear fichas tras cambiar de modo
con una petición pendiente. Revisión de código, sin navegador ni escritura.

## Decisiones pendientes

- Ninguna para esta fase. Ángel aprueba expresamente la especificación 043
  completa el 07/12/2026 y solicita preparar el plan. La aprobación incluye
  los cuatro cambios, Cómics y eliminación de «Revisar ficha», recuperación,
  conservación de borradores y sección sin campos editables.
  Autoriza planificación, no implementación.

## Revisión de especificación

Revisión independiente por `revision_spec043` (`spec_reviewer`): **PASS**,
sin bloqueos, el 07/12/2026. Contrastados gobernanza, contexto, código actual
y política de procedencia. Riesgos no bloqueantes: distinguir el alta de
catálogo de la manual al cambiar la navegación y verificar exclusividad
durante errores y envíos. No se ejecutaron pruebas ni validación visual;
esta es una revisión de definición. El dictamen no aprueba la especificación.

Revisión de la versión ampliada, incluidos CA-10–CA-11, por
`revision_spec043`: **PASS**, sin bloqueos, el 07/12/2026. Se confirma la
distinción entre ayuda estática y errores reales y la cobertura de las
referencias accesibles. Se mantienen los riesgos anteriores. Revisión
documental y de código, sin pruebas ni validación visual. En ese momento
quedaba pendiente la aprobación humana, concedida después según el apartado
«Decisiones pendientes».

Revisión de la versión completa con alta directa de Cómics y retirada de
«Revisar ficha» por `revision_spec043`: **PASS**, sin bloqueos, el 07/12/2026.
Confirma CA-01–CA-02 y CA-12–CA-13 y la conservación del resto del alcance.
Riesgos: contexto de búsqueda de cómics, selección original en confirmación,
bloqueos durante peticiones y separación de altas manuales y de catálogo.
Sin pruebas ni validación visual. La aprobación humana posterior figura en
«Decisiones pendientes».

Revisión previa de diseño del delta de Manga/Cómics: **PASS**, sin bloqueos.
Se conserva edición manual, información de ficha, payload/versionado y valoración
sin sección de metadatos. Revisión de código, no observación renderizada.

## Cierre local

Inicio: 07/12/2026, 20:55 CET. Cierre local: 07/12/2026, 22:37 CET.
Tiempo transcurrido: 1 h 42 min, sin pausas comunicadas. Se usa el tiempo
transcurrido como estimación y se redondea en cuartos de hora según el proceso
SDD; no se ha comunicado tiempo efectivo descontando pausas.

Ángel confirma su prueba local satisfactoria y solicita verificación/cierre,
publicación e integración en dev. La matriz final, controles automatizados y
límites están en tasks.md. Revisiones finales de diseño y test_reviewer:
**PASS**, sin bloqueos. Se completa la especificación y sus tareas.

La verificación usa catálogos y errores simulados en una base aislada; no
acredita disponibilidad real de proveedores ni despliegue. Sitios/Deseos se
revisan por código. No se modifican `.env`, dependencias ni datos habituales.

Al completar el cierre local quedaban pendientes commit final, publicación
de la rama, integración en dev y observación de CI. Después Ángel autoriza
el commit exacto y las 19 rutas, publicar la rama, integrar por avance rápido
en dev y publicar dev. El resultado externo se comprueba en refs y CI, sin
atribuirlo anticipadamente a este cierre documental. No se actúa sobre main ni se despliega. La rama de
trabajo se conserva; su borrado no está autorizado en esta solicitud.
