---
spec: "051"
status: completed
---

# Tareas — 051

- [x] **T-01 — Definir archivos estáticos de rastreo público**
  - Criterios: CA-01, CA-02, CA-03, CA-04.
  - Revisar recursos reales y aplicar grupos, excepciones precisas y sitemap.
  - Evidencia esperada: diff limitado a robots y sitemap; XML sin URLs privadas.

- [x] **T-02 — Verificar política y compatibilidad**
  - Criterios: CA-01, CA-02, CA-03, CA-04, CA-06.
  - Añadir matriz PHPUnit sobre archivos reales y ejecutar junto a EntryPointsTest.
  - Comprobar respuesta HTTP local de ambos archivos mediante curl.
  - Evidencia esperada: comandos, códigos HTTP, resultados y límites registrados.

- [x] **T-03 — Documentar y revisar la entrega**
  - Criterios: CA-05, CA-06 y trazabilidad CA-01 a CA-04.
  - Mantener evidencias Render y actualizar estado; aplicar ustwo-verify y
    revisión test_reviewer solo lectura, sin navegador ni CI.
  - Evidencia esperada: dictamen y pendientes reales; sin commit ni despliegue
    implícito, sin cierre hasta disponer de evidencias suficientes.

## Evidencias de implementación

- `public/robots.txt`: grupo general cerrado con excepciones exactas para
  acceso, recursos y sitemap; grupo de entrenamiento sin excepciones.
- `public/sitemap.xml`: un único loc HTTPS público; sin fechas inventadas.
- PHP85 con php.ini local, extension_dir explícito y pdo_sqlite:
  `vendor/bin/phpunit --filter 'CrawlerPolicyTest|EntryPointsTest'`:
  **12 pruebas, 369 aserciones, 0 fallos**, salida 0.
- Primer intento: un fallo en la expresión de prueba Sitemap por terminadores
  CRLF de Windows. Corregida la prueba para admitir CRLF y LF y repetido el
  conjunto anterior; no se cambió la política para satisfacer la prueba.
- `curl.exe -sS --max-time 10 -D - http://127.0.0.1:8000/robots.txt`:
  **200**, `text/plain; charset=UTF-8`, contenido coincide con archivo.
- Mismo comando para `/sitemap.xml`: **200**, `application/xml`, XML esperado.
- Respuestas locales observadas el 12/12/2026 a las **20:37:18 CET**.
- CA-01/02/03: matriz de siete agentes de búsqueda/usuario/general y dos de
  entrenamiento, rutas privadas con y sin query y recursos anclados.
- CA-04: parseo SimpleXML y namespace/loc único más respuesta HTTP real.
- CA-05: evidencias remotas y límite Render conservados en spec.
- CA-06: redirecciones de rutas privadas y EntryPointsTest correctos;
  no se han modificado rutas, autenticación ni controladores en esta entrega.
- No build: solo archivos estáticos y pruebas. Sin navegador, CI, despliegue,
  cambios de .env o instalación. Cambios previos048/049/050 conservados.
- `git diff --check`: salida0; sin errores de espacios.
- Revisión final test_reviewer **PASS**, sin bloqueos, acotada a051.
  No certifica048/049/050 ni autoriza commit/publicación.
- Implementación solicitada expresamente por Ángel; cierre técnico registrado
  en spec. Duración total pendiente de recuperar inicio previo al artefacto.
