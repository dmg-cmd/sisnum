# Investigación y Planificación: SisteNume — Aplicación Didáctica de Sistemas de Numeración

**Versión del documento:** `0.0.1`  
**Sistemas cubiertos:** Decimal (Base 10), Binario (Base 2), BCD (8421), Octal (Base 8) y Hexadecimal (Base 16).

---

## 1. Objetivo del Proyecto

Diseñar y construir una aplicación didáctica e interactiva orientada a estudiantes (secundaria, técnica, terciario o primeros años universitarios de informática/electrónica) que permita **comprender, visualizar y practicar** los sistemas de numeración **Decimal, Binario, BCD, Octal y Hexadecimal** mediante mecánicas de juego atractivas, progresivas y pedagógicamente sólidas.

---

## 2. Estado del Arte: Aplicaciones Didácticas y Comerciales Existentes

Tras investigar el ecosistema actual (web, Android, iOS, software libre y simuladores de electrónica), las herramientas existentes se dividen en cuatro grandes categorías:

| Aplicación / Herramienta | Plataforma | Sistemas que cubre | Mecánica principal | Fortalezas | Debilidades / Huecos |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cisco Binary Game** | Web (HTML5) | Decimal ↔ Binario | Arcade estilo Tetris: caen filas y hay que activar bits antes de que se llene la pantalla. | Excelente para memoria muscular y velocidad mental. | Solo cubre Binario-Decimal (8 bits). Sin Octal, Hex ni BCD. Se vuelve estresante para principiantes. |
| **Flippy Bit and the Attack of the Hexadecimals** | Web / iOS | Hexadecimal → Binario | Arcade de invasores espaciales: enemigos con valores Hex que se destruyen activando 8 interruptores binarios. | Muy entretenido; entrena la correspondencia de *nibbles* (4 bits = 1 dígito Hex). | Nació como broma: **cero tutorial**. Permite "hacer trampa" barriendo botones al azar sin entender el concepto. |
| **Binary Fun™: Number System Game** | Android / iOS | Binario ↔ Decimal, Octal, Hex | Cuadrículas lógicas (3×3 hasta 10×10) donde cada fila y columna suma un objetivo en la base elegida. | Mecánica de puzle muy original; cubre Octal y Hexadecimal. | Anuncios intrusivos, funciones avanzadas tras muro de pago (*paywall*) y falta de explicaciones paso a paso. |
| **Learn Binary – Hex Converter (Tapricot)** | iOS / Android | Binario, Decimal, Hex (y ops. bitwise) | Progresión bit a bit con bloques de *nibbles* coloreados que vinculan 4 bits con su dígito Hex. | Muy buena visualización cromática de bloques de 4 bits. | No incluye BCD ni Octal; enfoque más de entrenamiento individual que de aula. |
| **The Binary Game (App Store)** | iOS / iPadOS | Binario, Decimal, Hex | Playground interactivo + minijuegos con modo clásico y contrarreloj; desglose de pesos tras responder. | Muestra el desglose posicional después de cada respuesta. | Exclusivo de Apple; no incluye BCD ni Octal. |
| **Number System – Binary & Hex** | Android | Decimal, Binario, Octal, Hex | Híbrido de calculadora con pasos + cuestionario de opción múltiple (*quiz*). | Muestra el procedimiento matemático paso a paso. | Poco lúdico (formato examen tradicional); no trabaja BCD interactivo. |
| **Cokitos / Wordwall / Educaplay** | Web | Binario, Octal, Hex (actividades sueltas) | Descifrado de palabras, unir columnas y trivias creadas por docentes. | Accesibles para el aula en español. | Actividades aisladas y estáticas; no hay un simulador unificado ni progresión adaptativa. |
| **Logisim-Evolution / Tinkercad Circuits / Falstad** | Escritorio / Web | Lógica digital y **BCD** (vía circuitos) | Simulación de compuertas lógicas, contadores BCD y displays de 7 segmentos. | Únicas herramientas donde el **BCD** cobra sentido visual real. | Curva de aprendizaje alta (son simuladores de circuitos, no juegos didácticos de numeración). |

### Hallazgo clave del mercado: El gran ausente es el **BCD**
Prácticamente **ningún juego comercial** integra **BCD (Binary-Coded Decimal)** junto con Binario, Octal y Hexadecimal. Esto genera uno de los errores más frecuentes en los alumnos: confundir un número binario puro (ej. `12₁₀ = 1100₂`) con su codificación BCD (ej. `12₁₀ = 0001 0010 BCD`), o desconocer por qué los códigos del `1010` al `1111` son inválidos en BCD. Integrar BCD de forma lúdica y visual será un diferenciador clave de **SisteNume**.

---

## 3. Análisis de Reseñas y Quejas de Usuarios en Apps Comerciales

