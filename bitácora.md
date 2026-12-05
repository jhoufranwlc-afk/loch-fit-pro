# Historia y Evolución de LOCH Fit PRO

Este documento registra la historia viva de **LOCH Fit PRO**: desde el punto de partida encontrado en su fase Beta, los errores detectados en el código, la investigación de aplicaciones referentes del mercado y la hoja de ruta completa de mejoras que se irán aplicando paso a paso.

---

## Capítulo 1 · Punto de partida: La Beta (3 de diciembre de 2026)

LOCH Fit PRO nace como una aplicación web progresiva (PWA) instalable, ligera y sin dependencias externas, pensada para funcionar en el navegador y en el iPhone sin necesidad de conexión a internet ni servidores.

Al abrir y analizar el proyecto por primera vez, encontramos una base técnica muy cuidada:

- **Arquitectura compacta y offline:** Todo el proyecto vive en `index.html` (~113 KB), `figures.js` (~45 KB), `sw.js` (caché `loch-fit-pro-v14`), `manifest.webmanifest`, íconos y la tipografía local `Barlow Condensed`.
- **Motor de tiempo sin deriva:** El temporizador calcula el tiempo restante contra `Date.now()` (`endAt`), se re-sincroniza automáticamente al volver a la pestaña (`visibilitychange`) y mantiene la pantalla encendida mediante `WakeLock`.
- **Figuras 2D con cinemática inversa (`figures.js`):** Un catálogo de **47 ejercicios** animados mediante un *solver* de 2 huesos (`ik()`), con soporte para figura masculina y femenina, resaltado dinámico de la zona muscular trabajada y una pantalla de celebración al finalizar.
- **Experiencia de gimnasio:** Cambio de color a pantalla completa según la fase (*Prepárate* en amarillo, *Trabajo* en naranja, *Descanso* en azul, *Completado* en verde), soporte para modo apaisado y respeto a `prefers-reduced-motion`.
- **Funciones de entrenamiento:**
  - Modo **Rápido** con *presets* (Mi rutina, Tabata, HIIT, Resistencia, Fuerza).
  - Modo **Rutinas** con rutina dinámica del día (10, 20, 30 o 45 min), calentamiento y estiramiento opcionales, paquetes de **Boxeo** y **Calistenia**, y **3 programas de 4 semanas** (Calistenia, Boxeo y Mancuernas).
  - **Voz en español** (`speechSynthesis`), pitidos con Web Audio API y vibración.
  - **Historial, racha semanal, récords (PR)** por ejercicio y respaldo manual en archivo JSON.

Sin embargo, al ser una versión Beta, presenta varios fallos de lógica, fricciones de uso y oportunidades claras para llevarla a una versión **1.0** pulida.

---

## Capítulo 2 · Errores encontrados en la Beta (Lista para corregir)

1. **Celebración de fin de programa atada al día sábado:**
   En `finish()` (`index.html`), la insignia y el mensaje de voz de *"¡Programa completado!"* solo se activan si `progWeek() >= PROGS[st.prog.id].weeks && new Date().getDay() === 6`. Si el usuario inició el programa otro día de la semana o termina su última sesión en viernes o domingo, nunca recibe la celebración.
2. **El reloj sigue corriendo al abrir modales durante el entreno:**
   Al tocar el botón de consejos (`#tipBox`) o el de registrar peso y repeticiones (`#logBtn`), los modales `#tipModal` y `#logModal` se abren sin pausar el temporizador. En descansos cortos (10–15 s), la fase cambia por detrás mientras el usuario escribe.
3. **Botón de "Registrar peso y reps" visible en ejercicios donde no aplica:**
   `#logBtn` se muestra en cualquier ejercicio de rutina (`routine && e.ex && ph !== 'prep'`), incluidos los estiramientos, calentamiento y respiración profunda (`breath`, `hamfold`, `calfstr`), donde registrar peso en kg no tiene sentido.
4. **Pérdida del entrenamiento en curso al recargar la página:**
   Si Safari o el navegador del móvil recarga la pestaña en segundo plano durante una pausa, el objeto `run` en memoria se pierde por completo y el usuario vuelve a la pantalla inicial.
5. **Inconsistencia en la duración total del modo Rápido vs. Editor:**
   En `paintSetup()`, `#total` calcula `work * sets + rest * (sets - 1)` omitiendo `prep` (aunque el texto resumen sí lo menciona), mientras que en el Editor `totalSec(ed)` sí incluye `prep`.
