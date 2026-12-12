---
spec: "050"
status: in_progress
---

# Tareas — 050

Plan y tareas aprobados; Ángel solicita después quitar códigos y admite títulos
repetidos, sustituyendo la regla anterior. Implementación
solicitada expresamente sin navegador. Trabajo en curso.
Revisiones previas estáticas del plan y las tareas registradas antes de escribir
código. Único escritor: agente principal. No abrir/controlar navegador.

- [x] **T-01 — Crear el resolvedor editorial único**
  - Criterios: CA-01, CA-02, CA-03.
  - Evidencia esperada:24 claves/plantillas aprobadas, normalización y presupuesto
    Unicode, títulos breves sin códigos; dataset de límites/homónimos/vacíos
    correcto y sin consultas ni cambios de registros.
- [x] **T-02 — Añadir metadatos a todas las respuestas de página**
  - Dependencia: T-01.
  - Criterios: CA-01, CA-03, CA-04, CA-05.
  - Evidencia esperada: pageMeta always con contexto autorizado ya cargado en
    cada controlador; variantes de Lecturas/Series, acceso con registrationMeta,
    créditos y404. Sin endpoints nuevos ni cambios de payloads de catálogo.
- [x] **T-03 — Integrar HTML inicial y Head cliente**
  - Dependencia: T-02.
  - Criterios: CA-01, CA-02, CA-04, CA-05.
  - Evidencia esperada: Blade escapado y claves data-inertia compatibles,
    PageHead usado por JournalLayout/AccessLayout/NotFound; título y descripción
    propios, marca única, registro cambia ambos; h1 y CSS conservados.
- [x] **T-04 — Verificar tabla completa, límites y contratos**
  - Dependencia: T-03.
  - Criterios: CA-01 a CA-05.
  - Evidencia esperada:24 casos y rutas reales, límite60/155 con Unicode y ids
    máximos, nombres repetidos y truncados permiten repeticiones; HTML tiene una
    etiqueta de cada clase, coherencia Inertia/recarga parcial, permisos/404/JSON
    correctos. No presentar esto como prueba DOM tras navegación.
- [ ] **T-05 — Build, revisión final y documentación**
  - Dependencia: T-04.
  - Criterios: CA-04, CA-05, CA-06.
  - Evidencia esperada: pruebas aplicables/build/diff check correctos,
    revisiones finales estáticas y test_reviewer de solo lectura, artefactos
    actualizados y lista de comprobaciones DOM para Ángel. Mantener pendiente
    lo no acreditado; no abrir navegador ni declarar completed sin evidencia.

## Estado y evidencias

T-01: tabla24casos y límites probados con homónimos/Unicode/ids máximos.
T-02/T-03: todos los renderizados conectados, PHP como fuente única y PageHead
compartido; registro obtiene variante pre-resuelta. T-04: HTML de21 páginas
privadas y acceso/404, variante registro, contrato Inertia/recarga parcial y
permisos comprobados. Suite final165pruebas/5.005aserciones,2omitidas por
PostgreSQL aislado; build/diff check correctos. Detalle en spec.md.
T-05 pendiente: revisión final y confirmación DOM por Ángel de CA-04 tras
navegación/historial/registro. No abrir navegador ni declarar completed con
esa evidencia pendiente. Revisión estática editorial/UI PASS.
Test_reviewer confirma sin bloqueos de código y mantiene cierre BLOCKED por
la comprobación humana de CA-04/T-05. No modificar código ni abrir navegador
para sustituir esa validación; mantener in_progress hasta el resultado de Ángel.

Ajuste autorizado posterior: títulos abreviados y códigos eliminados también
de descripciones. Se elimina lógica de referencias/IDs; pruebas comprueban que
homónimos pueden coincidir. Suite165pruebas/4.502aserciones,2omitidas por
PostgreSQL aislado, sin fallos; sin abrir navegador. Evidencia previa de IDs y
unicidad estricta queda histórica, sustituida por el criterio vigente.
