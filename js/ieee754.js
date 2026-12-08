/* ==========================================================================
   js/ieee754.js — Conversor e Inspector Interactivo IEEE-754 (32 bits)
   Inspirado en el conversor IEEE-754 de h-schmidt.net, con análisis exacto
   de error de conversión, control bit a bit y explicación paso a paso.
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;

  let u32Actual = SN.ieee754DesdeFloat(0.15625);
  let textoDecimalIngresado = "0.15625";
  let mensajeError = "";
  let diapositivaActiva = 0;
  let modoProyeccion = false;
  let fullscreenPropio = false;
  let ejerciciosResueltos = { ej1: false, ej2: false };
  let tecladoRegistrado = false;

  const PRESETS = [
    { id: "p1", label: "0.15625", tipo: "dec", val: "0.15625" },
    { id: "p2", label: "0.1 (error binario)", tipo: "dec", val: "0.1" },
    { id: "p3", label: "-12.625", tipo: "dec", val: "-12.625" },
    { id: "p4", label: "3.1415927", tipo: "dec", val: "3.1415927" },
    { id: "p5", label: "+0", tipo: "u32", u32: 0x00000000, dec: "0" },
    { id: "p6", label: "-0", tipo: "u32", u32: 0x80000000, dec: "-0" },
    { id: "p7", label: "Subnormal (2⁻¹⁴⁹)", tipo: "u32", u32: 0x00000001 },
    { id: "p8", label: "+Infinity", tipo: "u32", u32: 0x7F800000, dec: "Infinity" },
    { id: "p9", label: "-Infinity", tipo: "u32", u32: 0xFF800000, dec: "-Infinity" },
    { id: "p10", label: "NaN", tipo: "u32", u32: 0x7FC00000, dec: "NaN" },
    { id: "p11", label: "Máx. float", tipo: "u32", u32: 0x7F7FFFFF }
  ];

  const PRESETS_CLASE = [
    { label: "Ej. N°1 (Normalizado)", tipo: "bin", val: "0 00001100 11010000000000000000000" },
    { label: "Ej. N°2 (−23040)", tipo: "bin", val: "1 10001101 01101000000000000000000" },
    { label: "Ej. Subnormal", tipo: "bin", val: "0 00000000 11010000000000000000000" },
    { label: "Ejercicio 1 (−0.21875)", tipo: "bin", val: "1 01111100 11000000000000000000000" },
    { label: "Ejercicio 2 (347.625)", tipo: "dec", val: "347.625" },
    { label: "QNaN (clase)", tipo: "bin", val: "0 11111111 10000100000000000000000" },
    { label: "SNaN (clase)", tipo: "bin", val: "1 11111111 00100010001001010101010" }
  ];

  function cargarEnConversor(u32, textoDecOpcional, hacerScroll) {
    u32Actual = u32 >>> 0;
    textoDecimalIngresado = textoDecOpcional !== undefined && textoDecOpcional !== null
      ? textoDecOpcional
      : SN.ieee754ExactoDecimal(u32Actual);
    mensajeError = "";
    renderIEEE754();
    if (hacerScroll) {
      const vista = document.getElementById("view-ieee754");
      if (vista) vista.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function establecerModoProyeccion(activo, intentarFullscreen) {
    modoProyeccion = Boolean(activo);
    document.body.classList.toggle("ieee-proyeccion-open", modoProyeccion);
    if (modoProyeccion && intentarFullscreen) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        fullscreenPropio = true;
        document.documentElement.requestFullscreen().catch(() => {
          fullscreenPropio = false;
        });
      }
    } else if (!modoProyeccion) {
      if (fullscreenPropio && document.fullscreenElement && document.exitFullscreen) {
        fullscreenPropio = false;
        document.exitFullscreen().catch(() => {});
      }
    }
    renderIEEE754();
  }

  function renderRegistroVisual(s, e, m) {
    return `
      <div class="ieee-reg-visual mono">
        <span class="ieee-reg-seg ieee-reg-s" title="Signo (1 bit)">${s}</span>
        <span class="ieee-reg-seg ieee-reg-e" title="Exponente (8 bits)">${e}</span>
        <span class="ieee-reg-seg ieee-reg-m" title="Mantisa (23 bits)">${m}</span>
      </div>
    `;
  }

  const LAMINAS_CLASE = [
    {
      corto: "1. Historia y FPU",
      titulo: "Origen de la Norma IEEE 754 (1985) y la FPU",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 205" role="img" aria-label="Línea de tiempo de la norma IEEE 754 y arquitectura de coprocesador FPU">
            <line x1="65" y1="54" x2="695" y2="54" stroke="currentColor" stroke-opacity="0.3" stroke-width="3" stroke-dasharray="6 4" />
            <circle cx="95" cy="54" r="14" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.5" />
            <text x="95" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#38bdf8">1976</text>
            <text x="95" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Intel 8087</text>
            <text x="95" y="84" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.75">Inicio coprocesador</text>

            <circle cx="290" cy="54" r="16" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="3" />
            <text x="290" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#22c55e">1985</text>
            <text x="290" y="24" text-anchor="middle" font-size="12.5" font-weight="800" fill="#22c55e">Norma IEEE 754</text>
            <text x="290" y="84" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.75">Estándar oficial</text>

            <circle cx="485" cy="54" r="14" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2.5" />
            <text x="485" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f59e0b">80387</text>
            <text x="485" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Intel 80287 / 387</text>
            <text x="485" y="84" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.75">Soporte completo</text>

            <circle cx="670" cy="54" r="15" fill="rgba(244,63,94,0.2)" stroke="#f43f5e" stroke-width="2.5" />
            <text x="670" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f43f5e">486+</text>
            <text x="670" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">FPU Integrada</text>
            <text x="670" y="84" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.75">Estándar en CPU</text>

            <rect x="70" y="108" width="250" height="82" rx="12" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" stroke-width="2" />
            <text x="195" y="130" text-anchor="middle" font-size="12.5" font-weight="800" fill="#38bdf8">Procesador + FPU en Hardware</text>
            <rect x="92" y="142" width="94" height="34" rx="7" fill="rgba(148,163,184,0.16)" stroke="currentColor" stroke-opacity="0.3" />
            <text x="139" y="163" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">ALU Enteros</text>
            <rect x="202" y="142" width="98" height="34" rx="7" fill="rgba(34,197,94,0.2)" stroke="#22c55e" stroke-width="1.5" />
            <text x="251" y="163" text-anchor="middle" font-size="11.5" font-weight="800" fill="#22c55e">FPU IEEE-754</text>

            <path d="M 326 149 L 368 149" stroke="#f59e0b" stroke-width="2.5" />
            <polygon points="366,143 378,149 366,155" fill="#f59e0b" />

            <rect x="384" y="108" width="310" height="82" rx="12" fill="rgba(245,158,11,0.1)" stroke="#f59e0b" stroke-width="1.8" />
            <text x="539" y="130" text-anchor="middle" font-size="12" font-weight="800" fill="#f59e0b">Operaciones garantizadas por el estándar</text>
            <rect x="400" y="142" width="84" height="34" rx="7" fill="rgba(255,255,255,0.06)" stroke="currentColor" stroke-opacity="0.25" />
            <text x="442" y="163" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">+  −  ×  ÷</text>
            <rect x="494" y="142" width="90" height="34" rx="7" fill="rgba(255,255,255,0.06)" stroke="currentColor" stroke-opacity="0.25" />
            <text x="539" y="163" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">√x · redond.</text>
            <rect x="594" y="142" width="86" height="34" rx="7" fill="rgba(255,255,255,0.06)" stroke="currentColor" stroke-opacity="0.25" />
            <text x="637" y="163" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">sen · cos · log</text>
          </svg>
        </div>
        <div class="cards-grid" style="margin-top:0.85rem;">
          <div class="sys-tut-box">
            <div class="sys-tut-label">1. Portabilidad matemática</div>
            <p style="margin:0.3rem 0 0;font-size:0.88rem;">Garantiza que operaciones como <code>X + (Y + Z)</code> entreguen resultados consistentes sin depender de rutinas privadas de cada compilador.</p>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">2. Del software al hardware</div>
            <p style="margin:0.3rem 0 0;font-size:0.88rem;">Los coprocesadores matemáticos (<strong>FPU</strong>, desde el <code>8087</code> hasta integrarse en el <code>80486</code>) llevaron los decimales directo al silicio.</p>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">3. Adopción universal</div>
            <p style="margin:0.3rem 0 0;font-size:0.88rem;">Prácticamente el 100% de las CPUs actuales siguen la norma IEEE 754 para cálculos científicos, gráficos y financieros.</p>
          </div>
        </div>
      `
    },
    {
      corto: "2. Formatos",
      titulo: "Formatos IEEE 754 y Distribución en Memoria",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 215" role="img" aria-label="Comparación visual de formatos Simple 32 bits, Doble 64 bits y Cuádruple 128 bits">
            <rect x="20" y="14" width="14" height="14" rx="3" fill="#f43f5e" />
            <text x="40" y="25" font-size="11.5" font-weight="700" fill="currentColor">Signo (S: 1 bit)</text>
            <rect x="165" y="14" width="14" height="14" rx="3" fill="#22c55e" />
            <text x="185" y="25" font-size="11.5" font-weight="700" fill="currentColor">Exponente (E)</text>
            <rect x="305" y="14" width="14" height="14" rx="3" fill="#38bdf8" />
            <text x="325" y="25" font-size="11.5" font-weight="700" fill="currentColor">Mantisa normalizada (M)</text>

            <text x="20" y="64" font-size="12" font-weight="800" fill="currentColor">Simple (32 bits · float)</text>
            <rect x="20" y="72" width="26" height="32" rx="5" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" stroke-width="2" />
            <text x="33" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#f43f5e">1</text>
            <rect x="50" y="72" width="90" height="32" rx="5" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2" />
            <text x="95" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#22c55e">8 bits</text>
            <rect x="144" y="72" width="210" height="32" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" />
            <text x="249" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#38bdf8">23 bits</text>
            <text x="368" y="92" font-size="11" fill="currentColor" opacity="0.75">4 Bytes · sesgo 127</text>

            <text x="20" y="126" font-size="12" font-weight="800" fill="currentColor">Doble (64 bits · double)</text>
            <rect x="20" y="134" width="26" height="32" rx="5" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" stroke-width="2" />
            <text x="33" y="154" text-anchor="middle" font-size="11" font-weight="800" fill="#f43f5e">1</text>
            <rect x="50" y="134" width="118" height="32" rx="5" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2" />
            <text x="109" y="154" text-anchor="middle" font-size="11" font-weight="800" fill="#22c55e">11 bits</text>
            <rect x="172" y="134" width="380" height="32" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" />
            <text x="362" y="154" text-anchor="middle" font-size="11" font-weight="800" fill="#38bdf8">52 bits</text>
            <text x="564" y="154" font-size="11" fill="currentColor" opacity="0.75">8 Bytes · sesgo 1023</text>

            <text x="20" y="188" font-size="12" font-weight="800" fill="currentColor">Cuádruple (128 bits)</text>
            <rect x="20" y="194" width="26" height="18" rx="4" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" stroke-width="1.5" />
            <rect x="50" y="194" width="145" height="18" rx="4" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="1.5" />
            <text x="122" y="207" text-anchor="middle" font-size="10" font-weight="800" fill="#22c55e">15 bits</text>
            <rect x="199" y="194" width="540" height="18" rx="4" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.5" />
            <text x="469" y="207" text-anchor="middle" font-size="10" font-weight="800" fill="#38bdf8">112 bits · 16 Bytes</text>
          </svg>
        </div>
        <div style="overflow-x:auto;margin-top:0.85rem;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Precisión</th>
                <th>Equivalente C/C++</th>
                <th>Bytes</th>
                <th>Bits totales</th>
                <th>Distribución (S + E + M)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Simple</strong></td><td><code>float</code></td><td>4</td><td>32</td><td><code>1 + 8 + 23</code></td></tr>
              <tr><td><strong>Doble</strong></td><td><code>double</code></td><td>8</td><td>64</td><td><code>1 + 11 + 52</code></td></tr>
              <tr><td><strong>Extendida</strong></td><td><code>long double</code></td><td>≥ 10</td><td>≥ 80</td><td>Según arquitectura (x87 80 bits)</td></tr>
              <tr><td><strong>Cuádruple</strong></td><td>Estándar de facto</td><td>16</td><td>128</td><td><code>1 + 15 + 112</code></td></tr>
            </tbody>
          </table>
        </div>
      `
    },
    {
      corto: "3. Especiales",
      titulo: "Valores Especiales: Cero, Infinitos y Subnormales",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 190" role="img" aria-label="Recta numérica de zonas IEEE 754: infinitos, normalizados, subnormales y ceros">
            <line x1="40" y1="95" x2="720" y2="95" stroke="currentColor" stroke-opacity="0.45" stroke-width="3" />
            <polygon points="44,89 28,95 44,101" fill="#f43f5e" />
            <polygon points="716,89 732,95 716,101" fill="#22c55e" />

            <rect x="46" y="72" width="76" height="46" rx="9" fill="rgba(244,63,94,0.2)" stroke="#f43f5e" stroke-width="2" />
            <text x="84" y="93" text-anchor="middle" font-size="13" font-weight="800" fill="#f43f5e">−∞</text>
            <text x="84" y="109" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.8">E=255, M=0</text>

            <rect x="130" y="76" width="135" height="38" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8" />
            <text x="197" y="99" text-anchor="middle" font-size="11" font-weight="700" fill="#38bdf8">Normalizados (−)</text>

            <rect x="273" y="76" width="78" height="38" rx="8" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="1.8" />
            <text x="312" y="94" text-anchor="middle" font-size="10" font-weight="800" fill="#f59e0b">Subnorm.</text>
            <text x="312" y="107" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.75">0.M × 2⁻¹²⁶</text>

            <rect x="357" y="68" width="46" height="54" rx="9" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2" />
            <text x="380" y="91" text-anchor="middle" font-size="11.5" font-weight="800" fill="#22c55e">−0 / +0</text>
            <text x="380" y="108" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.8">E=0, M=0</text>

            <rect x="409" y="76" width="78" height="38" rx="8" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="1.8" />
            <text x="448" y="94" text-anchor="middle" font-size="10" font-weight="800" fill="#f59e0b">Subnorm.</text>
            <text x="448" y="107" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.75">0.M × 2⁻¹²⁶</text>

            <rect x="495" y="76" width="135" height="38" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8" />
            <text x="562" y="99" text-anchor="middle" font-size="11" font-weight="700" fill="#38bdf8">Normalizados (+)</text>

            <rect x="638" y="72" width="76" height="46" rx="9" fill="rgba(34,197,94,0.2)" stroke="#22c55e" stroke-width="2" />
            <text x="676" y="93" text-anchor="middle" font-size="13" font-weight="800" fill="#22c55e">+∞</text>
            <text x="676" y="109" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.8">E=255, M=0</text>

            <text x="380" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#f59e0b">Zona alrededor del cero: sin «1.» implícito (E = 00000000₂)</text>
            <path d="M 312 72 L 312 48 L 448 48 L 448 72" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3" />
            <text x="380" y="160" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">Extremos (E = 11111111₂, M = 0) permiten continuar operando después de un desbordamiento (overflow).</text>
          </svg>
        </div>
        <div class="cards-grid" style="margin-top:0.85rem;">
          <div class="sys-tut-box">
            <div class="sys-tut-label">Cero positivo y negativo (±0)</div>
            <p style="margin:0.3rem 0 0;font-size:0.88rem;">Como la forma normalizada siempre asume un <code>1.</code> delante, el cero necesita patrón propio: <code>E = 0</code> y <code>M = 0</code>.</p>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">Infinitos (+∞ / −∞)</div>
            <p style="margin:0.3rem 0 0;font-size:0.88rem;">Todos los bits de <code>E = 1</code> (255) y <code>M = 0</code>. Permiten continuar operaciones tras un <em>overflow</em> sin detener el programa.</p>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">Subnormales (sin 1 implícito)</div>
            <p style="margin:0.3rem 0 0.45rem;font-size:0.88rem;"><code>E = 0</code> y <code>M ≠ 0</code>. Ejemplo de clase: <code>1 00000000 00100010001001010101010</code>.</p>
            <button type="button" class="btn btn-secondary btn-sm" data-slide-bin="1 00000000 00100010001001010101010">Cargar subnormal de clase ↑</button>
          </div>
        </div>
      `
    },
    {
      corto: "4. QNaN / SNaN",
      titulo: "Valores No Numéricos: QNaN vs. SNaN",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 210" role="img" aria-label="Árbol de decisión de NaN: bit más significativo de la mantisa distingue QNaN de SNaN">
            <rect x="220" y="14" width="320" height="46" rx="10" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2" />
            <text x="380" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f59e0b">E = 11111111₂ (255)  y  Mantisa ≠ 0</text>
            <text x="380" y="51" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.8">Identifica un valor NaN («Not a Number»)</text>

            <line x1="380" y1="60" x2="380" y2="82" stroke="currentColor" stroke-opacity="0.4" stroke-width="2" />
            <rect x="260" y="82" width="240" height="28" rx="7" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8" />
            <text x="380" y="100" text-anchor="middle" font-size="11.5" font-weight="800" fill="#38bdf8">Miramos el MSB de la Mantisa (bit 22)</text>

            <path d="M 300 110 L 185 138" stroke="#22c55e" stroke-width="2.2" />
            <path d="M 460 110 L 575 138" stroke="#f43f5e" stroke-width="2.2" />

            <rect x="38" y="138" width="295" height="60" rx="10" fill="rgba(34,197,94,0.14)" stroke="#22c55e" stroke-width="2" />
            <text x="185" y="159" text-anchor="middle" font-size="12.5" font-weight="800" fill="#22c55e">Bit 22 = 1 → QNaN (Quiet NaN)</text>
            <text x="185" y="177" text-anchor="middle" font-size="11" fill="currentColor">Significa: «Indeterminado» (ej. 0 / 0)</text>
            <text x="185" y="191" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">Se propaga silenciosamente sin interrupción</text>

            <rect x="427" y="138" width="295" height="60" rx="10" fill="rgba(244,63,94,0.14)" stroke="#f43f5e" stroke-width="2" />
            <text x="575" y="159" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f43f5e">Bit 22 = 0 → SNaN (Signalling NaN)</text>
            <text x="575" y="177" text-anchor="middle" font-size="11" fill="currentColor">Significa: «Operación no válida»</text>
            <text x="575" y="191" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">Señaliza excepción o dato sin inicializar</text>
          </svg>
        </div>
        <div class="cards-grid" style="margin-top:0.85rem;">
          <div class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo QNaN de clase (MSB mantisa = 1)</div>
            ${renderRegistroVisual("0", "11111111", "10000100000000000000000")}
            <button type="button" class="btn btn-secondary btn-sm" style="margin-top:0.5rem;" data-slide-bin="0 11111111 10000100000000000000000">Cargar QNaN ↑</button>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo SNaN de clase (MSB mantisa = 0)</div>
            ${renderRegistroVisual("1", "11111111", "00100010001001010101010")}
            <button type="button" class="btn btn-secondary btn-sm" style="margin-top:0.5rem;" data-slide-bin="1 11111111 00100010001001010101010">Cargar SNaN ↑</button>
          </div>
        </div>
      `
    },
    {
      corto: "5. Fórmulas",
      titulo: "Fracciones Binarias, el «1.» Implícito y Fórmulas",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 205" role="img" aria-label="Escalera visual de pesos fraccionarios binarios 0.1101 igual a 0.8125 más el 1 implícito">
            <rect x="26" y="42" width="118" height="74" rx="10" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 3" />
            <text x="85" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#f59e0b">1. implícito</text>
            <text x="85" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#f59e0b">1.</text>
            <text x="85" y="109" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.75">No gasta bit</text>

            <rect x="160" y="42" width="102" height="74" rx="10" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" />
            <text x="211" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2⁻¹ = 0.5</text>
            <text x="211" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#38bdf8">1</text>
            <text x="211" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#22c55e">+0.5</text>

            <rect x="274" y="42" width="102" height="74" rx="10" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" />
            <text x="325" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2⁻² = 0.25</text>
            <text x="325" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#38bdf8">1</text>
            <text x="325" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#22c55e">+0.25</text>

            <rect x="388" y="42" width="102" height="74" rx="10" fill="rgba(148,163,184,0.12)" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5" />
            <text x="439" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2⁻³ = 0.125</text>
            <text x="439" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor" opacity="0.45">0</text>
            <text x="439" y="109" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.5">+0</text>

            <rect x="502" y="42" width="102" height="74" rx="10" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" />
            <text x="553" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2⁻⁴ = 0.0625</text>
            <text x="553" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#38bdf8">1</text>
            <text x="553" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#22c55e">+0.0625</text>

            <rect x="618" y="42" width="116" height="74" rx="10" fill="rgba(34,197,94,0.18)" stroke="#22c55e" stroke-width="2" />
            <text x="676" y="65" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Significando</text>
            <text x="676" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#22c55e">1.8125</text>
            <text x="676" y="107" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.75">M = 0.8125</text>

            <text x="380" y="152" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Analogía decimal: 0.1304₁₀ = 1×10⁻¹ + 3×10⁻² + 0×10⁻³ + 4×10⁻⁴</text>
            <text x="380" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#38bdf8">Fracción binaria: 0.1101₂ = 0.5 + 0.25 + 0 + 0.0625 = 0.8125₁₀ (en normalizado: 1 + M = 1.8125)</text>
          </svg>
        </div>
        <div class="cards-grid" style="margin-top:0.85rem;">
          <div class="sys-tut-box">
            <div class="sys-tut-label">Precisión Simple (32 bits)</div>
            <p class="mono" style="margin:0.35rem 0 0;font-size:0.88rem;">
              <strong>Normalizada (1 ≤ E ≤ 254):</strong><br/>
              V = (−1)<sup>S</sup> × (1 + M) × 2<sup>(E − 127)</sup><br/>
              <strong>Subnormal (E = 0, M ≠ 0):</strong><br/>
              V = (−1)<sup>S</sup> × M × 2<sup>−126</sup>
            </p>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">Precisión Doble (64 bits)</div>
            <p class="mono" style="margin:0.35rem 0 0;font-size:0.88rem;">
              <strong>Normalizada (1 ≤ E ≤ 2046):</strong><br/>
              V = (−1)<sup>S</sup> × (1 + M) × 2<sup>(E − 1023)</sup><br/>
              <strong>Subnormal (E = 0, M ≠ 0):</strong><br/>
              V = (−1)<sup>S</sup> × M × 2<sup>−1022</sup>
            </p>
          </div>
        </div>
      `
    },
    {
      corto: "6. Ejemplos",
      titulo: "Ejemplos Resueltos de Clase (Normalizados y Subnormal)",
      renderHtml: () => `
        <div class="cards-grid">
          <article class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo N.º 1 · Normalizado positivo</div>
            ${renderRegistroVisual("0", "00001100", "11010000000000000000000")}
            <p style="margin:0.45rem 0;font-size:0.88rem;">
              • <code>S = 0 (+)</code> · <code>E = 12</code> → <code>e = 12 − 127 = <strong>−115</strong></code><br/>
              • <code>M = 0.1101₂ = 0.8125</code> → <code>1 + M = <strong>1.8125</strong></code><br/>
              • Valor: <code>+1.8125 × 2⁻¹¹⁵</code> (<code>0x06680000</code>)
            </p>
            <button type="button" class="btn btn-primary btn-sm" data-slide-bin="0 00001100 11010000000000000000000">Cargar en Conversor ↑</button>
          </article>

          <article class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo N.º 2 · Normalizado negativo</div>
            ${renderRegistroVisual("1", "10001101", "01101000000000000000000")}
            <p style="margin:0.45rem 0;font-size:0.88rem;">
              • <code>S = 1 (−)</code> · <code>E = 141</code> → <code>e = 141 − 127 = <strong>+14</strong></code><br/>
              • <code>M = 0.01101₂ = 0.40625</code> → <code>1 + M = <strong>1.40625</strong></code><br/>
              • Valor: <code>−1.40625 × 2¹⁴ = <strong>−23040</strong></code> (<code>0xC6B40000</code>)
            </p>
            <button type="button" class="btn btn-primary btn-sm" data-slide-bin="1 10001101 01101000000000000000000">Cargar en Conversor ↑</button>
          </article>

          <article class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo 3 · Subnormal (E = 0)</div>
            ${renderRegistroVisual("0", "00000000", "11010000000000000000000")}
            <p style="margin:0.45rem 0;font-size:0.88rem;">
              • <code>S = 0 (+)</code> · <code>E = 0</code> → exponente fijo <code><strong>−126</strong></code><br/>
              • Sin <code>1.</code> implícito: <code>M = 0.1101₂ = <strong>0.8125</strong></code><br/>
              • Valor: <code>+0.8125 × 2⁻¹²⁶</code> (<code>0x00680000</code>)
            </p>
            <button type="button" class="btn btn-primary btn-sm" data-slide-bin="0 00000000 11010000000000000000000">Cargar en Conversor ↑</button>
          </article>
        </div>
      `
    },
    {
      corto: "7. Precisión",
      titulo: "Rango, Precisión (ULP) y el Error Binario de 0.1",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 210" role="img" aria-label="Espaciado entre números en punto flotante y truncamiento binario de 0.1 en 23 bits">
            <rect x="18" y="14" width="350" height="182" rx="12" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" stroke-width="1.6" />
            <text x="193" y="36" text-anchor="middle" font-size="12" font-weight="800" fill="#38bdf8">Densidad de valores representables</text>
            <line x1="40" y1="115" x2="346" y2="115" stroke="currentColor" stroke-opacity="0.4" stroke-width="2" />
            <line x1="55" y1="98" x2="55" y2="132" stroke="#22c55e" stroke-width="2" />
            <line x1="65" y1="102" x2="65" y2="128" stroke="#22c55e" stroke-width="2" />
            <line x1="75" y1="102" x2="75" y2="128" stroke="#22c55e" stroke-width="2" />
            <line x1="85" y1="102" x2="85" y2="128" stroke="#22c55e" stroke-width="2" />
            <line x1="105" y1="102" x2="105" y2="128" stroke="#38bdf8" stroke-width="2" />
            <line x1="125" y1="102" x2="125" y2="128" stroke="#38bdf8" stroke-width="2" />
            <line x1="145" y1="102" x2="145" y2="128" stroke="#38bdf8" stroke-width="2" />
            <line x1="185" y1="98" x2="185" y2="132" stroke="#f59e0b" stroke-width="2.5" />
            <line x1="225" y1="102" x2="225" y2="128" stroke="#f59e0b" stroke-width="2" />
            <line x1="265" y1="102" x2="265" y2="128" stroke="#f59e0b" stroke-width="2" />
            <line x1="325" y1="98" x2="325" y2="132" stroke="#f43f5e" stroke-width="2.5" />
            <text x="70" y="152" text-anchor="middle" font-size="10" fill="#22c55e">Muy denso</text>
            <text x="193" y="152" text-anchor="middle" font-size="10" fill="#f59e0b">Salto ULP × 2</text>
            <text x="315" y="152" text-anchor="middle" font-size="10" fill="#f43f5e">Más separado</text>
            <text x="193" y="178" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">Precisión ~1 parte en 10⁷ (~7 dígitos)</text>

            <rect x="388" y="14" width="354" height="182" rx="12" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" stroke-width="1.6" />
            <text x="565" y="36" text-anchor="middle" font-size="12" font-weight="800" fill="#f59e0b">¿Por qué 0.1₁₀ no es exacto en binario?</text>
            <text x="565" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">0.1₁₀ = 0.00011001100110011...₂ (infinito)</text>
            <rect x="412" y="82" width="224" height="36" rx="7" fill="rgba(34,197,94,0.18)" stroke="#22c55e" stroke-width="2" />
            <text x="524" y="105" text-anchor="middle" font-size="11.5" font-weight="800" fill="#22c55e">1.10011001100110011001101₂ (23 bits)</text>
            <rect x="642" y="82" width="78" height="36" rx="7" fill="rgba(244,63,94,0.16)" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="4 3" />
            <text x="681" y="105" text-anchor="middle" font-size="11" font-weight="700" fill="#f43f5e">se corta</text>
            <line x1="639" y1="74" x2="639" y2="128" stroke="#f43f5e" stroke-width="2.5" />
            <text x="565" y="150" text-anchor="middle" font-size="10.5" fill="currentColor">Almacenado: 0.100000001490116119384765625</text>
            <text x="565" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f59e0b">Error: +0.000000001490116119384765625</text>
          </svg>
        </div>
        <div class="cards-grid" style="margin-top:0.85rem;">
          <div class="sys-tut-box">
            <div class="sys-tut-label">Valor máximo normalizado (E = 254)</div>
            <p style="margin:0.3rem 0 0.45rem;font-size:0.88rem;"><code>0 11111110 11111111111111111111111</code> ≈ <strong>3.4028235 × 10³⁸</strong>.</p>
            <button type="button" class="btn btn-secondary btn-sm" data-slide-bin="0 11111110 11111111111111111111111">Cargar Máx. float ↑</button>
          </div>
          <div class="sys-tut-box">
            <div class="sys-tut-label">Mínima diferencia relativa (ULP)</div>
            <p style="margin:0.3rem 0 0.45rem;font-size:0.88rem;">Entre <code>E=1, M=1</code> y <code>E=1, M=2</code> hay <code>2⁻¹⁴⁹</code> (~1 parte en 10 millones). Prueba <code>0.1</code> en el conversor.</p>
            <button type="button" class="btn btn-secondary btn-sm" data-slide-dec="0.1">Cargar 0.1 (ver error) ↑</button>
          </div>
        </div>
      `
    },
    {
      corto: "8. Ejercicios",
      titulo: "Ejercicios de Clase (Interactivos para Proyectar)",
      renderHtml: () => `
        <div class="ieee-svg-stage">
          <svg viewBox="0 0 760 145" role="img" aria-label="Flujo visual en 4 pasos para convertir un número decimal a IEEE 754">
            <rect x="20" y="26" width="160" height="92" rx="11" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
            <text x="100" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#38bdf8">Paso 1 · Binario</text>
            <text x="100" y="75" text-anchor="middle" font-size="11" fill="currentColor">Convierte parte entera</text>
            <text x="100" y="92" text-anchor="middle" font-size="11" fill="currentColor">y fraccionaria a base 2</text>

            <path d="M 184 72 L 204 72" stroke="currentColor" stroke-opacity="0.5" stroke-width="2.5" />
            <polygon points="202,66 214,72 202,78" fill="#38bdf8" />

            <rect x="216" y="26" width="160" height="92" rx="11" fill="rgba(245,158,11,0.14)" stroke="#f59e0b" stroke-width="2" />
            <text x="296" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#f59e0b">Paso 2 · Normalizar</text>
            <text x="296" y="75" text-anchor="middle" font-size="11" fill="currentColor">Mueve el punto hasta</text>
            <text x="296" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">1.xxxx₂ × 2^e</text>

            <path d="M 380 72 L 400 72" stroke="currentColor" stroke-opacity="0.5" stroke-width="2.5" />
            <polygon points="398,66 410,72 398,78" fill="#f59e0b" />

            <rect x="412" y="26" width="160" height="92" rx="11" fill="rgba(34,197,94,0.14)" stroke="#22c55e" stroke-width="2" />
            <text x="492" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#22c55e">Paso 3 · Sesgo 127</text>
            <text x="492" y="75" text-anchor="middle" font-size="11" fill="currentColor">Calcula E = e + 127</text>
            <text x="492" y="92" text-anchor="middle" font-size="11" fill="currentColor">en 8 bits</text>

            <path d="M 576 72 L 596 72" stroke="currentColor" stroke-opacity="0.5" stroke-width="2.5" />
            <polygon points="594,66 606,72 594,78" fill="#22c55e" />

            <rect x="608" y="26" width="134" height="92" rx="11" fill="rgba(244,63,94,0.14)" stroke="#f43f5e" stroke-width="2" />
            <text x="675" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#f43f5e">Paso 4 · Registro</text>
            <text x="675" y="75" text-anchor="middle" font-size="11.5" font-weight="800" fill="currentColor">S | E | M</text>
            <text x="675" y="92" text-anchor="middle" font-size="10.5" fill="currentColor">32 bits (completa 0)</text>
          </svg>
        </div>

        <div class="cards-grid" style="margin-top:0.85rem;">
          <article class="ieee-ex-card">
            <div class="sys-tut-label">Ejercicio 1 · Decodificar a Decimal</div>
            <p style="margin:0.35rem 0 0.5rem;">¿Cuál es el valor decimal de:</p>
            ${renderRegistroVisual("1", "01111100", "11000000000000000000000")}
            <div class="header-actions" style="margin-top:0.6rem;">
              <button type="button" class="btn btn-primary btn-sm" data-toggle-ej="ej1">${ejerciciosResueltos.ej1 ? "Ocultar solución" : "Mostrar solución"}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-slide-bin="1 01111100 11000000000000000000000">Probar en Conversor ↑</button>
            </div>
            ${ejerciciosResueltos.ej1 ? `
              <div class="ieee-sol-box">
                • Bit de signo: <code>1</code> → <strong>negativo (−)</strong><br/>
                • Exponente: <code>01111100₂ = 124</code> → <code>e = 124 − 127 = <strong>−3</strong></code><br/>
                • Mantisa: <code>0.11₂ = 0.5 + 0.25 = 0.75</code> → <code>1 + M = <strong>1.75</strong></code><br/>
                • Valor final: <code>−1.75 × 2⁻³ = −1.75 / 8 = <strong>−0.21875</strong></code> (<code>0xBE600000</code>)
              </div>
            ` : ""}
          </article>

          <article class="ieee-ex-card">
            <div class="sys-tut-label">Ejercicio 2 · Codificar a Simple Precisión</div>
            <p style="margin:0.35rem 0 0.5rem;">¿Cuál es la representación IEEE-754 de <strong><code>347.625₁₀</code></strong>?</p>
            <div class="header-actions" style="margin-top:0.6rem;">
              <button type="button" class="btn btn-primary btn-sm" data-toggle-ej="ej2">${ejerciciosResueltos.ej2 ? "Ocultar solución" : "Mostrar solución"}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-slide-dec="347.625">Probar en Conversor ↑</button>
            </div>
            ${ejerciciosResueltos.ej2 ? `
              <div class="ieee-sol-box">
                • A binario: <code>347.625 = <strong>101011011.101₂</strong></code><br/>
                • Normalizar: <code>1.01011011101₂ × 2⁸</code><br/>
                • Signo: <code>0</code> · Exponente: <code>8 + 127 = 135 = <strong>10000111₂</strong></code><br/>
                • Mantisa (23 bits): <code>01011011101000000000000</code><br/>
                • Registro: <code>0 10000111 01011011101000000000000</code> (<code>0x43ADD000</code>)
              </div>
            ` : ""}
          </article>
        </div>
      `
    }
  ];

  function construirFormulaEnVivo(info) {
    if (info.tipo === "normalizado") {
      const signoVal = info.signo === 1 ? "−1" : "+1";
      return `
        <div class="ieee-formula-box">
          <div class="ieee-formula-label">Fórmula evaluada en tiempo real:</div>
          <div class="mono ieee-formula-main">
            (−1)<sup>${info.signo}</sup> × 2<sup>(${info.expCodificado} − 127)</sup> × ${info.mantisaValorExacto}
            = ${signoVal} × 2<sup>${info.expReal}</sup> × ${info.mantisaValorExacto}
            = <strong>${info.valorExacto}</strong>
          </div>
          <div class="muted mono" style="font-size:0.86rem;margin-top:0.35rem;">
            Notación científica binaria: <strong>${info.notacionBinariaCientifica}</strong>
          </div>
        </div>
      `;
    }

    if (info.tipo === "subnormal") {
      const signoVal = info.signo === 1 ? "−1" : "+1";
      return `
        <div class="ieee-formula-box">
          <div class="ieee-formula-label">Fórmula evaluada (Subnormal, sin 1 implícito):</div>
          <div class="mono ieee-formula-main">
            (−1)<sup>${info.signo}</sup> × 2<sup>−126</sup> × ${info.mantisaValorExacto}
            = ${signoVal} × 2<sup>−126</sup> × ${info.mantisaValorExacto}
            = <strong>${info.valorExacto}</strong>
          </div>
          <div class="muted mono" style="font-size:0.86rem;margin-top:0.35rem;">
            Notación científica binaria: <strong>${info.notacionBinariaCientifica}</strong>
          </div>
        </div>
      `;
    }

    if (info.tipo === "cero") {
      return `
        <div class="ieee-formula-box">
          <div class="ieee-formula-label">Caso especial: Exponente = 0 y Mantisa = 0</div>
          <div class="mono ieee-formula-main">
            Signo = ${info.signo} ⇒ Valor almacenado: <strong>${info.valorExacto}</strong>
          </div>
        </div>
      `;
    }

    if (info.tipo === "infinito") {
      return `
        <div class="ieee-formula-box">
          <div class="ieee-formula-label">Caso especial: Exponente = 255 (11111111₂) y Mantisa = 0</div>
          <div class="mono ieee-formula-main">
            Signo = ${info.signo} ⇒ Valor especial: <strong>${info.valorExacto}</strong>
          </div>
        </div>
      `;
    }

    return `
      <div class="ieee-formula-box">
        <div class="ieee-formula-label">Caso especial: Exponente = 255 (11111111₂) y Mantisa ≠ 0</div>
        <div class="mono ieee-formula-main">
          Representación de resultado indefinido: <strong>NaN (Not a Number)</strong>
        </div>
      </div>
    `;
  }

  function construirPasosDesglose(info) {
    const paso1 = info.signo === 0
      ? "Bit 31 = <code>0</code> → el número lleva signo <strong>positivo (+)</strong>."
      : "Bit 31 = <code>1</code> → el número lleva signo <strong>negativo (−)</strong>.";

    let paso2;
    if (info.tipo === "normalizado") {
      paso2 = `<code>1 ≤ E ≤ 254</code>: es un número <strong>normalizado</strong> con <code>1.</code> implícito delante de los 23 bits de mantisa.`;
    } else if (info.tipo === "subnormal") {
      paso2 = `<code>E = 0</code> y <code>Mantisa ≠ 0</code>: es <strong>subnormal</strong>; usa <code>0.</code> implícito y exponente fijo <code>−126</code>.`;
    } else if (info.tipo === "cero") {
      paso2 = `<code>E = 0</code> y <code>Mantisa = 0</code>: representa <strong>${info.valorExacto}</strong> (IEEE-754 distingue +0 y −0).`;
    } else if (info.tipo === "infinito") {
      paso2 = `<code>E = 255</code> y <code>Mantisa = 0</code>: representa <strong>${info.valorExacto}</strong> (desbordamiento o división por cero).`;
    } else {
      paso2 = `<code>E = 255</code> y <code>Mantisa ≠ 0</code>: patrón reservado para <strong>NaN</strong> (operación indeterminada).`;
    }

    let paso3;
    if (info.tipo === "normalizado") {
      paso3 = `Bits <code>${info.expBits}₂</code> = <strong>${info.expCodificado}₁₀</strong>. Restando el sesgo 127: <code>${info.expCodificado} − 127 = <strong>${info.expReal}</strong></code> (factor <code>2^${info.expReal}</code>).`;
    } else if (info.tipo === "subnormal" || info.tipo === "cero") {
      paso3 = `Bits <code>00000000₂</code> = <strong>0₁₀</strong> (valor reservado; potencia fija <code>2⁻¹²⁶</code>).`;
    } else {
      paso3 = `Bits <code>11111111₂</code> = <strong>255₁₀</strong> (exponente reservado para ±∞ y NaN).`;
    }

    const paso4 = info.mantisaValorExacto !== null
      ? `23 bits <code>${info.mantBits}</code> → significando <code>${info.bitImplicito}.${info.mantBits.replace(/0+$/, "") || "0"}₂</code> = <strong>${info.mantisaValorExacto}</strong>. Ensamblado Hex: <code>0x${info.hex8}</code>.`
      : `Mantisa = <code>${info.mantBits}</code> (hex <code>0x${info.hex8}</code>).`;

    return `
      <div class="comp-steps-grid" style="margin-top:0.85rem;">
        <article class="comp-step-card">
          <div class="comp-step-badge">1. Bit de Signo</div>
          <p style="margin:0;font-size:0.9rem;">${paso1}</p>
        </article>
        <article class="comp-step-card">
          <div class="comp-step-badge">2. Clasificación IEEE-754</div>
          <p style="margin:0;font-size:0.9rem;">${paso2}</p>
        </article>
        <article class="comp-step-card">
          <div class="comp-step-badge">3. Exponente (Sesgo 127)</div>
          <p style="margin:0;font-size:0.9rem;">${paso3}</p>
        </article>
        <article class="comp-step-card">
          <div class="comp-step-badge">4. Mantisa y Hexadecimal</div>
          <p style="margin:0;font-size:0.9rem;">${paso4}</p>
        </article>
      </div>
    `;
  }

  function renderIEEE754() {
    const cont = document.getElementById("ieee754-contenido");
    if (!cont) return;

    const info = SN.ieee754Descomponer(u32Actual);
    const errorStr = SN.ieee754ErrorConversion(textoDecimalIngresado, u32Actual);
    const esExacto = errorStr === "0";
    const mostrarPesos = SN.estado.ayudas === "completo";

    // Bits de exponente (bits 30..23)
    const expBitsHtml = info.expBits.split("").map((b, idx) => {
      const bitPos = 30 - idx;
      const peso = Math.pow(2, 7 - idx);
      return `
        <div class="ieee-bit-wrap">
          <span class="ieee-bit-idx">${mostrarPesos ? peso : `b${bitPos}`}</span>
          <button type="button" class="ieee-bit-btn ${b === "1" ? "on" : ""}" data-ieee-bit="${bitPos}" aria-label="Bit ${bitPos} del exponente, valor ${b}">${b}</button>
        </div>
      `;
    }).join("");

    // Bits de mantisa (bits 22..0)
    const mantBitsHtml = info.mantBits.split("").map((b, idx) => {
      const bitPos = 22 - idx;
      return `
        <div class="ieee-bit-wrap">
          <span class="ieee-bit-idx">${bitPos}</span>
          <button type="button" class="ieee-bit-btn ${b === "1" ? "on" : ""}" data-ieee-bit="${bitPos}" aria-label="Bit ${bitPos} de la mantisa, valor ${b}">${b}</button>
        </div>
      `;
    }).join("");

    const binFormateado = `${info.signo} ${info.expBits} ${info.mantBits}`;

    cont.innerHTML = `
      <div class="panel">
        <div class="ieee-presets">
          <span class="muted" style="font-size:0.84rem;font-weight:700;">Casos de prueba:</span>
          ${PRESETS.map((p) => `<button type="button" class="btn btn-ghost btn-sm" data-ieee-preset="${p.id}">${p.label}</button>`).join("")}
          <button type="button" class="btn btn-secondary btn-sm" id="ieee-btn-teoria" style="margin-left:auto;">¿Cómo funciona IEEE-754?</button>
        </div>

        <div class="ieee-class-presets">
          <span class="muted" style="font-size:0.82rem;font-weight:700;">Ejemplos de clase (PPTX):</span>
          ${PRESETS_CLASE.map((pc, idx) => `<button type="button" class="btn btn-ghost btn-sm" data-ieee-clase="${idx}">${pc.label}</button>`).join("")}
        </div>

        <div class="ieee-status-bar">
          <span class="base-pill base-hex destino"><span class="pill-role">TIPO:</span> ${info.tipoEtiqueta}</span>
          <span class="mono muted" style="font-size:0.9rem;">32 bits · Precisión Simple (<code>float32</code>)</span>
        </div>

        <div class="ieee-fields-grid">
          <div class="ieee-field-block ieee-sign">
            <div class="ieee-field-head">
              <strong>Signo (1 bit)</strong>
              <span class="mono">${info.signo === 0 ? "+ (Positivo)" : "− (Negativo)"}</span>
            </div>
            <div class="ieee-bits-strip" style="justify-content:center;">
              <div class="ieee-bit-wrap">
                <span class="ieee-bit-idx">31</span>
                <button type="button" class="ieee-bit-btn ${info.signo === 1 ? "on" : ""}" data-ieee-bit="31" aria-label="Bit 31 de signo, valor ${info.signo}">${info.signo}</button>
              </div>
            </div>
            <span class="muted" style="font-size:0.78rem;text-align:center;">(−1)<sup>${info.signo}</sup> = ${info.signo === 0 ? "+1" : "−1"}</span>
          </div>

          <div class="ieee-field-block ieee-exp">
            <div class="ieee-field-head">
              <strong>Exponente (8 bits · sesgo 127)</strong>
              <span class="mono">E = ${info.expCodificado} ${info.expReal !== null ? `(real: ${info.expReal})` : "(Especial)"}</span>
            </div>
            <div class="ieee-bits-strip">${expBitsHtml}</div>
            <div class="ieee-field-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="ieee-exp-menos" title="Restar 1 al exponente (dividir por 2)">−1 (÷2)</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ieee-exp-mas" title="Sumar 1 al exponente (multiplicar por 2)">+1 (×2)</button>
            </div>
          </div>

          <div class="ieee-field-block ieee-mant">
            <div class="ieee-field-head">
              <strong>Mantisa / Fracción (23 bits)</strong>
              <span class="mono">${info.mantisaValorExacto !== null ? `Significando: ${info.mantisaValorExacto}` : "Patrón especial"}</span>
            </div>
            <div class="ieee-bits-strip">
              ${info.bitImplicito !== null ? `
                <div class="ieee-bit-wrap" title="Bit implícito (no ocupa espacio en memoria)">
                  <span class="ieee-bit-idx">impl.</span>
                  <span class="ieee-implicit-bit">${info.bitImplicito}.</span>
                </div>
              ` : ""}
              ${mantBitsHtml}
            </div>
            <div class="ieee-field-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="ieee-mant-menos" title="Decrementar 1 ULP (mínimo paso representable)">−1 ULP</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ieee-mant-mas" title="Incrementar 1 ULP (mínimo paso representable)">+1 ULP</button>
            </div>
          </div>
        </div>

        ${mensajeError ? `<div class="feedback-box error" style="margin-top:0.85rem;"><strong>Validación educativa:</strong> ${mensajeError}</div>` : ""}

        <div class="ieee-io-grid">
          <div class="ieee-io-card">
            <label class="ieee-io-label" for="ieee-input-dec">Valor decimal ingresado ("You entered")</label>
            <div class="ieee-input-row">
              <input type="text" id="ieee-input-dec" class="sys-input" value="${textoDecimalIngresado}" aria-label="Valor decimal ingresado" />
              <button type="button" class="btn btn-primary btn-sm" id="ieee-btn-dec">Convertir</button>
            </div>
            <span class="muted" style="font-size:0.78rem;">Acepta decimales, notación científica (<code>1.5e-3</code>), <code>Infinity</code>, <code>-Infinity</code> y <code>NaN</code>.</span>
          </div>

          <div class="ieee-io-card">
            <div class="ieee-io-label">Valor realmente almacenado en float (32 bits)</div>
            <div class="ieee-readonly-val mono" id="ieee-out-exacto">${info.valorExacto}</div>
            <span class="muted" style="font-size:0.78rem;">Valor decimal exacto del patrón binario de 32 bits sin truncar.</span>
          </div>

          <div class="ieee-io-card">
            <div class="ieee-io-label">Error debido a la conversión</div>
            <div class="ieee-error-val mono ${esExacto ? "exacto" : "con-error"}" id="ieee-out-error">
              ${esExacto ? "0 (Representación exacta)" : errorStr}
            </div>
            <span class="muted" style="font-size:0.78rem;">Diferencia exacta: <code>almacenado − ingresado</code>.</span>
          </div>

          <div class="ieee-io-card">
            <label class="ieee-io-label" for="ieee-input-bin">Representación Binaria (1 + 8 + 23 bits)</label>
            <div class="ieee-input-row">
              <input type="text" id="ieee-input-bin" class="sys-input" style="font-size:0.95rem;" value="${binFormateado}" aria-label="Representación binaria de 32 bits" />
              <button type="button" class="btn btn-secondary btn-sm" id="ieee-btn-bin">Aplicar</button>
            </div>
          </div>

          <div class="ieee-io-card">
            <label class="ieee-io-label" for="ieee-input-hex">Representación Hexadecimal (32 bits)</label>
            <div class="ieee-input-row">
              <input type="text" id="ieee-input-hex" class="sys-input" value="0x${info.hex8}" aria-label="Representación hexadecimal de 32 bits" />
              <button type="button" class="btn btn-secondary btn-sm" id="ieee-btn-hex">Aplicar</button>
            </div>
          </div>
        </div>

        ${construirFormulaEnVivo(info)}
        ${construirPasosDesglose(info)}
      </div>

      <section class="panel ${modoProyeccion ? "ieee-proyeccion" : ""}" id="ieee-clase-presentacion" style="margin-top:1rem;">
        <div class="ieee-slide-header">
          <div>
            <h3 style="margin:0 0 0.2rem;">📘 Presentación Visual de Clase: La Norma IEEE 754</h3>
            <span class="muted" style="font-size:0.86rem;">Material de clase (Sistemas Digitales) ilustrado con diagramas e interactivo · Lámina <strong>${diapositivaActiva + 1} de ${LAMINAS_CLASE.length}</strong></span>
          </div>
          <div class="header-actions">
            ${modoProyeccion ? `<button type="button" class="icon-btn" id="ieee-proy-tema" title="Cambiar tema claro/oscuro" aria-label="Cambiar tema">☀ / ☾</button>` : ""}
            <button type="button" class="btn ${modoProyeccion ? "btn-danger" : "btn-secondary"} btn-sm" id="ieee-btn-proyeccion">${modoProyeccion ? "✕ Salir proyección (Esc)" : "🖥 Proyectar pantalla completa"}</button>
            <button type="button" class="btn btn-primary btn-sm" id="ieee-btn-ir-juego">Practicar en Desafío IEEE-754 →</button>
          </div>
        </div>

        <div class="ieee-slide-tabs" role="tablist" aria-label="Láminas de la presentación IEEE 754">
          ${LAMINAS_CLASE.map((lam, i) => `
            <button type="button" class="ieee-slide-tab ${i === diapositivaActiva ? "active" : ""}" data-slide-idx="${i}">${lam.corto}</button>
          `).join("")}
        </div>

        <div class="progress-bar" style="margin:0.65rem 0 0.9rem;">
          <div class="progress-fill" style="width:${Math.round(((diapositivaActiva + 1) / LAMINAS_CLASE.length) * 100)}%"></div>
        </div>

        <div class="ieee-slide-card">
          <h4 style="margin:0 0 0.75rem;font-size:1.15rem;">${LAMINAS_CLASE[diapositivaActiva].titulo}</h4>
          ${LAMINAS_CLASE[diapositivaActiva].renderHtml()}
        </div>

        <div class="sys-tut-nav" style="margin-top:0.9rem;">
          <button type="button" class="btn btn-secondary btn-sm" id="ieee-slide-prev" ${diapositivaActiva === 0 ? "disabled" : ""}>← Lámina anterior</button>
          <span class="muted" style="font-size:0.8rem;">Tip: puedes usar las flechas ← y → del teclado</span>
          <button type="button" class="btn btn-primary btn-sm" id="ieee-slide-next" ${diapositivaActiva === LAMINAS_CLASE.length - 1 ? "disabled" : ""}>Siguiente lámina →</button>
        </div>
      </section>
    `;

    // Eventos de presets rápidos
    cont.querySelectorAll("[data-ieee-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = PRESETS.find((p) => p.id === btn.dataset.ieeePreset);
        if (!preset) return;
        if (preset.tipo === "dec") {
          const res = SN.ieee754ParsearDecimal(preset.val);
          if (res.ok) cargarEnConversor(res.u32, preset.val, false);
        } else {
          cargarEnConversor(preset.u32 >>> 0, preset.dec, false);
        }
      });
    });

    // Eventos de ejemplos de clase (barra superior)
    cont.querySelectorAll("[data-ieee-clase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pc = PRESETS_CLASE[Number(btn.dataset.ieeeClase)];
        if (!pc) return;
        if (pc.tipo === "bin") {
          const res = SN.ieee754ParsearBinario(pc.val);
          if (res.ok) cargarEnConversor(res.u32, undefined, false);
        } else {
          const res = SN.ieee754ParsearDecimal(pc.val);
          if (res.ok) cargarEnConversor(res.u32, pc.val, false);
        }
      });
    });

    // Evento bit individual (bits 31..0)
    cont.querySelectorAll("[data-ieee-bit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bitPos = Number(btn.dataset.ieeeBit);
        u32Actual = (u32Actual ^ (1 << bitPos)) >>> 0;
        textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
        mensajeError = "";
        renderIEEE754();
      });
    });

    // Controles de paso Exponente (+1/-1) y Mantisa (+1/-1 ULP)
    cont.querySelector("#ieee-exp-menos").addEventListener("click", () => {
      u32Actual = SN.ieee754PasoExponente(u32Actual, -1);
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    });
    cont.querySelector("#ieee-exp-mas").addEventListener("click", () => {
      u32Actual = SN.ieee754PasoExponente(u32Actual, 1);
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    });
    cont.querySelector("#ieee-mant-menos").addEventListener("click", () => {
      u32Actual = SN.ieee754PasoMantisa(u32Actual, -1);
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    });
    cont.querySelector("#ieee-mant-mas").addEventListener("click", () => {
      u32Actual = SN.ieee754PasoMantisa(u32Actual, 1);
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    });

    // Inputs editables: Decimal, Binario y Hexadecimal
    const aplicarDecimal = () => {
      const inp = cont.querySelector("#ieee-input-dec");
      const res = SN.ieee754ParsearDecimal(inp.value);
      if (!res.ok) {
        mensajeError = res.error;
        renderIEEE754();
        return;
      }
      u32Actual = res.u32;
      textoDecimalIngresado = res.textoNormalizado;
      mensajeError = "";
      renderIEEE754();
    };

    const aplicarBinario = () => {
      const inp = cont.querySelector("#ieee-input-bin");
      const res = SN.ieee754ParsearBinario(inp.value);
      if (!res.ok) {
        mensajeError = res.error;
        renderIEEE754();
        return;
      }
      u32Actual = res.u32;
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    };

    const aplicarHex = () => {
      const inp = cont.querySelector("#ieee-input-hex");
      const res = SN.ieee754ParsearHex(inp.value);
      if (!res.ok) {
        mensajeError = res.error;
        renderIEEE754();
        return;
      }
      u32Actual = res.u32;
      textoDecimalIngresado = SN.ieee754ExactoDecimal(u32Actual);
      mensajeError = "";
      renderIEEE754();
    };

    const inpDec = cont.querySelector("#ieee-input-dec");
    const inpBin = cont.querySelector("#ieee-input-bin");
    const inpHex = cont.querySelector("#ieee-input-hex");

    cont.querySelector("#ieee-btn-dec").addEventListener("click", aplicarDecimal);
    inpDec.addEventListener("change", aplicarDecimal);
    inpDec.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); aplicarDecimal(); }
    });

    cont.querySelector("#ieee-btn-bin").addEventListener("click", aplicarBinario);
    inpBin.addEventListener("change", aplicarBinario);
    inpBin.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); aplicarBinario(); }
    });

    cont.querySelector("#ieee-btn-hex").addEventListener("click", aplicarHex);
    inpHex.addEventListener("change", aplicarHex);
    inpHex.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); aplicarHex(); }
    });

    cont.querySelector("#ieee-btn-teoria").addEventListener("click", () => SN.Teoria.abrirCapsula("ieee754"));
    cont.querySelector("#ieee-btn-ir-juego").addEventListener("click", () => {
      if (modoProyeccion) establecerModoProyeccion(false, false);
      SN.navegar("juegos");
      if (SN.Juegos && SN.Juegos.lanzarJuego) {
        SN.Juegos.lanzarJuego("ieee754");
      }
    });

    // Eventos de la presentación visual de clase
    cont.querySelectorAll("[data-slide-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        diapositivaActiva = Number(btn.dataset.slideIdx);
        renderIEEE754();
      });
    });

    cont.querySelector("#ieee-slide-prev").addEventListener("click", () => {
      if (diapositivaActiva > 0) {
        diapositivaActiva--;
        renderIEEE754();
      }
    });

    cont.querySelector("#ieee-slide-next").addEventListener("click", () => {
      if (diapositivaActiva < LAMINAS_CLASE.length - 1) {
        diapositivaActiva++;
        renderIEEE754();
      }
    });

    cont.querySelector("#ieee-btn-proyeccion").addEventListener("click", () => {
      establecerModoProyeccion(!modoProyeccion, true);
    });

    const btnProyTema = cont.querySelector("#ieee-proy-tema");
    if (btnProyTema) {
      btnProyTema.addEventListener("click", () => {
        SN.estado.tema = SN.estado.tema === "dark" ? "light" : "dark";
        SN.guardarEstado();
        document.documentElement.setAttribute("data-theme", SN.estado.tema);
      });
    }

    cont.querySelectorAll("[data-slide-bin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = SN.ieee754ParsearBinario(btn.dataset.slideBin);
        if (res.ok) {
          if (modoProyeccion) establecerModoProyeccion(false, false);
          cargarEnConversor(res.u32, undefined, true);
        }
      });
    });

    cont.querySelectorAll("[data-slide-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = SN.ieee754ParsearDecimal(btn.dataset.slideDec);
        if (res.ok) {
          if (modoProyeccion) establecerModoProyeccion(false, false);
          cargarEnConversor(res.u32, btn.dataset.slideDec, true);
        }
      });
    });

    cont.querySelectorAll("[data-toggle-ej]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.toggleEj;
        ejerciciosResueltos[k] = !ejerciciosResueltos[k];
        renderIEEE754();
      });
    });

    if (!tecladoRegistrado) {
      tecladoRegistrado = true;
      document.addEventListener("keydown", (e) => {
        const vista = document.getElementById("view-ieee754");
        if (!vista || !vista.classList.contains("active")) return;
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "Escape" && modoProyeccion) {
          establecerModoProyeccion(false, false);
          return;
        }
        if ((e.key === "ArrowRight" || e.key === "PageDown") && diapositivaActiva < LAMINAS_CLASE.length - 1) {
          diapositivaActiva++;
          renderIEEE754();
        } else if ((e.key === "ArrowLeft" || e.key === "PageUp") && diapositivaActiva > 0) {
          diapositivaActiva--;
          renderIEEE754();
        }
      });

      document.addEventListener("fullscreenchange", () => {
        if (fullscreenPropio && !document.fullscreenElement && modoProyeccion) {
          fullscreenPropio = false;
          establecerModoProyeccion(false, false);
        }
      });
    }
  }

  function abrirPresentacionClase(indice) {
    if (typeof indice === "number" && indice >= 0 && indice < LAMINAS_CLASE.length) {
      diapositivaActiva = indice;
    } else {
      diapositivaActiva = 0;
    }
    renderIEEE754();
    setTimeout(() => {
      const pres = document.getElementById("ieee-clase-presentacion");
      if (pres) pres.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }

  function salirProyeccion() {
    if (modoProyeccion) establecerModoProyeccion(false, false);
  }

  window.SisteNume.IEEE754 = {
    renderIEEE754,
    abrirPresentacionClase,
    salirProyeccion
  };
})();
