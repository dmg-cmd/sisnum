# SisteNume — Resumen y Análisis FODA

## 1. ¿Qué es?
SisteNume es una **aplicación didáctica e interactiva 100% HTML5 / CSS3 / JavaScript** (offline, sin instalación, sin anuncios) para aprender y practicar los sistemas de numeración **Decimal, Binario, BCD (8421), Octal y Hexadecimal**. Funciona como una Web App Progressive (PWA): se abre directamente en navegador (PC, tablet, móvil, proyector/pizarrón) y no requiere servidor ni internet.

### Características principales
- **Laboratorio Interactivo**: interfaz responsiva con interruptores de bits (`MSB → LSB`), agrupadores visuales de 3 y 4 bits, visualizador de 7 segmentos para BCD.
- **7 Minijuegos**: Cascada de Bits, Relojero BCD, El Impostor Numérico, Matriz Lógica, Estudio de Color Hex, Empaquetador de Bits, Desafío Campaña.
- **Modos**: Zen (sin temporizador), Práctica (con pistas), Arcade (contrareloj); **Modo Pizarrón**, **Aula LAN**, Mini-Guía.
- **Diagnóstico dinámico**: generador de 5 preguntas aleatorias, nivelado por puntos, ayuda visual (Completo / Parcial / Experto).
- **Exportación**: CSV/Excel desde la Aula LAN; tablas evolutivas por sistema.
- **Offline-first**: funciona sin conexión tras cargar.

---

## 2. Fortalezas (Strengths)

| Área | Detalle |
|------|---------|
| **Enfoque pedagógico** | 5 sistemas cubiertos, feedback inmediato al error, validación de dígitos fuera de base, alertas de estados prohibidos (1010–1111) en BCD. |
| **Arquitectura PWA** | Funciona en cualquier navegador (PC, notebook, tablet, celular) sin servidor ni internet; doble clic en `index.html` para ejecutarlo. |
| **Historial de versiones** | Documentado desde `0.0.1` hasta `0.1.0` con decisiones pendientes claras (publicación web vs. Vite/React, alcance prototipo). |
| **Accesibilidad** | Alto contraste, tema claro/oscuro, modalidad daltónica (bordes + etiquetas además del color). |
| **MVP completo** | Un solo archivo autocontenido (~107 KB `SisteNume.exe`) ya ejecutable; laboratorio, 3 minijuegos y 2 vistas principales integrados. |

---

## 3. Oportunidades (Opportunities)

1. **BCD como diferenciador clave** — *El gran ausente en el mercado*: ningún juego comercial integra BCD junto con Binario, Octal y Hex. Integrarlo de forma lúdica y visual será un punto de venta fuerte.
2. **Expansión móvil** — Aunque es web, hay pocas apps nativas para iOS/Android. Flutter o React Native serían naturales para publicar en tiendas.
3. **Mejora de la experiencia remota** — El modo Aula LAN tiene problemas de cierre prematuro del servidor y falta de control de endpoints para clientes externos; un modo "Anónimo" rápido por QR y exportación estructurada de notas en Excel/CSV lo resolvería.

---

## 4. Debilidades / Huecos (Weaknesses)

- **Falta de tutorial inicial** — Los usuarios se lanzan al juego sin reglas ni instrucciones (quejas recurrentes de *Flippy Bit*, *Binary Fun*).
- **Temporizadores estresantes y saltos bruscos de dificultad** entre matrices grandes (3×3 → 10×10).
- **Ayudas visuales siempre visibles** (pesos, colores de agrupación) impiden memorizar.
- **Interfaz confusa / bajo contraste** en algunos niveles; bits pueden cambiar de sentido.
- **Validación de teclado pobre** para Octal/Binario (no guía símbolos válidos).
- **Dependencia de navegador moderno**; no funciona bien en teléfonos antiguos.
- **Servidor LAN cae prematuramente** cuando Edge/Chrome delega la ventana a otro proceso.

---

## 5. Amenazas (Threats)

- **Competencia directa**: Cisco Binary Game, Flippy Bit, Binary Fun™, Learn Binary (Tapricot), The Binary Game (App Store), Number System calculators.
- **Alternativas nativas**: Apps móviles (Flutter/React Native) con rendimiento superior y publicación en Play Store/App Store.
- **Cambios en estándares de accesibilidad** o requisitos de escuelas que exigen mayor compatibilidad.
- **Posible problema de portabilidad en escritorio** si se expande a aplicaciones de escritorio (C#/VSIX).

---

## 6. 3 Sugerencias

1. **Integrar BCD de forma lúdica y visual** como diferenciador clave: crear un mini-juego "Relojero BCD" interactivo donde el alumno manipule bloques de 4 bits por dígito y vea las alertas de estados prohibidos `1010–1111`, complementando el Laboratorio Interactivo actual.
2. **Implementar un onboarding interactivo de 3 pasos y un botón siempre visible "¿Cómo funciona?"** al iniciar cada juego, abordando la queja principal de lanzarse sin tutorial ni reglas; añadir selector de ayudas visuales adaptativo (Completo / Parcial / Experto) y explicar *por qué* un dígito no pertenece a esa base.
3. **Fortalecer el modo Aula LAN y la exportación de datos**: corregir el cierre prematuro del servidor HTTP LAN, añadir modo "Alumno Anónimo" por QR y mejorar la interfaz remota (endpoints docentes bloqueados `403` para clientes externos) para facilitar la evaluación grupal y generar resúmenes de desempeño en Excel/CSV.

---

*Fuente: README.md, INVESTIGACION_Y_PLAN.md, docs/HISTORIAL.md, js/*.js (core, app, laboratorio, diagnostico, juegos, aula, teoria)*
