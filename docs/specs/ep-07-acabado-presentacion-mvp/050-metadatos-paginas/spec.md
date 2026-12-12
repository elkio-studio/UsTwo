---
id: "050"
title: "Títulos y descripciones propios de cada página"
status: approved
---

# 050 — Títulos y descripciones propios de cada página

Rama de auditoría autorizada: `feat/auditoria-web-doce-puntos`.
Inicio del artefacto: **2026-12-11 19:18:37 CET**, Europe/Madrid, UTC+01:00,
lectura del reloj. Cierre y tramos pendientes; descontar pausas de al menos
quince minutos. La tabla siguiente ya está aprobada por Ángel; esta spec
concreta su integración sin dar por aprobadas fases posteriores.

## Problema y objetivo

Los títulos varían mediante Head, pero la descripción de app.blade.php es
general y el HTML inicial tiene título UsTwo. Aplicar los24 textos/plantillas
aprobados en carga directa y navegación Inertia, con etiquetas únicas y límites
de60/155 caracteres, sin cambiar encabezados visibles ni datos del usuario.

Cambio relevante: requiere coordinar datos de página, HTML inicial y Head;
varias páginas no reciben el nombre de la estantería. La aprobación editorial
no sustituye la aprobación de ese contrato ni el plan exigidos por SDD.

## Ajuste editorial aprobado después de la implementación inicial

Ángel solicita expresamente retirar los códigos y acortar los títulos, como
«Series · UsTwo», y acepta que se repitan entre estanterías. Esta decisión
sustituye la unicidad estricta y las referencias aprobadas anteriormente:
no añadir identificadores a títulos ni descripciones. Listados y altas usan
etiquetas breves; fichas y estanterías conservan el nombre donde aporta contexto.
Los límites60/155, Unicode, escape y una sola etiqueta de cada clase se mantienen.
No se cambia el h1, navegación, datos o permisos. Ajuste autorizado dentro050.

## Alcance incluido

- Un título y una descripción propios por página lógica de la tabla.
- Variables reales de estantería/ficha según datos autorizados existentes;
  completar únicamente contexto mínimo cuando falte, sin consultas por cada
  renderizado ni búsquedas globales para detectar nombres repetidos.
- Propuesta de contrato interno mínimo de metadatos: título y descripción
  resueltos con una única fuente editorial para servidor y cliente. Mantener
  coherencia tras visitas Inertia, historial y cambio a registro.
- Títulos de hasta60 caracteres incluyendo la marca; descripciones
  de hasta155, espacios normalizados, Unicode sin partir y escape seguro.
- Acortar campos variables reservando espacio para texto fijo y UsTwo, sin
  modificar nombres/títulos almacenados.
- Se permiten metadatos repetidos entre estanterías o fichas homónimas; no
  forzar códigos ni consultas de detección de duplicados. Solo una etiqueta
  title y una meta description en cada documento.

## Alcance excluido

Cambios de rutas, permisos, datos persistidos, búsqueda de catálogos, SEO
externo, indexación/robots/sitemap, OG/X, SSR nuevo, dependencias, servicios,
despliegue, consultas del CI y reparación de048. No rediseñar páginas o cambiar
sus h1 por usar un título de pestaña más descriptivo. No abrir navegador:
Ángel reserva las comprobaciones visuales.

## Actores y flujo

1. Visitante o miembro solicita una página y el servidor entrega su título y
   descripción propios en HTML, conservando el status y permisos existentes.
2. Una navegación Inertia actualiza esos mismos metadatos y retira los de la
   página anterior, con una sola etiqueta de cada clase.
3. En acceso, el modo registro cambia los metadatos del estado; volver a
   acceso los restaura. No crear una ruta GET /registro.
4. Si el nombre de una ficha o estantería es largo, acortar su presentación
   conservando la marca; si coincide con otro nombre, permitir la repetición.

## Reglas y casos límite

