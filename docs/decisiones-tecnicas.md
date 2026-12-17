# Decisiones técnicas de UsTwo

## Estado actual

La base del stack está aprobada en DT-001 y las herramientas en DT-002.
Laravel 13 y PHP 8.5 separado de XAMPP están aprobados en DT-003.
Composer 2.11.1 independiente para UsTwo está aprobado en DT-004.
La base mínima de instalación está confirmada en DT-005.
La instalación local mínima está completada con auditoría final `PASS`.
La especificación y el plan del MVP 005 están aprobados. El MVP usa SQLite en
local y TMDB como catálogo de películas. Render, GitHub Actions y la
verificación con PostgreSQL corresponden a la fase de despliegue (DT-006).

Hasta que exista una decisión aprobada, una especificación o un plan puede
presentar alternativas, pero no elegir ni implementar una de ellas.

## Registro

### DT-001 — Laravel, Inertia y React con JSX y CSS puro

- Fecha: 2026-11-08.
- Estado: aprobado por el desarrollador en la conversación.
- Contexto: UsTwo necesita una base tecnológica para su aplicación web privada.
- Decisión: Laravel para el backend y React con JavaScript y JSX para la
  interfaz, conectados mediante Inertia. Estilos con CSS puro y CSS Modules
  para componentes, sin introducir un framework de CSS. Cada componente
  `NombreComponente.jsx` tiene su `NombreComponente.module.css`. Los estilos
  compartidos se guardan en `global.css`, importado únicamente desde las
  páginas principales, no desde componentes reutilizables, layouts ni el
  punto de entrada de la aplicación.
- Consecuencias: Laravel gestiona las rutas de las páginas servidas con
  Inertia y React las presenta. No se necesita una API separada para conectar
  esas páginas. Esto no prohíbe futuras integraciones o endpoints aprobados.
- Límites: no elige versiones, herramienta de compilación, base de datos,
  autenticación, librerías adicionales ni despliegue; tampoco autoriza
  instalaciones o implementación. La estructura concreta de páginas se
  precisará en el plan correspondiente.
- Especificación: [001-stack-tecnologico/spec.md](specs/base-tecnica/entorno-y-stack/001-stack-tecnologico/spec.md).

### DT-002 — Herramientas y configuración mínima

- Fecha: 2026-11-08.
- Estado: aprobado expresamente por el desarrollador en la conversación.
- Contexto: completar las herramientas necesarias para preparar la instalación
  del stack definido en la especificación 001.
- Decisión: Vite para compilar JSX y CSS Modules; Composer para dependencias
  PHP y npm para dependencias JavaScript. Configuración mínima, sin starter kit
  que añada funcionalidades, TypeScript, framework CSS o componentes no pedidos.
- Consecuencias: integrar Laravel, Inertia y React de forma explícita y añadir
  solo dependencias necesarias y aprobadas para esa integración.
- Límites: versiones y paquetes concretos pendientes de decisión y comprobación
  de compatibilidad; no autoriza instalar herramientas, actualizar el entorno,
  generar código, implementar autenticación ni elegir persistencia.
- Relación: complementa DT-001 y
  [001-stack-tecnologico/spec.md](specs/base-tecnica/entorno-y-stack/001-stack-tecnologico/spec.md).
  No cambia el alcance documental de la especificación aprobada.

### DT-003 — Laravel 13 y actualización de PHP

- Fecha: 2026-11-08.
- Estado: aprobado expresamente por el desarrollador en la conversación.
- Contexto: el PHP disponible es 8.2.12 de XAMPP; Laravel 13 requiere al menos
  PHP 8.3 según sus requisitos oficiales.
- Decisión: usar Laravel 13 y PHP 8.5 instalado por separado de XAMPP.
- Consecuencias: preparar un entorno PHP compatible antes de instalar Laravel.
- Límites: parche y procedimiento de instalación se concretan en el cambio
  002; no se ha aprobado sustituir el PHP de XAMPP ni modificar Apache o el
  PATH global.
- Relación: complementa DT-001 y DT-002; no amplía el alcance documental de
  la especificación 001 ni autoriza implementar la aplicación.
