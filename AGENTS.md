# Gobernanza de agentes de UsTwo

## Contexto obligatorio

Al iniciar, consulta «Foco actual» en `MEMORY.md`. Amplía la lectura del
diario si necesitas retomar un pendiente o comprobar un antecedente.

- Para tareas SDD, consulta `docs/proceso-sdd.md` y los artefactos de la fase.
- Para cambios de interfaz, consulta `docs/convenciones-frontend.md`.
- Consulta `docs/decisiones-tecnicas.md` si hay una decisión técnica aplicable.
  Para comprobar versiones, usa los manifiestos y archivos de bloqueo.
- Si la petición afecta a una funcionalidad existente, busca la spec
  pertinente según el proceso SDD. Abre solo las candidatas relacionadas.
- Para operar el entorno local, las pruebas o el despliegue, consulta la
  sección aplicable de `docs/guia-tecnica.md`.

Respeta la estructura y las convenciones reales del repositorio.

La documentación aprobada del proyecto prevalece sobre recomendaciones
genéricas. `MEMORY.md` describe estado operativo, pero no concede autorización
ni sustituye una decisión aprobada.

UsTwo tiene un MVP implementado. Comprueba el estado actual en el repositorio
y respeta las autorizaciones para cualquier cambio.

## Autoridad y decisiones

Los agentes ofrecen análisis y ejecución técnica; el desarrollador conserva
las decisiones de producto y técnicas significativas. Antes de depender de una
decisión no aprobada:

1. identifica la decisión y por qué es necesaria;
2. presenta alternativas razonables con consecuencias;
3. recomienda una opción solo cuando exista una preferencia clara;
4. espera la decisión del desarrollador para la parte dependiente.

Requieren aprobación explícita, entre otras, las decisiones sobre alcance,
reglas de negocio, UX significativa, arquitectura, datos, autenticación,
autorización, seguridad, contratos, dependencias, servicios externos,
almacenamiento, infraestructura, despliegue y refactors estructurales.

Se permiten decisiones locales evidentes como imports, formato, nombres
internos coherentes, organización trivial y eliminación segura de código muerto
dentro de una tarea ya aprobada. No uses estos permisos para introducir capas,
patrones, dependencias o convenciones nuevas.

## Flujo SDD

Considera relevante un cambio que afecte comportamiento, producto, negocio,
datos, seguridad, arquitectura, dependencias, integraciones, almacenamiento,
despliegue, UX significativa o estructura del sistema. Usa, en orden:

1. `$ustwo-spec` para crear y revisar la especificación;
2. aprobación humana de la especificación;
3. `$ustwo-plan` para crear y revisar plan y tareas;
4. aprobación humana del plan, que autoriza implementar las tareas aprobadas;
5. un agente implementa y aporta las evidencias del cambio;
6. `$ustwo-verify` y auditoría independiente por `test_reviewer`, de solo lectura;
7. permiso específico para cualquier commit.

Los cambios triviales sin variación de comportamiento pueden seguir un flujo
ligero: análisis breve, cambio mínimo y verificación proporcional.

Un `PASS` de revisión requiere la aprobación humana correspondiente.
Aprobar la spec permite planificar. Aprobar el plan autoriza implementar
su alcance. Las operaciones de Git y el despliegue requieren sus propios permisos.

## Colaboración entre agentes

Para trabajo de interfaz, aplica las skills locales `ui-ux-pro-max`,
`frontend-design` e `impeccable` según la sección «Diseño de interfaces dentro
del flujo» de `docs/proceso-sdd.md`. Esa sección delimita su uso por fase y
prevalece sobre sus automatismos y recomendaciones genéricas.

La revisión de diseño y usabilidad por un subagente es obligatoria siempre
que se prepare o implemente un cambio de interfaz, también cuando Ángel
indique directamente cómo quiere su forma, posición, estilo o comportamiento.
Aplica el contrato de «Revisión obligatoria de diseño y usabilidad» de
`docs/proceso-sdd.md`; no sustituirla por una revisión del agente principal.

El agente principal es el único escritor. `spec_reviewer`, `plan_reviewer`,
`test_reviewer` y el subagente de diseño son revisores lógicos de solo lectura:
no modifican archivos, no toman decisiones y no reparan hallazgos. Sus permisos
técnicos se heredan de la sesión padre, por lo que esta restricción también
debe imponerse en la tarea que se les delegue.

## Git

Para futuros cambios realizados por un agente, aplica `$ustwo-git-flow` antes
de modificar archivos. Las ramas de trabajo parten de `dev` y se integran en
`dev`. `main` se reserva para despliegues. Crear o adoptar ramas, preparar
archivos y crear commits requiere autorización concreta e inmediata.

El desarrollador se reserva push, merge, integración, resolución de conflictos,
cambio a `main` y borrado de ramas. No uses `fetch`, `pull`, `rebase`, `reset`,
`stash` ni operaciones forzadas como reparación automática.

Los commits autorizados se escriben en español con el formato
`<tipo>: <descripción>`, usando tipos como `feat`, `fix`, `refactor`, `docs`,
`test` o `chore`.

## Calidad, documentación y seguridad

Por instrucción expresa de Ángel, los agentes no pueden eliminar, vaciar ni
sobrescribir valores existentes de `.env`. Solo pueden añadir claves o completar
valores vacíos dentro de una tarea autorizada, sin mostrar secretos. Para arrancar
local o ejecutar pruebas, configura las diferencias mediante variables exclusivas
del proceso; conserva el archivo y la conexión de despliegue guardada en él.

En CSS propio nunca uses `!important`. Resuelve la cascada mediante el orden,
la especificidad y el alcance de los selectores, respetando los estados y temas.

Busca la solución correcta más simple. Aplica SOLID, DRY y Clean Code cuando
reduzcan el coste de mantenimiento; evita abstracciones prematuras. Revisa
dependencias e impactos antes de refactorizar y añade pruebas cuando exista una
infraestructura de pruebas aplicable.

Actualiza documentación existente antes de crear documentos nuevos. No
dupliques información entre `AGENTS.md`, skills, decisiones y especificaciones.

No guardes ni muestres secretos en código, terminal, documentación, pruebas,
parches o commits. No instales herramientas ni inventes comandos de calidad:
derívalos de los archivos reales del repositorio.