- La marca UsTwo se añade una sola vez. Contar caracteres Unicode de los
  valores finales, no los marcadores de las plantillas ni bytes UTF-8.
- Las páginas parametrizadas representan familias: cada ficha/estantería tiene
  contexto propio. Paginación, filtros, pestañas de Lecturas y modales siguen
  siendo estados de sus páginas existentes, sin nuevos documentos artificiales.
- La404 es una página lógica genérica; no generar metadatos distintos para
  cada dirección inexistente ni revelar el recurso fallido.
- Contexto ausente: usar una etiqueta neutra, nunca datos de otro espacio
  ni un nombre supuesto a partir del slug.
- Tratar nombres y títulos como texto, escapando caracteres HTML; no usar notas,
  contraseñas, emails o contenido privado adicional para diferenciar páginas.
- Conservar límites y legibilidad también con títulos vacíos, caracteres especiales,
  emojis, nombres idénticos y variantes largas con el mismo prefijo.

## Tabla editorial aprobada

| Página o estado | Título aprobado | Descripción aprobada |
| --- | --- | --- |
| Acceso | Iniciar sesión · UsTwo | Accede a tu cuenta para volver a tus estanterías y a las colecciones que compartes en UsTwo. |
| Registro, dentro de acceso | Crear cuenta · UsTwo | Crea tu cuenta en UsTwo para organizar colecciones y compartir estanterías. |
| Inicio | Tus estanterías · UsTwo | Reúne tus películas, series, lecturas, sitios y deseos en estanterías compartidas y elige cuál quieres abrir. |
| Estantería | {estantería} · UsTwo | Abre los cajones de {estantería} para consultar películas, series, lecturas, sitios y deseos de este espacio. |
| Cuenta | Mi cuenta · UsTwo | Gestiona los datos de tu cuenta y tu participación en las estanterías compartidas de UsTwo. |
| Créditos | Créditos · UsTwo | Consulta la atribución a TMDB y la información sobre el catálogo de películas y series utilizado por UsTwo. |
| Películas | Películas · UsTwo | Consulta las películas de {estantería}, sus portadas y las puntuaciones de quienes comparten la colección. |
| Añadir película | Añadir película · UsTwo | Busca una película en el catálogo o añádela manualmente a {estantería} para guardar cuándo la viste. |
| Ficha de película | {película} · Película · UsTwo | Consulta la ficha de {película}, su sinopsis, la fecha de visionado y las valoraciones de esta colección. |
| Series | Series · UsTwo | Revisa las series guardadas en {estantería}, sus fichas y las puntuaciones de las personas del espacio. |
| Añadir serie | Añadir serie · UsTwo | Encuentra una serie o introdúcela manualmente en {estantería} para incorporarla a vuestra colección. |
| Ficha de serie | {serie} · Serie · UsTwo | Revisa la sinopsis de {serie}, sus datos de estreno y las valoraciones guardadas en la estantería. |
| Lecturas | Lecturas · UsTwo | Explora los libros, manga y cómics de {estantería}, con sus portadas, fichas y puntuaciones compartidas. |
| Añadir libro | Añadir libro · UsTwo | Busca un libro por su título o completa sus datos manualmente para añadirlo a las lecturas de {estantería}. |
| Añadir manga | Añadir manga · UsTwo | Encuentra un manga en el catálogo o crea su ficha manual para guardarlo en las lecturas de {estantería}. |
| Añadir cómic | Añadir cómic · UsTwo | Localiza una colección de cómics y su número o registra un cómic manualmente en {estantería}. |
| Ficha de libro | {libro} · Libro · UsTwo | Consulta {libro}, su autor, fecha de publicación, descripción y las puntuaciones de quienes comparten la lectura. |
| Ficha de manga | {manga} · Manga · UsTwo | Revisa la portada y los datos de {manga}, junto con las valoraciones y notas guardadas en vuestra colección. |
| Ficha de cómic | {cómic} · Cómic · UsTwo | Encuentra la información de {cómic}, su publicación y las valoraciones compartidas sobre este número. |
| Sitios | Sitios · UsTwo | Explora en el mapa los sitios de {estantería} y organiza los lugares que queréis recordar en vuestras listas. |
| Deseos | Deseos · UsTwo | Organiza los deseos de {estantería} en listas con enlaces, precios y estados para seguir lo que queréis conseguir. |
| Añadir deseo | Añadir deseo · UsTwo | Guarda un nuevo deseo en {estantería} con su nombre, enlace, precio y la lista en la que quieres incluirlo. |
| Editar deseo | Editar {deseo} · UsTwo | Actualiza el nombre, enlace, precio y lista de {deseo}, conservando su autoría dentro de la estantería. |
| 404 | Página no encontrada · UsTwo | No encontramos la página que buscas; puedes volver al inicio o acceder a tu cuenta y a los créditos de UsTwo. |

