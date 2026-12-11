# Manual de Uso de SisteNume (Alumno y Docente)

**Versión de referencia:** `0.2.6`

Guía práctica y detallada para aprovechar **SisteNume** tanto en el estudio individual del alumno como en la enseñanza presencial con proyector (**Modo Pizarrón**) y competencias en vivo por Wi-Fi (**Aula LAN**).

---

## Índice

1. [Formas de acceso y ejecución](#1-formas-de-acceso-y-ejecución)
2. [Manual del Alumno](#2-manual-del-alumno)
   - [2.1 Primer ingreso: Tutorial Inicial y Diagnóstico](#21-primer-ingreso-tutorial-inicial-y-diagnóstico)
   - [2.2 Barra superior y controles de aprendizaje](#22-barra-superior-y-controles-de-aprendizaje)
   - [2.3 Laboratorio Interactivo (5 sistemas y 7 segmentos)](#23-laboratorio-interactivo-5-sistemas-y-7-segmentos)
   - [2.4 Simulador de Resta por Complemento a 1 y a 2 con Flags del Microprocesador](#24-simulador-de-resta-por-complemento-a-1-y-a-2-con-flags-del-microprocesador)
   - [2.5 Conversor e Inspector IEEE-754 (32 bits)](#25-conversor-e-inspector-ieee-754-32-bits)
   - [2.6 Los 11 Minijuegos y sus 3 modos](#26-los-11-minijuegos-y-sus-3-modos)
   - [2.7 Cómo participar en Aula LAN desde el celular](#27-cómo-participar-en-aula-lan-desde-el-celular)
3. [Manual del Docente (Pizarrón, Proyección y Juegos en Clase)](#3-manual-del-docente-pizarrón-proyección-y-juegos-en-clase)
   - [3.1 Posibilidades del Modo Pizarrón](#31-posibilidades-del-modo-pizarrón)
   - [3.2 Presentación Visual IEEE-754 en Pantalla Completa](#32-presentación-visual-ieee-754-en-pantalla-completa)
   - [3.3 Cómo explicar Complemento a 1/2 y Flags en vivo](#33-cómo-explicar-complemento-a-12-y-flags-en-vivo)
   - [3.4 Dinámicas con los 11 juegos en clase](#34-dinámicas-con-los-11-juegos-en-clase)
   - [3.5 Modo Aula LAN paso a paso (Wi-Fi + Código QR + Excel)](#35-modo-aula-lan-paso-a-paso-wi-fi--código-qr--excel)
   - [3.6 Resolución rápida de problemas en el aula](#36-resolución-rápida-de-problemas-en-el-aula)

---

## 1. Formas de acceso y ejecución

| Modalidad | Quién la usa | Cómo abrirla | Ventajas |
| :--- | :--- | :--- | :--- |
| **Web en línea (GitHub Pages)** | Alumnos (celular, tablet o PC) | Abrir [https://dmg-cmd.github.io/sisnum/](https://dmg-cmd.github.io/sisnum/) | Sin descargas ni instalación; funciona desde cualquier navegador moderno. |
| **Archivo local (`index.html`)** | Alumnos o docentes sin internet | Descargar el repositorio y abrir `index.html` con doble clic | 100% offline en Windows, Linux, macOS, Android o iOS. |
| **Ejecutable Windows (`SisteNume.exe`)** | Docentes en laboratorio / aula con proyector | Descargar `SisteNume.exe` desde [GitHub Releases](https://github.com/dmg-cmd/sisnum/releases/latest) y ejecutarlo | Todo en un solo archivo portable (pendrive); abre ventana limpia maximizada e incluye el **servidor Wi-Fi LAN con QR y exportación a Excel**. |

---

## 2. Manual del Alumno

### 2.1 Primer ingreso: Tutorial Inicial y Diagnóstico

1. **Tutorial Inicial de los 5 Sistemas:** al abrir SisteNume por primera vez puedes recorrer pestaña por pestaña (**Decimal, Binario, BCD 8421, Octal y Hexadecimal**) para repasar símbolos válidos, reglas y errores frecuentes.
   - Si ya conoces la teoría, pulsa **`Saltar tutorial →`**. Puedes volver a abrirlo en cualquier momento desde **Inicio** o desde **Mini-Guía**.
2. **Prueba dinámica de nivelación (5 preguntas):** ajusta automáticamente la cantidad de bits (`4` u `8`), la cantidad de dígitos BCD y el nivel de ayudas (`Inicial`, `Intermedio` o `Avanzado`).
   - Puedes repetir el diagnóstico cuando quieras desde el enlace **`Cambiar nivel / Repetir nivelación`** en el pie de página.

### 2.2 Barra superior y controles de aprendizaje

- **`Nivel` y `★ Puntos`:** muestran tu nivel actual y los puntos acumulados en ejercicios y minijuegos.
- **`Ayudas: Completo / Parcial / Experto`:** haz clic para cambiar el andamiaje en vivo:
  - **Completo:** muestra pesos binarios (`128 · 64 · ... · 1`) y referencias decimales de apoyo.
  - **Parcial:** oculta algunos pesos para empezar a practicar cálculo mental.
  - **Experto:** oculta ayudas decimales y pesos para simular condiciones de examen.
- **`☀ / ☾`:** alterna entre tema oscuro y tema claro de alto contraste.

### 2.3 Laboratorio Interactivo (5 sistemas y 7 segmentos)

En la pestaña **Laboratorio**:
- **Selector de bits (`4 bits` o `8 bits`):** cambia el ancho del registro con el que trabajas (`0–15` o `0–255`).
- **Interruptores `MSB → LSB`:** toca cada bit (`0` ↔ `1`) para construir números manualmente y ver la suma de pesos en vivo.
- **Cajas editables de los 5 sistemas:** escribe en **Decimal, Binario, Octal, Hexadecimal o BCD (8421)** y presiona `Enter`. Si ingresas un carácter inválido (por ejemplo un `8` en Octal o `1010` en BCD), la **validación educativa** te explicará exactamente por qué no pertenece a esa base.
- **Atajos de agrupación y displays de 7 segmentos:** observa cómo el Binario se agrupa de a **3 bits** para Octal y de a **4 bits** para Hexadecimal, y compáralo con el **BCD** en displays virtuales de 7 segmentos.

### 2.4 Simulador de Resta por Complemento a 1 y a 2 con Flags del Microprocesador

Dentro de la parte inferior del **Laboratorio** cuentas con el simulador paso a paso de resta `A − B`:

1. **Elige método:** **Complemento a 1 (C1)** o **Complemento a 2 (C2)**.
2. **Ingresa `A` y `B`:** usa los botones `−`/`+`, escribe directo o elige un **caso rápido** (`Positivo 11 − 6`, `Negativo 5 − 9`, `Iguales 7 − 7`, `Overflow` o `Usar valor actual`).
3. **Edita los Flags del Microprocesador (`ANTES`) para simular el estado previo de la CPU:**
   - Haz clic sobre cualquiera de los 6 flags (**`CF`**, **`ZF`**, **`SF`**, **`OF`**, **`AF`**, **`PF`**) para cambiarlo entre `0` y `1`, o usa **`Todos 0`**, **`Todos 1`** e **`Invertir`**.
   - **Instrucción `SUB (A − B)` vs. `SBB (A − B − CF)` / `SBC`:**
     - En **`SUB`**, la resta ignora el préstamo entrante; los flags iniciales te sirven para comparar qué bits cambiaron (`0 → 1 Se activó`, `1 → 0 Se limpió`, `Sin cambio`).
     - En **`SBB` / `SBC`**, el flag **`CF` editado entra activamente en la operación** como préstamo/carry inicial, modificando la suma binaria (`A + C1(B)` en C2 o ajuste `−1` en C1), el resultado y los flags finales.
   - **Convención de Carry (`x86 / 8085` vs. `ARM / ALU`):**
     - **x86 / 8085 (`CF = Borrow`):** `CF = 1` cuando hay préstamo (`A < B` sin signo, es decir `¬Cout`).
     - **ARM / ALU (`C = Cout`):** `C = 1` cuando no hubo préstamo (`Cout = 1` directo del sumador).
   - **Encadenar restas (`Copiar resultado → Inicial`):** copia los flags que dejó la resta actual al registro inicial para simular la parte alta de una resta multi-byte.
4. **Lee los 5 pasos:**
   - **Paso 1 y 2:** representación de `A`, `B`, `C1(B)` y `C2(B)` (resaltando los bits invertidos y el atajo del primer `1`).
   - **Paso 3:** grilla alineada de suma con todos los acarreos (`Carry ↑`) y los acarreos críticos del MSB (`cₙ` y `cₙ₋₁`).
   - **Paso 4:** interpretación del carry final (acarreo circular o `−0` en C1; descarte o segundo complemento en C2).
   - **Paso 5:** los 6 flags **`DESPUÉS`** de la resta con su explicación individual y la doble lectura **Sin signo (`CF`) vs. Con signo (`SF` y `OF`)**.

### 2.5 Conversor e Inspector IEEE-754 (32 bits)

En la pestaña **IEEE-754**:
- Activa o apaga cualquiera de los **32 bits** (`1` de Signo + `8` de Exponente con sesgo 127 + `23` de Mantisa).
- Escribe en **Decimal, Binario o Hexadecimal**, o usa los botones **`±1` Exponente** y **`±1 ULP` Mantisa** para ver cómo cambia la precisión.
- Compara el **valor ingresado** vs. el **valor realmente almacenado** y observa el **error de conversión** (por ejemplo, con `0.1`).
- Puedes cargar los **Ejemplos de clase** en 1 clic o abrir la **Presentación Visual de Clase (8 láminas)**.

### 2.6 Los 11 Minijuegos y sus 3 modos

Todos los juegos tienen **onboarding de 3 pasos** la primera vez y el botón **`❓ ¿Cómo funciona?`** (que pausa el reloj en Arcade):

- **Modo Zen:** sin reloj, ideal para aprender tranquilo.
- **Modo Práctica:** con pistas paso a paso y explicaciones detalladas.
- **Modo Arcade:** contrarreloj con bonificaciones por racha y récords guardados.

| N.º | Minijuego | Qué practicas |
| :---: | :--- | :--- |
| **1** | **Cascada de Bits** | Convertir de Decimal, Octal o Hexadecimal a Binario tocando bits. |
| **2** | **Relojero BCD** | Armar dígitos en BCD (8421) evitando códigos prohibidos `1010–1111`. Los displays se encienden recién al probar. |
| **3** | **El Impostor Numérico** | Detectar la tarjeta falsa o con símbolo ilegal entre los 5 sistemas. |
| **4** | **Empaquetador de Bits** | Atajo directo de derecha a izquierda: Binario → Octal (3 bits) y Hex (4 bits). |
| **5** | **Matriz Lógica** | Puzle de cuadrícula binaria (`3×3` a `5×5`) cumpliendo sumas de filas y columnas en distintas bases. |
| **6** | **Estudio de Color Hex** | Mezcla `#RRGGBB` por canales e incluye **Práctica de Aproximación** para entrenar antes de Aula LAN. |
| **7** | **Desafío Campaña** | 5 mundos temáticos progresivos con medallas y hasta `15 ★`. |
| **8** | **Sumador de Bits** | Suma binaria columna por columna con fila de borrador para el acarreo (*carry*). |
| **9** | **Descifrador ASCII / Hex** | Traducir bytes en Hexadecimal o Binario de 8 bits a texto `A–Z`. |
| **10** | **Restador por Complemento** | Convertir `B` a `C1(B)` o `C2(B)`, sumar con acarreos, interpretar carry final y revisar los flags resultantes. |
| **11** | **Desafío IEEE-754** | Codificar números reales en 32 bits (Signo, Exponente sesgo 127, Mantisa) y casos especiales (`±0`, `±∞`, `NaN`). |

### 2.7 Cómo participar en Aula LAN desde el celular

1. Conecta tu celular o tablet a la **misma red Wi-Fi** que la computadora del docente.
2. Escanea con la cámara el **Código QR** que proyecta el docente en el pizarrón.
3. El navegador abrirá SisteNume directo en **modo alumno**:
   - **Si la sesión es Anónima:** escribe un apodo o alias y entra en un toque.
   - **Si la sesión es Examen con Nota:** elige tu nombre de la lista oficial del curso y verifica el código/confirmación si corresponde.
4. Responde las preguntas (o ajusta el color RGB en **Color Hex por Aproximación**) y mira el avance en el pizarrón.

---

## 3. Manual del Docente (Pizarrón, Proyección y Juegos en Clase)

### 3.1 Posibilidades del Modo Pizarrón

El **Modo Pizarrón** adapta toda la interfaz de SisteNume para verse con claridad desde el fondo del aula en cañones, proyectores o pantallas interactivas:

- **Cómo activarlo:**
  - Desde la aplicación: botón **`🖥 Pizarrón`** en la barra superior (activa pantalla completa automática; pulsa **`✕ Salir Pizarrón`** o `Esc` para salir).
  - Desde acceso directo de Windows: `SisteNume.exe --pizarron` (inicia directamente en Modo Pizarrón).
  - Desde navegador web: agregando `?pizarron=1` a la URL.
- **Qué cambia visualmente:**
  - Amplía tipografías, números objetivo, botones de bits (`MSB → LSB`), tiras de complemento, celdas de suma y los valores de flags (`CF`..`PF`) para lectura a distancia.
  - Mantiene las consignas y controles limpios sin ruido visual.
- **Combinación con controles docentes en vivo:**
  - **Tema Claro (`☀`) vs. Tema Oscuro (`☾`):** usa **Tema Claro** en aulas muy iluminadas o con pizarra blanca; usa **Tema Oscuro** en salas con luces bajas para evitar encandilamiento.
  - **Ayudas (`Completo` → `Parcial` → `Experto`):** explica primero con **`Completo`** (pesos visibles) y luego cambia a **`Experto`** con un clic para preguntar al curso sin pistas en pantalla.

### 3.2 Presentación Visual IEEE-754 en Pantalla Completa

Dentro de la pestaña **IEEE-754**, el botón **`📘 Presentación Visual de Clase`** abre un deck de **8 láminas vectoriales SVG** basado en `docs/NORMA_IEEE_754_1.pptx` (*Sistemas Digitales · Clase N.º 6*):

- Pulsa **`🖥 Modo Proyección`** para pasar la presentación a **pantalla completa (`100vw × 100vh`)** con tipografía escalada y selector propio de tema (`☀ / ☾`).
- **Atajos de teclado para avanzar sin mouse:** `→` / `AvPág` (siguiente lámina), `←` / `RePág` (lámina anterior) y `Esc` (salir de proyección).
- **Láminas interactivas clave:**
  - En la **lámina 6**, haz clic en cualquiera de los 3 ejemplos de clase (Normalizado N.º 1, N.º 2 `−23040` y Subnormal) para **cargarlo en 1 clic en el conversor** y manipular sus bits en vivo.
  - En la **lámina 8**, utiliza el botón **`Mostrar / Ocultar solución`** para que los alumnos resuelvan primero `−0.21875` y `347.625` en la carpeta antes de revelar el resultado.

### 3.3 Cómo explicar Complemento a 1/2 y Flags en vivo

Con el **Modo Pizarrón** activo dentro de **Laboratorio → Simulador de Resta Binaria**, se recomienda esta secuencia progresiva de clase (en `4 bits` primero y luego en `8 bits`):

1. **Resta positiva (`11 − 6`):** muestra la diferencia entre **C1** (acarreo circular sumando `+1`) y **C2** (descarte directo del carry). Aprovecha el Paso 5 para señalar por qué **`OF = 1` en 4 bits con signo** aunque `11 − 6 = +5` sin signo sea exacto (`11₁₀ = 1011₂` es `−5` con signo, y `−5 − 6 = −11` desborda el rango `−8..+7`).
2. **Resta negativa (`5 − 9`):** muestra `Carry = 0` (`CF = 1` en x86 = hubo préstamo), `SF = 1` (bit de signo encendido) y `OF = 0` (`+5 − (−7)` no, `+5 − (+9)` con signo o `5 − 9` en 4 bits: `b = 1001₂ = −7`, observa cómo cambia la lectura con signo vs. sin signo).
3. **Caso igual (`7 − 7`):** compara el famoso **`−0` (`1111₂`) de C1** con `ZF = 0` físico frente al **cero único (`0000₂`) de C2** con `ZF = 1`.
4. **Overflow con signo (botón `Overflow`):** en 4 bits carga `7 − 15` (o `120 − 240` en 8 bits) para mostrar la regla **`OF = cₙ ⊕ cₙ₋₁`** en el Paso 3 y Paso 5.
5. **Simulación con Flags Editables (`SBB` / `SBC`):**
   - Activa `CF = 1` en el registro `ANTES`, cambia la instrucción a **`SBB (A − B − CF)`** y muestra cómo la ALU de C2 usa `C1(B)` en vez de `C2(B)` porque resta 1 adicional.
   - Usa **`Copiar resultado → Inicial`** para encadenar la resta del byte bajo con la del byte alto en una operación de 16 bits.

### 3.4 Dinámicas con los 11 juegos en clase

Puedes usar los juegos de **dos maneras**: **proyectados en el pizarrón** (sin necesidad de red) o **individualmente en dispositivos de alumnos**.

| Tema de la clase | Juego sugerido | Dinámica recomendada con el curso |
| :--- | :--- | :--- |
| Binario y potencias de 2 | **1. Cascada de Bits** | Proyectado en **Modo Zen/Práctica**: un alumno pasa a activar los bits o dicta la respuesta desde el banco. |
| BCD vs. Binario / Displays | **2. Relojero BCD** | Desafío por equipos: ¿qué equipo detecta antes cuándo un patrón es ilegal (`1010–1111`) antes de encender el display? |
| Conversión rápida y errores | **3. El Impostor Numérico** | Votación a mano alzada en el pizarrón (tarjetas 1 a 4) en **Modo Pizarrón** con `Ayudas: Experto`. |
| Atajos Binario ↔ Octal / Hex | **4. Empaquetador de Bits** | Práctica guiada mostrando los bloques de 3 y 4 bits de derecha a izquierda. |
| Lógica posicional combinada | **5. Matriz Lógica** | Trabajo en parejas en celular/PC: gana quien complete la matriz `4×4` en menos intentos (no revela aciertos hasta verificar). |
| RGB y Hexadecimal | **6. Estudio de Color Hex** | Entrenamiento previo en **Práctica de Aproximación** antes de lanzar la competencia grupal en Aula LAN. |
| Repaso integrador | **7. Desafío Campaña** | Tarea o cierre de unidad: completar los 5 mundos (`15 ★`). |
| Suma binaria y acarreos | **8. Sumador de Bits** | Proyectar en Modo Práctica haciendo que la clase dicte primero la fila `Carry ↑` y luego la suma. |
| Codificación de caracteres | **9. Descifrador ASCII / Hex** | Competencia de 5 minutos en **Modo Arcade** para descifrar palabras secretas. |
| Complemento a 1 y a 2 | **10. Restador por Complemento** | Selector en `Solo C1` o `Solo C2` según el tema del día; al finalizar muestra también los flags CPU resultantes. |
| Punto flotante 32 bits | **11. Desafío IEEE-754** | Nivel Inicial/Intermedio para normalizados; Nivel Avanzado para casos especiales (`±∞`, `NaN`). |

### 3.5 Modo Aula LAN paso a paso (Wi-Fi + Código QR + Excel)

El **Modo Aula LAN** funciona únicamente ejecutando **`SisteNume.exe`** en la PC del docente (incluye su propio servidor HTTP local sin requerir internet ni permisos de administrador):

1. **Preparar listas de alumnos (opcional, para Modo Examen):**
   - Coloca la planilla del curso en formato **`.xlsx` (Excel moderno)**, **`.csv`** o **`.txt`** dentro de la carpeta `lista_alumnos/` (junto a `SisteNume.exe`), o cárgala desde pantalla con **`📂 Cargar Excel (.xlsx / .csv / .txt)`**.
   - SisteNume **nunca modifica** los archivos originales.
2. **Abrir el Panel Docente:**
   - Ejecuta `SisteNume.exe` y ve a la pestaña **`Aula LAN`**.
   - Verifica el **Selector de Red / IP:** SisteNume prioriza automáticamente Wi-Fi y Ethernet físicos y marca adaptadores virtuales (VirtualBox, WSL, VMware). Si tu PC tiene varias placas, elige la IP de la red Wi-Fi donde están conectados los alumnos.
3. **Proyectar el Código QR HD:**
   - Haz clic sobre el QR para abrirlo en **QR Pantalla Completa (HD)** (alto contraste negro sobre blanco puro, apto incluso para cámaras antiguas).
   - Si el router del aula tiene aislamiento de clientes (*AP Isolation*), conecta la notebook y los teléfonos al hotspot del docente o a la misma subred LAN.
4. **Elegir modalidad de participación y tema:**
   - **Participación:** **Modo Anónimo** (repaso rápido con alias) o **Modo Examen con Nota** (registro contra la planilla del curso).
   - **Tema de preguntas:** Binario, Octal, Hexadecimal, BCD, Mixto, o la modalidad especial **`🎨 Color Hex por Aproximación (Escala)`**:
     - El docente proyecta el color incógnita (`#??????`) en el pizarrón.
     - Cada alumno ajusta los deslizadores R, G y B en su celular.
     - Al revelar, el pizarrón muestra la **escala ordenada por cercanía (`0%–100%`)**, puntaje proporcional y podio (`🥇 +50 · 🥈 +30 · 🥉 +15`).
5. **Seguimiento y exportación automática a Excel:**
   - Durante y después de la partida revisa el **Termómetro del Grupo por Sistema** para detectar qué tema reforzar al instante.
   - Al terminar, los resultados se guardan automáticamente en `estadisticas/SisteNume_Estadisticas.xls` (compatible con Microsoft Excel y Google Sheets) con **3 hojas**: `Evaluaciones_Alumnos`, `Datos_Anonimos` y `Evolucion_Curso`, y también puedes descargarlos desde el botón de exportación.

### 3.6 Resolución rápida de problemas en el aula

- **Los celulares no cargan el QR:**
  1. Verifica en el selector **Red / IP del QR** que no esté seleccionada una IP de VirtualBox/WSL/VMware.
  2. Comprueba que la PC y los celulares estén en la **misma red Wi-Fi**.
  3. Si Windows Defender Firewall pregunta al iniciar `SisteNume.exe`, permite el acceso en **Redes privadas** (o puerto indicado en la URL).
- **Necesitas reiniciar o cerrar el servidor LAN:** usa el ícono de **SisteNume en la bandeja del sistema** (junto al reloj de Windows) para copiar la URL LAN o cerrar completamente el servidor.
- **No hay Wi-Fi ni red local en el aula:** SisteNume sigue funcionando 100% offline en la PC del docente para **Modo Pizarrón**, **Laboratorio**, **Simulador de Complemento + Flags**, **IEEE-754 + Presentación de Clase** y **los 11 minijuegos proyectados**.
