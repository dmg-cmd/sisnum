# Historial de Versiones — SisteNume

Este proyecto utiliza versionado decimal base-10 (`Mayor.Medio.Inferior`).

## `0.2.7` — Efecto Inmediato de `CF` en la Resta C1/C2 y Resumen de Flags Visible Sin Scroll
- Activada la instrucción con préstamo (**`SBB` / `SBC`**) por defecto en el simulador de resta binaria ([laboratorio.js](../js/laboratorio.js)) para que editar **`CF`** modifique de inmediato la operación, la grilla binaria y el resultado tanto en **C1** como en **C2**.
- Separado el panel de flags editables en dos grupos claros: **Entrada a la ALU (`CF`)** vs. **Estado previo del registro `FLAGS` (`ZF`, `SF`, `OF`, `AF`, `PF`)**, incorporando justo debajo una **barra resumen en vivo de los flags `DESPUÉS`** (con indicadores `↑`/`↓` y acceso directo `Ver explicación ↓` al Paso 5) y una **ecuación en vivo** bajo `A` y `B`.
- Exposición de acarreos en el ajuste por préstamo de C1 ([core.js](../js/core.js)) para renderizar dentro del **Paso 3** la sub-grilla alineada `+ C1(1)` en C1, además de mostrar `Cin` y resaltar `+ C1(B)` cuando hay préstamo activo en C2 ([css/styles.css](../css/styles.css)).
- Actualizada la versión a **`0.2.7`** en [index.html](../index.html), [README.md](../README.md), [MANUAL_USO.md](MANUAL_USO.md) y [HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.6` — Flags Editables del Microprocesador en C1/C2, Manual Docente/Alumno y Release Automático
- Añadido soporte completo de **flags del microprocesador** en el motor de complementos ([core.js](../js/core.js)): `calcularAcarreosSumaBin()` acepta acarreo entrante (`carryIn`) exponiendo `carryIntoMsb` y `carryFromNibble`, nueva función `interpretarConSigno()` y extensión retrocompatible de `restarPorComplemento()` con cálculo de **`CF`, `ZF`, `SF`, `OF`, `AF` y `PF`**, modo **`SUB`** vs. resta con préstamo **`SBB` / `SBC`**, y convención **`x86/8085` (`CF = Borrow`)** vs. **`ARM/ALU` (`C = Cout`)**.
- Incorporado en el simulador de resta binaria del **Laboratorio** ([laboratorio.js](../js/laboratorio.js), [css/styles.css](../css/styles.css)) un **Registro de Flags iniciales editables (`ANTES` — clic `0 ↔ 1`)**, botones rápidos (`Todos 0`, `Todos 1`, `Invertir`, `Copiar resultado → Inicial`), caso rápido de **Overflow con signo**, visualización de acarreos críticos del MSB (`cₙ` y `cₙ₋₁`), **Paso 5 con transición `Antes → Después`** de los 6 flags y lectura dual **Sin signo vs. Con signo**.
- Actualizada la teoría en [teoria.js](../js/teoria.js) (`CAPSULAS.complementos` y tabla de flags en la Mini-Guía) y añadido resumen compacto de flags CPU en el feedback del juego **10. Restador por Complemento** ([juegos.js](../js/juegos.js)).
- Creado el manual completo de uso para alumnos y docentes [MANUAL_USO.md](MANUAL_USO.md) detallando el **Modo Pizarrón**, la presentación IEEE-754, los **11 minijuegos en clase** y el **Modo Aula LAN** con QR y Excel.
- Configurado el workflow de GitHub Actions [.github/workflows/release.yml](../.github/workflows/release.yml) para compilar y publicar automáticamente `SisteNume.exe` (y su archivo `.sha256`) en **GitHub Releases** al etiquetar versiones `v*` o mediante ejecución manual.
- Actualizada la versión a **`0.2.6`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.5` — Proyección a Pantalla Completa IEEE-754 y Corrección de Colisión CSS `.seg-e`
- Convertido el **Modo Proyección** de la Presentación Visual de Clase IEEE-754 ([ieee754.js](../js/ieee754.js), [app.js](../js/app.js), [css/styles.css](../css/styles.css)) en una proyección real a **pantalla completa (`100vw × 100vh`)** con solicitud de fullscreen nativo del navegador, diagramas SVG y tipografía escalados para proyector de aula, selector rápido de tema (`☀ / ☾`) dentro de la proyección y atajos de teclado (`←` / `→` / `RePág` / `AvPág` / `Esc`).
- Corregida la colisión CSS de `.seg-e` (usada previamente por el display de 7 segmentos BCD con `width: 7px; height: 34px;`) renombrando los segmentos del registro visual IEEE-754 a `.ieee-reg-s`, `.ieee-reg-e` y `.ieee-reg-m` con `white-space: nowrap`, evitando que los bits verdes del exponente (`11111111`) se apilaran verticalmente en las láminas 4, 6 y 8.
- Actualizada la versión a **`0.2.5`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.4` — Ajuste de Diseño en Simulador de Resta Binaria (Paso 1 y Paso 2 en 1 Línea)
- Ajustada la grilla del simulador paso a paso de resta binaria ([laboratorio.js](../js/laboratorio.js), [css/styles.css](../css/styles.css)) mediante `.comp-sim-steps` (`repeat(2, minmax(0, 1fr))`) para distribuir el ancho disponible equitativamente entre **Paso 1** y **Paso 2**, manteniendo las tiras de 8 bits de `A`, `B`, `C1(B)` y `C2(B)` en una sola línea en escritorio (con apilamiento limpio en pantallas `≤ 820px`).
- Actualizada la versión a **`0.2.4`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.3` — Presentación Visual Interactiva de Clase IEEE-754 (Diagramas SVG y Ejemplos de Aula)
- Incorporada dentro de la pestaña **IEEE-754** ([ieee754.js](../js/ieee754.js), [css/styles.css](../css/styles.css)) una **Presentación Visual Interactiva de Clase de 8 láminas** basada en [NORMA_IEEE_754_1.pptx](./NORMA_IEEE_754_1.pptx) (*Sistemas Digitales · Clase N.º 6*), con diagramas SVG vectoriales adaptados a tema oscuro/claro, Modo Proyección (`🖥 Modo Proyección`) y navegación por teclado (`←` / `→`):
  1. Historia de la norma (1985) y evolución de la FPU en hardware (`8087` a `80486+`).
  2. Comparativa visual de formatos (**Simple 32b**, **Doble 64b**, **Extendida ≥80b** y **Cuádruple 128b**).
  3. Recta numérica IEEE-754 de valores especiales (`±0`, `±Infinity` y **Subnormales**).
  4. Árbol de decisión **QNaN** (MSB mantisa = `1`) vs. **SNaN** (MSB mantisa = `0`).
  5. Escalera visual de fracciones binarias, el `1.` implícito y fórmulas de Simple y Doble precisión.
  6. Registros visuales de los 3 ejemplos de clase (Normalizado N.º 1, N.º 2 `−23040` y Subnormal) con carga en 1 clic al conversor.
  7. Gráfico de densidad/ULP (~7 dígitos significativos) y truncamiento binario de `0.1₁₀`.
  8. Flujo de conversión en 4 pasos y los 2 ejercicios de clase (`−0.21875` y `347.625`) con botón **Mostrar / Ocultar solución**.
- Añadida barra de acceso rápido **Ejemplos de clase (PPTX)** sobre el conversor IEEE-754 y enriquecida la **Mini-Guía** ([teoria.js](../js/teoria.js)) con tabla de formatos, distinción `QNaN`/`SNaN` y botón directo a la presentación visual.
- Actualizada la versión a **`0.2.3`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), preservando intacto [NORMA_IEEE_754_1.pptx](./NORMA_IEEE_754_1.pptx) y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.2` — Notación de Punto Flotante IEEE-754 (Conversor de 32 bits, Explicación y Juego #11)
- Implementado motor exacto **IEEE-754 de precisión simple (32 bits)** en [core.js](../js/core.js) usando `DataView` y aritmética `BigInt`: `ieee754DesdeFloat()`, `ieee754AFloat()`, `ieee754ExactoDecimal()`, `ieee754ErrorConversion()`, `ieee754Descomponer()`, `ieee754ParsearDecimal()`, `ieee754ParsearBinario()`, `ieee754ParsearHex()`, `ieee754PasoExponente()` y `ieee754PasoMantisa()`.
- Creado el módulo interactivo [ieee754.js](../js/ieee754.js) y la pestaña **IEEE-754** en [index.html](../index.html) / [app.js](../js/app.js): control clicable de los 32 bits separados en Signo (1), Exponente (8) y Mantisa (23), botones rápidos de paso (`±1` de exponente / `±1 ULP` de mantisa), entradas editables en Decimal, Binario y Hexadecimal, cálculo exacto del **valor realmente almacenado** y del **error de conversión**, fórmula evaluada en vivo, desglose paso a paso y explicación integrada.
- Añadida la cápsula modal `CAPSULAS.ieee754` y la sección explicativa completa en la **Mini-Guía** ([teoria.js](../js/teoria.js)) con ejemplo resuelto de `−12.625₁₀`, explicación del error binario de `0.1₁₀` y tabla de casos especiales (`±0`, subnormales, `±Infinity`, `NaN`).
- Implementado el **11. Desafío IEEE-754** ([juegos.js](../js/juegos.js), [index.html](../index.html), [css/styles.css](../css/styles.css)) adaptado por nivel (incluyendo casos especiales en Avanzado), onboarding de 3 pasos y estilos para Modo Pizarrón y móviles.
- Añadido `js\ieee754.js` en [build_exe.ps1](../desktop/build_exe.ps1), sincronizada la versión a **`0.2.2`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.1` — Resta Binaria por Complemento a 1 y a 2 (Guía, Simulador y Juego #10)
- Implementado motor numérico de complementos en [core.js](../js/core.js): `complementoA1()`, `complementoA2()`, `calcularAcarreosSumaBin()` y `restarPorComplemento()` con manejo exacto de resultados positivos, negativos, acarreo circular en C1, doble cero (`-0`) y resta con sustraendo cero.
- Añadida explicación teórica completa en [teoria.js](../js/teoria.js): cápsula modal `CAPSULAS.complementos` y nueva sección en la **Mini-Guía** con pasos numerados para Complemento a 1 y a 2, atajo del primer `1` desde la derecha, dos ejemplos resueltos (`11 − 6 = +5` y `5 − 9 = −4`) y tabla comparativa **C1 vs. C2** con acceso directo al simulador y al juego.
- Integrado el **Simulador paso a paso de Resta Binaria (C1 y C2)** dentro del **Laboratorio** ([laboratorio.js](../js/laboratorio.js)) con controles de minuendo/sustraendo, casos rápidos, grilla de suma alineada con acarreos e interpretación automática del carry final.
- Implementado el **10. Restador por Complemento** ([juegos.js](../js/juegos.js), [index.html](../index.html), [css/styles.css](../css/styles.css)): desafío guiado en 2 fases (conversión a `C1(B)`/`C2(B)` + suma con borrador de carry, interpretación del carry final y acarreo circular en C1), selector *Mixto / Solo C1 / Solo C2*, onboarding de 3 pasos y soporte para Modo Pizarrón y móviles.
- Actualizada la versión a **`0.2.1`** en [index.html](../index.html), [README.md](../README.md) y [docs/HISTORIAL.md](HISTORIAL.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.2.0` — Colección Completa de 9 Minijuegos (Campaña, Sumador de Bits y Descifrador ASCII)
- Implementado **7. Desafío Campaña** ([juegos.js](../js/juegos.js), [core.js](../js/core.js)): mapa de 5 mundos temáticos (Binario/Decimal, Octal, Hexadecimal, BCD 8421 y Gran Desafío Mixto) con 5 retos cada uno, sistema de medallas y progreso persistente hasta `15 ★`.
- Implementado **8. Sumador de Bits** ([juegos.js](../js/juegos.js)): suma binaria alineada columna por columna (`4` a `6` bits según nivel) con fila interactiva de acarreo (`Carry`) como borrador y bit extra de carry final en el resultado.
- Implementado **9. Descifrador ASCII / Hex** ([juegos.js](../js/juegos.js)): traducción de palabras secretas codificadas en bytes Hexadecimales o Binarios de 8 bits con salto automático de casilla y tabla de referencia ASCII (`A–Z`) desplegable.
- Añadidos sus tutoriales interactivos de 3 pasos, tarjetas en [index.html](../index.html), estilos responsivos/Pizarrón en [css/styles.css](../css/styles.css), actualización a **`0.2.0`** en [README.md](../README.md) y recompilación de [SisteNume.exe](../SisteNume.exe).

## `0.1.9` — Color Hex por aproximación con escala grupal en Aula LAN y práctica libre
- Añadida la modalidad grupal **"🎨 Color Hex por Aproximación (Escala)"** en **Aula LAN** ([SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs), [aula.js](../js/aula.js)): el docente proyecta un color objetivo en el pizarrón (`#??????`), los alumnos ajustan Rojo, Verde y Azul (`#RRGGBB`) desde el celular y, al revelar, se genera automáticamente una **escala ordenada por cercanía (`0%–100%`)** con puntaje proporcional y bono de podio (`🥇 +50 · 🥈 +30 · 🥉 +15`).
- Añadido el submodo **"🎯 Práctica de Aproximación (entrena para Aula LAN)"** dentro de *6. Estudio de Color Hex* ([juegos.js](../js/juegos.js)) con sliders RGB en vivo, medición de cercanía y consejos canal por canal para practicar antes de jugar en clase.
- Añadidos estilos para la escala de cercanía y controles deslizantes táctiles en [css/styles.css](../css/styles.css), actualizada la versión a **`0.1.9`** en [index.html](../index.html) y [README.md](../README.md), y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.1.8` — Estudio de Color Hex simplificado y progresivo
- Rediseñado *Estudio de Color Hex* ([juegos.js](../js/juegos.js), [css/styles.css](../css/styles.css)) para eliminar divisiones mentales difíciles por 16 y ofrecer una curva progresiva clara:
  - **Nivel Inicial:** 3 botones directos por canal (`00` Apagado, `80` Medio, `FF` Máximo) con barra visual de intensidad RGB.
  - **Nivel Intermedio:** consigna binaria en 2 bloques de 4 bits con 5 botones rápidos (`00`, `40`, `80`, `C0`, `FF`).
  - **Nivel Avanzado:** traducción directa de 2 bloques de 4 bits a los 2 selectores Hex (`0–F`).
- Actualizada la versión a **`0.1.8`** en [index.html](../index.html), [README.md](../README.md) y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.1.7` — Matriz Lógica sin pistas anticipadas (validación al verificar)
- Modificado *Matriz Lógica* ([juegos.js](../js/juegos.js)) para que las filas y columnas no muestren si están correctas ni se iluminen en verde mientras el alumno coloca los `1`, revelando los aciertos/errores recién al pulsar **"Verificar matriz"**, evitando el tanteo visual.
- Actualizada la versión a **`0.1.7`** en [index.html](../index.html) (con `js/juegos.js?v=0.1.7` y `css/styles.css?v=0.1.7`), [README.md](../README.md) y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.1.6` — Versión visible junto al título y mayor contraste del botón de café
- Añadida la insignia de versión **`v0.1.6`** directamente junto al nombre **SisteNume** en la barra superior ([index.html](../index.html), [css/styles.css](../css/styles.css)).
- Mejorado el contraste y visibilidad del botón compacto **`☕ Convídame un café`** en la barra superior (`white-space: nowrap` y fondo ámbar de alto contraste para tema oscuro y claro) con recarga de estilos (`css/styles.css?v=0.1.6`).
- Actualizados [README.md](../README.md) y recompilado [SisteNume.exe](../SisteNume.exe).

## `0.1.5` — 3 Nuevos Minijuegos: Empaquetador de Bits, Matriz Lógica y Estudio de Color Hex
- Implementado **4. Empaquetador de Bits** ([juegos.js](../js/juegos.js)): práctica de atajo directo de derecha a izquierda desde Binario hacia Octal (bloques de 3 bits `4-2-1`) o Hexadecimal (bloques de 4 bits `8-4-2-1`), con marcador visual de ceros de relleno, alternancia de cajas visuales y verificación paso a paso.
- Implementado **5. Matriz Lógica** ([juegos.js](../js/juegos.js)): puzle de cuadrícula binaria (`3×3` en Inicial, `4×4` en Intermedio y `5×5` en Avanzado) con dirección fija `MSB → LSB` y objetivos simultáneos por filas y columnas en Decimal, Octal y Hexadecimal.
- Implementado **6. Estudio de Color Hex** ([juegos.js](../js/juegos.js)): mezcla en tiempo real de canales `#RRGGBB` traduciendo valores Decimal o Binario de 8 bits a pares Hexadecimales con comparador visual del color objetivo.
- Añadidos récords y tutoriales interactivos de 3 pasos + botón **`❓ ¿Cómo funciona?`** para los 3 nuevos minijuegos ([core.js](../js/core.js), [juegos.js](../js/juegos.js)), tarjetas en [index.html](../index.html), estilos responsivos/Pizarrón en [css/styles.css](../css/styles.css), actualización de [README.md](../README.md) y recompilación de [SisteNume.exe](../SisteNume.exe).

## `0.1.4` — Ícono oficial de SisteNume (Web y Ejecutable Windows)
- Generados los assets optimizados del ícono oficial ([favicon.png](../assets/favicon.png), [icon-512.png](../assets/icon-512.png) y [sistenume.ico](../desktop/sistenume.ico)) con recorte limpio y esquinas redondeadas transparentes.
- Integrado el ícono en la aplicación web ([index.html](../index.html), [css/styles.css](../css/styles.css)) como favicon, `apple-touch-icon` y logotipo en la barra superior.
- Incrustado el ícono Win32 en [SisteNume.exe](../SisteNume.exe) mediante [build_exe.ps1](../desktop/build_exe.ps1) y configurado el ícono asociado en la bandeja del sistema ([SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs)).
- Excluida la carpeta de imágenes originales (`iconos/` y `docs/iconos/`) del repositorio en [.gitignore](../.gitignore).

## `0.1.3` — Publicación en GitHub y GitHub Pages para Alumnos
- Ajustada la detección de red local en [aula.js](../js/aula.js) (`esHostLanPrivado()`) para que al abrir SisteNume desde GitHub Pages (`https://dmg-cmd.github.io/sisnum/`) los alumnos accedan con la interfaz completa (Inicio, Tutorial, Laboratorio, Juegos y Mini-Guía), reservando el modo cliente LAN exclusivamente para conexiones `http://` de red local.
- Configurada la publicación estática automática mediante [pages.yml](../.github/workflows/pages.yml), [.nojekyll](../.nojekyll) y [.gitignore](../.gitignore) (protegiendo listas reales de alumnos y estadísticas generadas en el aula).
- Convertidos los enlaces internos de la documentación a rutas relativas portables y actualizado [README.md](../README.md) e [index.html](../index.html) a la versión `0.1.3`.
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.1.2` — Tutorial Inicial por Sistema de Numeración y Onboarding de 3 Pasos en Juegos
- Añadido **Tutorial Inicial paso a paso por cada sistema de numeración** (**Decimal, Binario, BCD 8421, Octal y Hexadecimal**) antes de comenzar ([teoria.js](../js/teoria.js), [diagnostico.js](../js/diagnostico.js)), con pestañas por sistema, símbolos válidos, ejemplos rápidos, alertas clave y botón **Saltar tutorial →** siempre visible (y reabrible desde Inicio y Mini-Guía).
- Implementado **onboarding interactivo de 3 pasos** al iniciar por primera vez cada minijuego (*Cascada de Bits*, *Relojero BCD* y *El Impostor Numérico*) junto con el botón siempre visible **`❓ ¿Cómo funciona?`** en el HUD de los 3 juegos ([juegos.js](../js/juegos.js)), con pausa automática del reloj en Modo Arcade.
- Reforzada la validación pedagógica en [core.js](../js/core.js) para indicar exactamente qué carácter ilegal ingresó el alumno y por qué no pertenece a esa base.
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.1.1` — Botón de Apoyo ("Convídame un café")
- Añadido botón compacto y visible **`☕ Convídame un café`** en la barra superior ([index.html](../index.html), [css/styles.css](../css/styles.css)) y enlace discreto en el pie de página apuntando a `https://ko-fi.com/dmg1552`, compatible con tema oscuro/claro, Modo Pizarrón y oculto automáticamente en clientes alumno del Aula LAN.
- Añadida sección de apoyo en [README.md](../README.md).
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.1.0` — Selector de IP/Adaptador de Red y Soporte Nativo de Excel (`.xlsx`)
- Añadido **selector de Red / IP** en el Panel Docente ([SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs), [aula.js](../js/aula.js)) listando todos los adaptadores IPv4 activos con nombre real (priorizando Wi-Fi y Ethernet físicos y marcando los adaptadores virtuales como VirtualBox/WSL/VMware), regenerando el Código QR al instante y guardando la preferencia.
- Implementado **lector nativo de archivos Microsoft Excel (`.xlsx`)** sin dependencias externas (`ZipArchive` + `XmlDocument`), permitiendo colocar planillas `.xlsx` directamente en `lista_alumnos/` o cargarlas desde el botón **"📂 Cargar Excel (.xlsx / .csv / .txt)"** sin modificar el archivo original.
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.0.9` — QR Pantalla Completa HD, Separación Estricta Docente/Alumno y Excel Multi-Hoja de Evolución
- **QR a pantalla completa en Alta Definición** ([qr.js](../js/qr.js)): al hacer clic sobre el QR en el Panel Docente, se proyecta en pantalla completa vectorial de alto contraste (negro puro sobre blanco puro con margen amplio) optimizado para cámaras de teléfonos antiguos.
- **Separación estricta Servidor Docente vs. Alumnos** ([SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs), [aula.js](../js/aula.js), [app.js](../js/app.js)): eliminado el selector de rol; la PC servidor entra siempre al Panel Docente y los teléfonos remotos entran directo como Alumnos con interfaz limpia y endpoints docentes bloqueados (`403`) para clientes remotos.
- **Importación de listas sin modificar originales + Excel Multi-Hoja de Evolución:** el docente puede subir archivos `.csv`/`.txt` desde pantalla o usar la carpeta `lista_alumnos/` (solo lectura). Cada sesión se guarda automáticamente en `estadisticas/SisteNume_Estadisticas.xls` (compatible con Excel y Google Sheets) con **3 hojas separadas**: `Evaluaciones_Alumnos`, `Datos_Anonimos` y `Evolucion_Curso`, además de mostrar la evolución en pantalla.
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.0.8` — Corrección de estabilidad del Servidor Aula LAN
- Corregido en [SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs) el cierre prematuro del servidor HTTP LAN cuando Edge/Chrome delega la ventana a un proceso existente (provocaba *"No se pudo contactar con el servidor LAN de SisteNume"* al abrir la pestaña Aula LAN).
- Añadida notificación inicial y menú contextual mejorado en la bandeja del sistema (incluyendo copiar URL LAN y cierre explícito del servidor).
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.0.7` — Modo Aula LAN (Wi-Fi + Código QR Offline + Anónimo o Examen Excel/CSV)
- Integrado servidor HTTP LAN ultraligero (`TcpListener`, sin permisos de administrador) dentro de [SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs) con icono de bandeja y control de revisión (`rev`) para reducir al mínimo el consumo de datos en la Wi-Fi del aula (~35 bytes sin cambios).
- Creado generador de **Código QR 100% offline** ([qr.js](../js/qr.js)) para proyectar en el pizarrón sin acceso a internet.
- Implementada la pestaña **Aula LAN** ([aula.js](../js/aula.js)) con redirección automática para celulares que escanean el QR, **Modo Anónimo** (repaso rápido en 1 toque), **Modo Examen con Nota** cargando planillas `.csv`/`.txt` desde la carpeta [lista_alumnos/](../lista_alumnos/ejemplo_curso.csv), **Termómetro del Grupo por Sistema** y exportación directa de notas en **Excel/CSV** (`/api/aula/exportar.csv`).
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.0.6` — Relojero BCD sin pistas anticipadas (displays apagados hasta probar)
- Modificado *Relojero BCD* ([juegos.js](../js/juegos.js) y [core.js](../js/core.js)) para mantener los displays de 7 segmentos apagados y ocultar el valor decimal y las alertas de error (`1010–1111`) hasta que el alumno pulsa **"Probar y encender displays"**, evitando la resolución por tanteo visual.
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto.

## `0.0.5` — Prueba de Nivelación Dinámica y Aleatoria
- Reemplazado el banco fijo de preguntas de [diagnostico.js](../js/diagnostico.js) por un **generador dinámico**: cada intento crea 5 preguntas nuevas con valores aleatorios, distractores plausibles, orden de opciones barajado y variantes alternadas para Octal (dígito ilegal o agrupación 6 bits), Hexadecimal (letra A–F o bloque de 4 bits) y BCD (conversión de 2 dígitos o detección de código prohibido `1010–1111`).
- Recompilado [SisteNume.exe](../SisteNume.exe) en la raíz del proyecto con la actualización.

## `0.0.4` — Modo Pizarrón para Aula y Ejecutable Portable (`SisteNume.exe`)
- Añadido **Modo Pizarrón / Proyector** (`🖥 Pizarrón`) en la barra superior con pantalla completa opcional y tipografía/controles ampliados (números objetivo gigantes, píldoras `DE: ➜ PASAR A:` destacadas, interruptores de bits y displays de 7 segmentos agrandados, pie de página oculto).
- Creado lanzador autocontenido en C# ([SisteNumeLauncher.cs](../desktop/SisteNumeLauncher.cs)) y script de compilación ([build_exe.ps1](../desktop/build_exe.ps1)).
- Compilado ejecutable único portable [SisteNume.exe](../SisteNume.exe) (~106.5 KB) en la raíz del proyecto con todos los recursos web embebidos y soporte para `--pizarron`.

## `0.0.3` — Indicadores visuales destacados de Base Origen ➜ Base Destino
- Añadida banda visual de conversión **`DE: [Base Origen] ➜ PASAR A: [Base Destino]`** con código de color propio por sistema y realce de alto contraste en la base destino (en *Cascada de Bits*, *Relojero BCD* y la *Prueba Breve de Nivelación*).
- Añadida etiqueta explícita sobre la zona de respuesta indicando la base final esperada.
- Resaltadas con píldoras de color por sistema las 4 tarjetas de *El Impostor Numérico* para evitar confusiones al leer rápido.

## `0.0.2` — Implementación del Primer MVP (HTML/CSS/JS puro)
- Creación de la aplicación web portable y offline (`index.html`, `css/styles.css` y módulos en `js/`) ejecutable directamente con doble clic en PC, tablet y móvil.
- Implementación del **Diagnóstico Inicial** (nivel de aprendizaje y saberes previos) + **Prueba Breve de Nivelación** de 5 preguntas con ajuste automático de dificultad y ayudas.
- Implementación del **Laboratorio Interactivo** con los 5 sistemas (Decimal, Binario, BCD 8421, Octal, Hexadecimal), agrupadores visuales de 3 y 4 bits, displays virtuales de 7 segmentos y validación pedagógica.
- Implementación de los **3 minijuegos MVP** (*Cascada de Bits*, *Relojero BCD* con detector de estados prohibidos `1010–1111`, y *El Impostor Numérico*) con **Modo Zen, Práctica y Arcade**, selector de ayudas visuales (`Completo / Parcial / Experto`) y micro-teoría integrada.
- Creación de la **Mini-Guía interactiva** con cápsulas teóricas y tabla comparativa `0–15`.

## `0.0.1` — Investigación y Planificación Inicial
- Investigación de aplicaciones didácticas y comerciales de sistemas de numeración (Decimal, Binario, BCD, Octal y Hexadecimal).
- Análisis de reseñas y quejas frecuentes de usuarios en apps comerciales (Google Play, App Store y Reddit) y definición de soluciones pedagógicas y de UX.
- Creación del documento de investigación, alternativas tecnológicas, catálogo de juegos propuestos y hoja de ruta en `INVESTIGACION_Y_PLAN.md`.
- Inicialización de la documentación base del repositorio (`README.md` y `docs/HISTORIAL.md`).
