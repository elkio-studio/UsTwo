---
spec: "050"
status: approved
---

# Plan técnico — 050

## Resumen

Aplicar la tabla aprobada usando un resolvedor PHP pequeño en App/Support,
acorde con los helpers existentes. Ese archivo será la única fuente editorial:
resolverá los textos antes de servirlos y los entregará también a Inertia.
El cliente solo presenta esos valores. Sin SSR nuevo, archivos de traducción,
dependencias, búsquedas globales de duplicados ni cambios de encabezados.
Spec aprobada; este plan necesita aprobación y solicitud posterior de ejecución.

## Componentes afectados

- Nuevo `app/Support/PageMetadata.php`: tabla aprobada, normalización y títulos cortos
  y presupuesto Unicode; función pura respecto a consultas y persistencia.
- Acciones de renderizado de `SpaceController`, `AccountController`,
  `CollectionController`, `ReadingController`, `PlaceController` y `WishController`:
  añadir metadatos resueltos con los modelos que ya tienen autorizados.
- `routes/web.php`: props de acceso/registro y créditos; sin añadir rutas.
- `bootstrap/app.php`: metadatos de la404 existente, conservando su handler.
- `resources/views/app.blade.php`: title/description del HTML inicial.
- Nuevo `resources/js/components/PageHead/PageHead.jsx`, sin CSS: adapta los
  datos resueltos al Head existente. `JournalLayout`, `AccessLayout` y NotFound
  lo usan en lugar de sus Head actuales; registro elige la variante resuelta.
- `resources/js/app.jsx`: callback de título compatible e idempotente para no
  volver a añadir UsTwo a un título completo.
- Pruebas existentes de puntos de entrada y páginas; nueva
  `tests/Feature/PageMetadataTest.php` para tabla, límites y colisiones.

No modificar interfaces visibles, CSS, modelos, tablas o consultas de negocio.
Conservar los cambios048/049 previos; no repararlos ni declararlos cerrados.

## Contratos, datos e interfaces

- Prop interno `pageMeta: { title: string, description: string }`, con los
  valores finales escapados al renderizar, nunca HTML arbitrario. Añadirlo como
  prop always de Inertia para mantenerlo en recargas parciales; no cambiar
  props/contratos de los endpoints JSON de catálogo o búsqueda.
- Acceso recibe además `registrationMeta` con el mismo formato y texto de
  registro. El cambio local de modo usa esa variante; no solicita metadatos
  al servidor ni crea GET /registro. Resto de páginas solo recibe pageMeta.
- Contexto de estantería: id/nombre del Space ya autorizado en la acción;
  dashboard usa activeSpace. Contexto de ficha: id/título/categoría ya cargados.
  No inferir nombre desde slug, consultar espacios ajenos o realizar peticiones
  adicionales de catálogo. Un título vacío usa una etiqueta neutra sin códigos.
- No compartir modelos completos: entregar únicamente los dos textos, sin
  notas, emails, contraseñas, nuevos datos personales o contexto innecesario.
- Una sola fuente de textos PHP para ambos lados; no duplicar24 plantillas en
  JavaScript, Blade, controladores o documentación adicional.

## Títulos cortos y límites — ajuste aprobado por Ángel

La indicación posterior de Ángel retira referencias/códigos y permite títulos
repetidos entre estanterías. Sustituye la presentación de referencias aprobada
inicialmente; no requiere consultas para detectar homónimos ni codificar IDs.
Listados «Series · UsTwo», «Películas · UsTwo», «Lecturas · UsTwo», «Sitios ·
UsTwo», «Deseos · UsTwo»; altas breves, fichas con nombre/tipo y estantería con
nombre propio. Descripciones de la tabla sin códigos añadidos.

Normalizar espacios, reservar la marca y texto fijo, y acortar solo campos
variables mediante grafemas completos dentro de60/155 puntos de código.
Nombres iguales o truncados pueden coincidir; no forzar unicidad. Marca añadida
una vez, escape y claves Head conservados; no cambiar datos o encabezados.

## Fases de implementación

Precondiciones: revisión previa estática de diseño/editorial del plan y tareas,
plan_reviewer, aprobación humana del plan y solicitud expresa de implementación.
Agente principal único escritor; revisores de solo lectura y sin navegador.

1. **Resolvedor.** Trasladar las24 plantillas sin cambiar su intención, definir
   claves de página/estado y aplicar límites según este contrato vigente.
   Probar todos los casos antes de conectarlo a las respuestas.
