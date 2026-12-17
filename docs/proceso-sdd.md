# Proceso SDD de UsTwo

## Objetivo

Separar definición, planificación, implementación y verificación para que las
ambigüedades no se conviertan en decisiones de producto o arquitectura.

## Clasificación del cambio

Un cambio es **relevante** cuando altera comportamiento, producto, negocio,
datos, seguridad, arquitectura, dependencias, servicios externos,
almacenamiento, despliegue, UX significativa o estructura del sistema. Requiere
el flujo SDD completo.

Un cambio **ligero** es una corrección documental, de formato o interna y
evidente que no cambia comportamiento ni introduce decisiones. Usa análisis
breve, modificación mínima y verificación proporcional.

Si la clasificación no está clara, se trata como relevante hasta aclararla.

## Flujo completo

1. `$ustwo-git-flow` prepara o adopta una tarea Git con autorización.
2. `$ustwo-spec` crea `docs/specs/<grupo>/<tema>/NNN-slug/spec.md` con `status: draft`.
3. `spec_reviewer` emite `PASS` o `BLOCKED`.
4. El desarrollador aprueba expresamente la especificación.
5. `$ustwo-plan` crea `plan.md` y `tasks.md`.
6. `plan_reviewer` emite `PASS` o `BLOCKED`.
7. El desarrollador aprueba expresamente el plan y se empieza a implementar.
8. El agente escritor implementa las tareas aprobadas y aplica `$ustwo-verify`
   para ejecutar controles y reunir evidencias.
9. Un segundo agente, `test_reviewer`, contrasta el diff, los criterios de
   aceptación y las evidencias en modo de solo lectura y emite `PASS` o `BLOCKED`.
10. Con todo correcto, se completan `spec.md`, `tasks.md` y `MEMORY.md`.
11. Cualquier commit requiere una autorización específica posterior.

Cada `BLOCKED` devuelve el artefacto a su fase sin autorizar reparaciones o la
fase siguiente. Las partes independientes pueden continuar si no dependen del
bloqueo.

## Diseño de interfaces dentro del flujo

Las skills de diseño se instalan en `.agents/skills/` y complementan las fases
SDD; no sustituyen sus aprobaciones ni autorizan implementar la aplicación.
Úsalas solo cuando la tarea afecte a interfaces. Para tareas sin UI, omítelas.

| Fase | Skill y resultado esperado |
| --- | --- |
| Especificación con `$ustwo-spec` | `$ui-ux-pro-max` explora alternativas de estilo, color, tipografía y UX; `$frontend-design` ayuda a formular una dirección propia para UsTwo. Recoge propuestas, referencias, flujos y criterios observables en `spec.md`, diferenciando lo aprobado de lo pendiente. |
| Planificación con `$ustwo-plan` | Traduce únicamente la dirección visual aprobada en tareas y controles trazables: composición, estados vacíos, carga y error, adaptación a pantallas y accesibilidad. Consulta solo el stack aprobado. |
| Implementación solicitada | El agente principal usa `$frontend-design` para construir las pantallas y `$ui-ux-pro-max` para consultas concretas. `$impeccable` puede ayudar a pulir dentro del alcance aprobado antes de verificar. |
| Verificación con `$ustwo-verify` | Usa `$impeccable` para crítica visual y auditoría en modo de solo lectura. Aporta evidencias de las pantallas y tamaños comprobados, teclado, foco, contraste y movimiento reducido cuando apliquen; informa de lo no comprobado. Las reparaciones vuelven a implementación. |

Las recomendaciones de las skills son propuestas, no decisiones aprobadas.
No elijas stack, librerías, fuentes externas, servicios, estilos o reglas de UX
significativas sin la aprobación correspondiente. Evita imponer patrones de
landing comercial al dashboard privado de UsTwo.

Conserva el contexto de producto en la documentación existente y las decisiones
visuales en la especificación correspondiente. No generes automáticamente
`PRODUCT.md`, `DESIGN.md`, `design-system/` ni informes paralelos; si fueran
necesarios, justifica primero su función para evitar fuentes contradictorias.
No uses `--persist` ni `--force` como efecto secundario de una consulta.

Las herramientas auxiliares se ejecutan desde la raíz del proyecto:

