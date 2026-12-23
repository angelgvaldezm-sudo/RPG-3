# Guía de publicación: Life RPG 2.1 Focus

## Actualizar desde la versión 2.0

1. Exporta un respaldo desde Perfil → Más herramientas → Exportar respaldo.
2. Descarga una copia de tu repositorio o crea una rama de respaldo.
3. Descomprime el ZIP Focus y reemplaza **index.html, app.js, styles.css, focus.js (nuevo), sw.js, manifest.webmanifest** en la raíz de tu repositorio. Puedes actualizar también README, documentación y tests.
4. **Conserva tu config.js existente** si ya funciona Firebase/Gemini, y no reemplaces reglas ni borres colecciones. No se modificó cloud.js ni core.js respecto a 2.0.
5. Haz commit en la rama de Pages y vuelve a abrir la misma URL. Si carga el diseño anterior por caché, cierra y vuelve a abrir la app, o recarga después de que el service worker nuevo se active. No borres datos del sitio para actualizar.
6. Prueba el timer, los hábitos y dos cuentas de grupo. Para instalar en móvil: abre la URL HTTPS en Safari/Chrome y usa el menú Compartir/Añadir a inicio o Instalar aplicación si está disponible. El cronómetro calcula el tiempo al regresar incluso si la pestaña se suspendió; no instala un widget de pantalla bloqueada ni una alarma nativa.

Si todavía usas v12 o vas a instalar por primera vez, sigue los pasos de abajo.


## 1. No borres tu Life RPG anterior

1. Descarga o copia tu index.html original. Conserva la rama de GitHub actual.
2. Conserva tu base Firestore actual y sus reglas. No elimines ninguna colección.
3. Desde el navegador donde usas la versión anterior, revisa que tus datos estén actualizados. La versión 2 reconoce las claves locales LIFE_RPG_LOCAL_STATE_V12 y LIFE_RPG_LOCAL_GALLERY_V12 del mismo origen.
4. En v2, selecciona «Importar progreso v12». Revisa el saldo y las actividades. Exporta inmediatamente un respaldo JSON desde Perfil. Si tu copia local v12 está desactualizada, **no asumas que todo el historial está incluido**.
5. Los perfiles manuales de correo/contraseña antiguos, los miembros de grupos y las galerías que solo existían en la nube NO se trasladan automáticamente. Crea una cuenta nueva mediante Firebase Authentication y recrea los grupos; el historial anterior permanece en su base original. Para exportar datos personales de cuenta v12 que solo existan en Firestore, consulta la opción avanzada del final.

Es recomendable usar un proyecto Firebase NUEVO para v2 durante las pruebas. Si decides usar el original, primero verifica el respaldo y una estrategia de migración del v12. Las reglas propuestas cierran por defecto las rutas antiguas: la versión anterior dejaría de poder acceder a ellas una vez que las publiques. **No reemplaces las reglas de tu proyecto original mientras todavía dependas de v12**.

## 2. Subir la página a GitHub

No necesitas instalar Node ni ejecutar un compilador.

1. Descomprime Life-RPG-2.1-Focus.zip.
2. Crea un repositorio de prueba en GitHub, o una rama de prueba en tu repositorio existente.
3. En el repositorio pulsa Add file → Upload files.
4. Selecciona **el contenido de la carpeta**, de forma que index.html, styles.css, app.js, focus.js, core.js, cloud.js, config.js, sw.js, icon.svg y manifest.webmanifest queden al mismo nivel en la raíz. Conserva los demás archivos para documentación y configuración. Puedes incluir todos los archivos de este paquete; nunca subas respaldos privados, claves Gemini ni credenciales administrativas.
5. Haz Commit changes.
6. Settings → Pages → Build and deployment → Deploy from a branch.
7. Selecciona la rama deseada y /(root), Save.
8. Abre la URL de GitHub Pages cuando se haya desplegado. Prueba crear tu perfil, editar un área, completar un hábito, crear rutina, misión, proyecto y exportar un respaldo.

