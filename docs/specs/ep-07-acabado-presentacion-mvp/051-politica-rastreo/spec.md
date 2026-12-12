---
id: "051"
title: "Rastreo público y exclusión de entrenamiento"
status: completed
---

# 051 — Rastreo público y exclusión de entrenamiento

Rama autorizada: `feat/auditoria-web-doce-puntos`.
Inicio del artefacto: **2026-12-12 20:31:26 CET**, Europe/Madrid,
UTC+01:00, reloj de sesión. Inicio de conversación anterior no recuperado;
no se atribuye esta hora al comienzo de toda la conversación. Cierre pendiente.

## Problema y objetivo

El robots.txt local y el desplegado permiten todo. Ángel decide permitir los
robots de búsqueda, bloquear los de entrenamiento y excluir las rutas privadas.
La aplicación es privada: actualmente solo `/acceso` es una página pública
real; inicio, créditos, cuenta y estanterías requieren autenticación.

## Alcance incluido

- Política de robots para buscadores generales, OAI-SearchBot y Claude-SearchBot.
- Exclusión completa de GPTBot y ClaudeBot, separados de búsqueda.
- Visitas solicitadas por usuarios de ChatGPT/Claude permitidas al contenido
  público, sin conceder acceso a contenido autenticado.
- Excluir rutas privadas, incluidas las estanterías con slug en raíz; conservar
  acceso a recursos públicos necesarios para representar la página.
- Sitemap con URL absoluta HTTPS, limitado a páginas públicas canónicas;
  actualmente `/acceso`, sin IDs, títulos privados ni URLs de estanterías.
- Comprobación HTTP de Render y documentación de sus límites.

## Alcance excluido

Cambios de permisos, publicación de colecciones, nueva portada pública,
despliegue, contratación de planes, modificaciones de Cloudflare/Render,
garantías de indexación y controles contra robots que incumplen robots.txt.

## Actores

Buscadores, recolectores de entrenamiento, visitantes y usuarios autenticados.

## Flujo principal

1. El robot obtiene robots.txt y determina si puede rastrear una URL.
2. Los robots de búsqueda acceden a `/acceso` y sus recursos públicos.
3. Las rutas privadas quedan excluidas, incluso `/` y los slugs dinámicos.
4. GPTBot y ClaudeBot reciben prohibición para cualquier ruta.
5. El sitemap solo anuncia contenido público existente.

## Flujos alternativos y errores

- Render Free dormido: el proveedor puede sustituir robots.txt por prohibición
  global; cambiar el archivo del repositorio no corrige esta conducta.
- Autenticación y pertenencia siguen protegiendo datos independientemente de
  que un cliente respete las directivas. Robots no elimina URLs ya indexadas.
- Una respuesta correcta con un User-Agent simulado no prueba acceso desde
  las IP reales del proveedor ni ausencia absoluta de filtros.
- ChatGPT-User es una visita iniciada por una persona; OpenAI advierte que las
  reglas robots pueden no aplicarse a esas solicitudes.

## Reglas de negocio y casos límite

- No basta excluir `/espacios`: los slugs de estanterías también están en raíz.
  Propuesta: exclusión general con excepciones precisas de página y recursos
  públicos; no autorizar `/acceso/privado` por prefijo accidental.
- No inventar rutas de panel o carrito que no existen.
- Bloquear entrenamiento significa los agentes identificados en esta entrega;
  no se promete identificar todos los recolectores presentes o futuros.
- No exponer secretos ni consultar CI ni abrir navegador para verificar.

## Criterios de aceptación

- **CA-01:** Googlebot, bingbot, OAI-SearchBot y Claude-SearchBot pueden rastrear
  `/acceso` y los recursos públicos necesarios con el archivo propuesto.
- **CA-02:** GPTBot y ClaudeBot no pueden rastrear ninguna ruta.
- **CA-03:** `/`, `/mi/cuenta`, `/creditos`, `/espacios/1/peliculas`,
  `/nuestra-estanteria`, `/api/ejemplo` y `/acceso/privado` quedan excluidos.
- **CA-04:** robots incluye la URL absoluta del sitemap; este responde con XML
  válido y solo anuncia `/acceso`, sin rutas privadas.
- **CA-05:** se registran evidencias HTTP y la limitación de Render dormido sin
  confundir simulación de User-Agent con comprobación desde IPs de los robots.
- **CA-06:** autenticación, permisos y rutas existentes no cambian.

## Decisiones aprobadas

Ángel permite búsqueda, bloquea entrenamiento y excluye rutas privadas en el
chat. Tras revisión PASS, aprueba expresamente esta spec con «lo apruebo».
La aprobación no autoriza el plan ni la implementación.

## Decisiones pendientes

Ninguna de producto identificada.

## Evidencias y fuentes

Consulta del 12/12/2026, 20:31–20:33 CET aproximadas, mediante curl sin navegador:
`https://ustwo-46og.onrender.com/robots.txt` responde 200 y
`User-agent: *` con `Disallow:` vacío a OAI-SearchBot, Googlebot, bingbot,
Claude-SearchBot, GPTBot y ClaudeBot. `/acceso` responde 200 a OAI-SearchBot.
Cabeceras observadas: `Server: cloudflare`, `cf-cache-status: DYNAMIC`,
`x-render-origin-server: Apache/2.4.71 (Debian)`. No hubo desafío ni 403 en
esas peticiones; no hay acceso a la configuración del proveedor y esto no
descarta filtros por IP. El despliegue actual no contiene cambios locales.

- [Render Free: respuesta automática robots.txt](https://render.com/docs/free):
  dormido devuelve disallow all sin despertar el servicio; activo sirve el
  archivo de la aplicación. Esta limitación existe aunque no se observe ahora.
- [Agentes OpenAI](https://developers.openai.com/api/docs/bots).
- [Agentes Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).

Sin cambios de producción, credenciales ni configuración externa.

## Cierre técnico

Implementación y verificación completadas el **12/12/2026 a las 20:38:07 CET**,
marca del reloj de cierre recogida antes del registro final. Revisión final
test_reviewer **PASS**, limitada a051. Evidencias completas en tasks.md.
Sin commit ni publicación; el resultado remoto permanece sin actualizar.

Tramo recuperable: 20:31:26–20:38:07 CET (6 min 41 s), sin intervalos de
15 minutos que descontar. Equivale a **0.25 h estimadas del tramo recuperable**
según redondeo del proceso. No es el total de la investigación: falta la marca
de inicio anterior a la creación del artefacto. Tiempo total para GitHub
Projects pendiente de recuperar esa marca, sin inventarla ni contabilizar
automáticamente el periodo previo. Cierre funcional completo; pendiente
administrativo de duración total separado de la implementación.