6. **Bloque de calentamiento (`pre`) oculto en el Editor de rutinas:**
   Rutinas como *Sábado · Cardio* o los paquetes usan `pre: 2` para dejar el calentamiento fuera del bucle de rondas, pero el Editor no muestra qué ejercicios están marcados como `pre` ni permite ajustarlo; si el usuario reordena la lista, los primeros dos índices quedan fijos como calentamiento sin aviso.
7. **Respaldo JSON incompleto al exportar e importar:**
   `bkOut` exporta `hist`, `routines`, `goal`, `dur`, `cfg`, `logs` y `prog`, pero omite preferencias como `voice`, `sound`, `sex`, `warm` y `stretch`. Además, al importar (`bkFile`), `cfg` y `dur` se ignoran aunque estén en el archivo.
8. **Código residual de videos 3D en `sw.js` e `index.html`:**
   Existe lógica para interceptar peticiones `Range` de archivos `.mp4` en `sw.js` y un `<video id="figVid">` con `vidOK = false` en `index.html`, aunque la carpeta `videos/` no forma parte del proyecto actual.

---

## Capítulo 3 · Investigación de aplicaciones similares

Para identificar qué hace excelentes a las aplicaciones líderes de intervalos y entrenamiento en casa, se analizaron seis referentes del mercado:

### 1. [Seconds Pro Interval Timer](https://apps.apple.com/us/app/seconds-pro-interval-timer/id363978811)
- **Qué la hace destacar:** Referente histórico en temporizadores HIIT/Tabata/Circuitos. Su pantalla usa codificación de color completa legible a distancia y muestra siempre el intervalo actual y el siguiente.
- **Mejores funciones:**
  - **Bloqueo de pantalla táctil (*Screen Lock*):** Un botón de candado evita que un toque accidental con sudor o al apoyar el teléfono pause o salte la serie.
  - **Encadenamiento de temporizadores (*Compound Timers*):** Permite unir calentamiento + circuito principal + enfriamiento como bloques distintos en una sola sesión.
  - **Avisos previos y bajada de música (*Audio Ducking*):** Anuncia el siguiente ejercicio unos segundos antes de terminar el actual para que el usuario se prepare sin mirar la pantalla.
  - **Compartir rutinas en un toque:** Exportar/importar una rutina individual para enviarla a un amigo.

### 2. [SmartWOD Timer](https://smartwod.app/)
- **Qué la hace destacar:** Temporizador minimalista enfocado en entrenamiento funcional y Cross Training con navegación en segundos.
- **Mejores funciones:**
  - **Modos de temporizador variados:** Además del clásico Tabata/Intervalos, incluye **AMRAP** (tantas rondas como puedas en X tiempo), **EMOM** (cada minuto en el minuto) y **For Time** (cronómetro ascendente con contador de rondas manual).
  - **Enfriamiento guiado según lo entrenado:** Al terminar, sugiere estiramientos específicos para los músculos trabajados en esa sesión.

### 3. [Tabata Timer: Interval Timer](https://play.google.com/store/apps/details?id=com.evgeniysharafan.tabatatimer&hl=es_419)
- **Qué la hace destacar:** Muy personalizable tanto para principiantes (1 clic para empezar) como para usuarios avanzados.
- **Mejores funciones:**
  - **Alertas configurables a mitad de intervalo y últimos segundos:** Pitidos distintos según la fase o metrónomo para mantener el ritmo de repeticiones.
  - **Notificación / progreso visible y funcionamiento limpio en segundo plano.**

### 4. [Hevy](https://www.hevyapp.com/)
- **Qué la hace destacar:** Una de las apps mejor valoradas para registrar fuerza, series, peso y repeticiones.
- **Mejores funciones:**
  - **Valores previos visibles al instante:** Al registrar una serie, muestra exactamente cuánto peso y cuántas repeticiones hiciste la última vez para intentar superarlo (*progressive overload*).
  - **Tipos de serie y esfuerzo (RPE):** Permite distinguir series de calentamiento, normales o al fallo, además de notas rápidas por ejercicio.
  - **Gráficas de progresión por ejercicio y volumen semanal:** Ver cómo sube tu mejor peso o volumen total a lo largo de las semanas.
  - **Sustitución rápida de ejercicio:** Cambiar un ejercicio en una sesión puntual sin dañar la plantilla original.

