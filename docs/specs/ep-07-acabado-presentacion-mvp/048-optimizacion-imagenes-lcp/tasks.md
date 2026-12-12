---
spec: "048"
status: in_progress
---

# Tareas — 048

Plan y tareas aprobados por Ángel; implementación solicitada expresamente.
Trabajo en curso, sin cierre de criterios pendientes de medición o revisión.
El agente principal es el único escritor. Las dependencias de medición no
impiden inventario o pruebas aisladas independientes.
T-04/T-06/T-07/T-08 requieren además la revisión previa de diseño/usabilidad
del plan y las tareas registrada en plan.md, sin sustituirla por T-09.

- [ ] **T-01 — Preparar medición reproducible y acceso manual**
  - Criterios: CA-01, CA-02, CA-07.
  - Evidencia esperada: build/entorno/versiones y capacidad de aplicar perfil;
    sesión devuelta por Ángel, sin copiar cookies ni modificar .env. Impedimentos explícitos.
- [ ] **T-02 — Identificar LCP y desglosar la demora inicial**
  - Dependencia: T-01 para medición autenticada.
  - Criterios: CA-01, CA-02.
  - Evidencia esperada: cinco cargas frías/cinco calientes, elemento/URL LCP,
    TTFB/FCP/waterfall/CPU y separación de transición Inertia y carga directa.
- [ ] **T-03 — Medir geometría y comparar candidatos locales**
  - Criterios: CA-03, CA-05, CA-06.
  - Evidencia esperada: inventario/dimensiones CSS/DPR móvil y escritorio,
    candidatos con alfa/recortes correctos, bytes y calidad en contexto;
    sin fijar máximos universales ni llamar originales a respaldos generados.
- [ ] **T-04 — Integrar variantes propias y respaldos compatibles**
  - Dependencia: T-03; identificar el LCP antes de alterar su prioridad.
  - Criterios: CA-03, CA-04, CA-05.
  - Evidencia esperada: picture/fondos/texturas según corresponda,
    geometría reservada, canvas funcional y recursos visibles sin lazy;
    SVG/ICO/Apple/OG conservados.
- [x] **T-05 — Verificar variantes y dimensiones de proveedores externos**
  - Criterios: CA-04, CA-05.
  - Evidencia esperada: tamaños TMDB, categorías Open Library y campos reales
    MangaUpdates/Comic Vine; URLs/formatos válidos sin secretos ni descarga
    masiva. Limitaciones anotadas si un proveedor no ofrece alternativa segura.
- [x] **T-06 — Ajustar portadas TMDB a búsqueda, listado y ficha**
  - Dependencia: T-05.
  - Criterios: CA-04, CA-05.
  - Evidencia esperada: srcset/sizes acorde al CSS y DPR, fallback/placeholder
    y estado al cambiar portada; sin inventar formatos ni modificar datos guardados.
- [x] **T-07 — Ajustar portadas de Lecturas y carga diferida**
  - Dependencia: T-05.
  - Criterios: CA-04, CA-05.
  - Evidencia esperada: selección de variantes seguras por contexto, sin
    cambios de persistencia/contratos externos ni peticiones por render;
    URLs desconocidas conservadas, query intacta, eager/lazy adecuados y
    respaldo sin bucles. Si no hay variante segura, comportamiento actual y límite registrado.
- [x] **T-08 — Corregir únicamente demoras acreditadas del camino crítico**
  - Dependencia: T-02, T-04 y hallazgos aplicables.
  - Criterios: CA-01, CA-02, CA-04, CA-07.
  - Evidencia esperada: prioridad/descubrimiento del LCP sin duplicados,
    fuentes sin bloqueo y ajustes locales de importación si procede.
    Registrar «no necesario» con evidencia cuando corresponda; arquitectura
    o infraestructura nueva vuelve a decisión humana, no se implementa aquí.
- [ ] **T-09 — Ejecutar build, pruebas afectadas y revisión de interfaz**
  - Dependencia: cambios T-04/T-06/T-07/T-08 aplicables.
  - Criterios: CA-03, CA-04, CA-05.
  - Evidencia esperada: comandos reales/resultados, selección forzada de
    fallback, 404/ausente/desconocida/cambio de ficha, móvil/escritorio,
    canvas/mapa/gestos/foco/movimiento reducido. Revisor de diseño de solo lectura.
- [ ] **T-10 — Recontar peso y repetir el ensayo de rendimiento**
  - Dependencia: T-02 y cambios verificados; mismo perfil y datos.
  - Criterios: CA-01, CA-02, CA-06, CA-07.
  - Evidencia esperada: diez muestras finales y medianas por grupo comparadas
    con baseline y umbral; peso completo antes/después y transferencia
    elegida. No certificar objetivo si no se ha podido reproducir el ensayo.
- [ ] **T-11 — Verificación final y documentación del resultado**
  - Dependencia: T-09/T-10 o impedimentos documentados, sin cerrar criterios incumplidos.
  - Criterios: CA-01 a CA-07.
  - Evidencia esperada: ustwo-verify y test_reviewer de solo lectura, trazabilidad
    criterio/prueba/evidencia, spec/tasks/MEMORY actualizados. Cierre solo si
    procede; tiempo por tramos descontando pausas, sin consultar CI ni publicar.

## Estado de ejecución y evidencias

Detalle de muestras, comandos y límites en spec.md, «Ejecución y evidencias
parciales». T-05: respuestas reales y tamaños verificados; T-06/T-07: selección
por contexto, errores/reinicio probados en fixture y selección real en listado
TMDB. Se conserva Comic Vine donde falta la variante concreta en el consumidor.
T-08: fondo LCP identificado y preload condicionado probado por PHPUnit y DOM;
no se cambian fuentes de sistema ni JS sin evidencia.

T-01/T-02 parciales: login realizado y diagnóstico local obtenido, sin poder
aplicar el perfil DPR3/4G/CPU×4/caché. La sesión caducó tras una pausa larga.
T-03/T-04: código/variantes listos y móvil observado; pendientes escritorio y
ramas gráficas de respaldo. T-09:50 pruebas Node y52 PHP/1.742 aserciones,
build correcto; controles visuales/interacciones pendientes. T-10: peso total
calculado incluyendo respaldos, ensayo de rendimiento acordado no realizado.
T-11 sigue pendiente; no cerrar spec, tareas o criterios no verificados.