- Fuente: [requisitos de Laravel 13](https://laravel.com/framework/docs/13.x/releases).
- Preparación del entorno: [002-entorno-php/spec.md](specs/base-tecnica/entorno-y-stack/002-entorno-php/spec.md),
  completada con revisión final `PASS`; plan aprobado y evidencias en sus tareas.

### DT-004 — Composer independiente para PHP 8.5

- Fecha: 2026-11-08.
- Estado: elección de versión y aislamiento aprobada expresamente por el
  desarrollador en la conversación; especificación y plan aprobados.
  Instalación ejecutada por solicitud expresa y verificación final `PASS`;
  especificación 003 completada y plan aprobado.
- Contexto: el Composer global 2.8.9 muestra un aviso de obsolescencia de
  `react/promise` al ejecutarse con PHP 8.5.12.
- Decisión: usar Composer 2.11.1 por separado para UsTwo y comprobar que el
  aviso desaparece al ejecutarlo con el PHP independiente.
- Consecuencias: descargar el PHAR oficial, verificar su integridad y usarlo
  por ruta explícita, conservando la instalación global existente.
- Límites: no modificar Composer global, XAMPP, PHP ni PATH persistente; no
  instalar la aplicación o sus dependencias ni ocultar avisos.
- Especificación: [003-composer-local/spec.md](specs/base-tecnica/entorno-y-stack/003-composer-local/spec.md).
- Fuente: [descarga oficial de Composer](https://getcomposer.org/download/).

### DT-005 — Base mínima para instalar la aplicación

- Fecha: 2026-11-08.
- Estado: decisiones y especificación 004 aprobadas expresamente por el
  desarrollador, incluidas las propuestas complementarias. Plan aprobado;
  instalación completada en `main` con auditoría final `PASS` el 2026-11-09.
- Contexto: preparar la instalación del resto del stack tras completar PHP y
  Composer independientes, sin anticipar decisiones del producto.
- Decisión: React 19 + Inertia 3 + Vite 8 junto a Laravel 13, aplicación en la
  raíz del repositorio y ninguna base de datos todavía; sesiones y caché
  locales en archivos.
- Consecuencias: excluir creación de SQLite y migraciones automáticas y conservar
  el contexto existente al incorporar el esqueleto de Laravel.
- Complementos aprobados: plugins de integración listados en la especificación
  004, PHPUnit 12, Mockery 1 y colas síncronas sin workers.
- Ajuste aprobado durante implementación: Laravel `^13.40.0` e Inertia
  `^3.7.0` en el manifiesto Composer; los locks conservan las versiones exactas
  probadas. No autoriza actualizar las versiones instaladas.
- Límites: parches y comprobaciones de compatibilidad se concretan en el plan.
  La configuración local temporal
  no decide persistencia, sesiones o arquitectura de producción.
- Especificación: [004-instalacion-stack/spec.md](specs/base-tecnica/entorno-y-stack/004-instalacion-stack/spec.md).

### DT-006 — Render y GitHub Actions para el despliegue

- Estado: plataformas y separación de fases aprobadas por el desarrollador.
- Decisión: desplegar UsTwo en Render y usar GitHub Actions para CI/CD.
- Alcance: el primer plan del MVP cubre implementación y verificación local.
  La configuración de Render y de GitHub Actions se planificará en la fase
  de despliegue.
- Persistencia aprobada: SQLite para el MVP y sus pruebas locales.
  PostgreSQL se utilizará para verificar el despliegue en la fase posterior.
  La especificación y el plan 007 concretan Render Free con Docker y PHP 8.5,
  PostgreSQL y sesiones en Supabase Free por TLS, y CI en cada push a
  `dev` o `main`. Tras CI en `main`, GitHub Actions migra con una credencial
  separada y solicita el despliegue del mismo commit. El seeder inicial se
  ejecuta desde un equipo autorizado.
- Despliegue: [007-despliegue-render/spec.md](specs/base-tecnica/despliegue/007-despliegue-render/spec.md).
- Especificación: [005-mvp-ustwo/spec.md](specs/producto/mvp/005-mvp-ustwo/spec.md).

### DT-007 — Edición según procedencia de los metadatos

- Fecha: 2026-11-19.
- Estado: política y plan aprobados por Ángel. Entrega documental; su
  aplicación al código corresponde a historias posteriores.
- Contexto: unificar las reglas de Películas, Series y Lecturas sin
  confundir el origen de la ficha con la procedencia de cada campo.
- Decisión: proteger los valores importados; permitir completar campos
  ausentes y corregir después esas aportaciones manuales. Las fichas
  manuales mantienen la edición. Las notas y puntuaciones personales
  conservan su autoría y no se alteran al editar metadatos compartidos.
- Vinculación: prevalece el valor del catálogo y queda protegido. Si no
  devuelve un dato previamente escrito a mano, este se conserva editable.
- Compatibilidad: Ángel confirma que las fichas de catálogo existentes en
  producción no contienen metadatos manuales; sus valores se pueden
  clasificar como importados. Se conservan fichas, IDs y valoraciones.
- Límites: portadas ausentes con reemplazo; añadir portadas manuales se
  definirá aparte. No autoriza borrar datos, migrar ni elegir el mecanismo
  de persistencia de la procedencia por campo. El código actual aún no
  aplica toda esta política.
- Inventario, excepciones y casos:
  [spec 025](specs/producto/fichas-y-metadatos/025-edicion-metadatos/spec.md).

### DT-008 — Catálogos de videojuegos y música para Alpha

- Fecha: 2026-12-09.
- Estado: proveedores seleccionados expresamente por Ángel en el chat;
  informe aprobado y spec 044 cerrada el 10/12/2026 tras verificación final
  PASS. Ángel confirma que no se exige aprobación de Rafa.
- Decisión: IGDB para videojuegos; MusicBrainz para metadatos de música y
  Cover Art Archive para portadas. Descripción musical opcional.
- Límites: presupuesto 0 EUR; la selección no autoriza implementación ni
  despliegue. La decisión de usar portadas no concede derechos de terceros.
  Evidencias, condiciones, riesgos y decisiones de implementación pendientes
  se concentran en la [spec 044](specs/investigacion/videojuegos-y-musica/044-investigacion-apis-videojuegos-musica/spec.md)
  y su informe vinculado.

### DT-009 — Sinopsis localizadas y reutilizables entre estanterías

- Fecha: 2026-12-10.
- Estado: dirección aprobada expresamente por Ángel en el chat.
- Decisión: tabla compartida limitada a sinopsis públicas de catálogo y sus
  versiones por idioma; conservar originales y textos es/en, reutilizando lo
  guardado antes de traducir. TMDB primero y Google Cloud Translation NMT para
  versiones faltantes, tanto españolas como inglesas.
- Límites: mantener fichas por estantería y aislamiento de notas, datos manuales
  y valoraciones. No se aprueban aún esquema físico, migraciones, dependencias,
  facturación, credenciales ni implementación. Riesgos y alternativas en la
  [spec 045](specs/investigacion/internacionalizacion/045-investigacion-internacionalizacion/spec.md)
  y su informe; investigación cerrada el 10/12/2026 con aprobación de Ángel
  y auditoría final PASS, sin implementación.

### DT-010 — APK Android con diseño web existente

- Fecha: 2026-12-10.
- Estado: TWA seleccionada expresamente por Ángel; investigación047 aprobada.
- Decisión: APK descargable desde GitHub, inicialmente sin Google Play,
  conservando el diseño responsive mediante Trusted Web Activity. Primera
  versión online y sin funciones nativas Android adicionales.
- Arquitectura: APK → web HTTPS/Laravel en Render → PostgreSQL en Supabase,
  conservando autenticación y datos compartidos del servidor.
- Límites: no hay APK compilada ni pruebas en dispositivo. Bubblewrap,
  SDK, firma, DAL, audiencia/requisitos de distribución y dispositivos deben
  concretarse en implementación; no se autoriza instalar, crear credenciales,
  publicar ni garantizar acceso offline. Play es una evolución futura.
- Evidencias y alternativas: [spec047](specs/investigacion/android/047-investigacion-apk-android/spec.md).

### DT-011 — Preferencias personales y navegación de estanterías

- Fecha de aprobación: 2026-12-12; implementación iniciada/reanudada el13/12.
- Estado: spec053 completada el13/12/2026, con validación humana de los
  recorridos por Ángel y revisión final PASS, sin navegador del agente.
- Decisión: última estantería en users.last_space_id y posición personal en
  space_user.position; permisos se validan en servidor. Previews visuales
  estáticas, sin montar la funcionalidad de Shelf. Cambio solicitado tras
 0ms desde último clic por ajuste posterior de Ángel; cancelación de destinos
 anteriores y preferencia confirmada después de abrir.
- Concurrencia: orden y membresías comparten bloqueo/transacción por usuario;
  confirmaciones de preferencia serializadas por cuenta entre remontes.
- Límites: no cambia permisos ni implementa personalización o secciones046.
  Sin dependencias nuevas, capturas guardadas ni despliegue. Contratos y
  evidencias en [spec053](specs/producto/estanterias/053-selector-estanterias-ajustes/spec.md).

Cuando se apruebe una decisión relevante, se añadirá aquí de forma concisa con:

- identificador y título;
- fecha y estado;
- contexto y decisión;
- consecuencias y límites;
- especificación relacionada, si existe.