Al actualizar la página, el service worker utiliza los recursos en línea primero y almacena copias para uso offline. Si ves la versión anterior, recarga y comprueba la versión; en caso necesario elimina **solo** el service worker/cache (no borres datos locales sin exportar). GitHub Pages no ejecuta backend.

## 3. Habilitar el modo multijugador real (imprescindible para compartir grupos)

La nube viene desactivada intencionalmente. Estas son las únicas configuraciones manuales esenciales.

### A) Preparar Firebase

1. Abre https://console.firebase.google.com/.
2. Crea un proyecto de prueba o selecciona el proyecto original si ya hiciste respaldo y acordaste retirar la v12.
3. Authentication → Get started → Sign-in method. Activa Email/Password. Opcional: Google; configúralo si quieres usar ese botón.
4. Authentication → Settings → Authorized domains. Agrega el dominio de tu aplicación GitHub Pages (ej. tuusuario.github.io, sin https ni ruta). Si usas un dominio propio, añade también ese dominio.
5. Firestore Database → Create database. Selecciona modo producción (acceso denegado inicialmente), ubicación deseada, base de datos (default).
6. Abre Firestore Database → Rules. Copia las reglas de firestore.rules. **Pruébalas primero** (simulador o Emulator Suite), comprueba el acceso de dos cuentas de prueba y luego publica. Si el proyecto contiene la aplicación anterior, considera utilizar un nuevo proyecto.
7. En Project settings → Your apps, agrega una aplicación web si todavía no hay una. Obtén el objeto firebaseConfig de esa aplicación.

### B) Habilitar config.js

Si conservas el proyecto de Firebase anterior y has preparado su autenticación y reglas, el objeto firebaseConfig incluido corresponde a tu código original. Si usas un proyecto nuevo, reemplaza ese objeto con el que da Firebase Console. No copies una clave Gemini aquí.

Cambia únicamente:
```js
cloudEnabled: false,
```
por:
```js
cloudEnabled: true,
```
Guarda y sube config.js actualizado a GitHub.

### C) Crear tus cuentas y grupos

1. Abre la nueva app. En Perfil → Cuenta, crea una cuenta nueva con correo y contraseña. No es la antigua cuenta almacenada por v12 en Firestore.
2. Si empezaste localmente, selecciona «Copiar progreso local a esta cuenta». No se mezclan automáticamente las identidades y no se sobrescribe un registro existente con el mismo ID. Alternativamente, importa un respaldo.
3. Abre Grupo → Crear. Escribe el nombre, emoji, descripción. Quedarás como propietario sin pasos adicionales.
4. Comparte el nuevo código de 8 caracteres con tus amigos. Cada uno crea su propia cuenta y utiliza Grupo → Unirse.
5. Desde Configurar grupo puedes cambiar nombre, descripción, modo competitivo, evidencia, jefes y galería; gestionar el código; archivar o eliminar de forma recuperable. Desde Miembros puedes nombrar administradores, expulsar/bloquear, desbloquear y transferir propiedad.
6. Prueba con dos cuentas distintas: registra asistencia en ambas, comprueba ranking y jefe, edita una actividad, deshaz una asistencia, revoca invitación, prueba que una cuenta no miembro no pueda ver el grupo.

**Importante:** al vincular una asistencia grupal a una rutina, esta debe estar registrada previamente en Gimnasio. La misma actividad personal no recibe XP extra. Al vincular un hábito medible introduce su cantidad real. Una asistencia independiente da XP personal una sola vez. La clasificación grupal se calcula con las asistencias del equipo, no con XP individual configurable.

## 4. Game Master y Gemini (opcional)

La app funciona sin IA externa. El recomendador local utiliza el resumen de actividad, genera propuestas de misiones, ejercicios y metas, y no te exige una API Key. La voz utiliza la síntesis de voz del navegador.

Para IA externa compartida, no pongas tu clave Gemini en GitHub ni en el frontend. Incluí un backend opcional en functions/ que requiere un plan compatible con funciones de Firebase, normalmente Blaze, y puede generar costos. Configura límites y alertas. No lo habilites si no quieres un backend de pago.

