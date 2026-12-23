# Life RPG 2.1 — Focus

**Actualización de interfaz sobre Life RPG 2.0.** El motor, los identificadores locales, las rutas de nube y las reglas de acceso se conservan. Guarda un respaldo antes de actualizar. Si ya tienes v2 conectada, conserva tu `config.js` actual y no cambies tus reglas de Firebase.

## Qué cambia en Focus

- Inicio oscuro con timer circular azul, score diario, nivel/XP y hábitos. Solo cinco pestañas principales: Hoy, Gimnasio, Progreso, Grupo y Perfil.
- Nuevo perfil: solo nombre; el gimnasio viene preparado. Tutorial de tres pasos, repetible en Perfil. Las demás áreas se crean o editan desde Perfil → Mis hábitos y áreas.
- Timer de 25, 45, 60 o 1–180 minutos. Selecciona una actividad, inicia, pausa, continúa o confirma el registro. Conserva el timestamp al salir de la pestaña. Al llegar a cero no se regala XP; confirma los minutos reales. Si pasan de medianoche se registra en la fecha inicial. La app no ofrece un widget de pantalla bloqueada ni notificación garantizada con el navegador cerrado.
- Entrenamiento libre, rutina o hábito vinculado: cada registro usa un identificador estable. Las series/cargas son opcionales al terminar una rutina con timer y se pueden editar después desde el historial.
- Misiones, jefes, habilidades, proyectos, IA, recompensas y herramientas avanzadas siguen disponibles en Progreso o Perfil. Los ajustes de miembros, publicaciones y actividades del grupo se mantienen.
- Diseño oscuro predeterminado; se puede cambiar a claro en Perfil → Apariencia.


Aplicación web original, móvil y adaptable, con hábitos, progreso RPG, campañas, árboles de aprendizaje, gimnasio, proyectos y grupos cooperativos. Conserva un acento naranja de marca, con azul para concentración y dorado para el score.

## Antes de comenzar (MUY IMPORTANTE)

Esta es una **nueva implementación estática modular**, basada en la versión 12 que compartiste, no un parche del archivo de 4.654 líneas. No publiqué nada en tu repositorio ni cambié Firebase. Te recomiendo probarla en otro repositorio o rama y otro proyecto Firebase antes de reemplazar la app en producción.

Incluye el identificador público de configuración Firebase de tu archivo anterior, pero la nube está **desactivada por defecto**. Los datos y reglas de v2 usan rutas nuevas: `lr2_users`, `lr2_groups`, `lr2_invites`. No son compatibles con las cuentas manuales v12. No se han ejecutado operaciones con tu base de datos.

Consulta **GUÍA_DE_PUBLICACIÓN.md** antes de habilitar la nube, para no perder acceso a los datos anteriores.

## Prueba sin Firebase ni IA

Publica los archivos en GitHub Pages (ver guía) o, si tienes Python:
```sh
python -m http.server 8000
```
Abre http://localhost:8000 en un navegador en la carpeta del proyecto. No abras el archivo HTML por doble clic: los módulos ES necesitan un servidor HTTP(S). No necesitas npm ni compilar para la interfaz estática.

## Archivos

- `index.html`: punto de entrada.
- `styles.css`: diseño responsivo y tema oscuro.
- `app.js`: pantallas y acciones, formularios, almacenamiento, IA y grupos.
- `focus.js`: reloj, pausa y migración de sesiones en curso.
- `core.js`: fechas, motor XP/monedas/HP, eventos deterministas, rachas, jefes, migración.
- `cloud.js`: integración Firebase Authentication y Firestore.
- `config.js`: configuración pública y flags.
- `firestore.rules`: reglas de acceso específicas de v2 (simular antes de aplicar).
- `manifest.webmanifest`, `sw.js`, `icon.svg`: PWA básica.
- `functions/`: backend opcional de Gemini y scripts administrativos.
- `tests/`: pruebas del motor y generación de pantallas.
- `GUÍA_DE_PUBLICACIÓN.md`: instalación paso a paso.
- `ESTADO_Y_PRUEBAS.md`: alcance, limitaciones, checklist de validación.
- `AGENTS.md`: reglas para continuar el desarrollo.

## Progreso y privacidad

Cada registro vive en un documento separado. Las actividades personales son autorregistros, no evidencia infalible. Una foto es opcional salvo configuración. La IA orienta; no otorga XP arbitrario. Las monedas son virtuales. No utilices este juego para limitar comida, sueño, atención médica o descanso. Los datos personales solo son legibles por su titular según las reglas propuestas; los administradores de grupo pueden moderar los contenidos compartidos.

## Pruebas

```sh
npm test
```
Las pruebas no requieren dependencias extra. Prueba el flujo en el navegador y ejecuta el simulador de reglas de Firebase antes de publicar la nube para amigos.