Se revisaron comentarios, reseñas de 1–2 estrellas en Google Play / App Store y discusiones de estudiantes en comunidades técnicas (Reddit: `r/ccna`, `r/CompTIA`, `r/networking`). Estas son las quejas recurrentes y cómo las convertiremos en requisitos de diseño para nuestra aplicación:

| # | Queja frecuente de usuarios | Apps donde ocurre | Solución a implementar en **SisteNume** |
| :--- | :--- | :--- | :--- |
| **1** | **"Te lanzan al juego sin tutorial ni reglas"**: Los principiantes no entienden qué deben tocar ni cómo se calcula. | *Flippy Bit*, *Binary Fun* | **Onboarding interactivo opcional** de 3 pasos al iniciar cada juego + botón siempre visible de *"¿Cómo funciona?"* con ejemplo animado. |
| **2** | **Temporizadores estresantes y saltos bruscos de dificultad**: Pasar de 3×3 a matrices enormes o no tener tiempo para pensar. | *Cisco Binary Game*, *Binary Fun* | Tres modos en cada juego: **Modo Zen (sin reloj)**, **Modo Práctica (con pistas y pasos)** y **Modo Arcade (contrarreloj con combos)**. Curva gradual: 4 bits → 6 bits → 8 bits → 12/16 bits. |
| **3** | **Ayudas fijas que no se pueden desactivar**: Algunos alumnos se quejan de que los pesos (`128, 64, 32...`) siempre están visibles y les impide memorizar; otros los necesitan al inicio. | *Binary Game* y entrenadores varios | **Selector de Andamiaje (Ayudas Visuales)** en 3 niveles: *Completo* (pesos + colores de agrupación), *Parcial* (solo agrupación) y *Experto* (sin ayudas, con bonificación de puntos). |
| **4** | **Falta de explicación tras el error ("solo dice incorrecto")**: No enseña el método, fomenta adivinar o "barrer botones". | *Flippy Bit*, *Binary Fun* | **Feedback pedagógico inmediato**: al fallar (o al pulsar *"Ver paso a paso"*), se despliega la solución explicada (suma de pesos, divisiones sucesivas, bloques de 3 bits para Octal, bloques de 4 bits para Hex o dígito a dígito para BCD). |
| **5** | **Dirección inconsistente de bits e interfaz confusa / bajo contraste**: En algunos niveles los bits cambian de sentido o el texto es ilegible en pantallas chicas. | *Binary Fun*, versiones web antiguas | Convención estricta e invariable (**MSB a la izquierda, LSB a la derecha**), tipografía monoespaciada grande, alto contraste, modo claro/oscuro y diseño accesible para daltonismo (bordes/etiquetas además de color). |
| **6** | **Anuncios intrusivos y muros de pago (*paywalls*)**: Interrumpen el cálculo mental o bloquean Octal y Hexadecimal. | Apps freemium de tiendas móviles | **100% gratuito, sin anuncios y sin bloqueos**. Todos los sistemas (incluido BCD) disponibles desde el inicio. |
| **7** | **Errores de teclado / validación pobre**: Escribir un `8` en Octal o un `2` en Binario sin guía o que la app falle. | Conversores básicos | **Teclado virtual adaptativo por base** (habilita solo los símbolos válidos del sistema destino) + validación educativa que explica *por qué* un dígito no pertenece a esa base. |
| **8** | **Falta de foco en uso áulico / offline**: En muchas escuelas no hay buena conexión a internet o los celulares tienen restricciones. | Apps web dependientes de servidor | Arquitectura **Web App / PWA offline-first**: funciona en cualquier navegador (PC, notebook, tablet, celular) incluso sin internet una vez cargada. |

---

## 4. Alternativas Tecnológicas para Construir la Aplicación

| Alternativa | Ventajas | Desventajas | Recomendación |
| :--- | :--- | :--- | :--- |
| **A. Aplicación Web Progresiva (PWA) — HTML5 / CSS3 / JavaScript (o Vite + React/TypeScript)** | Funciona en Windows, Linux, Android e iOS sin instalar nada; se puede empaquetar como app instalable offline; ideal para aulas y proyección en pizarra. | Requiere navegador moderno (disponible en el 99% de los dispositivos). | **Opción recomendada (Principal)** |
| **B. Aplicación Web Estática Pura (HTML + CSS + JS Vanilla sin build)** | Se abre haciendo doble clic en `index.html`, cero dependencias, facilísima de distribuir en un pendrive escolar. | Más verbosa de mantener si crecen muchos minijuegos complejos. | Excelente si se busca máxima portabilidad sin compilación. |
| **C. App Móvil Nativa / Flutter / React Native** | Rendimiento nativo y publicación en Play Store / App Store. | Requiere compilar por plataforma, cuentas de desarrollador y excluye fácilmente a PCs de laboratorio escolar. | Solo recomendable en una etapa posterior si se desea publicar en tiendas. |
| **D. Motor de Juegos (Godot / Phaser)** | Animaciones, partículas y física de videojuego muy fluidas. | Más pesado para formularios, explicaciones paso a paso y accesibilidad de texto/teclado. | Útil solo si el enfoque fuera 100% arcade y poco laboratorio. |