```powershell
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "private shared dashboard" --design-system -p "UsTwo"
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "keyboard focus" --domain ux
```

Son consultas sin persistencia; sus resultados deben contrastarse con el brief.
En Windows, el lanzador de Impeccable es
`.agents/skills/impeccable/scripts/impeccable.cmd`. Su motor puede requerir una
descarga adicional en el primer uso. Si no está disponible, lee directamente el
contexto del proyecto y sus referencias de revisión, e informa de la limitación.
La instalación no activa hooks, reparaciones, nuevas skills ni subagentes de
Impeccable; se conserva el contrato de un único escritor y los revisores SDD.

### Revisión obligatoria de diseño y usabilidad

Por decisión expresa de Ángel, se establece un subagente de revisión de diseño
y usabilidad como responsabilidad obligatoria del flujo. La tarea histórica
«Review design skills» es un antecedente de revisión, no una garantía de que
se esté ejecutando en cada cambio. No confundir las skills con un agente activo.

- Usarlo **siempre en cualquier implementación que afecte a la interfaz**,
  tanto funcionalidad nueva como ajustes, correcciones y refactors visuales.
  También **cada vez que Ángel indique cómo quiere algo**: distribución,
  posición, espaciado, colores, textos, controles, interacción o comportamiento
  responsive. Las instrucciones directas no eliminan esta revisión.
  En una misma revisión pueden agruparse indicaciones relacionadas; no omitirla
  por considerar un ajuste pequeño.
- Durante la definición, encargar la revisión de las indicaciones y registrar
  sus propuestas en la spec existente, separadas de las decisiones confirmadas.
  En cambios ligeros sin spec, recoger la revisión en la comunicación de la
  tarea; no crear documentación nueva por sistema.
- Antes de implementar una interfaz, pedir que contraste el diseño y las
  tareas con lo aprobado; después, pedir una revisión del resultado antes de
  finalizar la verificación. Si Ángel aporta un ajuste durante la implementación,
  volver a consultar al subagente para ese delta antes de modificarlo.
- Asignar explícitamente el encargo «revisión de diseño y usabilidad» a un
  subagente de solo lectura, reutilizándolo para los cambios de la misma tarea.
  Si no hay un tipo de agente dedicado disponible en la sesión, usar un
  subagente general con ese contrato explícito; no omitirlo ni afirmar que se
  ha reutilizado una tarea histórica cuyo contexto no está disponible.
- El subagente consulta las guías locales de diseño según la fase, aporta
  composición, jerarquía, estados, móvil, teclado, foco y riesgos. No modifica
  archivos, implementa, instala, cambia configuración ni aprueba decisiones.
  El agente principal sigue siendo el único escritor y Ángel decide.
- Las propuestas no se convierten en requisitos por tener una revisión
  favorable. Si contradicen una indicación, exponer la alternativa y esperar
  la decisión; no ignorar la preferencia de Ángel por motivos estéticos.
- Conservar evidencia del encargo, propuestas, decisiones aceptadas y resultado.
  No atribuir observación visual si solo se revisó código/spec. No abrir un
  navegador ni ejecutar servicios fuera de la autorización de la tarea.

Esta revisión complementa a spec_reviewer, plan_reviewer y test_reviewer;
no sustituye sus controles, las aprobaciones SDD ni permisos de Git. En tareas
sin interfaz no se inventa una revisión visual de backend o documentación.

### Procedencia de las skills de diseño

Instalación local solicitada por el desarrollador; se conservan las licencias
originales dentro de cada skill. Referencias fijadas para poder revisar futuras
actualizaciones, sin actualización automática:

| Skill | Repositorio y carpeta de origen | Commit |
| --- | --- | --- |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills), `skills/frontend-design` | `2c5958ecac7cee2b583967a2c4981d0f4a75c579` |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), `.claude/skills/ui-ux-pro-max` | `4f2dbb67e64969a9a30ab00742f2d55d66ddec2b` |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable), `.agents/skills/impeccable` | `924bbd194d02e5e15a227e75b5901fb0d7a4ecad` |

Adaptaciones locales: nota de integración SDD en las tres skills y rutas de
ejecución de UI UX Pro Max ajustadas a su instalación en este proyecto.