## Criterios de aceptación

- **CA-01:** los24 casos de la tabla tienen resolución propia, sin omisiones ni
  nuevas páginas. Registro y categorías se identifican con sus estados reales.
- **CA-02:** valores finales de hasta60/155 caracteres, marca una sola vez,
  frase descriptiva y texto escapado; pruebas con Unicode, vacíos y nombres largos.
- **CA-03:** títulos cortos sin códigos ni nombre de estantería en listados y
  altas; fichas/estanterías conservan su nombre acotado. Nombres iguales pueden
  producir metadatos iguales. No mutar registros ni consultar datos ajenos.
- **CA-04:** HTML inicial y respuesta Inertia contienen metadatos coherentes;
  tras navegación/historial/registro queda un solo title y una sola meta
  description, sin la descripción genérica adicional.
- **CA-05:** h1, navegación, datos, autenticación, permisos y status404/JSON
  permanecen correctos; no consultas de catálogo ni cambios de infraestructura.
- **CA-06:** pruebas de tabla, límites, unicidad y respuestas HTML/Inertia,
  build y diff check correctos. Verificación DOM/visual reservada a Ángel;
  informar lo que no se haya podido comprobar, sin abrir navegador.

## Decisiones aprobadas

Ángel aprueba expresamente la tabla completa y solicita aplicarla con límites
y sin duplicados. Stack actual Laravel/Inertia/React, rama común autorizada y
preferencia de no abrir/controlar navegador vigentes.

## Decisiones pendientes

Ninguna de alcance. Ángel aprueba expresamente la integración de esta spec,
con contexto autorizado y fuente única para HTML/cliente, al solicitar plan y
tareas. Quedan la aprobación del plan y la solicitud expresa de implementación.
La implementación posterior y sus evidencias se registran al final de esta spec.

## Revisiones

Revisión spec_reviewer: **PASS**, sin bloqueos. Revisión estática editorial/de
interfaz: **PASS**, sin bloqueos; tabla acorde a páginas reales y textos fijos
dentro de límites. El plan concretará referencias deterministas y presupuesto
de variables, sin consultas globales ni títulos llenos de identificadores.
La tabla y la integración están aprobadas expresamente por Ángel.

## Implementación inicial y evidencias históricas (regla de referencias sustituida)

Ángel aprueba plan/tareas, incluidas las referencias cortas, y solicita
implementar sin navegador. Registro de implementación: **2026-12-11 19:32:10
CET**, Europe/Madrid, UTC+01:00, lectura del reloj durante la preparación.

- `app/Support/PageMetadata.php` concentra las24 plantillas, normalización,
  grafemas Unicode y referencias base36 calculadas con enteros exactos.
  Reserva marca/referencia antes de acortar; los nombres originales no cambian.
- Acciones de render entregan `pageMeta` always con datos autorizados ya
  cargados. Acceso incluye `registrationMeta`. HTML inicial y PageHead usan
  esos mismos valores; claves data-inertia coherentes con Inertia3 instalada.
  No se añaden consultas, rutas, dependencias, persistencia ni servicios.