---

## 5. Propuesta de Juegos y Mecánicas entre Sistemas

Para cubrir los cinco sistemas (**Decimal, Binario, BCD, Octal y Hexadecimal**) de forma progresiva y evitar la monotonía, se proponen **1 Laboratorio Interactivo** y **7 Minijuegos** con distintas mecánicas pedagógicas:

### Módulo Base (No competitivo): "Laboratorio de Sistemas" (Sandbox Vivo)
Antes de jugar, el alumno puede experimentar libremente:
- Activa/desactiva interruptores de bits (`0`/`1`) o escribe un número en cualquiera de las 5 bases y ve **en tiempo real** su representación en Decimal, Binario, Octal, Hexadecimal y BCD.
- **Visualizador de agrupaciones:** resalta automáticamente los bits de a **3** (para mostrar cómo nace el Octal) o de a **4** (para mostrar el Hexadecimal).
- **Comparador Binario vs. BCD:** muestra lado a lado los bits necesarios en Binario puro frente a los *nibbles* BCD, conectados a **displays virtuales de 7 segmentos**.

---

### Catálogo de Juegos Propuestos

#### Juego 1: "Cascada de Bits" *(Arcade de Conversión)*
- **Inspiración mejorada:** *Cisco Binary Game*, ampliado a todas las bases y con Modo Zen.
- **Sistemas:** Decimal ↔ Binario | Hex ↔ Binario | Octal ↔ Binario | Decimal ↔ BCD.
- **Mecánica:** Aparecen bloques con un número objetivo (ej. `2A₁₆` o `45₁₀ en BCD`). El alumno enciende los interruptores binarios (o teclea el valor) para limpiar la fila antes de que se acumulen.
- **Valor didáctico:** Desarrolla agilidad mental y memoria muscular de potencias de 2 y *nibbles*.

#### Juego 2: "Empaquetador de Bits" *(Atajos Directos Binario ↔ Octal ↔ Hex)*
- **Sistemas:** Binario ↔ Octal | Binario ↔ Hexadecimal | Octal ↔ Hexadecimal (usando Binario como puente).
- **Mecánica:** Se presenta una cadena binaria larga (ej. `10110110₂`). El alumno debe **cortarla/agruparla visualmente** de derecha a izquierda en paquetes de 3 bits (Octal) o de 4 bits (Hex), completar ceros a la izquierda si faltan, y asignar el dígito de cada paquete.
- **Valor didáctico:** Enseña el **atajo profesional** sin tener que convertir todo a decimal y volver a dividir.

#### Juego 3: "Relojero BCD" *(Especializado en BCD 8421 y Displays 7 Segmentos)*
- **Sistemas:** Decimal ↔ BCD (8421).
- **Mecánica:** Un tablero con 2 o 3 displays de 7 segmentos (como un reloj digital o marcador deportivo) pide mostrar un número decimal (ej. `79`). El alumno manipula los bloques independientes de 4 bits (`8-4-2-1`) para cada dígito.
- **Mecánica especial ("Alerta de Cortocircuito"):** Si el alumno forma un valor entre `1010` (10) y `1111` (15), el display parpadea en rojo mostrando `ERR` y explica por qué ese código es **inválido en BCD**.
- **Valor didáctico:** Fija de forma inolvidable la diferencia entre Binario puro y BCD.

#### Juego 4: "El Impostor Numérico" *(Detección de Equivalencias y Errores Típicos)*
- **Sistemas:** Todos combinados (Decimal, Binario, BCD, Octal, Hexadecimal).
- **Mecánica:** Aparecen 4 tarjetas en pantalla representando números en distintas bases. Tres representan exactamente el mismo valor y **una es la impostora** (o contiene un dígito ilegal).
  - *Ejemplo:* `14₁₀` | `1110₂` | `0xE` | `0001 0100 (BCD)` → ¿Son todos iguales? ¡Sí! Ahora cambiemos una por `14₈` (que vale `12₁₀`) o `1100₂` (`12₁₀`) → el alumno debe atrapar al impostor.
  - *Trampa clásica:* Comparar `15₁₀`, `1111₂` (Binario puro) y `1111` etiquetado como BCD (inválido).
- **Valor didáctico:** Ataca directamente las confusiones conceptuales entre bases y fomenta el pensamiento crítico.

