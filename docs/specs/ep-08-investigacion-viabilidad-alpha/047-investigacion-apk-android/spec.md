---
id: "047"
title: "Investigación de alternativas para APK Android"
status: completed
---

# 047 — Investigación de alternativas para APK Android

**GitHub Projects: `0.5` h estimadas.**

Épica [#98](https://github.com/elkio-studio/UsTwo/issues/98), historia
[#126](https://github.com/elkio-studio/UsTwo/issues/126). Sprint 3, size L.
Estimación del encargo: 2 h; no es tiempo trabajado.
Inicio: **2026-12-10 22:08:31 CET, Europe/Madrid, UTC+01:00**,
marca startedAt del primer turno de esta investigación recuperada del chat.
Precisa la primera lectura observada del reloj (22:08:38), que no se usa como
inicio exacto del mensaje. Cierre: **2026-12-10 22:35:16 CET,
Europe/Madrid, UTC+01:00**. Registro de tramos y regla de cálculo al final.

## Problema y objetivo

Resolver cómo ofrecer UsTwo en Android antes de implementar Alpha, comparando
empaquetado web, híbrido y nativo con presupuesto adicional 0 EUR. Priorizar
reutilización del stack existente; registrar elecciones solo tras decisión
expresa de Ángel, sin aprobar implementación por esa elección.
Este documento concentra investigación, fuentes y resultados; no hay informe
paralelo ni un plan técnico aprobado de implementación.

## Alcance incluido

Compatibilidad Laravel/Inertia/React, sesiones, navegación, mapas, gestos,
dependencias, distribución, firma, actualizaciones, coste y limitaciones.
Prueba aislada si el entorno lo permite o impedimentos explícitos; recomendación
y secuencia propuesta para la fase final Alpha. Preparar revisión conjunta.

## Alcance excluido

Implementación de producción, cambios de frontend/backend, migraciones,
servicios de pago, cuentas, credenciales y modificación de .env. No instalar
SDK, paquetes ni herramientas para este estudio sin autorización específica.
Sin crear claves de firma ni APK de distribución, activar tiendas, modificar
Render, publicar manifest/assetlinks ni consultar CI. iOS no es el objetivo.

## Actores y flujo de investigación

Ángel decide y aprueba. El agente investiga; revisores de solo lectura no
eligen tecnología ni implementan. Rafa puede contrastar la propuesta sin que
se presuponga una aprobación adicional obligatoria. No se ha contactado con él.

1. Inspeccionar entradas, rutas, sesiones, recursos y herramientas existentes.
2. Comparar alternativas mediante fuentes oficiales actuales.
3. Registrar comprobación aislada de preparación y límites de las pruebas.
4. Presentar recomendación condicionada y decisiones pendientes.
5. Obtener revisiones y aprobación humana antes de cerrar el estudio.

## Decisiones confirmadas

Investigación de Android, presupuesto 0 EUR y exclusiones del encargo.
Ángel autoriza crear y registrar `docs/investigacion-apk-android` desde dev.
Ángel concreta después el entregable: **APK descargable desde GitHub**, sin
publicación inicial en Google Play. No basta con instalar una PWA desde el
navegador. Play se contempla solo como evolución futura, sin comprometer ahora
su publicación. No se restringe por inferencia la audiencia a un grupo privado.
Ángel selecciona después **TWA**, priorizando conservar nuestro diseño y
reutilizar la versión responsive móvil. Descarta por ahora reconstruir la
interfaz con controles nativos Android. Bubblewrap es la herramienta propuesta,
no una instalación autorizada. Ángel confirma primera versión **online**, sin
funciones adicionales Android (por ejemplo cámara, GPS o notificaciones push).
Se conservan las funciones actuales de la web. Acepta el aviso/permiso de
instalación externa desde la descarga de GitHub; no exige publicación Play.
La APK mostrará el mismo frontend web adaptado al viewport/orientación, no
una vista Android nueva. Validar barras, áreas seguras, teclado y gestos antes
de afirmar equivalencia visual completa en dispositivo.
La investigación no autoriza una APK de producción ni cambia la autenticación.

## Estado real y reutilización

Inspección estática del 10/12/2026:

| Área | Evidencia | Implicación |
| --- | --- | --- |
| Entrada web | `resources/views/app.blade.php`, `resources/js/app.jsx`, `vite.config.js`: Blade e Inertia, SSR desactivado; sin index.html raíz estático. | El build de Vite no convierte Laravel en una aplicación estática instalable. |
| Stack | `package.json`: React19, Inertia3.11.0, Leaflet1.9.4; backend Laravel13. | TWA/WebView pueden reutilizar la web alojada; cliente local requiere estudiar contratos con servidor. |
| Identidad | `SessionController` usa Auth y regenera sesión; `routes/web.php` contiene rutas autenticadas. | Conservar sesiones y protección CSRF; no sustituirlas por tokens por decisión del estudio. |
| Cookies | `config/session.php`: HttpOnly por defecto, SameSite lax, Secure configurable. | Son valores de configuración del código; no se ha leído .env ni probado la cookie desplegada. |
| Mapa | `PlacesMap.jsx`: Leaflet y teselas HTTPS de Geoapify, atribución, fallback ante error. | No requiere sustituirlo por Google Maps nativo; mantener atribución y comprobar restricciones de origen/cargas. |
| Táctil | `useShelfPointer.js`: pulsación de 450 ms y recogida/colocación, además de puntero/teclado. | Hay lógica reutilizable, pero no prueba rendimiento ni convivencia con gestos Android. |
| Preparación | Sin webmanifest ni integración Android/Capacitor detectada en las fuentes inspeccionadas. | No existe configuración de APK lista para compilar en el repositorio. |

Las capacidades de la spec046 (dos secciones, snap y papelera) están definidas
pero no implementadas. No atribuirlas a la prueba Android actual ni duplicar
su diseño aquí. La spec045 tampoco constituye un selector ya implementado.

## Comparación de alternativas

| Alternativa | Reutilización y coste técnico | Autenticación, mapas y limitaciones |
| --- | --- | --- |
| PWA instalada desde navegador | Muy alta; sin tarifa de empaquetador. Es acceso instalable, **no una APK entregable propia**. | Conserva aplicación alojada y APIs web. No elimina dependencia del servidor ni aporta offline por sí sola. Útil como alternativa de acceso. |
| Trusted Web Activity (TWA) con Bubblewrap | Muy alta; web remota dentro de una actividad Android gestionada por navegador compatible. Bubblewrap Apache-2.0, sin tarifa de licencia. Genera proyecto/APK. | Conserva origen web; requiere HTTPS, manifest, firma y asociación sitio-app para experiencia sin barra. No es WebView ni cliente local. Depende de navegador y servidor. |
| Contenedor Android WebView | Alta reutilización de web remota; herramientas Android sin tarifa de empaquetador. | Hay que configurar JavaScript/DOM storage, cookies persistentes, navegación, enlaces, botón Atrás y seguridad. La sesión de WebView no debe suponerse compartida con Chrome. No añadir puentes nativos innecesarios. |
| Capacitor con frontend local | React reutilizable parcialmente, núcleo MIT sin tarifa; plugins/servicios se revisan aparte. | El frontend empaquetado no ejecuta Laravel. Separar cliente y servidor exige diseñar API, autenticación/CSRF/CORS y rutas. No es copiar public/build. Leaflet depende de DOM/WebView y red. |
| NativePHP Mobile | Alternativa PHP/Laravel con ejecución local; núcleo anunciado gratuito desde v3. | Empaquetar servidor, configuración o acceso directo a BD compartida no es una solución segura. Requiere diseñar sincronización/backend; v4 introduce UI nativa y requisitos propios. Compatibilidad exacta Laravel13/PHP8.5/Inertia no demostrada. |
| Kotlin/Compose o React Native | Herramientas base sin tarifa; mayor mantenimiento. React Native no ejecuta directamente JSX DOM/CSS Modules. | Reescritura significativa de interfaz, gestos y mapa; contrato de backend móvil y sesiones por definir. Más control nativo, menos reutilización del MVP. |

Fuentes oficiales:
[PWA](https://web.dev/articles/install-criteria),
[TWA](https://developer.chrome.com/docs/android/trusted-web-activity),
[Bubblewrap y entorno](https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md),
[licencia Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap/blob/main/LICENSE),
[WebView](https://developer.android.com/develop/ui/views/layout/webapps/webview),
[Capacitor](https://capacitorjs.com/docs/config),
[licencia Capacitor](https://github.com/ionic-team/capacitor/blob/main/LICENSE),
[NativePHP gratuito desde v3](https://nativephp.com/blog/nativephp-for-mobile-is-now-free),
[NativePHP v4](https://nativephp.com/docs/mobile/4/getting-started/introduction),
[requisitos/cambios v4](https://nativephp.com/docs/mobile/4/getting-started/upgrade-guide),
[React Native](https://reactnative.dev/docs/getting-started).

**Límite importante de Capacitor:** su documentación identifica `server.url`
como opción de live reload no destinada a producción. No recomendar como
arquitectura final simplemente poner la URL de Render en esa propiedad.
Un WebView remoto expresamente diseñado es una alternativa diferente, con
sus responsabilidades y validaciones propias.

NativePHP no se descarta por un precio histórico: el núcleo móvil se anunció
gratuito desde v3. Servicios cloud, paquetes premium y plugins no se presumen
gratuitos ni necesarios. v4 requiere PHP8.4+ y ofrece componentes nativos;
tener PHP8.5 en el equipo no demuestra compatibilidad del runtime móvil ni
reutilización completa de la interfaz React. No se ejecutó Composer ni se
intentó resolver sus dependencias en este proyecto.

### Interfaz nativa frente a presentación de aplicación

Ángel aclara que quiere APK sin barra de URL y plantea preferencia por una
experiencia Android familiar; aún pregunta si compensa el trabajo adicional.
En ese momento no selecciona tecnología. Tras comparar ejemplos, elige TWA
para mantener el diseño existente; no aprueba reescritura nativa.
La recomendación TWA de abajo corresponde al escenario de máxima reutilización,
no resuelve por sí sola el deseo de controles nativos.

TWA puede ocultar la barra de navegador con asociación válida; su interfaz
sigue siendo HTML/CSS/React web. No se convierte en controles Android por estar
dentro de una APK. React Native genera vistas nativas mediante React, pero no
reutiliza directamente los componentes DOM, CSS Modules o Leaflet del MVP;
Kotlin/Compose permite construir UI Android con otra tecnología de frontend.
[Componentes React Native](https://reactnative.dev/docs/intro-react-native-components),
[Jetpack Compose](https://developer.android.com/compose).

Comparación de esfuerzo cualitativa, sin estimación de horas aprobada:

| Trabajo | TWA | Cliente nativo React Native / Kotlin |
| --- | --- | --- |
| UI y navegación | Conservar web, validar comportamiento Android. | Construir pantallas, formularios, navegación y confirmaciones móviles. |
| Servidor y BD | Mantener peticiones web actuales a Laravel y Supabase. | Reutilizar dominio/BD del servidor, definir o adaptar contratos móviles y autenticación; Inertia no es una API móvil completa. |
| Estantería y gestos | Reutilizar escena CSS e interacción, probar en móvil. | Recrear o adaptar composición, arrastre y accesibilidad; incrustar WebView para esa parte sería una opción mixta distinta. |
| Mapa | Reutilizar Leaflet web. | Elegir mapa compatible nativo o mantener mapa web embebido; revisar costes y licencias antes de decidir. |
| Mantenimiento | Un frontend web y contenedor pequeño. | Frontend web y frontend móvil con validaciones de ambos. |

React Native permite aprovechar conocimientos React y cierta lógica JavaScript
independiente de DOM; no prometer porcentajes de reutilización. Kotlin/Compose
supone mayor distancia al stack actual. Familiaridad depende también de
navegación, feedback, gestos y diseño: no es consecuencia automática de compilar
nativo ni exige abandonar la identidad de estantería de UsTwo.

El cliente móvil se conectaría a Laravel en Render y éste a Supabase; no dar
al teléfono acceso directo a PostgreSQL. Rehacer presentación no requiere por
sí mismo una BD nueva, pero sí diseñar el acceso móvil al backend.
Resultado de la comparación: Ángel elige TWA para conservar el diseño de
UsTwo. React Native/Kotlin quedan como alternativas estudiadas, sin trabajo
nativo aprobado. Revisión conceptual anterior del delta: **PASS para incorporar
al estudio**, sin prueba visual; sus recomendaciones de comparar recorridos y
validar familiaridad no constituyen una aprobación de rediseño.

## Recomendación para revisión

**Dirección seleccionada: TWA sobre la web alojada**, conservando la interfaz
responsive actual. El alcance online y sin funciones nativas nuevas está
aceptado por Ángel; no se promete funcionalidad offline.
Mantiene la misma lógica, base compartida y despliegue web; no introduce un
backend móvil ni copia las credenciales del servidor al dispositivo.

La recomendación es de viabilidad arquitectónica, no certificación de un APK.
Bubblewrap necesita manifest e identidad del paquete. La asociación mediante
Digital Asset Links usa el certificado de firma y el sitio controlado; si
falla, puede abrirse una Custom Tab con barra. No se debe presentar ese fallback
como experiencia TWA verificada. Fuente y procedimiento:
[guía oficial](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start).

**Alternativas:** PWA solo como acceso complementario (ya no sustituye el
entregable APK solicitado);
WebView remoto si se requiere APK sin depender de un navegador TWA, aceptando
su trabajo adicional de sesiones, enlaces y seguridad. Si se necesitan datos
offline o integraciones nativas, reabrir comparación con cliente híbrido/nativo;
no ampliar silenciosamente el alcance de esta recomendación.

### Conexión con Render y Supabase

En la propuesta TWA no hace falta otra base de datos: APK → web HTTPS en
Render → Laravel → PostgreSQL alojado en Supabase. Se conserva la misma
información compartida entre navegador y Android. El móvil envía operaciones
web autenticadas; solo Laravel accede a la BD con la configuración del servidor.
No se copia .env ni una URL/contraseña de PostgreSQL a la APK y no se requiere
habilitar la Data API de Supabase ni sustituir el login por Supabase Auth.

Evidencia estática: DT-006, config/database.php (pgsql, DB_URL y DB_SSLMODE),
Dockerfile (pdo_pgsql), deploy/migrate.php y deploy/publish.sh; SessionController
usa Auth y sesión Laravel. Esto acredita la arquitectura configurada, no su
estado remoto actual. No se conectó a Render/Supabase ni se leyó .env.
La APK aún debe probar login, persistencia, permisos, lectura/escritura desde
móvil y continuidad con navegador. Sin conexión no hay acceso a la BD en esta
propuesta; disponibilidad del hosting y latencia siguen siendo dependencias.

## Sesiones, privacidad, mapas y experiencia Android

Propuestas para validar antes de distribución:

- TWA conserva la navegación en el sitio y el almacenamiento gestionado por el
  navegador; el contenedor no lee directamente sus cookies. Probar alta, login,
  persistencia tras cerrar/reabrir, caducidad, logout y cambio de cuenta. No
  garantizar sesión compartida entre cualquier navegador/perfil/dispositivo.
- En WebView definir almacenamiento y política de cookies sin desactivar TLS,
  CSRF o controles de permisos. En cliente local, estudiar separación de origen
  y contrato de identidad; no cambiar SameSite a none como arreglo genérico.
- Mantener notas, sesiones y datos privados fuera de cachés públicas. Si se
  incorpora service worker, diseñar alcance, exclusiones y limpieza al salir;
  no cachear indiscriminadamente respuestas autenticadas para conseguir offline.
- Reutilizar Leaflet/Geoapify con sus atribuciones; comprobar zoom con dos dedos,
  arrastre, panel, carga/error de teselas y enlaces. El mapa actual no requiere
  ubicación GPS: no añadir permisos de localización por empaquetarlo.
- Probar botón Atrás con formularios/modales e historial Inertia, teclado que
  reduce viewport, áreas seguras/barras Android, rotación, foco, TalkBack y zoom.
  Evitar que gestos del sistema, scroll, mapa y recogida de cajón se bloqueen.
- Enlaces externos y orígenes sin asociación deben salir de forma comprensible;
  no convertir todos los dominios en navegación interna de confianza.
- Sin conexión o con servidor dormido, mostrar estado claro y permitir
  reintentar sin duplicar operaciones. No prometer uso offline ni una mejora de
  latencia por instalar la APK: el backend sigue estando alojado.

## Distribución, firma y presupuesto 0 EUR

Construir localmente con herramientas gratuitas no equivale a publicar en una
tienda sin coste. Google Play cobra una tarifa única de registro de 25 USD;
no encaja en el presupuesto actual si no existe cuenta ya habilitada. No se ha
consultado si el equipo tiene cuenta, ni se solicita crearla.
[Fuente oficial](https://support.google.com/googleplay/android-developer/answer/6112435).

La distribución confirmada es un archivo APK desde GitHub, fuera de Play.
Se recomienda adjuntarlo como **asset de una GitHub Release** con versión,
instrucciones y checksum; los ZIP/TAR automáticos del código fuente no son
la APK. No incorporar el binario al historial Git como mecanismo de publicación.
Las releases siguen las reglas de acceso del repositorio; no asumir distribución
privada. Descargar públicamente una APK no concede acceso a las estanterías:
se mantiene el login y los permisos del servidor. No se ha autorizado crear
tags, releases ni subir artefactos ahora.
[GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases).

Flujo futuro propuesto: descargar APK → autorizar instalación desde la fuente
elegida por Android → instalar → abrir UsTwo → iniciar sesión. Mantener el
backend en Render/HTTPS; no empaquetar PHP del servidor ni la BD. Reutiliza el
stack web existente y requiere conexión en la propuesta TWA online ya aceptada por Ángel. Sin revisión de Play no significa sin firma o sin
controles de Android. Para evolución posterior a Play, revisar políticas,
formato AAB y cuenta al llegar a esa fase; no son pasos de este estudio.
[Distribución Android](https://developer.android.com/studio/publish).

Actualizaciones propuestas: los cambios web se sirven desde el backend; los
cambios del contenedor requieren otra APK con el mismo package ID y firma
compatible, y versionCode superior. Descarga/instalación manual desde una
nueva Release; no se ha aprobado ni implementado un actualizador automático.
Custodiar firma y acordar la transición futura a Play antes de publicar para
no prometer continuidad de actualización entre canales sin verificarla.

Para un grupo privado puede estudiarse una cuenta de distribución limitada;
esto no equivale a habilitar descarga pública ilimitada desde GitHub.
Requiere instalación consentida y comprobar las reglas del dispositivo/región.
La guía oficial de distribución limitada, actualizada 01/12/2026, ofrece cuenta
gratuita para hasta **50 dispositivos autorizados**; requiere cuenta Google,
2FA y perfil de pagos aunque no cobre la cuenta. No se crean cuentas aquí.
No usar resúmenes antiguos que aún dicen 20 como límite vigente de esa guía.
Las políticas de verificación cambian por región y se amplían durante2027:
revalidar antes de distribuir, sin prometer instalación libre de requisitos.
[Distribución limitada](https://developer.android.com/developer-verification/guides/limited-distribution),
[verificación Android](https://developer.android.com/developer-verification).

Toda APK distribuida necesita firma. Custodiar fuera del repo la clave privada
y conservar identidad/certificado para actualizar; package ID y huella pública
del certificado son distintos de secretos de backend. No incluir .env, claves
de TMDB/IGDB, credenciales de BD ni claves de firma dentro de assets/aplicación.
No conectar un Laravel local del teléfono a PostgreSQL de producción.
[Firma Android](https://developer.android.com/studio/publish/app-signing).

Coste monetario adicional propuesto: 0 EUR para prueba local y alojamiento
del artefacto en GitHub dentro de sus límites; elegibilidad de distribución
Android por resolver según audiencia y región, condicionado a herramientas/dispositivo disponibles y cuotas
actuales del hosting/APIs. El tiempo de desarrollo, descarga de SDK y consumo
de red/almacenamiento no son cero. No se garantizan servicios gratis ilimitados.

## Pruebas aisladas y evidencias

**P-01: comprobación de preparación**, ejecutada mediante Python estándar en
memoria, leyendo fuentes/manifiestos y comprobando herramientas, sin instalar:

| Comprobación | Resultado observado |
| --- | --- |
| Entrada Blade/Inertia | Existe; no hay index.html raíz estático. |
| Dependencias inspeccionadas | Inertia React3.11.0 y Leaflet1.9.4. |
| Archivos public/*.webmanifest | Ninguno detectado. |
| Java en PATH | JDK17 de Adoptium localizado. |
| adb y gradle en PATH | No localizados. |
| ANDROID_HOME y SDK en LOCALAPPDATA/Android/Sdk | Directorio no encontrado por esas comprobaciones. |

Estas rutas no prueban ausencia de cualquier instalación en todo el equipo.
Sí impiden afirmar que hay una cadena de compilación Android lista. No se
instaló Bubblewrap/SDK ni se creó proyecto nativo, keystore o APK; la exclusión
de credenciales y falta de herramientas/configuración impiden una prueba
firmada real en este alcance. No ejecutar npx que descargue herramientas como
si fuera una comprobación de solo lectura.

**P-02: inspección estática** de sesión, rutas, Vite, Blade, mapa y gesto táctil.
Confirma reutilización y puntos a adaptar, no ejecución en Android. Sin acceso
a cuentas privadas ni .env; no se probó el sitio desplegado, navegador,
dispositivo/emulador, TWA/DAL, instalación ni actualización. No hay medición de
tamaño APK, tiempo de apertura, fluidez o persistencia real de login.

Impedimento documentado aceptable para el estudio; no sustituye una prueba de
aceptación en fase final Alpha. No se afirma que la APK ya funcione.

## Secuencia propuesta para la fase final Alpha

Son pasos de investigación derivados, **no plan/tasks de implementación**:

1. Concretar herramienta/configuración TWA y publicación de APK desde GitHub,
   Android mínimo/dispositivos y alcance
   online, offline y funciones nativas. Aprobar tecnología con esos límites.
2. Preparar una prueba separada del código de producción con herramientas y
   firma de prueba autorizadas; fijar versiones y requisitos del SDK/JDK.
3. Para TWA, preparar manifest, iconos, URL estable y asociación DAL en entorno
   autorizado. No publicar nada automáticamente en Render.
4. Compilar APK de prueba y validar instalación, DAL/fallback y actualización,
   login/logout, permisos compartidos, formularios, navegación y enlaces.
5. Probar mapa, cajones, viewport/teclado y desconexión en teléfono; registrar
   fallos, latencia y recursos antes de acordar criterios cuantitativos.
6. Revisar privacidad de caché y artefactos, claves y distribución gratuita
   elegible. Aprobar una especificación/plan de implementación posterior.

La validación de CI, si después existe para dev/main, corresponde a Ángel;
no se modifica el workflow ni se presume CI en esta rama documental.

## Criterios de aceptación del estudio

- **CA-01:** comparar web, híbrido y nativo con fuentes oficiales, coste y
  limitaciones: tabla y fuentes, distribución y firma.
- **CA-02:** analizar reutilización, identidad, mapas y táctil según arquitectura
  real: inventario y apartado de experiencia Android.
- **CA-03:** registrar prueba aislada o impedimentos y separar inspección de
  ejecución real: P-01/P-02; no hay APK ni pruebas en dispositivo.
- **CA-04:** entregar recomendación, alternativas y pasos para fase final Alpha,
  con riesgos y dependencias: propuesta TWA, alternativas y secuencia anterior.
- **CA-05:** registrar decisiones pendientes y resultado de revisión conjunta;
  obtener aprobación humana antes de cierre, sin implementar ni cerrar diseño.

## Decisiones pendientes

| Cuestión | Recomendación provisional | Consecuencia alternativa |
| --- | --- | --- |
| Herramientas y configuración | Bubblewrap como propuesta para TWA, versiones/SDK y firma por concretar en implementación. | TWA y conservación del diseño responsive ya están seleccionadas; no se autoriza instalar, compilar o publicar con esa selección. |
| Audiencia y distribución Android | GitHub confirmado; proponer GitHub Releases. Concretar audiencia y requisitos de instalación/verificación por región. | Cuenta limitada gratuita no cubre automáticamente difusión pública ilimitada. Play queda para evolución futura, sin coste autorizado ahora. |
| Dispositivos | Acordar Android mínimo y uno o varios teléfonos representativos. | No deducir compatibilidad por la versión mínima histórica de TWA. |

Seleccionar un empaquetador no aprueba cuentas, instalación de herramientas,
firma, publicación, cambios de autenticación ni una implementación. Se pueden
diferir detalles a una historia posterior si Ángel aprueba el estudio con sus
impedimentos; no son promesas de funcionamiento verificado.

## Revisión y cierre

Revisión de diseño/usabilidad conceptual: **PASS para documentar**, sin
bloqueos de estudio ni pruebas de navegador/APK. Evidencia estática de hooks de
cajones, mapa y ActionConfirmation. Señala que Atrás Android no equivale por
suposición a Escape/cancel; validar teclado, safe areas, gestos y ciclo de sesión.
Propone política explícita para caché privada y enlaces externos. Estas
propuestas no aprueban nuevos controles ni sustituyen pruebas en dispositivo.
Ángel selecciona TWA y diseño responsive existente; revisión conceptual del
último delta: **PASS para documentar la selección**, sin APK ni dispositivo.
Confirma responsive por viewport/orientación y pruebas de comportamiento Android;
ocultar barra depende de DAL válido. No se ha compilado ni probado APK.
La decisión de APK desde GitHub se incorpora sin suponer grupo privado;
firma, instalación, actualización y futura transición a Play documentadas.
Revisión spec_reviewer: **PASS para el borrador revisable**, sin bloqueos de
investigación. Señala distribución pública frente a acceso autenticado y
ausencia de pruebas Android; límites y decisión GitHub incorporados. No
aprueba TWA ni acredita una APK funcional. La selección de TWA procede de la
decisión humana registrada arriba, no de ese PASS.

Revisión consolidada posterior de spec_reviewer: **PASS para cerrar la
investigación documental con aprobación expresa de sus límites y diferidos**.
Sin bloqueos técnicos del estudio. Después de esa revisión Ángel acepta alcance
online sin funciones nativas nuevas y el permiso/aviso de instalación externa.
Registrar como diferidas audiencia/elegibilidad
Android, configuración/firma y pruebas reales. No es una especificación lista
para implementar. Ángel aprueba después la investigación con estos límites y
solicita expresamente su cierre y registro horario.

Aclaración de distribución tras la aceptación: GitHub aloja el archivo; Android
regula la instalación desde esa fuente. El aviso de origen externo está aceptado,
pero la ausencia de malware no es una exención técnica de firma o verificación.
No se pide aprobación de Play. Los requisitos efectivos por versión/región
se comprobarán antes de distribuir sin convertirlos en una garantía ya probada.
[Distribución web admitida por Android](https://developer.android.com/distribute/marketing-tools/alternative-distribution).
Ángel aprueba la investigación y solicita el cierre el 10/12/2026. Acepta
TWA, diseño propio responsive, APK desde GitHub, primera versión online sin
funciones nativas nuevas y los impedimentos/diferidos documentados. No autoriza
implementar, crear credenciales, activar servicios ni publicar una APK.
Auditoría final documental por **test_reviewer: PASS**, sin bloqueos de
investigación. CA-01–CA-05 con evidencia o impedimentos, DT-010 y registro
horario coherentes; controles locales correctos. Investigación completada,
sin implementación ni plan/tasks de producción que completar.

## Cierre y estimación por tramos

Fuente: startedAt/completedAt de los turnos de este chat para047, recuperados
con read_thread. Hora de cierre tomada del reloj UTC y convertida a CET.
Excluir íntegramente huecos sin conversación de 15 minutos o más y pausas
expresas; incluir los menores según regla acordada. Es estimación por chat,
no medición exacta del trabajo personal.

| Tramo, 10/12/2026, CET (UTC+01:00) | Inicio | Fin | Duración |
| --- | --- | --- | --- |
| Investigación, comparación, decisiones y cierre documental | 22:08:31 | 22:35:16 | 26 min 45 s |

No se comunicaron pausas expresas ni se hallaron huecos que alcancen 15 minutos.
El mayor hueco entre turnos es de 2 min 6 s; se incluye según regla de Ángel.
Pausas descontadas: ninguna. Total de tramos: **26 min 45 s**. Redondeo SDD
una sola vez: un cuarto completo y resto de 11 min 45 s; subir al siguiente
cuarto. No se cuenta tiempo de046 ni de la actualización documental anterior.

CA-01–CA-05 cuentan con comparación, fuentes, costes, recomendación, pasos
para Alpha, P-01/P-02 o impedimentos y aprobación humana. No se ejecutan build,
migraciones o pruebas de aplicación: entrega documental sin cambio de código.
Sin APK compilada, firma ni pruebas reales; esas limitaciones no desaparecen
al cerrar el estudio. La futura implementación requiere sus fases SDD.

Controles de cierre: git diff --check y ausencia de marcas de conflicto.
Publicación documental asociada a integración autorizada en dev según proceso;
no publicar documentación adelantada a la fuente de verdad dev. Commit y push
de rama de trabajo/integración requieren permiso específico; el cierre incluye
la publicación documental cuando se realice dicha integración. No cerrar issues
externos, integrar, borrar ramas ni consultar CI por esta aprobación.
