# Memoria operativa de UsTwo

## Foco actual

Investigación047 aprobada por Ángel el 10/12/2026, cierre y tiempos en
`docs/specs/ep-08-investigacion-viabilidad-alpha/047-investigacion-apk-android/spec.md`.
Rama activa `docs/investigacion-apk-android`, base `3ec4d88b`.
TWA seleccionada para conservar diseño responsive; APK desde GitHub, online
sin funciones nativas nuevas. DT-010 registra la decisión. No hay APK compilada,
SDK instalado ni firma; impedimentos y diferidos en la spec. Spec completed y
auditoría final test_reviewer PASS. Ángel autoriza el commit de cierre, publicar
la rama, integrarla en dev y publicar su documentación en documentation.
Consultar las referencias Git para conocer el resultado; este permiso no se
extiende a implementar, desplegar o borrar ramas. Sin implementación.

La tarea documental anterior quedó integrada/publicada en dev `3ec4d88b` y
proceso sincronizado en documentation `fe8fc2c5`. Ángel confirmó CI verde y
solicitó borrar su rama, eliminada en local/origin. No tratar esa rama como
activa ni consultar CI. README/MEMORY viven en el checkout de desarrollo;
la copia documental mantiene archivos de entrada propios según proceso SDD.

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
Última sincronización documental publicada: `fe8fc2c5`; su árbol docs coincide
con dev `3ec4d88b`. Branding se conserva exclusivamente en documentation.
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

Cierre documental de047 completado. Publicación de memoria, spec y DT-010
autorizada; al continuar, comprobar referencias Git y actualizar solo pendientes
que sigan existiendo.
Al integrar de forma autorizada en dev, publicar también la documentación en
documentation preservando branding, dentro de la misma operación de cierre.
El CI de dev/main lo comprueba Ángel; los agentes no lo consultan ni esperan
CI en ramas de trabajo. No consta cierre externo observado de #126.