#### Juego 5: "Matriz Lógica" *(Puzle de Filas y Columnas)*
- **Inspiración mejorada:** *Binary Fun*, con dirección fija MSB→LSB, tutorial y sin anuncios.
- **Sistemas:** Binario ↔ Decimal, Octal o Hexadecimal.
- **Mecánica:** Una cuadrícula (desde 3×3 hasta 6×6) de interruptores `0`/`1`. Al final de cada fila y debajo de cada columna figura el número objetivo en la base seleccionada. El alumno debe encender los bits exactos para que todas las filas y columnas cuadren simultáneamente.
- **Valor didáctico:** Combina deducción lógica con práctica intensiva de conversión.

#### Juego 6: "Estudio de Color Hex" *(Aplicación Real de Hexadecimal y Binario)*
- **Sistemas:** Hexadecimal ↔ Decimal ↔ Binario (aplicado a RGB).
- **Mecánica:** Se muestra un color objetivo o una mezcla de 3 canales (`#RRGGBB`). El alumno ajusta los pares hexadecimales (o sus 8 bits por canal) para igualar el color o identificar qué código Hex corresponde al color mostrado.
- **Valor didáctico:** Conecta el sistema hexadecimal con algo cotidiano y tangible (diseño web, gráficos, LEDs RGB).

#### Juego 7: "Desafío Campaña / Duelo Mixto" *(Evaluación Gamificada)*
- **Sistemas:** Progresión completa en 5 mundos temáticos.
- **Mecánica:** Recorrido estructurado con medallas y 3 estrellas por nivel:
  1. *Mundo 1:* Fundamentos de Binario y Decimal (4 a 8 bits).
  2. *Mundo 2:* El Mundo Octal (agrupación de 3 bits).
  3. *Mundo 3:* Dominio Hexadecimal (agrupación de 4 bits y letras A–F).
  4. *Mundo 4:* Código BCD (8421, 7 segmentos y estados inválidos).
  5. *Mundo 5:* Gran Torneo Mixto (conversiones cruzadas entre las 5 bases).

---

## 6. Planificación de Desarrollo (Hoja de Ruta Sugerida)

Para construir el proyecto de manera ordenada, incremental y verificable, se propone dividirlo en **4 Fases**:

### Fase 1 — Motor de Conversión y Laboratorio Interactivo (MVP Base)
- Motor matemático central con soporte exacto para Decimal, Binario, BCD (8421), Octal y Hexadecimal, incluyendo **generador automático de explicaciones paso a paso** y detector de errores pedagógicos (dígitos fuera de base, códigos BCD inválidos).
- Interfaz principal responsiva (tema claro/oscuro, alto contraste, accesibilidad).
- **Laboratorio Interactivo** con interruptores de bits, agrupadores visuales de 3 y 4 bits, y **display de 7 segmentos** para BCD.

### Fase 2 — Primeros 3 Juegos Clave (Núcleo Lúdico)
- **Cascada de Bits** (con Modo Zen, Práctica y Arcade + selector de ayudas visuales).
- **Relojero BCD** (con validación de estados prohibidos `1010`–`1111`).
- **El Impostor Numérico** (conversiones cruzadas entre los 5 sistemas).
- Sistema de puntuación, rachas, progreso guardado localmente (`localStorage`) y tutorial interactivo breve.

### Fase 3 — Juegos Avanzados y Modo Campaña
- **Empaquetador de Bits** (atajo visual Binario ↔ Octal ↔ Hex).
- **Matriz Lógica** (cuadrículas progresivas 3×3 a 6×6).
- **Estudio de Color Hex** (aplicación RGB).
- **Modo Campaña** con los 5 mundos y medallas.

### Fase 4 — Funciones para el Aula y Empaquetado Offline (PWA)
- **Modo Docente / Aula:** Generador de desafíos por código/enlace (ej. "solo Octal y BCD, 10 preguntas, sin ayudas") y resumen exportable de desempeño del alumno (aciertos por sistema y errores más frecuentes).
- Conversión a **PWA (Progressive Web App)** instalable y 100% funcional sin conexión a internet.

---

## 7. Decisiones Pendientes antes de Programar

Antes de iniciar la implementación de la Fase 1, conviene definir:
1. **Público objetivo principal:** ¿Alumnos de escuela secundaria/técnica, universitarios iniciales o adaptable a ambos?
2. **Tecnología preferida:** ¿Web App moderna con **Vite + React + TypeScript** (ideal para crecer con muchos juegos) o **HTML + CSS + JS puro** (cero instalación, abrir directo en el navegador)?
3. **Alcance del primer prototipo (MVP):** ¿Empezamos por el **Laboratorio + 3 primeros juegos** (Cascada de Bits, Relojero BCD, El Impostor Numérico) o prefieres priorizar otra combinación?
