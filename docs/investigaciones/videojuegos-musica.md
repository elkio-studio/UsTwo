# Investigación de APIs de videojuegos y música

Fecha: 9 de diciembre de 2026. [Task #132](https://github.com/elkio-studio/UsTwo/issues/132),
[US #111](https://github.com/elkio-studio/UsTwo/issues/111),
[épica #98](https://github.com/elkio-studio/UsTwo/issues/98).
Contrato documental: [spec 044](../specs/ep-08-investigacion-viabilidad-alpha/044-investigacion-apis-videojuegos-musica/spec.md).

Estado: informe aprobado por Ángel y cierre documental completado el
10/12/2026 tras verificación final test_reviewer PASS. Proveedores seleccionados por él. Presupuesto: **0 EUR**, sin suscripciones ni
instalaciones. Exploración inicial sin credenciales; ampliación de IGDB
autorizada con lectura exclusiva de sus claves en `.env`, sin exponer valores
ni modificar el archivo. No hay integración de producción.

## Decisión actual de Ángel

El 09/12/2026 Ángel selecciona expresamente **IGDB para videojuegos y
MusicBrainz con Cover Art Archive para música**. La descripción musical es
opcional. Decide utilizar las portadas de CAA tras la revisión de condiciones;
no se presenta esta decisión como licencia universal ni garantía jurídica.
Las pruebas autenticadas de IGDB ya están autorizadas y ejecutadas.

Los apartados iniciales siguientes conservan la recomendación y los impedimentos
de la primera exploración: donde indicaban selección o autenticación de IGDB
pendientes, prevalecen esta decisión y la ampliación autenticada documentada.
RAWG continúa sin prueba autenticada. No se ha aprobado integrar una alternativa
automática ni implementar cajones.

## Resultado final

- **Videojuegos: IGDB.** Dos fichas principales autenticadas, Hollow Knight y
  Blasphemous, devuelven título, portada, descripción en inglés, lanzamiento y
  desarrollador. Las imágenes responden HTTP 200. No garantiza fichas completas
  ni español en todo el catálogo. RAWG Free queda como alternativa especializada
  pendiente de credenciales; Wikidata aporta datos básicos sin ellas.
- **Música: MusicBrainz y Cover Art Archive.** Álbum, artista, fechas, ediciones
  y pistas comprobados sin clave; portada frontal disponible por CAA. La
  descripción musical es opcional por decisión de Ángel. iTunes es alternativa
  técnica condicionada a sus términos promocionales, no failover aprobado.
- **Portadas.** Ángel decide utilizar CAA tras revisar las condiciones. La
  decisión no concede licencia universal ni elimina derechos de terceros;
  las condiciones y límites de ambos servicios quedan registrados más abajo.
- **Continuidad.** Ante datos ausentes o proveedor inaccesible, alta manual e
  imagen neutra son vías propuestas para la futura especificación funcional.
  No se cambian automáticamente IDs ni se integra un proveedor alternativo.

Es viable avanzar con coste de API 0 EUR dentro del uso privado/no comercial
previsto. No se promete cobertura completa, acceso gratuito permanente ni SLA.
Las decisiones de integración corresponden a otra fase, no a esta investigación.

## Comparativa de videojuegos

| Proveedor | Búsqueda, ficha e imágenes | Idiomas | Coste, autenticación y cuotas | Condiciones y límites |
| --- | --- | --- | --- | --- |
| IGDB v4 | Búsqueda y detalle por ID; plataformas, fechas, empresas, versiones, DLC, remakes y portadas. Permite pedir campos y relaciones. Dos fichas principales validadas con autenticación en la ampliación posterior. | Nombres alternativos y localizaciones regionales; idiomas soportados por el juego. Eso no garantiza sinopsis ni títulos en español. | 0 EUR para uso no comercial. Cuenta Twitch y aplicación con Client-ID, secreto y token OAuth de aplicación; no requiere login de cada miembro de UsTwo. 4 peticiones/s y hasta 8 simultáneas. | Sujeta al acuerdo de desarrolladores de Twitch. La FAQ permite caché local; no equivale a CC0 ni a propiedad sobre el arte. Atribución pública exigida en acuerdos comerciales; se propone crédito también en UsTwo. No se pudo recuperar el cuerpo del acuerdo de Twitch con el lector web: comprobación contractual completa pendiente. [Documentación, límites y FAQ](https://api-docs.igdb.com/) · [Acuerdo](https://legal.twitch.com/en/legal/developer-agreement/) |
| RAWG Free | Búsqueda y detalle; plataformas, fechas, géneros e imágenes. No asumir que `background_image` sea una portada vertical ni que estén disponibles funciones del plan Business. | No se ha acreditado un contrato de localización al español ni cobertura real en esta prueba. | 0 EUR en Free para proyectos personales/no comerciales según la tabla de planes. Cuenta y clave en cada petición; hasta 20.000/mes. Sin cifra de peticiones/s verificada. | Atribución y enlace activo desde cada página que use sus datos o imágenes; prohíbe redistribuirlos como servicio. Su tabla Free y sus textos sobre uso comercial discrepan: no apoyar una futura monetización en la interpretación más permisiva. [Planes y acceso](https://rawg.io/apidocs) · [Términos](https://rawg.io/tos_api) |
| Wikidata | Búsqueda por etiqueta y detalle por QID. Fechas, desarrollador y plataformas según la entidad. No es un catálogo especializado completo; una imagen o logo no equivale a portada. | Etiquetas y descripciones multilingües, incluido español; puede devolver etiqueta común `mul` o faltar traducción. | 0 EUR; lectura pública sin clave. Límites dependen de la interfaz, no hay una cuota universal garantizada: usar identificación, caché y respetar 429/Retry-After. Esta prueba usa Action API y EntityData, no SPARQL. | Datos estructurados CC0. Los archivos enlazados tienen licencia individual; revisar autoría y atribución en Commons antes de usar cada imagen. [Acceso](https://www.wikidata.org/wiki/Help:Data_access) · [Licencia](https://www.wikidata.org/wiki/Wikidata:Licensing) · [Imágenes](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) |

No se evalúa música mediante estos catálogos: álbumes y pistas corresponden
a la comparativa siguiente.

## Comparativa de música

| Proveedor | Búsqueda, fichas, álbumes y portadas | Idiomas | Coste, autenticación y cuotas | Condiciones y límites |
| --- | --- | --- | --- | --- |
| MusicBrainz + CAA | Artistas, `release-group` para agrupar un álbum, `release` para su edición, medios y pistas. CAA consulta imágenes por MBID de edición o grupo. No ofrece reproducción musical. | Títulos originales, alias y metadatos de idioma/escritura por edición; no garantiza traducciones ni una sinopsis española. Se probó un álbum en español y otro en inglés. | 0 EUR para uso no comercial del servicio público. Lectura sin clave con User-Agent identificable; como máximo 1 petición/s a MusicBrainz, coordinada entre usuarios y procesos. CAA es otro servicio: no asumir que comparte cuota ni disponibilidad; tratar 404/429/503 y redirecciones. | Datos centrales CC0; suplementarios CC BY-NC-SA 3.0. Evitar importar tags/ratings sin analizar su licencia. Portadas fuera de la licencia de datos: CAA pide respetar derechos de artistas y sellos, sin permiso universal de reutilización. [API](https://musicbrainz.org/doc/MusicBrainz_API) · [Cuotas](https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting) · [Datos](https://musicbrainz.org/doc/About/Data_License) · [CAA y política](https://musicbrainz.org/doc/Cover_Art_Archive) · [API de imágenes](https://musicbrainz.org/doc/Cover_Art_Archive/API) |
| iTunes Search | Búsqueda de artistas, álbumes y canciones; lookup por ID y pistas de un álbum. Devuelve URL de tienda y artwork. Los IDs identifican registros de su catálogo; no agrupan necesariamente todas las ediciones del mismo álbum. | `country=es` selecciona tienda española, no traduce el contenido. `lang` documenta `en_us` y `ja_jp`, sin garantía de `es_es`. | Consultas públicas de coste 0 EUR, sin clave; aproximadamente 20 peticiones/min, sujeto a cambio. Apple recomienda caché y limitar resultados. | Portadas y previews son contenido promocional: uso para promover contenido de la tienda y próximo a su badge. La condición debe revisarse frente al uso real de UsTwo. No se recomienda audio ni se ha reproducido. [API, parámetros y condiciones](https://performance-partners.apple.com/search-api) · [Resumen oficial](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html) |
| Spotify Web API | Catálogo de artistas, álbumes, canciones e imágenes, con endpoints y campos dependientes del nivel de acceso. No se hicieron consultas. | Catálogo por mercado; no garantiza traducción de metadatos al español. | No se puede garantizar coste 0 EUR: la documentación actual de Personal exige Spotify Premium al propietario. Requiere aplicación y OAuth. Cuotas por cuenta y límites adicionales; no se ha verificado una cifra pública universal. | Descartado como base para este presupuesto, aunque alguien pudiera tener ya Premium. No confundir documentación antigua de Development Mode con los niveles actuales. [Niveles actuales](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) · [Actualización de cuotas de julio de 2026](https://developer.spotify.com/blog/2026-07-23-web-api-quota-updates) |

## Pruebas reproducibles y evidencias

Ejecutadas desde este equipo el 09/12/2026 con Python estándar (`urllib.request`),
TLS verificado, timeout de 15–18 s y sin guardar respuestas ni imágenes en disco.
MusicBrainz recibió peticiones secuenciales separadas al menos 1,1 s. Cabeceras
de lectura: `Accept: application/json` y
`User-Agent: UsTwo-API-Research/0.1 (https://github.com/elkio-studio/UsTwo/issues/132)`.
Son consultas aisladas: no prueban carga, disponibilidad futura, CORS ni Render.

| Prueba | Consulta | Resultado observado |
| --- | --- | --- |
| M-01: búsqueda española | `GET https://musicbrainz.org/ws/2/release-group/?query=releasegroup%3A%22El%20mal%20querer%22%20AND%20artist%3ARosal%C3%ADa&fmt=json&limit=3` | HTTP 200; 1 grupo, `bb525db3-81e4-4c05-b529-23fa05f35c12`, EL MAL QUERER, ROSALÍA, Album, fecha 2018-11-02. |
| M-02: ficha y ediciones | `GET https://musicbrainz.org/ws/2/release-group/bb525db3-81e4-4c05-b529-23fa05f35c12?inc=artists+releases&fmt=json` | HTTP 200; 3 ediciones: `ce7591dd-625d-4697-90f1-57245b08e206` (ES), `97385235-42ba-4a83-8002-5b9e5e4f0d16` (XW), `5fdcd1ae-93b0-462f-b11e-405ff1485e4a` (XE). No son tres álbumes distintos para importar automáticamente. |
| M-03: pistas e idioma | `GET https://musicbrainz.org/ws/2/release/97385235-42ba-4a83-8002-5b9e5e4f0d16?inc=recordings+artist-credits&fmt=json` | HTTP 200; Digital Media, 11 pistas; idioma `spa`, escritura `Latn`. Primera: MALAMENTE (Cap.1: Augurio), posición 1, recording `f4a822f1-66ae-4781-ae7f-0d5274ba519e`. |
| M-04: búsqueda inglesa | `GET https://musicbrainz.org/ws/2/release-group/?query=releasegroup%3A%22Abbey%20Road%22%20AND%20artist%3A%22The%20Beatles%22&fmt=json&limit=2` | HTTP 200; count 22. Primero Abbey Road (`9162580e-5df4-32de-80cc-f45a8d8a9b1d`, Album, 1969-09-26); segundo Abbey Road Companion, tipo Other. La búsqueda no sustituye la selección de ficha. |
| M-05: sin coincidencias | `GET https://musicbrainz.org/ws/2/release-group/?query=releasegroup%3Azzzzustwo132nomatch&fmt=json&limit=1` | HTTP 200; count 0, lista vacía. |
| M-06: portada CAA | `GET https://coverartarchive.org/release-group/bb525db3-81e4-4c05-b529-23fa05f35c12` | HTTP 200; imagen frontal vinculada a edición ES. Sus URLs venían en HTTP; se comprobó la variante HTTPS de miniatura de 250 px. |
| M-07: entrega de imagen | `GET https://coverartarchive.org/release/ce7591dd-625d-4697-90f1-57245b08e206/21382135350-250.jpg` | HTTP 200 tras redirección, Content-Type `image/jpeg`; leídos 1.024 bytes de muestra. Verifica entrega, no integridad completa, apariencia visual ni permiso de uso. |
| M-08: alternativa iTunes | `GET https://itunes.apple.com/search?term=Rosalia%20El%20mal%20querer&country=es&media=music&entity=album&limit=3` | HTTP 200; 1 álbum, collectionId `1436309944`, ROSALÍA, 11 pistas, URLs de artwork 60/100 px y enlace a tienda ES. No se cargó su imagen. El precio devuelto es de compra del álbum, no coste de API. |
| M-09: pistas iTunes | `GET https://itunes.apple.com/lookup?id=1436309944&entity=song&country=es` | HTTP 200; 12 resultados: una colección y 11 canciones. Primera pista `1436310304`, MALAMENTE, disco 1, pista 1. No contar la colección como canción. |
| V-01: IGDB sin token | `POST https://api.igdb.com/v4/games`, cuerpo `search "Hollow Knight"; fields name,cover.url; limit 1;` | HTTP 401, Authorization Failure. Impedimento previsto por exclusión de credenciales; no prueba ausencia de juegos ni fallo del proveedor. |
| V-02: RAWG sin clave | `GET https://api.rawg.io/api/games?search=Hollow%20Knight&page_size=1` | HTTP 401, `The key parameter is not provided`. Misma limitación; no hay evidencia de cobertura ni carga de imágenes. |
| V-03: alternativa pública | `GET https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Hollow%20Knight&language=es&uselang=es&format=json&limit=2` | HTTP 200; juego `Q29300592`, descripción española «videojuego de 2017»; segundo resultado `Q123017178`, serie de videojuegos. Distinguir juego de franquicia. |
| V-04: ficha pública | `GET https://www.wikidata.org/wiki/Special:EntityData/Q29300592.json` | HTTP 200; etiqueta común `mul` Hollow Knight, P31 videojuego (`Q7889`), P178 Team Cherry (`Q29326164`), 9 valores de plataforma y 6 fechas con calificadores que requieren interpretación. P18 ausente; P154 enlaza un logo de texto, no una portada. |

Durante la exploración se consultó también `Q19610114`, que corresponde a
Nintendo Switch, no al juego. Se corrigió siguiendo el QID de V-03; esa respuesta
no se usó como evidencia de la ficha del juego. No deducir IDs por memoria ni
aplanar fechas/plataformas ignorando calificadores.

No se forzaron cuotas para provocar 429 ni se simularon fallos como si fueran
respuestas reales. Timeout, caídas, portadas ausentes y agotamiento de cuota
son riesgos documentados, salvo los impedimentos observados de la tabla.

## Comprobación adicional de los cinco campos solicitados

Ángel solicita comprobar título, portada, descripción, fecha de lanzamiento y
autor/estudio. Comprobación adicional del 09/12/2026, sin credenciales.

| Campo | IGDB: contrato documentado, no respuesta autenticada | MusicBrainz: respuesta real de EL MAL QUERER |
| --- | --- | --- |
| Título | `name` | `title`: EL MAL QUERER. |
| Portada | Relación `cover`, expandible con `cover.url` | No viene como imagen en MusicBrainz: CAA devuelve imagen `front=true` para el grupo. La miniatura ya se comprobó en M-07; derechos pendientes. |
| Descripción | `summary` y, cuando existe, `storyline`; no garantizados por ficha ni en español | No hay sinopsis editorial estándar. Consultando `inc=annotation`, `annotation=null` tanto en grupo como edición y `disambiguation` vacío. Las anotaciones libres no garantizan una descripción. |
| Lanzamiento | `first_release_date`; `release_dates` para diferencias regionales/plataforma | Grupo: `first-release-date=2018-11-02`; edición española: `date=2018-11-02`. |
| Autor/estudio | `involved_companies.company.name`, distinguiendo `developer` y `publisher` | `artist-credit`: ROSALÍA. `label-info` de edición devuelve Sony Music, que es sello, no autor ni estudio de grabación. Compositores/productores requerirían relaciones específicas y no se validan aquí. |

Consultas adicionales:

- `GET https://musicbrainz.org/ws/2/release-group/bb525db3-81e4-4c05-b529-23fa05f35c12?inc=artists+annotation&fmt=json`:
  primer intento HTTP 503 («server is currently busy»); un reintento posterior,
  separado por la revisión de documentación, respondió HTTP 200 con los campos
  anteriores. No se conoce la causa concreta del 503.
- `GET https://musicbrainz.org/ws/2/release/ce7591dd-625d-4697-90f1-57245b08e206?inc=artists+labels+annotation&fmt=json`:
  HTTP 200, título/fecha/artista/sello presentes; anotación nula.
- CAA por el grupo: HTTP 200 con imagen frontal y otra no frontal.
- `POST https://api.igdb.com/v4/games`, cuerpo
  `search "Hollow Knight"; fields name,cover.url,summary,storyline,first_release_date,involved_companies.company.name,involved_companies.developer,involved_companies.publisher; limit 1;`:
  HTTP 401. Solo se confirma la existencia de esos campos en la
  [documentación oficial](https://api-docs.igdb.com/), no su presencia real
  en Hollow Knight. Sin autenticación no se puede certificar esa cobertura.

**Lectura de esta prueba inicial:** MusicBrainz no devolvió descripción; Ángel
confirmó posteriormente que es opcional. IGDB quedó entonces sin autenticar;
la ampliación siguiente resuelve esa limitación para dos fichas principales.
No extrapolar la cobertura de esas fichas al catálogo completo.
Fuentes de música: [API](https://musicbrainz.org/doc/MusicBrainz_API) y
[naturaleza de las anotaciones](https://musicbrainz.org/doc/Annotation).

## Ampliación autorizada: prueba autenticada de IGDB

El 09/12/2026 Ángel amplía expresamente la exclusión inicial de credenciales:
registra su aplicación Twitch y guarda Client ID y secreto en `.env` para
autorizar consultas de investigación. Se leen únicamente esas dos claves sin
mostrarlas ni modificar el archivo. El token temporal se obtiene y conserva
solo en memoria; no se guarda en el informe ni en el repositorio.
Esta ampliación no autoriza integrar IGDB en producción.

OAuth `client_credentials` a Twitch: HTTP 200. Dos búsquedas autenticadas
`POST /v4/games`, con `limit 3` y campos
`name,cover.url,summary,first_release_date,involved_companies.company.name,involved_companies.developer,involved_companies.publisher`:

| Ficha principal comprobada | Título | Portada | Descripción | Lanzamiento UTC | Desarrollador |
| --- | --- | --- | --- | --- | --- |
| IGDB `14593` | Hollow Knight | URL devuelta; HTTPS 200, JPEG | `summary` presente en inglés | 2017-02-24 | Team Cherry (`developer=true`, también publisher) |
| IGDB `26820` | Blasphemous | URL devuelta; HTTPS 200, JPEG | `summary` presente en inglés | 2019-09-10 | The Game Kitchen (`developer=true`); Team17 aparece como publisher |

Ambas búsquedas respondieron HTTP 200. En las imágenes se leyeron 1.024 bytes
de muestra, sin guardarlas: comprueba entrega, no inspección visual completa
ni derechos. No se convierte la disponibilidad de estas fichas en garantía
para todo el catálogo ni en cobertura de español.

La búsqueda de Hollow Knight también devolvió un port no oficial de PS Vita
(`365702`) sin empresas y un registro llamado Hollow Knight Silksong (`372563`)
sin descripción. No confundir este último con el juego oficial solo por su
título. Blasphemous devolvió un bundle antes del juego individual. Es evidencia
de que se necesita desambiguar por ID y tipo: no importar el primer resultado.

Esta evidencia sustituye el impedimento de autenticación de IGDB en las
conclusiones anteriores: **los cinco campos están comprobados en dos fichas
principales**. RAWG sigue sin prueba autenticada. MusicBrainz sigue sin
descripción en el ejemplo consultado. El resto de decisiones y derechos
pendientes no cambia; no se ha configurado Render ni modificado código.

## Revisión de condiciones de portadas para UsTwo

Revisión de fuentes oficiales el 09/12/2026, solicitada por Ángel. Se distingue
el permiso de acceso al servicio de los derechos sobre cada imagen. Que UsTwo
sea privado y no comercial no demuestra por sí solo una excepción de copyright.
No se declara aplicable automáticamente el fair use estadounidense.

### IGDB / Twitch

- La [documentación de IGDB](https://api-docs.igdb.com/) ofrece las imágenes
  mediante URLs y tamaños de su CDN, y admite uso no comercial de la API. Su
  FAQ permite almacenar/cachear datos, pero esa frase no acredita por sí sola
  una licencia independiente sobre todas las ilustraciones.
- La [política oficial de imágenes](https://www.igdb.com/content-policy)
  admite aportaciones propias, con licencia libre, de dominio público **o bajo
  fair use**. Por tanto no se puede clasificar todo el catálogo como libre ni
  asumir que la autorización del contribuidor cubre a cualquier tercero.
- El [acuerdo de desarrolladores](https://legal.twitch.com/en/legal/developer-agreement/),
  apartados II.B, III y VII, concede uso limitado de los materiales del programa,
  conserva los derechos de Twitch/licenciantes y exige atribución y camino a
  la fuente. La FAQ de IGDB habla de atribución comercial, pero no elimina
  la obligación general del acuerdo: proponer crédito visible y enlace a IGDB.
- El lector directo seguía mostrando solo la navegación del acuerdo, pero el
  índice de búsqueda oficial permitió leer sus cláusulas (versión indicada
  como 12/04/2024). Queda superado el impedimento de acceso parcial anterior
  para esas cláusulas, sin afirmar una auditoría contractual exhaustiva.
- La documentación avisa de retirada de imágenes eliminadas/reemplazadas tras
  30 días. No significa una licencia de caché de 30 días: evitar copias
  permanentes que ignoren retiradas y mantener reemplazo por imagen neutra.

**Evaluación:** el uso previsto encaja técnicamente con la API no comercial y
su presentación de imágenes, pero no se ha acreditado permiso universal de
copyright para cada portada. Es un candidato condicionado, no una autorización
sin reservas. Para resolver esa condición, solicitar confirmación del proveedor
sobre la presentación de miniaturas en un catálogo privado en España y sobre
derechos de terceros; una respuesta no sustituye permisos que no pueda conceder.
No se ha enviado ninguna consulta a terceros.

### Cover Art Archive / MusicBrainz

- [MusicBrainz separa expresamente sus licencias de datos del arte](https://musicbrainz.org/doc/About/Data_License).
  CC0 para metadatos centrales no se extiende a las portadas.
- La [política de CAA](https://musicbrainz.org/doc/Cover_Art_Archive) indica
  finalidad de archivo, respeto a artistas/sellos y uso de imágenes bajo
  responsabilidad de quien las utiliza. No concede una licencia general.
- La [API de CAA](https://musicbrainz.org/doc/Cover_Art_Archive/API) pide hacer
  las solicitudes a través de coverartarchive.org y proporciona miniaturas.
  `approved=true` refleja aprobación editorial de MusicBrainz, no permiso
  del titular. Usar sus URLs y seguir sus redirecciones respeta el acceso
  documentado, pero no resuelve los derechos de la imagen.
- Su [política de copyright y retiradas](https://musicbrainz.org/doc/Copyright_and_DMCA_Compliance)
  explica que las imágenes se sirven desde Internet Archive y pueden retirarse
  por reclamación. El [texto general de Internet Archive](https://archive.org/about/terms)
  no pudo leerse con el lector web (requiere JavaScript); no se inventan
  permisos a partir de ese documento inaccesible.

**Evaluación:** no queda demostrado que podamos reutilizar indiscriminadamente
sus portadas en UsTwo. Haría falta permiso/licencia de la imagen o una base
legal aplicable al uso concreto. Atribuir, usar baja resolución, enlazar en vez
de alojar y restringir acceso son medidas operativas posibles, no sustitutos
de ese permiso. Mantener MusicBrainz para metadatos es independiente de esto.

### Recomendación pendiente

No marcar el uso de portadas de ninguno como jurídicamente resuelto. IGDB tiene
mejor encaje documental para el uso funcional propuesto, pero ambos conservan
la condición de derechos de terceros. Si se exige autorización acreditada,
mostrar solo imágenes con permiso verificable y una imagen neutra para las
demás, hasta resolverlo. No se recomienda descargar y conservar masivamente
arte ni prometer permanencia de sus URLs.

Ángel aclara además que la descripción musical es opcional: su ausencia no
bloquea la recomendación de MusicBrainz. Esta revisión no selecciona proveedores,
no autoriza implementación y no declara ilegal todo uso posible de sus imágenes.

## Reutilización del código existente

Inspección estática sobre la base `bac4b149e02a333d36c5afeac21b024b3c1e759b`;
no se han añadido adaptadores ni ejecutado la aplicación contra estos proveedores.

| Pieza existente | Utilidad posible | Adaptación o límite |
| --- | --- | --- |
| `app/Services/Tmdb.php` | Referencia simple de búsqueda/detalle, cliente HTTP Laravel, timeouts, normalización y error que conserva alta manual. | Sus campos, español fijo, ID numérico y token TMDB no sirven directamente para MusicBrainz ni la consulta POST de IGDB. No convertir este servicio en uno universal por esta investigación. |
| `app/Services/ReadingCatalog.php` | Referencia de varios catálogos, paginación, caché y diagnóstico seguro de fallos. | Sus claves y estructuras son de Lecturas. Reutilizar patrones locales si se aprueba; las ventanas de caché no deben copiarse sin revisar términos y cuotas. |
| `resources/js/hooks/useLiveSearch.js` y `resources/js/utils/createSearchDebouncer.js` | Coordinación de búsqueda, composición de texto, invalidación y envío explícito. | Debounce de un navegador no garantiza la cuota global de MusicBrainz ni las cuotas compartidas de proveedores. Hace falta diseñar ese control en la futura fase técnica. |
| `resources/js/components/CatalogResult/CatalogResult.jsx` | Candidato para presentar resultados ya normalizados. | Adaptación visual, semántica y estados se decidirán en una spec de implementación; no se ha revisado ni cambiado UI. |
| `app/Models/Concerns/HasCatalogMetadata.php` | Procedencia por campo y edición de aportaciones manuales conforme a DT-007. | Requiere constantes/campos de cada modelo; no copiar migraciones ni decidir todavía un modelo para juegos/álbumes. |
| `tests/Feature/CatalogMetadataTest.php` | Referencia de `Http::fake`, protección de metadatos y conservación de valores ante errores. | Son pruebas de los cajones actuales; no validan los proveedores investigados. Una futura integración deberá probar sus contratos propios. |

La reutilización comprobada es de responsabilidades y patrones, no compatibilidad
directa de payloads. Para coste cero no aparece una necesidad demostrada de SDK,
dependencia nueva ni microservicio; la decisión de implementación queda abierta.

## Riesgos y decisiones de implementación posteriores

| Tema | Riesgo o dependencia | Recomendación pendiente de aprobación |
| --- | --- | --- |
| Autenticación de videojuegos | IGDB probado con autorización posterior; RAWG sin autenticar. | IGDB seleccionado por Ángel; no hace falta otra credencial para cerrar la investigación. Probar búsqueda española/inglesa, ficha, DLC/remake, ausencia de resultado y carga de portada. Mantener secretos en servidor. |
| Identidad del contenido | Juego, edición, remake, DLC y franquicia no son equivalentes; álbum, edición y grabación tampoco. | Decidir si una ficha musical representa álbum o edición. Propuesta: agrupar álbum por release-group y escoger edición para pistas; no convertirla aún en regla de negocio. Mantener IDs externos con proveedor/tipo y no fusionar por título. |
| Derechos de las imágenes | Acceso público o HTTP 200 no autoriza cualquier reutilización. Cláusulas del acuerdo Twitch recuperadas del índice oficial; revisión detallada en el apartado de portadas. | Revisar términos completos y derechos antes de mostrar o almacenar arte. Si no se acredita uso permitido, imagen neutra. No declarar resuelto el criterio de portadas solo con su disponibilidad técnica. |
| Cuotas y disponibilidad | Dos miembros y varias pestañas/procesos pueden exceder límites aun con debounce. | Caché y coordinación del ritmo en servidor según proveedor; respetar Retry-After y evitar reintentos intensivos. No cambiar automáticamente de proveedor ni reemplazar IDs al fallar una consulta. |
| Español y calidad | Los idiomas del juego o de la edición no son idioma de la interfaz ni traducción de sinopsis. Cobertura desigual y duplicados. | Mostrar metadatos originales cuando no exista traducción; definir luego los campos editables y la desambiguación conforme a DT-007. |
| Alternativa realmente disponible | RAWG necesita credenciales independientes; iTunes tiene condiciones de uso diferentes. | No presentar estos proveedores como failover listo. Wikidata sirve para datos básicos de videojuegos; alta manual propuesta para ambos cajones si no hay fuente utilizable. |
| Presupuesto | Los planes y términos pueden cambiar; Spotify exige Premium al propietario en Personal. | No contratar ni depender de suscripciones existentes para afirmar coste cero. Revisar condiciones de nuevo antes de integrar. |
| Contexto Alpha | README y documentos de producto conservan referencias de definición previas; el alcance de esta investigación procede de #132/#111/#98 aportadas por Ángel. | Ambos cajones son obligatorios para esta investigación. No inferir campos, progreso, reproducción, permisos nuevos ni alcance de implementación Alpha. |

## Cobertura de aceptación y pendientes

- **Alternativas, fuentes, 0 EUR y límites:** comparativas anteriores, con
  Spotify descartado como garantía de presupuesto cero y portadas separadas
  de licencias de datos.
- **Pruebas o impedimentos:** M-01–M-09 y V-01–V-04, reproducibles y fechadas.
  No se han usado credenciales ni código de producción para estas consultas.
- **Recomendación por cajón y alternativa:** resultado inicial y tabla de
  riesgos. Las alternativas especializadas son condicionales; se explicita
  la vía degradada sin credenciales y la propuesta manual.
- **Reutilización, riesgos y dependencias:** inspección estática y decisiones
  pendientes anteriores. La selección de proveedores está aprobada; no se afirma integración ejecutada.

Revisiones de especificación: PASS el 09/12/2026. Ángel aprueba el informe y
solicita cerrar la investigación el 10/12/2026 tras verificar sus criterios.
Por su aclaración expresa, no se exige aprobación ni constancia de revisión de
Rafa para cerrar. La elección de proveedores y las pruebas IGDB están resueltas;
no hacen falta más credenciales ni consultas para justificar esta investigación.

La incertidumbre de derechos de terceros queda registrada, sin convertir la
elección humana en licencia. Identidad de fichas musicales, reglas manuales,
atribución, retiradas y cuotas se concretarán antes de implementar. El resultado
final de verificación, cierre y tiempos se concentra en la spec 044.
No se han publicado comentarios, actualizado issues, creado commits ni integrado
código. La autorización de cierre documental no concede esos permisos.