## Puertas de autorización

Las autorizaciones son independientes:

- `PASS` del revisor de especificación no aprueba `spec.md`.
- Aprobar `spec.md` solo permite planificar.
- `PASS` del revisor de plan no aprueba el plan.
- Aprobar el plan autoriza la implementación inmediata de su alcance.
- Las ramas, el staging, los commits y la publicación requieren autorización propia.
- `PASS` del revisor final no autoriza el commit.
- Un commit no autoriza push, merge, despliegue ni integración.

## Artefactos y estados

Agrupa las specs por funcionalidad. El primer nivel de `docs/specs/` contiene
[producto](specs/producto/), [base técnica](specs/base-tecnica/) e
[investigación](specs/investigacion/). Dentro, elige el tema principal del
cambio, como `producto/notificaciones`. Usa un tema existente si encaja y
enlaza las specs pertinentes cuando un cambio cruce varios temas. Cada spec
tiene una única ubicación. Las épicas pueden seguir agrupando entregas en
la planificación del proyecto.

La numeración de tres dígitos es global. Para asignar un ID, lista los
nombres de las carpetas `NNN-slug` en los tres grupos de la copia de desarrollo.
Conserva los IDs existentes y los estados de sus artefactos.

Cada cambio relevante vive en `docs/specs/<grupo>/<tema>/NNN-slug/`:

- `spec.md`: `draft`, `approved`, `completed` o `superseded`.
- `plan.md`: `draft` o `approved`.
- `tasks.md`: `pending`, `in_progress` o `completed`.

Los criterios se identifican como `CA-NN` y las tareas como `T-NN`. Cada tarea
debe referenciar criterios y la verificación final debe aportar evidencia por
criterio.

### Consultar y modificar una spec existente

Si la petición describe algo que ya existe, busca primero por ID, nombre o
funcionalidad. Empieza por el tema del cambio y amplía la búsqueda por nombres
de carpetas o encabezados si hace falta. Abre las candidatas pertinentes y lee
las secciones necesarias para entender el contrato y sus decisiones.
Sigue un enlace a otra spec solo si necesitas ese antecedente para resolver
la tarea. Evita recorrer toda la cadena de referencias por defecto.

Si la petición modifica un comportamiento aprobado, presenta a Ángel un diff
propuesto de la spec antes de editar. Indica el comportamiento vigente, el
motivo original si consta y los criterios de aceptación o pruebas afectados.
Espera su decisión para la parte que cambia el contrato. Continúa por las
fases y aprobaciones que correspondan.

Si una spec amplía o sustituye otra, añade un apartado breve de antecedentes
con el enlace y la relación concreta entre ambas. Cuando una funcionalidad
cruce temas, enlaza también los antecedentes pertinentes.
Por ejemplo, la [043](specs/producto/lecturas/043-alta-manga-edicion-fichas/spec.md)
también afecta a fichas y metadatos. Las specs
[055](specs/producto/cuenta/055-menu-perfil-ayuda-alta-compacta/spec.md) y
[056](specs/producto/cuenta/056-rediseno-mi-cuenta/spec.md) también afectan a
la gestión de estanterías.

### Migraciones locales

Siempre que añadas una migración, ejecuta `php artisan migrate` contra la
base de datos local de desarrollo antes de dar por verificada la funcionalidad.
Comprueba con `php artisan migrate:status` que figura como aplicada. En UsTwo,
verifica que la conexión apunta al archivo SQLite local antes de ejecutar el
comando. Las migraciones ejecutadas por las pruebas en su propia base de datos
no actualizan la base que usa la web local.

## Contrato de los revisores

Los tres revisores responden en español con:

```text
Resultado: PASS | BLOCKED
Bloqueos:
Riesgos no bloqueantes:
Evidencias:
```

No escriben archivos ni sustituyen la aprobación del desarrollador.

## Memoria y cierre externo

El cierre de una especificación ocurre tras completar su implementación y
verificación final. Aprobar la especificación o el plan abre la fase siguiente.