2. **Datos de página.** Añadir pageMeta en cada render con contexto mínimo ya
   cargado. Películas/Series comparten controlador pero conservan claves propias;
   altas/fichas de Lecturas resuelven categoría; filtros/paginación no generan
   páginas artificiales. Añadir registrationMeta y404 sin datos privados.
3. **HTML y Head.** Blade usa pageMeta para title y meta description con escape
   normal. Marcar los elementos con data-inertia y clave description consistente
   con `head-key="description"` del PageHead. La versión instalada usa data-inertia,
   comprobado en su código; retirar la descripción general no gestionada.
   Sustituir solo Head en los tres consumidores, manteniendo sus h1, estilos y
   foco. Callback de títulos no duplica marca. OG/X permanece como está.
4. **Pruebas y documentación.** Ejecutar pruebas de integración/tabla y build;
   verificar HTML inicial y payload Inertia por terminal. Revisar estáticamente
   los montajes/desmontajes y registro. La comprobación DOM real/navegación en
   navegador la realiza Ángel; no abrirlo ni afirmar que se ha comprobado.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
| --- | --- |
| CA-01 | Dataset de24 claves con igualdad de textos fijos y plantillas; cada acción de página devuelve la clave/contexto esperados, sin nuevas rutas. |
| CA-02 | Longitudes finales, marca, espacios y escape; nombres largos, tildes, CJK, emoji ZWJ, combinantes y vacíos. Sin códigos; elipsis dentro del límite. |
| CA-03 | Distintos espacios muestran títulos cortos sin códigos; homónimos y nombres truncados pueden repetirse, sin consultas ni mutaciones del resolvedor. |
| CA-04 | Parsear HTML y contar exactamente un title y una meta description; comparar su contenido con pageMeta. Comprobar JSON Inertia y props always en recarga parcial. Revisión estática de claves Head/registro; DOM real reservado a Ángel. |
| CA-05 | Comparar h1/props existentes y permisos en pruebas; usuarios ajenos no reciben contexto, JSON/API y status404/HEAD conservados. Revisar ausencia de nuevas consultas de catálogo o persistencia. |
| CA-06 | Pruebas PHP aplicables, build y diff check correctos; informe explícito de la comprobación DOM pendiente para Ángel. No afirmar despliegue o indexación. |

Usar PHP8.5/PDO SQLite locales documentados y `vendor/bin/phpunit --filter
PageMetadataTest`, después las pruebas de páginas/controladores afectados según
el diff. Mantener SQLite de pruebas aislado. `npm.cmd run build` y
`git diff --check`. No instalar frameworks ni escribir snapshots de JSX que
solo repitan implementación. El nuevo componente no necesita pruebas visuales
automatizadas mediante un navegador ajeno a la preferencia del usuario.

Revisión estática final con impeccable y subagente de diseño, seguida de
ustwo-verify/test_reviewer de solo lectura. Si falta la comprobación DOM de
unicidad/navegación, mantener el criterio pendiente y no cerrar como completed
sin evidencia o validación humana. No confundir pruebas de HTML con DOM tras JS.

## Documentación

Actualizar spec050/tasks/MEMORY con resultados y controles pendientes. Conservar
la tabla aprobada solo en spec; no crear informes paralelos. Registrar cierre y
tramos de trabajo descontando pausas de al menos quince minutos, sin inventar
horas ausentes. No cerrar048/049 como consecuencia de esta tarea.

## Despliegue y compatibilidad

Sin .env, migraciones, servicios, cambios de hosting, SSR nuevo, commit, push o
merge. El CI lo comprueba Ángel. Documentación se sincroniza con documentation
solo al integrar posteriormente con autorización, conservando branding.
Vite/local sirven de entorno; no usar Render/main antiguo para certificar050.

## Riesgos y medidas

- Datos ausentes: aprovechar modelos autorizados y etiquetas neutras sin códigos;
  no añadir consultas ni deducir nombres de slugs.
- Descripción duplicada entre Blade y Head: claves data-inertia consistentes y
  retirada de la etiqueta genérica; separar prueba de HTML de validación DOM.
- Truncamiento: reservar marca y texto fijo antes de acortar; permitir repeticiones.
- Metadatos de contexto anterior en visitas parciales: props always y revisión
  de navegación/historial con confirmación humana.
- Encabezados alterados al cambiar title: separar PageHead de la prop visible
  title de JournalLayout y de los encabezados de acceso/404.

## Revisiones y estado

Revisiones iniciales editorial y plan_reviewer PASS. Ángel revoca después
la presentación de códigos y solicita títulos cortos, permitiendo repeticiones.
Revisión previa estática de este ajuste: PASS. Se conserva plan approved y
se actualiza el criterio conforme a la instrucción expresa, sin navegador.
