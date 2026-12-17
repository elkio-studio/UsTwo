---
id: "044"
title: "Investigación de APIs de videojuegos y música"
status: completed
---

# 044 — Investigación de APIs de videojuegos y música

**GitHub Projects: `2.5` h estimadas.**

Referencias: [task #132](https://github.com/elkio-studio/UsTwo/issues/132),
[US #111](https://github.com/elkio-studio/UsTwo/issues/111),
[épica #98](https://github.com/elkio-studio/UsTwo/issues/98).
Inicio: **2026-12-09 12:57:19 CET, Europe/Madrid, UTC+01:00**.
Fuente: creación de este chat de investigación, recuperada de sus metadatos.
Sprint 3. Estimación original del issue: 3 h; no es tiempo efectivo medido.
Ángel aprueba el informe y solicita el cierre el 10/12/2026, condicionado a que
la comprobación final no encuentre trabajo de investigación pendiente.

## Problema y objetivo

Resolver la viabilidad de catálogos para los cajones obligatorios de videojuegos
y música antes de implementar Alpha, con presupuesto de 0 EUR. El encargo de
Ángel autoriza investigar y realizar consultas, incluidas las autenticadas de
IGDB que autorizó posteriormente. Ha seleccionado los proveedores recogidos
abajo. Esta spec registra el contrato y sus decisiones, con aprobación humana
y solicitud de cierre del 10/12/2026. No autoriza implementar la aplicación.

## Alcance incluido y entregable

Un [informe de investigación](../../../../investigaciones/videojuegos-musica.md)
con alternativas, fuentes oficiales, búsqueda, fichas, álbumes, portadas,
idiomas, coste, cuotas, licencias, atribución y autenticación. Consultas
aisladas públicas y autenticadas de IGDB autorizadas, con registro de resultados
o impedimentos. Inspección estática de reutilización del código existente, recomendación por cajón,
alternativas y riesgos para revisión conjunta.

## Alcance excluido

Implementación de producción, UI, cambios de datos, dependencias nuevas,
servicios de pago y gestión de cuentas personales. Se exceptúan el registro
realizado por Ángel y el uso autorizado de credenciales de IGDB para pruebas.
Sin reproducción musical, integración con cuentas personales, pruebas de carga ni cambios de infraestructura.
No se crean plan ni tareas de implementación a partir de esta investigación.

## Actores y flujo principal

El agente investiga y Ángel aprueba la investigación. La revisión conjunta
mencionada en la épica es contexto de coordinación con Rafa; por aclaración
expresa de Ángel el 10/12/2026, no exige aprobación de Rafa ni bloquea el cierre.
Ángel conserva las decisiones técnicas significativas.

1. Consultar el contexto y los patrones reales del repositorio.
2. Comparar proveedores mediante fuentes oficiales actuales.
3. Ejecutar consultas acotadas, usando credenciales solo para IGDB por
   autorización expresa, sin mostrar secretos ni instalar herramientas.
4. Registrar evidencia, limitaciones, alternativas y propuestas en el informe.
5. Registrar la elección humana de proveedores y someter el documento completo
   a revisión, sin autorizar implementación.

## Flujos alternativos y errores

Si una consulta requiere credenciales no autorizadas, registrar el impedimento
sin crearlas ni usarlas. IGDB tiene autorización expresa de pruebas. Si la fuente no es accesible, registrar la limitación.
Un 401 no demuestra falta de cobertura; un 200 de imagen no acredita derechos.
No eludir restricciones ni provocar agotamiento de cuotas.

## Reglas y casos límite

Distinguir datos de portadas, idioma del contenido de traducción de metadatos,
juego de franquicia/edición/DLC y álbum de edición/pista. No asumir equivalencia
entre proveedores por título. Las recomendaciones y el alta manual propuesta
no se convierten en reglas aprobadas ni autorizan la fase dependiente.

## Criterios de aceptación

- **CA-01:** comparar alternativas de ambos cajones con fuentes oficiales,
  coste de 0 EUR o exclusión justificada, cuotas, autenticación, idiomas,
  metadatos, álbumes y condiciones de portadas/atribución.
- **CA-02:** registrar consultas reproducibles, fecha, resultados observados
  o impedimentos, diferenciando búsqueda, detalle y entrega de imagen; incluir
  una consulta sin coincidencias y desambiguación de resultados.
- **CA-03:** identificar piezas existentes reutilizables y sus límites,
  diferenciando inspección estática de integración ejecutada.
- **CA-04:** proponer proveedor por cajón, alternativa y vía degradada cuando
  haya restricciones; registrar riesgos y decisiones pendientes para Rafa y Ángel.

## Decisiones confirmadas por el encargo

Decisiones expresas de Ángel en este chat el 09/12/2026:

- **Videojuegos: IGDB**, seleccionado como proveedor principal.
- **Música: MusicBrainz para metadatos y Cover Art Archive para portadas**.
- **Descripción musical opcional**: su ausencia no bloquea la viabilidad.
- Se acepta utilizar CAA tras revisar la ausencia de prohibición general y la
  responsabilidad de uso; esta decisión no acredita una licencia universal ni
  elimina derechos de terceros. La misma distinción sigue aplicando a IGDB.
- Presupuesto 0 EUR, sin producción. Pruebas autenticadas de IGDB autorizadas
  con credenciales guardadas por Ángel en `.env`, sin exponerlas ni modificarlas.
- La rama documental autorizada por Ángel comienza por `docs/`.

La aprobación del informe y el cierre documental no autorizan implementar,
crear commits, publicar, integrar ni desplegar.

## Decisiones para implementación posterior

No queda una decisión pendiente que impida cerrar esta investigación.
Identidad de las fichas musicales (álbum o edición), reglas manuales, política
de imágenes/atribución/retirada y control de cuotas se concretarán antes de
implementar. El riesgo de derechos de terceros sigue documentado; la selección
humana no lo convierte en licencia universal. La descripción musical es opcional.

## Verificación y trazabilidad

Entrega exclusivamente documental y consultas de investigación autorizadas:
no existe implementación de aplicación que requiera plan, tasks, build,
migraciones o pruebas de producción. No se crean artefactos de implementación
para cerrar una investigación, conforme al precedente de las specs 018 y 029.

| Criterio | Evidencia en el informe | Resultado |
| --- | --- | --- |
| CA-01 | Comparativas oficiales: acceso, coste, cuotas, idiomas, licencias y portadas; revisión de condiciones. | Cubierto |
| CA-02 | M-01–M-09, V-01–V-04, comprobación de campos y ampliación autenticada de IGDB con dos fichas HTTP 200; vacío de MusicBrainz y desambiguación. | Cubierto |
| CA-03 | Inventario de reutilización de servicios, hook, presentación, procedencia de metadatos y pruebas; inspección estática sin afirmar integración. | Cubierto |
| CA-04 | IGDB y MusicBrainz + CAA elegidos por Ángel; RAWG/iTunes condicionales, Wikidata básico y vía manual propuesta; riesgos y límites explícitos. | Cubierto |

Revisiones spec_reviewer del 09/12/2026: PASS, incluida la versión con
proveedores seleccionados. Las limitaciones iniciales de autenticación IGDB
fueron superadas por pruebas posteriores expresamente autorizadas. RAWG sigue
sin probar con credenciales, circunstancia admisible como impedimento registrado.

Controles documentales de cierre: `git diff --check` correcto; enlaces locales
de spec, informe y decisiones existentes. Auditoría final de solo lectura por
**test_reviewer: PASS** el 10/12/2026, sin bloqueos. No se hallaron asignaciones
de credenciales en spec e informe. No se reconsultaron APIs ni se leyó `.env`
durante el cierre. La entrega documental está completada con aprobación de Ángel.

## Registro de tiempo y cierre

Estimación corregida y aprobada por Ángel el 10/12/2026 a partir de las marcas
temporales del chat. Todos los horarios siguientes son CET, Europe/Madrid,
UTC+01:00:

| Sesión | Inicio | Fin | Duración |
| --- | --- | --- | --- |
| 09/12/2026 | 12:57:19 | 14:21:54 | 1 h 24 min 35 s |
| 10/12/2026 | 14:59:41 | 15:56:55 | 57 min 14 s |

El final de la primera sesión coincide con el último turno antes de la pausa
anotada por Ángel a las 14:22; el comienzo de la segunda corresponde al primer
turno del día siguiente. Se excluye el intervalo nocturno entre sesiones.
Suma de los dos tramos: **2 h 21 min 49 s**. Incluye las esperas entre mensajes
dentro de cada sesión; es una estimación por sesiones, no tiempo efectivo medido.

Cierre documental: **2026-12-10 15:56:55 CET, Europe/Madrid, UTC+01:00**,
tras dictamen final PASS y solicitud de cierre de Ángel.
El valor al principio de la spec aplica el redondeo SDD a la suma de sesiones:
tras 2 h 15 min quedan 6 min 49 s, por lo que corresponde el siguiente cuarto.
Esta corrección sustituye el cálculo anterior que incluía la noche entre días;
conserva los instantes históricos de inicio y cierre y el estado completed.

Pendiente externo de publicación: no hay permiso de commit ni publicación.
No se han cerrado issues, integrado ramas ni observado CI o despliegue.