Registra siempre en la propia `spec.md` la fecha y la hora exactas de inicio
en el momento de comenzar la especificación, y la fecha y la hora exactas de
cierre al finalizarla. Incluye segundos y zona horaria con su desfase UTC
(por ejemplo, `2026-12-09 12:57:19 CET, Europe/Madrid, UTC+01:00`). Conserva
el inicio original al continuar el trabajo en otra sesión.

Registra los tramos de trabajo en el apartado de cierre: fecha, hora de inicio,
hora de fin y duración de cada tramo, con zona horaria/desfase UTC. Calcula las
horas de trabajo sumando esos tramos y excluyendo noches, comidas, descansos,
interrupciones y cualquier intervalo en el que no se trabaje en la tarea.
Nunca uses la diferencia entre el inicio original y el cierre como horas
trabajadas si contiene pausas, aunque ambos ocurran el mismo día. Los instantes
históricos de inicio/cierre se conservan; no se modifican para ajustar el total.

Usa las marcas temporales del chat y las pausas comunicadas por Ángel como
evidencia. Por instrucción de Ángel, cuenta automáticamente como pausa cualquier
intervalo de **15 minutos o más sin conversación**, desde el fin de la última
respuesta hasta el inicio del siguiente mensaje/turno del usuario. Descuenta
el intervalo completo, no solo los primeros 15 minutos. Los huecos inferiores
se incluyen en la estimación del tramo, salvo pausa expresa de Ángel; esto
no convierte la estimación por conversación en tiempo efectivo medido.

No inventes horas ni supongas actividad continua durante noches o descansos.
Si faltan marcas para reconstruir un tramo, recupéralas o pide el dato a Ángel;
indica qué queda pendiente, sin sumarlo silenciosamente ni presentar tiempo
efectivo exacto. Registra fuentes, pausas descontadas y regla aplicada.

Al cerrar cada spec, coloca el valor para GitHub Projects al principio de
spec.md, inmediatamente después del título principal y antes de referencias
o secciones, y comunícaselo a Ángel. Usa el formato
``**GitHub Projects: `0.5` h estimadas.**``, sustituyendo el número por las
horas decimales correspondientes. Identifica como estimados solo los valores
calculados por reconstrucción de tramos. Conserva fechas, pausas y explicación del
cálculo en el apartado de cierre, sin duplicar allí el valor final.
Si Ángel indica el tiempo efectivo descontando pausas, usa ese dato. En
caso contrario, usa exclusivamente la suma de los tramos de trabajo reconstruidos
y señálala como estimación, excluyendo las pausas. Redondea una sola vez el total
(no cada tramo por separado), en incrementos de
`0.25` h (15 minutos). Tras contar los
cuartos de hora completos, redondea hacia abajo si sobran entre 0 y
5 minutos y al siguiente cuarto si sobran entre 6 y 14 minutos.
Por ejemplo, 2 h 30 min se registran como `2.5` h, 1 h 5 min como
`1` h y 1 h 6 min como `1.25` h. Marca los valores estimados como tales.

1. Crear los commits finales y publicar la rama de la especificación en
   `origin`.
2. Integrar la rama en `dev` y comprobar que el resultado está en
   `origin/dev`. `main` se reserva para despliegues.
3. Publicar la documentación de la especificación en `origin/documentation`
   siguiendo el apartado «Ramas y copias de trabajo».
4. Una vez confirmada la integración y publicada la documentación, borrar
   la rama de la especificación
   en local y en `origin` si puede hacerse de forma segura y sin forzar.
   Si queda trabajo sin integrar o el borrado requiere pasos adicionales,
   conservar la rama e indicar el motivo.

Las autorizaciones de Git se gestionan según la sección Git de
`AGENTS.md`. Si falta una comprobación o una acción de cierre, se registra
el pendiente.

`MEMORY.md` es un diario operativo. En «Foco actual», resume el alcance de la
spec activa, qué está hecho, qué falta y quién da el siguiente paso. Incluye
las evidencias clave y enlaza la spec y sus tareas para retomar el trabajo.
En «Último cierre», resume qué se entregó y cómo se verificó la última spec
completada.
En «Pendientes e ideas», dedica una línea a cada pendiente o idea que convenga
recordar, con un enlace a la spec o tarea correspondiente. Retira cada entrada
cuando se resuelva. Las specs y tareas conservan los detalles, decisiones y
evidencias. El diario no concede autorizaciones.