### 5. [Nike Training Club](https://www.forbes.com/health/weight-loss/best-fitness-apps/) y [Freeletics](https://getfitcraft.com/compare/best-no-equipment-workout-apps)
- **Qué las hacen destacar:** Bibliotecas guiadas sin equipamiento y progresión adaptativa.
- **Mejores funciones:**
  - **Filtros rápidos por grupo muscular, equipo y duración:** Encontrar o armar una sesión según lo que tienes disponible hoy.
  - **Progresión y feedback post-entreno:** Preguntar al final qué tan duro se sintió el entrenamiento para ajustar la dificultad percibida.

---

## Capítulo 4 · Lista consolidada de mejoras (Competencia + Visión propia)

A partir de los errores detectados y las mejores ideas viables dentro de una mini web PWA sin servidor, este es el plan de mejoras estructurado por prioridad:

### Fase 1 · Estabilidad y corrección de bugs (Base sólida)
- [x] **Pausa automática en modales:** Pausar el reloj al abrir `#logModal` o `#tipModal` (con opción de reanudar al cerrar) para no perder segundos de descanso.
- [x] **Fin de programa independiente del día de la semana:** Detectar la finalización del programa por sesiones/semanas completadas y no por `getDay() === 6`.
- [x] **Filtro inteligente en `#logBtn`:** Ocultar el registro de peso/reps en calentamiento, estiramientos y respiración; adaptar la UI cuando el ejercicio es de peso corporal (solo reps) frente a mancuernas (kg + reps).
- [x] **Persistencia de sesión activa:** Guardar el estado de `run` en `localStorage` durante la ejecución para ofrecer *"Reanudar entrenamiento"* si el navegador recarga la página.
- [x] **Unificar cálculo de duración y respaldo completo:** Incluir o aclarar `prep` de forma consistente y respaldar/restaurar todas las preferencias (`voice`, `sound`, `sex`, `warm`, `stretch`, `cfg`, `dur`).

### Fase 2 · Accesibilidad en casa, equipo personal y experiencia de entreno
- [x] **Rutinas semanales por defecto 100 % sin equipo (para casa):** Reemplazar en `defaults()` los ejercicios que exigen mancuernas, silla específica, rueda abdominal, cuerda o apretador por variantes de peso corporal (manteniendo la rutina de 30 min por defecto y otras duraciones a elegir), para que cualquier persona pueda entrenar al instante sin herramientas.
- [x] **Perfil de "Mi equipo en casa":** Permitir activar qué implementos tiene el usuario en casa (mancuernas/pesas con discos configurables —por ejemplo 2×2 kg, 2×3 kg, 2×5 kg—, silla/banco para abdominales, rueda abdominal, cuerda, barra de dominadas o apretador de manos) para desbloquear y adaptar las rutinas del día, los filtros del selector y los atajos de peso rápido al registrar series.
- [x] **Descanso recomendado al elegir ejercicios:** Mostrar explícitamente el tiempo de descanso recomendado (y su porqué según intensidad: fuerza, core, cardio o estiramiento) al seleccionar o añadir un ejercicio en el constructor de rutinas.
- [x] **Botón de candado en pantalla de entreno (inspirado en Seconds Pro):** Bloquear los controles táctiles durante el entrenamiento para evitar pausas o saltos accidentales al tocar el móvil con sudor.
- [x] **Aviso de voz anticipado (inspirado en Seconds Pro):** Anunciar el siguiente ejercicio 3–5 segundos antes de que acabe el descanso (además del conteo 3-2-1).
- [x] **Modos EMOM y AMRAP en la pestaña Rápido (inspirado en SmartWOD):** Añadir dos chips o submodos rápidos para entrenamientos *Every Minute On the Minute* y *As Many Rounds As Possible* con botón de "+1 ronda".
- [x] **Buscador en el selector de ejercicios:** Campo de búsqueda por texto en `#picker` para encontrar cualquiera de los 47+ ejercicios y filtrar por equipo disponible sin hacer scroll largo.
- [x] **Previsualización animada en el selector y en consejos:** Permitir ver la animación del muñeco en movimiento antes de añadir el ejercicio a una rutina.
- [x] **Sustitución rápida de ejercicio al vuelo (inspirado en Hevy):** Poder cambiar un ejercicio durante la rutina sin tener que salir al editor.

