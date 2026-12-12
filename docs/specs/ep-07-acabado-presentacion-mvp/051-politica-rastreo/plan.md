---
spec: "051"
status: approved
---

# Plan técnico — 051

Ángel aprueba expresamente el plan y las tareas tras revisión PASS.
Ángel solicita expresamente «empieza la implementacion» después de aprobarlo.

## Resumen

Dos archivos estáticos en public, sin controladores, dependencias, cambios de
autenticación ni acceso a base de datos. Conservar el resto de trabajo pendiente
de la rama compartida. No implementar hasta aprobación del plan y solicitud.

## Componentes afectados

- `public/robots.txt`: sustituir permiso general por exclusión con excepciones.
- `public/sitemap.xml`: nuevo archivo porque no existe sitemap actualmente.
- `tests/Feature/CrawlerPolicyTest.php`: pruebas de política estática y XML.
- Artefactos051 y `MEMORY.md`: evidencias y estado inmediato.

## Contratos, datos e interfaces

- Grupo `User-agent: *`: `Disallow: /`; excepciones `Allow: /acceso$`,
  `Allow: /acceso?`, `/build/`, `/favicon.svg$`, `/favicon.ico$`,
  `/apple-touch-icon.png$`, `/og-image.jpg$`, `/tmdb.svg$`, `/robots.txt$`,
  `/sitemap.xml$`.
  Antes de escribir, contrastar nombres exactos con public y el head existente;
  permitir únicamente archivos presentes y recursos realmente referenciados,
  anclando con `$` los archivos individuales. No autorizar slugs en raíz.
- Googlebot, bingbot, OAI-SearchBot y Claude-SearchBot heredan el grupo general;
  no crear grupos específicos permisivos que pierdan las exclusiones privadas.
- Grupo específico compartido `GPTBot` y `ClaudeBot`: `Disallow: /`, sin Allow.
- Sitemap: `https://ustwo-46og.onrender.com/sitemap.xml` declarado una vez en
  robots; XML UTF-8 con namespace estándar y solo
  `https://ustwo-46og.onrender.com/acceso`. Sin lastmod inventado.
- Las visitas ChatGPT-User/Claude-User heredan la política pública; se conserva
  el límite documentado sobre solicitudes de usuario y robots.txt.
- No se añade el servidor Vite a la política de producción.

## Fases de implementación

1. Verificar inventario público y referencias de recursos; escribir robots y XML.
2. Comprobar matriz de permisos por agente y rutas, XML y regresión de acceso.
3. Registrar evidencias locales y límites remotos; revisión final solo lectura.

## Estrategia de pruebas y criterios

| Criterio | Verificación prevista |
|---|---|
| CA-01 | Matriz sobre robots real: agentes de búsqueda y visitas de usuario, acceso y recursos existentes permitidos. |
| CA-02 | Ambos agentes de entrenamiento rechazados incluso en acceso, recursos y sitemap. |
| CA-03 | Rutas privadas de la spec y variantes con query rechazadas; `/acceso/privado` rechazado. |
| CA-04 | XML parseable con un único loc canónico; línea Sitemap coincide; curl local devuelve 200 y tipo XML/texto correcto para ambos archivos. |
| CA-05 | Conservar pruebas remotas ya registradas y límite Render; no presentar local como desplegado. |
| CA-06 | Pruebas existentes EntryPointsTest y test de redirección de rutas privadas sin sesión. |

Pruebas PHPUnit según entorno PHP85 y configuración del proyecto. El lector de
reglas de pruebas cubrirá solo la sintaxis utilizada: grupos, coincidencia por
prefijo, anclaje final `$`, mayor especificidad y Allow en empate. No incorporar
un parser de producción ni una dependencia. Revisar también el archivo literal
para evitar que la prueba sea la única evidencia de cumplimiento.
Comprobación HTTP por curl, sin navegador ni CI. No cambiar .env.

## Documentación

Actualizar tasks con comandos/resultados y pendientes reales. Mantener la
limitación de Render en spec, sin duplicar un informe nuevo. Cierre y duración
solo con tramos recuperables, descontando pausas conforme al proceso.

## Despliegue y compatibilidad

Archivos servidos por el servidor estático actual. Verificar localmente con el
servidor existente; no añadir rutas Laravel que colisionen con `/{shelf}`.
Sin build obligatorio por cambiar solo archivos públicos estáticos y pruebas.
El despliegue no forma parte de la autorización; Render seguirá con el archivo
antiguo hasta publicación por el desarrollador. Render Free dormido puede
reemplazar robots independientemente de estos archivos.

## Riesgos y medidas

- Exclusión general necesaria porque hay slugs privados en raíz: excepciones
  concretas de recursos, sin abrir el conjunto de URLs de página.
- Nuevas páginas públicas requerirán actualización deliberada de política y
  sitemap; nuevas familias de recursos también deberán comprobarse.
- Robots no es seguridad ni retirada de indexación ni garantía de visibilidad.
- Entrenamiento: alcance limitado a GPTBot y ClaudeBot según spec aprobada.
- No cambiar infraestructura ni contratar servicios para resolver Render dormido.
