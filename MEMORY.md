# Memoria operativa de UsTwo

## Foco actual

Actualización documental del 10/12/2026 en
`docs/sincronizacion-documentacion`: proceso SDD, README y memoria operativa.
Ángel autoriza el commit, publicación de la rama, integración en dev y
publicación documental en documentation. Esta autorización concreta no se
extiende a tareas futuras, despliegue ni borrado de ramas.

La tarea aclara el CI reservado a Ángel, dev como fuente documental y publicación
en documentation dentro de la misma operación de integración. Para conocer el
resultado y la rama activa, consultar las referencias y el estado Git reales;
no tratar una rama mencionada en esta memoria como una tarea Git registrada.

## Investigación Alpha y publicación

Specs044,045 y046 completadas y aprobadas; sin implementación de producción.
044: IGDB y MusicBrainz/Cover Art Archive. 045: sinopsis compartidas y traducción
es/en. 046: dos secciones, posiciones persistidas, gestión compartida y borrado
confirmado. Propuestas diferidas y evidencias en las respectivas specs y DT-008/
DT-009; no reproducir aquí todos sus contratos ni asumir esquemas implementados.

046 integrada en dev en `eb090630`; su rama local/remota fue eliminada.
Ángel confirmó CI verde de esa integración. 044/045 también están integradas
y sus ramas de investigación eliminadas según el cierre del chat.
Las tres specs e informes vinculados están publicados en documentation.
Última sincronización documental publicada: `9cb0a181`; su árbol docs coincide
con dev `eb090630`. Branding se conserva exclusivamente en documentation.
No consta cierre externo observado de #132/#111, #120 o #122.

Antes de implementar Alpha siguen pendientes esquemas físicos, contratos y
pruebas reales indicados en las investigaciones. La personalización y el
contraste artístico se aplazan hasta colaborar con el artista. No activar
servicios, credenciales o facturación desde el cierre de una investigación.

## Contexto para continuar

- Stack, herramientas y persistencia: docs/decisiones-tecnicas.md y README.
  Hay cinco cajones implementados: Películas, Series, Sitios, Lecturas y Deseos.
  La spec043 de alta de lecturas/edición está completed; main local apunta a
  `bac4b149`. Un ref local no demuestra el despliegue actual de Render.
- Geoapify con Leaflet se mantiene; el experimento LocationIQ fue descartado.
- Refactors generales T-45/T-46 de spec042 permanecen aplazados por Ángel;
  el cierre de interfaz y sus pruebas están en sus artefactos, no son pruebas
  recién ejecutadas para esta tarea documental.
- La política visual vigente está en docs/convenciones-frontend.md. No usar
  capturas o diseños anteriores para ignorar sus reglas prioritarias.
- Nunca eliminar, vaciar ni sobrescribir valores existentes de .env. Para
  pruebas locales, usar variables exclusivas del proceso y datos aislados.
- No usar Brave por indicación de Ángel. No hay acceso a Render configurado
  por esta tarea; no afirmar estado remoto sin evidencia autorizada.

## Entorno y diagnóstico conocidos

PHP8.5 puede estar bajo `%LOCALAPPDATA%/UsTwo/php/8.5` o la ubicación LocalCache
indicada en README. Comprobar existencia y versión; no modificar XAMPP, PATH ni
configuración persistente para probar la aplicación. La conexión guardada en
.env se conserva y no se presume que apunte a SQLite local.

Se conservan métricas seguras de Open Library en stderr por decisión de Ángel.
Si vuelve a fallar, reproducir y revisar `Reading catalog request failed`:
host, motivo, duración, código cURL/HTTP e hitos DNS/TCP/TLS/primer byte/total,
sin URLs completas, claves, consultas ni IPs. Un cero no identifica por sí solo
una fase fallida; si faltan métricas, indicar `timings_available=false`.
La confirmación anterior de recuperación no acredita su disponibilidad actual.

## Continuación

La publicación autorizada incluye dev y su documentación en documentation,
preservando branding. Comprobar referencias Git al continuar y registrar solo
pendientes que sigan existiendo. El CI de dev/main lo comprueba Ángel; los
agentes no lo consultan ni esperan CI en ramas de trabajo. No hay autorización
para una implementación nueva a partir de esta actualización documental.