Si el cierre depende de publicación o CI externo, la verificación local deja el
pendiente en `MEMORY.md`. El agente puede comprobar las referencias publicadas;
la comprobación del CI corresponde exclusivamente a Ángel. Cuando Ángel
confirma su resultado, registrar esa confirmación y retirar el pendiente sin
volver a consultar el CI. No atribuir al agente la observación de ese resultado.

### Comprobación del CI

El workflow `.github/workflows/ci-cd.yml` se ejecuta por push únicamente en
`dev` y `main`. Las ramas de trabajo y `documentation` no tienen ejecución de
CI configurada; no solicitar ni esperar un resultado de CI para esas ramas.
Por instrucción expresa de Ángel, los agentes no consultan el estado, las
ejecuciones ni los logs del CI, ni lo monitorizan para confirmar que está verde.
Ángel comprueba siempre el CI y comunica su resultado. Su confirmación es
suficiente: no repetir la comprobación mediante GitHub, terminal ni navegador.
Si aún no la ha comunicado, informar que el CI queda pendiente de su validación.
Esto no elimina los controles locales proporcionales al cambio ni autoriza
ninguna operación Git o despliegue.


## Ramas y copias de trabajo

- `dev` es la fuente de verdad de la documentación del proyecto. Los documentos
  de `docs/` de `documentation` deben coincidir con los de `dev`, conservando
  identificadores, estados y contenido. No mantener versiones alternativas de
  las specs, decisiones o proceso en esa rama.
- `UsTwo-docs` utiliza `documentation`, con historial independiente. Es una
  copia documental: no se integra en ella el código de aplicación, dependencias
  ni datos locales. Sus archivos de entrada y guías propios pueden orientar el
  uso de esa copia sin redefinir el contenido de `docs/`.
- `branding/` vive exclusivamente en `documentation`, se conserva y no se
  incorpora a `dev` ni a `main` para el despliegue.
- Si se propone una corrección de documentación desde la copia documental,
  debe incorporarse primero a `dev` mediante el flujo autorizado y después
  reflejarse en `documentation`. No trasladar automáticamente cambios de
  `branding/` a otras ramas ni sobrescribir trabajo concurrente.

### Compartir documentación de una especificación

Por instrucción expresa de Ángel, solicitar el cierre de una spec incluye
autorización para copiar sus artefactos documentales aprobados a
`documentation`, crear el commit documental y publicarlo en
`origin/documentation`, sin esperar un recordatorio ni permiso de push
adicional. Esta autorización no incluye publicar o integrar en `dev` o `main`,
borrar ramas ni resolver conflictos.

La integración autorizada en `dev` y la publicación de su documentación en
`documentation` forman parte de la **misma operación de cierre**. No dejar la
copia documental para una petición posterior ni esperar al CI para publicarla.
Son operaciones Git sucesivas, no una transacción atómica entre ramas; si alguna
falla, registrar el punto pendiente sin dar el conjunto por terminado.

1. Con autorización, integrar la rama de la spec en `dev` y publicar el resultado.
2. Identificar sus cambios de `docs/`, incluyendo informes y decisiones vinculadas.
3. En `UsTwo-docs`, comprobar árbol e índice limpios y actualizar `documentation`
   mediante `git pull --ff-only` para conservar las últimas ediciones remotas.
   Si hay divergencia o trabajo concurrente, detener la parte afectada y consultar.
4. Copiar los documentos de `dev` preservando su contenido y la carpeta
   `branding/`. Comprobar diferencias de `docs/` para detectar documentos
   ausentes o desactualizados; la referencia es `dev`. No copiar código ni
   sustituir archivos de entrada propios de la copia documental.
5. Revisar que el diff solo afecta a `docs/`, crear el commit y publicarlo en
   `origin/documentation`. Confirmar las referencias remotas sin consultar CI.
6. Ángel comprueba el CI de `dev` y comunica el resultado; el agente no lo
   consulta. La publicación documental anterior no queda supeditada a esa
   comprobación ni genera una comprobación de CI para `documentation`.
7. Solo después, borrar la rama de la spec si existe autorización específica.
