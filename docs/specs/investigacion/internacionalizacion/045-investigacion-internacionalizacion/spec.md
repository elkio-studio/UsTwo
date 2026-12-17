---
id: "045"
title: "Investigación de arquitectura de internacionalización"
status: completed
---

# 045 — Investigación de arquitectura de internacionalización

**GitHub Projects: `0.75` h estimadas.**

Épica [#98](https://github.com/elkio-studio/UsTwo/issues/98), historia
[#120](https://github.com/elkio-studio/UsTwo/issues/120). Sprint 3, size M,
estimación del encargo 1 h; no es tiempo efectivo registrado.
Inicio de investigación: **2026-12-10 16:14:57 CET,
Europe/Madrid, UTC+01:00**, marca del primer turno de esta tarea recuperada del
chat. Sustituye la primera lectura del reloj (16:15:06) por el inicio verificable.
No se usa el inicio del chat, que corresponde a la investigación 044.
Cierre: **2026-12-10 17:05:08 CET, Europe/Madrid, UTC+01:00**.
Tramos y regla de cálculo en el registro de cierre; no se usa el calendario
completo del chat ni se atribuye tiempo de otras investigaciones.

## Problema y objetivo

Resolver la viabilidad de interfaz es-ES/en y localización de APIs antes de
Alpha, manteniendo el stack y preservando el contenido de usuario. Preparar
una propuesta técnica con fuentes, alternativas y pruebas aisladas de coste
0 EUR, sin implantar una arquitectura por decisión del agente.

## Alcance incluido y entregable

[Informe de investigación](../../../../investigaciones/internacionalizacion.md):
librerías React/Laravel, integración Inertia, detección, selector, persistencia,
fallback, formatos, localización de proveedores y separación de contenido.
Inspección estática y experimentos en memoria con herramientas existentes;
registrar limitaciones e impedimentos sin presentarlos como integración real.

## Alcance excluido

Producción, traducción masiva de pantallas, instalación de dependencias,
cambios de BD, migraciones, `.env`, servicios de pago y credenciales.
Sin selector implementado, diseño visual definitivo ni traducción automática
de contenido personal. No crear plan/tasks de implementación sin aprobación.

## Actores y flujo

El agente investiga; Ángel revisa y aprueba. Rafa puede participar en revisión
conjunta de recomendaciones, sin constituir una aprobación adicional obligatoria.

1. Inspeccionar código, convenciones y contexto del stack.
2. Contrastar alternativas y condiciones en fuentes oficiales actuales.
3. Probar motores y formatos en memoria, documentando alcance y resultados.
4. Presentar recomendación y decisiones pendientes de arquitectura/UX.
5. Obtener revisiones de solo lectura y aprobación humana antes del cierre.

## Reglas, errores y casos límite

Ángel concreta el 10/12/2026 que el selector Español/English debe decidir el
idioma mostrado con independencia de cookie, ubicación o detección. La
persistencia recuerda la elección, no puede impedirla ni sobrescribirla.
El alcance incluye las sinopsis externas, especialmente películas y series,
tanto en fichas existentes como futuras. La propuesta anterior de traducir
solo la interfaz no satisface este requisito. Debe investigarse recuperar
traducciones del catálogo y traducir las que falten, sin modificar originales
ni contenido personal. Un fallback español dentro de inglés no puede
presentarse como cumplimiento de «página entera en el idioma elegido».

La interfaz admite evaluar es-ES/en; el idioma de un proveedor no se presume
igual al locale interno. Idioma no soportado, clave ausente, preferencia
inválida y fallo de persistencia deben tener propuesta explícita. No cambiar
moneda, zona horaria, IDs, permisos ni datos compartidos por cambiar idioma.
Los datos manuales y notas no se traducen ni sobrescriben. DT-007 se conserva.
La región inglesa, persistencia y detección son propuestas, no decisiones.

## Criterios de aceptación

- **CA-01:** comparar alternativas compatibles con React/Laravel/Inertia,
  fuentes oficiales, coste 0 EUR, licencias, dependencias y límites/engines.
- **CA-02:** proponer detección, selector accesible, persistencia y precedencia,
  fallback, formatos y respuesta a errores, separando decisiones pendientes.
- **CA-03:** registrar prueba aislada o impedimentos reproducibles, resultados
  de cambio de idioma, plurales, fallback y formatos, sin afirmar integración
  DOM/BD o navegador que no se haya ejecutado.
- **CA-04:** inventariar puntos de integración existentes, idiomas de APIs y
  riesgos de caché/datos persistidos; preservar aportaciones del usuario y
  presentar recomendación y dependencias para revisión humana.
- **CA-05:** evaluar traducción de sinopsis existentes/futuras: traducciones
  de proveedor, alternativa para faltantes, límites de coste, compatibilidad,
  calidad y disponibilidad. Registrar impedimentos sin prometer traducción
  automática universal. El selector explícito prevalece sobre detección y
  persistencia; documentar los estados de carga/fallo sin mezcla silenciosa.

## Decisiones confirmadas

Investigar, presupuesto 0 EUR, es-ES/en, sin producción ni credenciales.
Ángel autoriza crear y registrar `docs/investigacion-internacionalizacion`.
La rama no autoriza commits, publicación ni nuevas dependencias.

Decisión actualizada de Ángel: traducir sinopsis tanto hacia español como hacia
inglés cuando falte la versión correspondiente de TMDB. Revoca la limitación
previa de traducción automática solo a español. Google Cloud Translation NMT
es el proveedor seleccionado inicialmente y recomendado tras la comparación;
no se presupone que toda obra ni toda sinopsis tenga original en inglés.
Esta selección no autoriza crear cuentas, activar facturación, usar claves ni
implementar; comprobar condiciones de coste/quotas sigue pendiente antes del uso.
Los títulos comerciales/adaptados no deben obtenerse por traducción literal:
Ángel identifica el problema; la política concreta se propone en el informe,
pendiente de su decisión.

Decisión posterior expresa de Ángel: **tabla compartida de sinopsis de catálogo
por obra e idioma**, reutilizable entre estanterías. Conservar original y
versiones es/en; consultar lo guardado antes de pedir otra traducción. No crear
un catálogo completo ni mover notas/valoraciones a esa tabla. Identificar obra
por proveedor, tipo película/serie e ID externo, manteniendo las fichas locales
actuales. La alternativa de columnas duplicadas por ficha no es la elegida.

La decisión aprueba esta dirección de datos, no el esquema físico definitivo,
migraciones, índices, sincronización entre procesos ni implementación.

## Recomendaciones para la futura implementación

No se decide ni implementa backend en esta investigación, por indicación final
expresa de Ángel. Crear tablas, servicio, integración de Google y frontend
corresponderá a otra historia/especificación con sus autorizaciones.

Quedan para decidir antes de implementar:

- Librería/versiones y soporte Node: se recomienda i18next/react-i18next,
  Laravel e Intl, alineando el soporte con Node22 de CI/Docker.
- Recordar idioma: se recomienda cuenta y cookie antes de login; alternativa
  por navegador. El botón siempre manda. Detección inicial y reglas al cambiar
  de cuenta deben concretarse, sin introducir geolocalización.
- Variante inglesa: recomendación en-US, alternativa en-GB; EUR y zona horaria
  independientes del idioma.
- Títulos sin traducción: propuesta de título localizado TMDB para España,
  original/oficial disponible si falta. No traducirlos literalmente con Google.
- Estados de fallo/cuota: conservar versiones ya guardadas, avisar/reintentar
  y detener consumo antes de posibles cargos. Definir fallback explícito sin
  presentar texto de otro idioma como traducción completa.
- Esquema físico de la tabla compartida, procedencia/versionado, migración de
  overview heredados, concurrencia y ejecución de tareas de preparación.

Son propuestas y trabajo de implementación posterior, no requisitos de código
para entregar este estudio. Google no está activado ni probado: la garantía de
coste cero, calidad y latencia real sigue condicionada a controles/verificación
previos a usarlo. La investigación documenta ese impedimento y sus alternativas.

## Verificación y trazabilidad documental

| Criterio | Evidencias del informe | Alcance |
| --- | --- | --- |
| CA-01 | Comparativa de librerías, licencias, peers/engines y fuentes oficiales. | Investigación documental y metadatos de paquetes. |
| CA-02 | Selector, detección, persistencia, fallback, formatos y errores propuestos. | Revisión conceptual de diseño PASS; sin navegador. |
| CA-03 | P-01 i18next, P-02 Intl, P-03 traductor Laravel. | Ejecución aislada, sin integración React/Inertia/BD. |
| CA-04 | Código actual, esquema movies/series, APIs y tratamiento de datos manuales. | Inspección estática sin consultar producción. |
| CA-05 | TMDB primero, alternativas de traducción, Google es/en, coste, persistencia y límites. | Credenciales excluidas: API no probada; impedimento explícito. |

Revisiones spec_reviewer anteriores: PASS en los deltas de investigación de
sinopsis bilingües y propuesta de persistencia. La selección posterior de la
tabla compartida se registra en DT-009. No se atribuye a los PASS aprobación
humana, prueba de producción ni autorización de implementación.

Esta versión consolida las decisiones actuales y elimina afirmaciones
superadas. Revisión final de la consolidación por spec_reviewer el 10/12/2026:
**PASS**, sin bloqueos de investigación. Riesgos no bloqueantes: Google sin
probar y coste condicionado, recomendaciones pendientes, esquema físico y
concurrencia no definidos, pruebas aisladas sin validación de integración.
Sin plan/tasks de implementación,
backend, frontend, migraciones, cambios de datos, paquetes ni servicios nuevos.
Ángel aprueba la investigación y solicita el cierre el 10/12/2026. La aprobación
acepta el informe con sus recomendaciones e impedimentos; no transforma todas
las recomendaciones en decisiones técnicas ni autoriza implementación.
La revisión final y el registro horario por tramos siguientes completan
el cierre documental de esta investigación.


## Cierre, tramos y estimación

Investigación aprobada por Ángel y cerrada el 10/12/2026, sin implementación.
Auditoría final de solo lectura por **test_reviewer: PASS**, sin bloqueos de
contenido; CA-01–CA-05 con evidencias o impedimentos documentados. Controles:
`git diff --check` correcto y enlaces locales de spec/informe/proceso existentes.
No se ejecutaron build, migraciones ni pruebas de aplicación: entrega documental
con pruebas aisladas ya registradas y Google sin activar/probar por exclusión.

Fuente horaria: marcas startedAt/completedAt de los turnos de este chat para
esta tarea y reloj UTC para el cierre, convertidos a CET (UTC+01:00).
Ángel establece descontar intervalos sin conversación de **15 minutos o más**,
además de pausas explícitas; intervalos inferiores se incluyen en la estimación.
El mayor hueco observado es 16:26:51–16:39:04, 12 min 13 s: queda incluido por
su regla, no se presume una pausa de comida. No se comunicaron otras pausas
para descontar ni se encontraron huecos que alcancen el umbral en este periodo.

| Tramo de trabajo estimado, 10/12/2026 | Inicio CET | Fin CET | Duración |
| --- | --- | --- | --- |
| Investigación, decisiones y cierre documental | 16:14:57 | 17:05:08 | 50 min 11 s |

Pausas descontadas según regla aplicada: ninguna. Total de tramos: **50 min 11 s**.
Es estimación por conversación con intervalos inferiores al umbral, no medición
exacta del trabajo personal. Redondeo SDD una sola vez: 45 min completos y
resto de 5 min 11 s (menos de 6 min); corresponde redondear hacia abajo.
No se cuentan la noche ni las tareas anteriores de la spec 044.

La aprobación del estudio no adopta por defecto las recomendaciones pendientes
ni autoriza implementar, crear credenciales, activar facturación o publicar.
Pendiente externo: permiso específico de commit/publicación y actuaciones en
GitHub. No se han cerrado issues, integrado esta rama ni verificado CI/despliegue.