### Fase 3 · Evolución de datos, historial y arquitectura
- [x] **Historial detallado por sesión:** Guardar qué rutina se completó cada día (`names`, duración y PRs logrados) para mostrar un resumen al tocar cualquier día del calendario.
- [x] **Gráfica de progresión por ejercicio (inspirado en Hevy):** Al tocar un ejercicio en la sección de *Récords*, mostrar su historial de peso/reps y tendencia.
- [x] **Rutina del día agrupada por bloques (para 30 y 45 min):** En lugar de repetir ejercicios en bucle de 1 serie, agruparlos en 2–3 series por ejercicio con descansos coherentes.
- [x] **Editor de rutinas más claro:** Mostrar visualmente qué ejercicios pertenecen al calentamiento (`pre`) vs. rondas, y permitir alternar ese estado.
- [x] **Compartir rutina individual:** Botón para exportar/importar una sola rutina en JSON o enlace corto codificado en Base64.
- [x] **Modularización del código:** Separar `index.html` en `styles.css`, `data.js` y `app.js` (actualizando `sw.js`) para mantener el proyecto limpio y fácil de escalar.

---

## Capítulo 5 · Bitácora de cambios realizados

- **03/12/2026 — Auditoría inicial y creación de `bitácora.md` (antes `historia.md`):** Se analizó el código completo de la Beta (`index.html`, `figures.js`, `sw.js`, `manifest.webmanifest`, `README.md`), se documentaron 8 puntos de corrección, se investigaron aplicaciones referentes y se definió la hoja de ruta hacia la versión 1.0.
- **03/12/2026 — Ajuste de enfoque para público general ("para casa"):** Se incorporó al plan la separación entre rutinas por defecto 100 % sin equipamiento, un perfil configurable de "Mi equipo en casa" (incluyendo discos de pesas y silla/banco) y recomendaciones visibles de descanso al elegir ejercicios.
- **03/12/2026 — Fase 1 completada (`index.html`, `sw.js` v15):** Se implementó la pausa y reanudación automática al abrir `#tipModal` y `#logModal`, se corrigió la detección de fin de programa para no depender del sábado, se filtró `#logBtn` ocultándolo en calentamiento/estiramiento y ocultando el campo de peso en ejercicios de peso corporal, se añadió persistencia de sesión en curso (`loch-fit-pro-run-v1`) con barra de reanudación en `#setup`, se unificó el cálculo de `prep` en `#total` y se completó el respaldo/restauración JSON (v2) con todas las preferencias.
- **03/12/2026 — Fases 2 y 3 completadas (v1.0 modular · `styles.css`, `data.js`, `app.js`, `index.html`, `sw.js` v16):** Se modularizó el proyecto y se implementaron las rutinas por defecto 100 % sin equipo, el perfil "Mi equipo en casa" con discos configurables y atajos de peso, el descanso recomendado en el selector y editor, buscador y previsualización animada, candado táctil, aviso de voz anticipado, sustitución de ejercicio al vuelo, modos EMOM y AMRAP, historial detallado por día en el calendario, gráfica SVG de progresión en récords, bloques por series en la rutina del día, gestión visual de calentamiento (`pre`) en el editor y compartir rutinas por enlace `#r=` o JSON.
- **03/12/2026 — Sectorización de interfaz y botones dinámicos (`index.html`, `styles.css`, `app.js`, `sw.js` v17):** Se reorganizó la pantalla principal en 4 sectores claros con barra de navegación inferior fija (**Hoy**, **Timer**, **Rutinas** con subpestañas *Mis rutinas / Programas / Paquetes*, y **Progreso** integrando equipo en casa, calendario, estadísticas, récords y respaldo). Además, los interruptores de calentamiento y estiramiento en **Hoy** ahora indican `+ Añadir calentamiento` / `+ Añadir estiramiento` cuando están desactivados, y `✓ Calentamiento añadido · X min` / `✓ Estiramiento añadido · Y min` al activarse.
- **03/12/2026 — Portada con Hero, 3 tarjetas y configurador de Rutina rápida (`index.html`, `styles.css`, `data.js`, `app.js`, `sw.js` v18):** Se rediseñó la pantalla **Inicio** con un logo de cronómetro grande (*"Temporizador de ejercicios"*), pastilla de racha y 3 tarjetas principales (**Rutina rápida**, **Paquete de Calistenia** y **Paquete de Boxeo**). Al entrar en **Rutina rápida** (`#quick`), el usuario configura en 3 pasos su duración, su equipo en casa (ampliado a 14 artículos: mancuernas con discos, silla/banco, rueda abs, cuerda, barra, apretador, colchoneta, pesa rusa, bandas elásticas, cajón/step, chaleco con peso, banco inclinado, paralelas y balón medicinal) y los bloques de calentamiento/estiramiento con minutos visibles.
- **03/12/2026 — Planificador semanal Personalizado (`index.html`, `styles.css`, `app.js`, `sw.js` v19):** Se añadió la subpestaña **Personalizado** dentro de **Rutinas** con selector de lunes a domingo, asignación automática del descanso recomendado al elegir cada ejercicio, cálculo en vivo del tiempo total estimado por día, marcado de días de descanso, copia de rutinas entre días e inclusión en el respaldo JSON.
- **03/12/2026 — Modo por Repeticiones con ritmo guiado y Perfil Gratis/PRO (`index.html`, `styles.css`, `data.js`, `app.js`, `sw.js` v20):** En el editor y en **Personalizado**, cada ejercicio ahora puede configurarse **Por tiempo** o **Por repeticiones**. Al entrenar por repeticiones, la figura animada crece como guía principal con una curva de tempo que incluye ~1 s de pausa en el punto de esfuerzo, contador `rep/total` en el anillo y pitido rítmico por repetición. Se agregó además el botón de **Perfil** en la cabecera con datos locales (nombre, objetivo), selector de vista *Gratis / PRO* y comparativa de funciones.
- **04/12/2026 — Selector `Por tiempo / Por repeticiones` en Rutina rápida (`index.html`, `data.js`, `app.js`, `styles.css`, `sw.js` v21):** Se añadió el Paso 3 en **Rutina rápida** para elegir si toda la sesión se ejecuta por tiempo o por repeticiones guiadas, y se incluyó `#quick` en los ajustes de vista apaisada.
- **04/12/2026 — Velocidad de tempo y conteo por voz en Repeticiones (`index.html`, `styles.css`, `app.js`, `sw.js` v22):** Se añadió la selección de ritmo (**Lento**, **Normal**, **Rápido**) y un interruptor de **Conteo por voz (`1, 2, 3...`)** al entrenar por repeticiones.
- **04/12/2026 — Acceso directo en `Inicio` a `Personalizado` de hoy (`index.html`, `app.js`, `sw.js` v23):** Si el usuario tiene ejercicios configurados para el día actual en **Rutinas → Personalizado**, la portada muestra automáticamente una tarjeta directa con la duración y botón para iniciarla en un toque.
- **04/12/2026 — Animaciones propias para Pesa rusa y Bandas elásticas (`figures.js`, `data.js`, `sw.js` v24):** Se añadieron dos ejercicios animados nuevos al catálogo (`kbswing` *Swing con pesa rusa* con dibujo de kettlebell y `bandrow` *Remo con banda elástica* con anclaje y tensión elástica) integrados en **Rutina rápida**, el selector y consejos.
- **04/12/2026 — Reglas reales Gratis vs. PRO (`index.html`, `styles.css`, `app.js`, `sw.js` v25):** Se activaron candados y avisos interactivos en modo **Gratis** para las funciones PRO (45 min, equipo avanzado, modo por repeticiones, EMOM/AMRAP, Personalizado semanal, Programas de 4 semanas, >2 rutinas propias, gráficas PR, respaldo JSON, candado táctil y cambio al vuelo), con cambio inmediato desde el botón **Perfil y plan**.
- **04/12/2026 — Esfuerzo percibido (RPE), modo `For Time` y 3 animaciones nuevas (`figures.js`, `data.js`, `index.html`, `styles.css`, `app.js`, `sw.js` v26):** Se agregó el selector de esfuerzo post-entreno (*Fácil / Normal / Dura*) guardado en el historial del calendario, el modo **For Time** (cronómetro ascendente con contador de rondas) en **Timer**, y tres ejercicios animados propios para el equipo restante: `medballslam` (*Golpe con balón medicinal*), `stepup` (*Subidas al cajón*) y `lsit` (*L-Sit en paralelas*).
- **04/12/2026 — Correcciones de estabilidad y optimización SEO para Google (`index.html`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `styles.css`, `app.js`, `sw.js` v27):** Se añadieron meta etiquetas SEO, palabras clave en español, `canonical`, Open Graph, Twitter Cards, datos estructurados Schema.org (`WebApplication`), `robots.txt`, `sitemap.xml` y texto descriptivo visible en portada. Además, se bloqueó *Importar respaldo* en modo Gratis, se incluyeron `qkMode/tempo/repVoice` en el respaldo JSON, se corrigió el retorno a `#quick` al salir de Rutina rápida y se hizo responsivo `.prof-in`.