- Los tres consumidores sustituyen solo Head; h1, estilos y foco permanecen.
  Callback cliente idempotente para UsTwo; OG/X y respuestas de catálogo intactos.
- Pruebas iniciales del resolvedor:27 pruebas/1.180 aserciones; integración de
  las21 páginas privadas:2 pruebas/186 aserciones. Cubren correspondencia de
  tabla, HTML/Inertia, escape, recarga parcial y aislamiento de otro espacio.
- Suite final PHP8.5/PDO SQLite, `vendor/bin/phpunit`: **165 pruebas,
  5.005 aserciones, ninguna fallida y2 omitidas**. Las omitidas son pruebas
  existentes del seeder de producción que requieren PostgreSQL aislado
  (DeploymentTest); no se conectó a producción ni se consultó CI.
- Casos adicionales: nombres vacíos y «0», homónimos, prefijos largos iguales,
  emojis ZWJ/combinantes/CJK y PHP_INT_MAX/PHP_INT_MAX-1. Límites60/155 y
  unicidad correctos, sin partir grafemas ni perder referencias.
- `npm.cmd run build` y `git diff --check` correctos. Petición HTTP real a
  `/acceso`:200, «Iniciar sesión · UsTwo», exactamente un title y una meta
  description en HTML. Pruebas de HTML validan los mismos valores que Inertia
  en páginas privadas, acceso y404. Registro se cubre como variante de acceso.
- Revisión estática editorial/UI: **PASS**, sin bloqueos de código. No se abrió
  ni controló navegador. No se ejecutó una prueba DOM de navegación JavaScript.

CA-01/CA-02/CA-03/CA-05/CA-06 tienen las evidencias anteriores. **CA-04 parcial**:
HTML inicial, payload Inertia y recargas parciales comprobados; Ángel debe
confirmar en DOM tras navegación, historial y acceso↔registro que hay una sola
etiqueta de cada clase y que cambian sus contenidos. No sustituir esa validación
por la revisión estática. Spec approved y tareas in_progress hasta resolverlo;
auditoría final test_reviewer **BLOCKED solo para cierre por CA-04/T-05 humano**.
No se detectan bloqueos de código; suite, build y diff check acreditados.
No cerrar048/049 ni publicar cambios.

Tramo registrado desde inicio del artefacto hasta quedar a la espera de Ángel:
**2026-12-11 19:18:37–19:43:49 CET**, **25 min 12 s (≈0,42h)**.
Sin huecos registrados de al menos quince minutos en ese tramo. No contar la
espera posterior como trabajo; cierre de la spec pendiente de validación humana.


## Resultado del ajuste de títulos cortos

Retiradas referencias y conversión base36 del resolvedor; no se requieren IDs
para generar los metadatos. Descripciones naturales sin códigos; títulos
«Series · UsTwo», «Películas · UsTwo», «Lecturas · UsTwo», «Sitios · UsTwo» y
«Deseos · UsTwo». Fichas como «Alien · Película · UsTwo», altas breves y nombre
propio en la estantería. Tabla anterior actualizada a los textos vigentes.
Revisión previa estática de diseño: PASS. Sin abrir navegador.

Pruebas actualizadas:28pruebas/679aserciones de metadatos; suite completa
165pruebas/4.502aserciones, sin fallos y2omitidas existentes por PostgreSQL
aislado. Límites, grafemas, homónimos permitidos, escape y HTML/Inertia correctos;
diff check correcto. Captura de Ángel confirma un title y una description en
Series antes de este ajuste; no acredita el resto de navegación/historial/registro.
El cierre general de050 sigue pendiente de esa comprobación humana.

Revisión final acotada del ajuste de títulos cortos: **PASS**, sin bloqueos de
código. Confirmada el12/12/2026 sin repetir pruebas ni abrir navegador; no
sustituye la validación humana pendiente de CA-04/T-05.
