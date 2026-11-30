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
2. `$ustwo-spec` crea `docs/specs/ep-NN-tema/NNN-slug/spec.md` con `status: draft`.
3. `spec_reviewer` emite `PASS` o `BLOCKED`.
4. El desarrollador aprueba expresamente la especificación.
5. `$ustwo-plan` crea `plan.md` y `tasks.md`.
6. `plan_reviewer` emite `PASS` o `BLOCKED`.
7. El desarrollador aprueba expresamente el plan.
8. El desarrollador solicita expresamente implementar.
9. Un único agente escritor implementa las tareas aprobadas.
10. `$ustwo-verify` recopila verificaciones y evidencias reales.
11. `test_reviewer` emite `PASS` o `BLOCKED`.
12. Con todo correcto, se completan `spec.md`, `tasks.md` y `MEMORY.md`.
13. Cualquier commit requiere una autorización específica posterior.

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
- Aprobar el plan no permite implementar.
- Solicitar implementación no autoriza ramas, staging, commits o publicación.
- `PASS` del revisor final no autoriza el commit.
- Un commit no autoriza push, merge, despliegue ni integración.

## Artefactos y estados

Agrupa las specs por épica dentro de `docs/specs/`. La numeración de tres
dígitos es global. Antes de asignar el siguiente número, revisa todos los
grupos y las specs en curso en la copia de desarrollo.

- [EP-00 · Base del proyecto](specs/ep-00-base-proyecto/) reúne las specs 001–011.
- [EP-01 · Sitios y mapas](specs/ep-01-sitios-y-mapas/) reúne las specs 012–017.
- [EP-02 · Libros y mangas](specs/ep-02-libros-y-mangas/) reúne la specs 018–019.

Cada cambio relevante vive en `docs/specs/ep-NN-tema/NNN-slug/`:

- `spec.md`: `draft`, `approved`, `completed` o `superseded`.
- `plan.md`: `draft` o `approved`.
- `tasks.md`: `pending`, `in_progress` o `completed`.

Los criterios se identifican como `CA-NN` y las tareas como `T-NN`. Cada tarea
debe referenciar criterios y la verificación final debe aportar evidencia por
criterio.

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

En el cierre, registra en la propia `spec.md` la fecha de inicio, la fecha
de cierre y el tiempo transcurrido desde que se inició la especificación.
Si solo se conocen las fechas, expresa la duración en días o indica que
se cerró el mismo día.

Al cerrar cada spec, coloca el valor para GitHub Projects al principio de
spec.md, inmediatamente después del título principal y antes de referencias
o secciones, y comunícaselo a Ángel. Usa el formato
``**GitHub Projects: `0.5` h estimadas.**``, sustituyendo el número por las
horas decimales correspondientes. Identifica como estimados solo los valores
calculados por tiempo transcurrido. Conserva fechas, pausas y explicación del
cálculo en el apartado de cierre, sin duplicar allí el valor final.
Si Ángel indica el tiempo efectivo descontando pausas, usa ese dato. En
caso contrario, usa el tiempo transcurrido y señálalo como estimación.
Redondea el valor en incrementos de
`0.25` h (15 minutos). Tras contar los
cuartos de hora completos, redondea hacia abajo si sobran entre 0 y
5 minutos y al siguiente cuarto si sobran entre 6 y 14 minutos.
Por ejemplo, 2 h 30 min se registran como `2.5` h, 1 h 5 min como
`1` h y 1 h 6 min como `1.25` h. Marca los valores estimados como tales.

1. Crear los commits finales y publicar la rama de la especificación en
   `origin`.
2. Integrar la rama en `dev` y comprobar que el resultado está en
   `origin/dev`. `main` se reserva para despliegues.
3. Publicar los cambios de `docs/` de la especificación en
   `origin/documentation` siguiendo el apartado «Ramas y copias de trabajo».
4. Una vez confirmada la integración y publicada la documentación, borrar
   la rama de la especificación
   en local y en `origin` si puede hacerse de forma segura y sin forzar.
   Si queda trabajo sin integrar o el borrado requiere pasos adicionales,
   conservar la rama e indicar el motivo.

Las autorizaciones de Git se gestionan según la sección Git de
`AGENTS.md`. Si falta una comprobación o una acción de cierre, se registra
el pendiente.

`MEMORY.md` solo mantiene trabajo incompleto, decisiones pendientes, contexto
para continuar y el estado inmediato. No es backlog, historial ni autorización.

Si el cierre depende de publicación o CI externo, la verificación local deja el
pendiente en `MEMORY.md`. Una tarea posterior, tras observar el resultado real,
actualiza la memoria y retira el pendiente.

## Ramas y copias de trabajo

- La carpeta original `UsTwo` se usa para desarrollar desde `dev`. Cada
  rama de especificación sale de `dev` y vuelve a ella con el código, las
  pruebas y la documentación de la historia. `main` se reserva para despliegues.
- La copia de trabajo `UsTwo-docs` usa `documentation`, una rama con
  historial independiente que contiene únicamente `docs/`. Su contenido
  inicial se copió de `dev`. Rafa puede abrir esa carpeta para trabajar
  con la documentación.
- Las dos carpetas comparten el repositorio Git y se abren por separado.
  El `.env`, la base SQLite local y las dependencias de desarrollo viven
  en la carpeta original `UsTwo`.

### Actualizar la rama de destino antes de integrar

Antes de hacer cualquier merge local, sitúate en la rama de destino y
ejecuta `git pull --ff-only`. Normalmente será `dev` o `documentation`.
Si vas a integrar en `main`, actualiza también `main` antes del merge.
Si el pull falla o hay divergencia, resuelve esa situación antes de
continuar.

### Compartir documentación de una especificación

Por instrucción expresa de Ángel, solicitar el cierre de una spec incluye
autorización para trasladar sus artefactos de documentación a `documentation`,
crear el commit documental y hacer push a `origin/documentation` como parte
automática del cierre, sin esperar otro recordatorio ni una autorización de
push adicional. Conservar identificadores, estados y contenido aprobado.
Esta autorización permanente se limita a la documentación de la spec cerrada;
no autoriza push a `dev` o `main`, integraciones, borrado de ramas, resolución
de conflictos ni sobrescribir ediciones ajenas. Si hay divergencias o cambios
concurrentes, detener la parte afectada y consultarlo con Ángel.

1. Actualiza `dev` e integra la rama de la spec con todos sus cambios.
2. Identifica el diff de `docs/` entre el commit base y el commit final
   de la spec antes de borrar su rama.
3. En `UsTwo-docs`, ejecuta `git pull --ff-only` en `documentation` para
   traer las últimas ediciones de Rafa. Aplica únicamente el diff de
   `docs/`. Si ambos habéis editado el mismo archivo, revisad las dos
   versiones e incorporad los cambios que correspondan.
4. Comprueba que el diff de `documentation` solo afecta a `docs/`,
   crea un commit en esa rama y publícalo en `origin/documentation`.
   Toda spec cerrada debe tener su documentación publicada allí antes
   de borrar su rama de trabajo.