Con Node 22 y Firebase CLI en tu computadora:
```sh
firebase login
firebase use --add
cd functions
npm install
cd ..
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions:lifeRpgGemini
```
Cuando la CLI pregunte, establece GEMINI_MODEL con un identificador real de los modelos que tengas habilitados en Google AI Studio y LIFE_RPG_ORIGIN con el origen HTTPS de la aplicación (por ejemplo https://tuusuario.github.io). El backend usa siempre su modelo configurado, autentica el token de Firebase, limita solicitudes a 25 por usuario/día, valida tamaño y formato, y devuelve la respuesta del proveedor. Configura alertas y cuotas del proyecto: este límite individual no impone un tope global de gasto. Revisa las dependencias y despliega solo contra tu proyecto elegido.

Copia la URL HTTPS devuelta por el despliegue a `geminiProxyUrl` en config.js, mantén `allowLocalGeminiKey: false` y publica de nuevo. La cuenta debe iniciar sesión para usar el proxy. En Perfil → Game Master / IA puedes permitir o no que se envíe contexto resumido.

Para el análisis de una fotografía, abre una evidencia personal y utiliza «Solicitar análisis IA de esta foto». Se solicita confirmación y la evaluación orientativa no modifica XP ni certifica que la actividad ocurrió. El proveedor podría retener datos según sus condiciones. No envíes imágenes sensibles ni de otras personas sin permiso.

## 5. Permiso de administrador general (opcional, avanzado)

No lo necesitas para administrar tus propios grupos; eres automáticamente su propietario. Para moderar grupos de la plataforma por ID (sin leer diarios privados), el código reconoce la custom claim lifeRpgAdmin.

Solo desde un equipo de confianza:
1. Localiza tu UID en Firebase Authentication → Users.
2. Prepara credenciales administrativas de tu proyecto mediante Application Default Credentials o un archivo de cuenta de servicio fuera de este directorio.
3. Dentro de functions/ ejecuta npm install.
4. Ejecuta:
```sh
GOOGLE_APPLICATION_CREDENTIALS=/ruta/privada/credenciales.json node set-admin.mjs TU_UID true
```
En PowerShell usa: `$env:GOOGLE_APPLICATION_CREDENTIALS="C:\ruta\credenciales.json"` antes del comando.
5. Cierra sesión, vuelve a entrar y revisa Perfil → Administración de plataforma. Para retirar el permiso, ejecuta el mismo comando con false. Las credenciales nunca se suben a GitHub, ni se pasan a amigos. Revoca credenciales innecesarias.

## 6. Exportación avanzada de una cuenta v12 (opcional)

Si tus datos no están en la copia local, el script functions/export-v12.mjs permite a un administrador autorizado exportar una cuenta anterior específica, sin exportar passwordHash ni contraseñas. Solo úsalo con datos que tengas autorización para migrar, en un equipo de confianza. Las credenciales administrativas pueden acceder a información de otros usuarios, incluso si las reglas del cliente la prohíben.

Dentro de functions/ tras instalar dependencias:
```sh
GOOGLE_APPLICATION_CREDENTIALS=/ruta/privada/credenciales.json node export-v12.mjs tu-correo@ejemplo.com /ruta/privada/respaldo-v12.json
```
Luego importa el JSON desde Perfil → Importar respaldo, preferiblemente en un perfil vacío. Comprueba el saldo, las fechas y galería. El script no modifica las colecciones originales. Las cuentas generadas con el antiguo hash alternativo o un appId diferente pueden requerir una exportación manual. Las fotos excesivamente grandes o formatos no admitidos se omiten. Los enemigos, premios, hábitos, logros y jefe inicial se adaptan al nuevo modelo; no todos los campos históricos de v12 tienen un equivalente exacto.

No subas ningún respaldo a un repositorio público.

## Enlaces oficiales
- GitHub Pages: https://docs.github.com/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Firebase Auth: https://firebase.google.com/docs/auth/web/password-auth
- Reglas Firestore: https://firebase.google.com/docs/firestore/security/rules-conditions
- Firebase Functions: https://firebase.google.com/docs/functions/get-started
- Gemini: https://ai.google.dev/gemini-api/docs/models
