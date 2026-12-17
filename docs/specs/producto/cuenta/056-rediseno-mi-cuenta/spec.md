---
id: "056"
title: "Separar Mi cuenta y la configuración de estanterías"
status: completed
---

# 056 — Separar Mi cuenta y la configuración de estanterías

**GitHub Projects: `0.25` h estimadas.**

Inicio registrado el 17/12/2026 a las 01:21:42 CET, Europe/Madrid, UTC+01:00.
Rama de trabajo `fix/ajustes-visuales`. La revisión de [055](../055-menu-perfil-ayuda-alta-compacta/spec.md) continúa por separado.

## Antecedentes

- [053](../../estanterias/053-selector-estanterias-ajustes/spec.md). La configuración de estanterías parte de la gestión integrada anterior.

## Objetivo y decisión confirmada

Mi cuenta reúne hoy el formulario de credenciales y la gestión de estanterías.
Ángel decide separarlos. Mi cuenta se dedicará a cambiar el nombre de usuario
y la contraseña. La edición de estanterías se llevará a una página de Configuración.
Esta decisión sustituye la propuesta anterior de mostrar ambas cosas en Mi cuenta.

## Organización aprobada

- **Mi cuenta.** Conservar el acceso desde «Mi perfil» y el destino actual.
  Mostrar el formulario al entrar, con una cabecera compacta y el tema cálido
  de UsTwo. Distinguir nombre de usuario y contraseña mediante etiquetas y
  espaciado. Conservar el guardado conjunto, la validación y los avisos actuales.
- **Configuración.** Añadir una entrada debajo de «Mi perfil» en el menú.
  Trasladar aquí la lista de estanterías de Mi cuenta con su estado vacío.
  Mostrar tanto las propias como aquellas de las que el usuario
  es miembro. Cada fila muestra nombre y rol. Todos conservan «Entrar».
  «Editar estantería» lleva a la edición existente para propietarios y los
  miembros conservan «Salir de la estantería» con su confirmación. Se conservan
  los accesos actuales desde cada estantería.
- **Estilo compartido.** Usar iconos de línea junto a las etiquetas, siguiendo
  el desplegable de cuenta. Mantener el texto visible y los iconos decorativos
  fuera del lector de pantalla. Dar a las dos páginas una vuelta explícita
  a Tus estanterías y adaptar las filas y los formularios al ancho disponible.

## Alcance

Páginas privadas para usuarios autenticados. El cambio reorganiza los destinos
de navegación y traslada las acciones actuales. La ruta y la integración
técnica de Configuración se concretarán en el plan. Quedan fuera avatar
editable, cambios de permisos, nuevas reglas de seguridad y rediseños de
Ayuda o del selector de estanterías.

## Criterios de aceptación

- **CA-01.** «Mi perfil» abre Mi cuenta. Su contenido de gestión se limita a
  editar el nombre de usuario y la contraseña. Se conservan validaciones,
  errores en los campos y avisos de resultado.
- **CA-02.** «Configuración» abre una página privada de gestión de estanterías.
  El listado presenta nombres, roles y las acciones acordadas, incluido
  un estado vacío cuando corresponda.
- **CA-03.** Cada rol conserva sus permisos. Editar y salir mantienen sus
  destinos, condiciones y confirmaciones.
- **CA-04.** Las acciones conservan etiquetas visibles e iconos coherentes,
  navegación por teclado, foco visible y objetivos táctiles de 44 × 44 px.
  Nombres y errores largos caben en móvil y escritorio.
- **CA-05.** Ambas páginas ofrecen vuelta a Tus estanterías.

## Aprobación y revisión

Ángel aprueba la spec 056 y confirma Configuración debajo de Mi perfil, las
estanterías propias y compartidas y las acciones según el rol. Esta aprobación
resuelve las decisiones pendientes del borrador y sustituye el aplazamiento
de Configuración de la 055. La validación de la 055 sigue su propio recorrido.
Diseño dio APTO a la separación por lectura. La comprobación visual queda a
cargo de Ángel. Autorizada la preparación y revisión del plan y las tareas.
La revisión de spec tras la aprobación dio PASS. Plan y tareas revisados
con diseño APTO y plan_reviewer PASS. Tramo documental del 17/12/2026
entre 01:25:09 y 01:26:26 CET, Europe/Madrid, UTC+01:00, según marcas locales.

## Cierre funcional

Cierre registrado el 17/12/2026 a las 12:40:16 CET, Europe/Madrid, UTC+01:00.
Ángel confirma que la spec funciona bien en móvil y escritorio. Revisión
final PASS y diseño APTO. Las pruebas vigentes son 60 de Node y 50 de
PHPUnit con 1.230 aserciones. El build y el control del diff pasaron.
La comprobación humana fue global. No se registraron resultados individuales
para teclado, foco tras salir, medidas táctiles, nombres largos ni errores.
La validación de 055 y los ajustes de los huecos se registran aparte.

Estimación a partir de las marcas disponibles del 17/12/2026, CET,
Europe/Madrid, UTC+01:00. Tramo inicial 01:21:42–01:29:51 (8 min 9 s), hasta
el último cambio de código identificado en el archivo. La auditoría
intermedia se registró a las 12:05:40. Su duración no se suma porque no hay
marcas de principio y fin separadas del ajuste de los cajones. Tramo final
12:39:46–12:40:16 (30 s). Se excluyen la pausa nocturna, el intervalo entre
revisiones y los trabajos de otras specs. Se redondea una vez la suma.
