# Memoria operativa de UsTwo

## Foco actual

**055 · Menú de perfil, Ayuda y alta de estanterías.** El cambio ya está
implementado y publicado. Reorganiza el menú, conserva Invitaciones y su
contador, añade la página privada provisional de Ayuda y compacta el
formulario de alta de estanterías.

La revisión estática de diseño dio APTO. Pasaron 60 pruebas Node, 48
PHPUnit y el build. La auditoría final sigue bloqueada por la validación
visual. **Siguiente paso:** Ángel comprueba los recorridos en móvil y
escritorio y mide el ahorro de al menos 8 px en el formulario a 390 y
1280 px. Con esa evidencia se puede retomar el cierre de la auditoría.
[Spec 055](docs/specs/producto/cuenta/055-menu-perfil-ayuda-alta-compacta/spec.md) ·
[Tareas y matriz de validación](docs/specs/producto/cuenta/055-menu-perfil-ayuda-alta-compacta/tasks.md)

## Último cierre

**056 · Mi cuenta y Configuración.** Mi cuenta reúne el cambio de
credenciales. Configuración separa las estanterías propias de las
compartidas y ofrece las acciones que corresponden a cada rol.

Ángel validó el resultado en móvil y escritorio. La auditoría final dio
PASS y las cinco tareas quedaron completadas. Ángel confirmó el CI de
dev y main en `dda9bb8d`.
[Spec 056](docs/specs/producto/cuenta/056-rediseno-mi-cuenta/spec.md)

## Pendientes e ideas

- [052](docs/specs/producto/cuenta/052-menu-cuenta-contacto/tasks.md) — T-04 pendiente de validación humana. Tener en cuenta que 055 sustituyó la entrada de contacto.
- [050](docs/specs/base-tecnica/metadatos-web/050-metadatos-paginas/tasks.md) — T-05 pendiente de comprobar el DOM en navegación, historial y registro.
- [049](docs/specs/base-tecnica/respuestas-http/049-pagina-404/tasks.md) — T-04 y T-05 pendientes de validación visual y cierre.
- [048](docs/specs/base-tecnica/rendimiento/048-optimizacion-imagenes-lcp/tasks.md) — Pausada. Quedan la medición del LCP móvil y la verificación final.
- [053](docs/specs/producto/estanterias/053-selector-estanterias-ajustes/spec.md) — Quedó pendiente una captura de la corrección del selector móvil.
- [042](docs/specs/producto/diseno-general/042-redisenar-ajustar-interfaz-mvp/tasks.md) — Refactors T-45 y T-46 aplazados.
- [055](docs/specs/producto/cuenta/055-menu-perfil-ayuda-alta-compacta/spec.md) — Definir el contenido de Ayuda e información, incluido el contacto.
- Alpha — Posibles líneas de trabajo: [videojuegos y música](docs/specs/investigacion/videojuegos-y-musica/044-investigacion-apis-videojuegos-musica/spec.md), [idiomas](docs/specs/investigacion/internacionalizacion/045-investigacion-internacionalizacion/spec.md), [estanterías](docs/specs/investigacion/estanterias/046-investigacion-estanterias-alpha/spec.md), [APK](docs/specs/investigacion/android/047-investigacion-apk-android/spec.md) y personalización con el artista.

Ángel realiza las comprobaciones visuales y de CI. El agente usa terminal, pruebas automatizadas y revisión estática para verificar.
