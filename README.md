# SisteNume

**Versión actual:** `0.2.7`

Aplicación didáctica e interactiva **100% HTML5 / CSS3 / JavaScript puro** (offline, sin instalación y sin anuncios) para aprender y practicar los sistemas de numeración **Decimal, Binario, BCD (8421), Octal, Hexadecimal e IEEE-754 (32 bits)** en computadoras, tablets, teléfonos y proyectores de aula.

## Acceso directo para alumnos (Web)

- **Abrir en línea (GitHub Pages):** [https://dmg-cmd.github.io/sisnum/](https://dmg-cmd.github.io/sisnum/)
  *(Funciona en cualquier navegador de celular, tablet o computadora sin instalar nada).*

## Cómo ejecutar en modo offline / aula

- **En Windows (Docente / Proyector / Pendrive / Aula LAN):** descarga `SisteNume.exe` desde [Releases de GitHub (última versión)](https://github.com/dmg-cmd/sisnum/releases/latest) (también incluido en el repositorio como [SisteNume.exe](./SisteNume.exe)). Es un único archivo autocontenido que abre en ventana limpia maximizada e incluye servidor Wi-Fi LAN con Código QR y planillas Excel.
  - *Tip para proyección directa:* puedes ejecutar `SisteNume.exe --pizarron` para abrir directamente en **Modo Pizarrón** con consignas y números gigantes.
  - Para recompilar tras editar archivos HTML/CSS/JS: ejecuta `powershell -ExecutionPolicy Bypass -File .\desktop\build_exe.ps1`.
- **En cualquier dispositivo (PC, Mac, Linux, Tablet, Teléfono):** abre [index.html](./index.html) directamente en cualquier navegador moderno. No requiere servidor ni internet.

## Qué incluye SisteNume

- **Tutorial Inicial por cada sistema de numeración (salteable):** recorrido rápido por Decimal, Binario, BCD (8421), Octal y Hexadecimal antes de empezar.
- **Diagnóstico inicial y prueba dinámica de nivelación (5 preguntas):** ajusta automáticamente la cantidad de bits, los displays BCD y las ayudas visuales (`Completo / Parcial / Experto`).
- **Laboratorio Interactivo:** interruptores de bits (`MSB → LSB`), conversión en vivo entre los 5 sistemas, validación pedagógica detallada por carácter ilegal, agrupadores de 3 bits (Octal) y 4 bits (Hex), comparador **Binario puro vs. BCD** con displays virtuales de 7 segmentos y **simulador paso a paso de resta binaria por Complemento a 1 y a 2 con registro editable de flags del microprocesador** (`CF`, `ZF`, `SF`, `OF`, `AF`, `PF`, modos `SUB` y `SBB`/`SBC` y convenciones `x86` / `ARM`).
- **Conversor e Inspector IEEE-754 (32 bits):** herramienta interactiva para punto flotante de precisión simple (`Signo + Exponente con sesgo 127 + Mantisa`) con control bit a bit, pasos `±1` de exponente y ULP, comparación exacta entre valor ingresado vs. valor almacenado real, cálculo del error de conversión, desglose paso a paso y **Presentación Visual Interactiva de Clase (8 láminas con diagramas SVG)** basada en el material docente (`docs/NORMA_IEEE_754_1.pptx`), con Modo Proyección y ejercicios resueltos en vivo.
- **11 Minijuegos adaptados al nivel** (en **Modo Zen**, **Modo Práctica** o **Modo Arcade**), cada uno con onboarding interactivo de 3 pasos y botón **`❓ ¿Cómo funciona?`**:
  1. **Cascada de Bits** (Decimal / Octal / Hex → Binario).
  2. **Relojero BCD** (displays de 7 segmentos apagados hasta probar y alerta de códigos prohibidos `1010–1111`).
  3. **El Impostor Numérico** (caza la tarjeta falsa o con error conceptual entre los 5 sistemas).
  4. **Empaquetador de Bits** (atajo directo Binario → Octal en 3 bits o Hex en 4 bits de derecha a izquierda).
  5. **Matriz Lógica** (puzle de filas y columnas `MSB → LSB` hasta cuadrar todas las bases).
  6. **Estudio de Color Hex** (mezcla `#RRGGBB` con botones rápidos y modo Práctica de Aproximación).
  7. **Desafío Campaña** (5 mundos temáticos progresivos con medallas y hasta 15 estrellas).
  8. **Sumador de Bits** (suma binaria columna por columna con borrador de acarreo / *carry*).
  9. **Descifrador ASCII / Hex** (traducción de mensajes secretos en bytes Hex o Binario a texto A–Z).
  10. **Restador por Complemento** (resta binaria convirtiendo el sustraendo a Complemento a 1 o a 2, suma con acarreos e interpretación del carry final).
  11. **Desafío IEEE-754** (codificación en 32 bits ajustando Signo, Exponente con sesgo 127 y Mantisa, más casos especiales `±0`, `±Infinity` y `NaN`).
- **Modo Aula LAN (en `SisteNume.exe`):** competencia en vivo por Wi-Fi con Código QR HD offline, modo Anónimo o Examen con planillas `.xlsx`/`.csv` y exportación de estadísticas en Excel.
- **Micro-teoría integrada y Mini-Guía:** cápsulas breves durante el juego, tabla de equivalencias `0–15`, guía de **resta binaria por Complemento a 1 y a 2** y guía de **punto flotante IEEE-754 (32 bits)** con ejemplo resuelto.

## Documentación del Proyecto

- [Manual de Uso para Alumnos y Docentes (Pizarrón, Juegos y Aula LAN)](./docs/MANUAL_USO.md)
- [Investigación de mercado, análisis de quejas y planificación](./INVESTIGACION_Y_PLAN.md)
- [Resumen y análisis FODA](./docs/SisteNume_Resumen_FODA.md)
- [Presentación base de clase IEEE-754 (PPTX)](./docs/NORMA_IEEE_754_1.pptx)
- [Historial de versiones](./docs/HISTORIAL.md)

## Apoyo al Proyecto

Si **SisteNume** te resulta útil en el aula o para estudiar, puedes apoyar su desarrollo invitando un café en [Ko-fi](https://ko-fi.com/dmg1552).
