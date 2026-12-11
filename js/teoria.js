/* ==========================================================================
   js/teoria.js — Micro-cápsulas pedagógicas y Mini-Guía interactiva
   ========================================================================== */
(function () {
  "use strict";

  const CAPSULAS = {
    binario: {
      titulo: "Sistema Binario (Base 2) — Pesos posicionales",
      html: `
        <p>El sistema binario usa solo dos símbolos: <strong>0</strong> (apagado) y <strong>1</strong> (encendido). Cada posición vale el doble que la de su derecha (potencias de 2).</p>
        <div class="theory-capsule">
          <strong>Regla práctica (MSB → LSB):</strong> Lee siempre de izquierda (bit más significativo) a derecha (bit menos significativo): <code>128 · 64 · 32 · 16 · 8 · 4 · 2 · 1</code>. Solo suma los pesos donde hay un <strong>1</strong>.
        </div>
        <p><strong>Ejemplo:</strong> <code>0101₂</code> = <code>4 + 1</code> = <strong>5₁₀</strong>.</p>
      `
    },
    octal: {
      titulo: "Sistema Octal (Base 8) — Atajo de bloques de 3 bits",
      html: `
        <p>El octal usa dígitos del <strong>0 al 7</strong> (nunca 8 ni 9). Como 2³ = 8, cada dígito octal equivale exactamente a <strong>3 bits</strong>.</p>
        <div class="theory-capsule">
          <strong>Atajo sin pasar por Decimal:</strong> Agrupa los bits de derecha a izquierda de a 3 (pesos <code>4-2-1</code>).<br/>
          Ejemplo: <code>110 011₂</code> → <code>110</code>(6) y <code>011</code>(3) ⇒ <strong>63₈</strong>.
        </div>
      `
    },
    hex: {
      titulo: "Sistema Hexadecimal (Base 16) — Bloques de 4 bits (Nibbles)",
      html: `
        <p>Usa 16 símbolos: <strong>0–9</strong> y <strong>A=10, B=11, C=12, D=13, E=14, F=15</strong>. Como 2⁴ = 16, cada dígito hexadecimal equivale exactamente a <strong>4 bits</strong>.</p>
        <div class="theory-capsule">
          <strong>Atajo sin pasar por Decimal:</strong> Agrupa de a 4 bits (pesos <code>8-4-2-1</code>).<br/>
          Ejemplo: <code>1010 1111₂</code> → <code>1010</code>(10=A) y <code>1111</code>(15=F) ⇒ <strong>0xAF</strong>.
        </div>
      `
    },
    bcd: {
      titulo: "Código BCD (8421) — ¡No lo confundas con Binario puro!",
      html: `
        <p><strong>BCD (Binary-Coded Decimal)</strong> codifica <em>cada dígito decimal por separado</em> usando 4 bits (<code>8-4-2-1</code>). Es el código que usan relojes digitales y displays de 7 segmentos.</p>
        <div class="theory-capsule">
          <strong>Diferencia clave con el número 12₁₀:</strong><br/>
          • En <strong>Binario puro</strong>: <code>1100₂</code> (8 + 4 = 12).<br/>
          • En <strong>BCD 8421</strong>: <code>0001 0010</code> (el dígito 1 y el dígito 2 por separado).<br/>
          <strong>¡Atención!</strong> En BCD los valores del <code>1010</code> (10) al <code>1111</code> (15) son <strong>códigos prohibidos / inválidos</strong>.
        </div>
      `
    },
    impostor: {
      titulo: "Cómo detectar al Impostor entre sistemas",
      html: `
        <p>Para atrapar rápidamente la tarjeta falsa, aplica estos 3 filtros:</p>
        <ol>
          <li><strong>Filtro de símbolos ilegales:</strong> ¿Hay un <code>8</code> o <code>9</code> en Octal? ¿Un código <code>1010–1111</code> en BCD? Si es así, es inválido al instante.</li>
          <li><strong>Filtro Binario vs. BCD:</strong> Para números mayores a 9, el BCD siempre ocupa bloques de 4 bits por dígito decimal (ej. 14 = <code>0001 0100</code>, nunca <code>1110</code>).</li>
          <li><strong>Atajos de agrupación:</strong> Convierte rápido los bloques de 3 bits (Octal) o 4 bits (Hex) para comparar con Decimal.</li>
        </ol>
      `
    },
    complementos: {
      titulo: "Resta Binaria por Complemento a 1 y a 2",
      html: `
        <p><strong>¿Por qué se resta sumando complementos?</strong> Las computadoras reutilizan el mismo circuito sumador para restar: convierten <code>A − B</code> en una suma <code>A + (−B)</code>.</p>
        <div class="theory-capsule">
          <strong>1. Complemento a 1 (C1):</strong> Invierte todos los bits del sustraendo <code>B</code> (<code>0 ↔ 1</code>) y suma <code>A + C1(B)</code>.<br/>
          • Si <strong>Carry final = 1</strong> (<code>A &gt; B</code>): resultado positivo. Aplica <strong>acarreo circular</strong>: suma ese <code>1</code> al bit de la derecha.<br/>
          • Si <strong>Carry final = 0</strong> (<code>A &lt; B</code>): resultado negativo en C1. Invierte los bits del resultado y antepón <code>−</code>. <em>(Si <code>A = B</code>, da <code>1111₂</code>, el «doble cero» <code>−0</code>).</em>
        </div>
        <div class="theory-capsule">
          <strong>2. Complemento a 2 (C2):</strong> Es <code>C1(B) + 1</code>. <em>Atajo rápido:</em> copia de derecha a izquierda hasta el primer <code>1</code> inclusive e invierte todo lo que quede a su izquierda. Luego suma <code>A + C2(B)</code>:<br/>
          • Si <strong>Carry final = 1</strong> (<code>A ≥ B</code>): resultado positivo directo. <strong>Descarta el carry</strong> (no hace falta segunda suma).<br/>
          • Si <strong>Carry final = 0</strong> (<code>A &lt; B</code>): resultado negativo en C2 (salvo si <code>B = 0</code>). Aplica otra vez C2 (invertir + 1) al resultado y antepón <code>−</code>.
        </div>
        <p class="muted" style="margin:0;font-size:0.88rem;"><strong>¿Por qué las CPU modernas usan C2?</strong> Porque tiene un único cero (<code>0000₂</code>) y resuelve cualquier resta en una sola suma sin acarreo circular.</p>
        <div class="theory-capsule" style="margin-top:0.65rem;">
          <strong>Flags del microprocesador tras la resta (ALU):</strong><br/>
          • <code>CF</code> (Carry/Borrow): indica préstamo sin signo (en <strong>x86</strong>, <code>CF = ¬Cout</code>; en <strong>ARM/ALU</strong>, <code>C = Cout</code>).<br/>
          • <code>ZF</code> (Zero): <code>1</code> si todos los bits del resultado son <code>0</code>.<br/>
          • <code>SF</code> (Sign): copia del bit más significativo (MSB).<br/>
          • <code>OF</code> (Overflow): desbordamiento con signo (<code>cₙ ⊕ cₙ₋₁</code> en C2).<br/>
          • <code>AF</code> / <code>PF</code>: préstamo del nibble bajo y paridad par de unos.<br/>
          En instrucciones <code>SBB</code> / <code>SBC</code>, el flag <code>CF</code> previo entra como préstamo en la resta siguiente.
        </div>
      `
    },
    ieee754: {
      titulo: "Notación de Punto Flotante IEEE-754 (32 bits)",
      html: `
        <p>El estándar <strong>IEEE-754 de precisión simple</strong> representa números reales (con parte fraccionaria, muy grandes o muy pequeños) usando exactamente <strong>32 bits</strong> divididos en tres campos:</p>
        <div class="theory-capsule">
          <strong>1) Signo (1 bit · bit 31):</strong> <code>0</code> = positivo (<code>+</code>), <code>1</code> = negativo (<code>−</code>).<br/>
          <strong>2) Exponente (8 bits · sesgo 127):</strong> almacena <code>E = exponente_real + 127</code> para cubrir potencias negativas y positivas sin otro bit de signo.<br/>
          <strong>3) Mantisa / Fracción (23 bits):</strong> parte fraccionaria binaria. En números normalizados lleva un <strong><code>1.</code> implícito</strong> delante (24 bits efectivos de precisión).
        </div>
        <div class="theory-capsule">
          <strong>Fórmula general (normalizados, <code>1 ≤ E ≤ 254</code>):</strong><br/>
          <code>(−1)^S × 2^(E − 127) × (1 + Mantisa)</code><br/>
          • Si <strong><code>E = 0</code></strong>: representa <code>±0</code> (si Mantisa = 0) o <strong>números subnormales</strong> (<code>0.</code> implícito y exponente fijo <code>2⁻¹²⁶</code>).<br/>
          • Si <strong><code>E = 255</code></strong>: representa <code>±Infinity</code> (si Mantisa = 0) o <code>NaN</code> (<strong>QNaN</strong> si el primer bit de Mantisa es <code>1</code> = indeterminado; <strong>SNaN</strong> si es <code>0</code> = operación no válida).
        </div>
        <p class="muted" style="margin:0;font-size:0.88rem;"><strong>Formatos del estándar:</strong> Simple (32 bits: <code>1+8+23</code>) y Doble (64 bits: <code>1+11+52</code>, sesgo 1023). <strong>¿Por qué <code>0.1</code> tiene error?</strong> En base 2 es periódico infinito (<code>0.000110011...₂</code>) y se redondea a <code>0.100000001490116119384765625</code>.</p>
      `
    }
  };

  /* ---- Tutorial inicial paso a paso por cada sistema de numeración ---- */
  const TUTORIAL_SISTEMAS = [
    {
      clave: "decimal",
      nombre: "Decimal",
      base: "Base 10",
      simbolos: "0, 1, 2, 3, 4, 5, 6, 7, 8, 9",
      regla: "Es el sistema cotidiano. Cada posición vale 10 veces más que la de su derecha (unidades, decenas, centenas: 1000 · 100 · 10 · 1).",
      ejemplo: "25₁₀ = (2 × 10) + (5 × 1) = 20 + 5",
      cuidado: "En SisteNume verás el subíndice ₁₀ (como 25₁₀) para diferenciarlo claramente de otros sistemas."
    },
    {
      clave: "binario",
      nombre: "Binario",
      base: "Base 2",
      simbolos: "Solo 0 y 1 (bits)",
      regla: "Cada posición vale el doble que la de su derecha (potencias de 2: 128 · 64 · 32 · 16 · 8 · 4 · 2 · 1). Se lee de izquierda (MSB) a derecha (LSB) sumando donde haya un 1.",
      ejemplo: "1100₂ = 8 + 4 + 0 + 0 = 12₁₀",
      cuidado: "Cualquier dígito del 2 al 9 es ilegal en Binario. Si necesitas ayuda, activa 'Ayudas: Completo' en la barra superior para ver los pesos."
    },
    {
      clave: "bcd",
      nombre: "BCD (8421)",
      base: "4 bits por dígito",
      simbolos: "Bloques de 4 bits del 0000 (0) al 1001 (9)",
      regla: "No convierte el número entero de una vez: codifica cada dígito decimal por separado usando 4 bits (pesos 8-4-2-1). Se usa en relojes digitales y displays de 7 segmentos.",
      ejemplo: "12₁₀ → dígito 1 (0001) y dígito 2 (0010) ⇒ 0001 0010 (BCD)",
      cuidado: "¡No lo confundas con Binario puro! En BCD los códigos 1010 (10) al 1111 (15) están PROHIBIDOS y producen error en el display."
    },
    {
      clave: "octal",
      nombre: "Octal",
      base: "Base 8",
      simbolos: "0, 1, 2, 3, 4, 5, 6, 7",
      regla: "Como 2³ = 8, cada dígito octal equivale exactamente a un bloque de 3 bits (pesos 4-2-1). Puedes convertir desde binario agrupando de a 3 bits de derecha a izquierda.",
      ejemplo: "110 011₂ → 110 (6) y 011 (3) ⇒ 63₈",
      cuidado: "Los dígitos 8 y 9 NO existen en Octal. Si ves '28₈' o '19₈', es un número imposible."
    },
    {
      clave: "hex",
      nombre: "Hexadecimal",
      base: "Base 16",
      simbolos: "0–9 y letras A=10, B=11, C=12, D=13, E=14, F=15",
      regla: "Como 2⁴ = 16, cada dígito hexadecimal equivale a un bloque exacto de 4 bits (nibble, pesos 8-4-2-1). Se identifica con el prefijo 0x.",
      ejemplo: "1010 1111₂ → 1010 (10 = A) y 1111 (15 = F) ⇒ 0xAF",
      cuidado: "Recuerda la equivalencia de las letras: A=10, B=11, C=12, D=13, E=14, F=15. Ninguna letra mayor a F (como G o H) existe en Hexadecimal."
    }
  ];

  let onCerrarModalCb = null;

  function restaurarFooterModalPorDefecto() {
    const footer = document.querySelector("#modal-backdrop .modal-footer");
    if (!footer) return;
    footer.innerHTML = `<button class="btn btn-primary" id="modal-aceptar">Entendido, ¡a practicar!</button>`;
    const btn = footer.querySelector("#modal-aceptar");
    if (btn) btn.addEventListener("click", cerrarModal);
  }

  function abrirCapsula(clave, tituloPersonalizado) {
    const cap = CAPSULAS[clave];
    if (!cap) return;
    onCerrarModalCb = null;
    restaurarFooterModalPorDefecto();
    const backdrop = document.getElementById("modal-backdrop");
    document.getElementById("modal-titulo").textContent = tituloPersonalizado || cap.titulo;
    document.getElementById("modal-cuerpo").innerHTML = cap.html;
    backdrop.classList.remove("hidden");
  }

  function abrirModalPersonalizado(titulo, cuerpoHtml, footerHtml, onCerrar) {
    onCerrarModalCb = typeof onCerrar === "function" ? onCerrar : null;
    const backdrop = document.getElementById("modal-backdrop");
    document.getElementById("modal-titulo").textContent = titulo;
    document.getElementById("modal-cuerpo").innerHTML = cuerpoHtml;
    const footer = document.querySelector("#modal-backdrop .modal-footer");
    if (footer) {
      if (footerHtml !== undefined && footerHtml !== null) {
        footer.innerHTML = footerHtml;
      } else {
        restaurarFooterModalPorDefecto();
      }
    }
    backdrop.classList.remove("hidden");
  }

  function cerrarModal() {
    const backdrop = document.getElementById("modal-backdrop");
    if (backdrop) backdrop.classList.add("hidden");
    const cb = onCerrarModalCb;
    onCerrarModalCb = null;
    if (cb) cb();
  }

  /* ---- Renderizador interactivo del tutorial inicial de los 5 sistemas ---- */
  function renderTutorialSistemas(cont, opciones) {
    if (!cont) return;
    const opts = opciones || {};
    let idx = typeof opts.indiceInicial === "number" ? opts.indiceInicial : 0;
    if (idx < 0 || idx >= TUTORIAL_SISTEMAS.length) idx = 0;

    function dibujar() {
      const s = TUTORIAL_SISTEMAS[idx];
      const esPrimero = idx === 0;
      const esUltimo = idx === TUTORIAL_SISTEMAS.length - 1;
      const pct = Math.round(((idx + 1) / TUTORIAL_SISTEMAS.length) * 100);

      const tabsHtml = TUTORIAL_SISTEMAS.map((item, i) => `
        <button type="button" class="sys-tut-tab ${i === idx ? "active" : ""} base-${item.clave}" data-tut-idx="${i}">
          ${i + 1}. ${item.nombre}
        </button>
      `).join("");

      cont.innerHTML = `
        <div class="${opts.enModal ? "" : "panel"}">
          ${opts.enModal ? "" : `
            <div class="hero-box" style="margin-bottom:1rem;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">
                <div>
                  <h2 style="margin-bottom:0.25rem;">Tutorial Inicial: Los 5 Sistemas de Numeración</h2>
                  <p style="margin:0;">Repasa rápidamente qué tener en cuenta en cada sistema antes de comenzar (puedes saltearlo en cualquier momento).</p>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-saltar-tut-sistemas">Saltar tutorial →</button>
              </div>
            </div>
          `}

          <div class="sys-tut-tabs" role="tablist" aria-label="Sistemas de numeración">
            ${tabsHtml}
          </div>

          <div class="progress-bar" style="margin:0.75rem 0 1rem;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>

          <div class="sys-tut-card">
            <div class="sys-tut-header">
              <span class="base-pill base-${s.clave} destino">${s.nombre} · ${s.base}</span>
              <span class="muted" style="font-size:0.84rem;font-weight:700;">Sistema ${idx + 1} de ${TUTORIAL_SISTEMAS.length}</span>
            </div>

            <div class="sys-tut-grid">
              <div class="sys-tut-box">
                <div class="sys-tut-label">Símbolos válidos</div>
                <div class="mono" style="font-weight:700;font-size:0.98rem;">${s.simbolos}</div>
              </div>
              <div class="sys-tut-box">
                <div class="sys-tut-label">Ejemplo rápido</div>
                <div class="mono" style="font-weight:700;font-size:0.98rem;color:var(--primary);">${s.ejemplo}</div>
              </div>
            </div>

            <p style="margin:0.85rem 0 0.65rem;"><strong>Cómo funciona:</strong> ${s.regla}</p>

            <div class="theory-capsule" style="margin:0.5rem 0 0;">
              <strong>Para tener en cuenta antes de empezar:</strong> ${s.cuidado}
            </div>
          </div>

          <div class="sys-tut-nav">
            <div class="header-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-tut-prev" ${esPrimero ? "disabled" : ""}>← Anterior</button>
              ${!esUltimo
                ? `<button type="button" class="btn btn-primary btn-sm" id="btn-tut-next">Siguiente sistema →</button>`
                : `<button type="button" class="btn btn-primary btn-sm" id="btn-tut-fin">${opts.textoFinal || "¡Entendido, comenzar! →"}</button>`
              }
            </div>
            ${!opts.enModal ? `<button type="button" class="link-btn" id="btn-saltar-tut-sistemas-inf">Saltar e ir directo al inicio</button>` : `<button type="button" class="btn btn-ghost btn-sm" id="btn-saltar-tut-sistemas">Cerrar</button>`}
          </div>
        </div>
      `;

      cont.querySelectorAll("[data-tut-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          idx = Number(btn.dataset.tutIdx);
          dibujar();
        });
      });

      const btnPrev = cont.querySelector("#btn-tut-prev");
      if (btnPrev) {
        btnPrev.addEventListener("click", () => {
          if (idx > 0) {
            idx--;
            dibujar();
          }
        });
      }

      const btnNext = cont.querySelector("#btn-tut-next");
      if (btnNext) {
        btnNext.addEventListener("click", () => {
          if (idx < TUTORIAL_SISTEMAS.length - 1) {
            idx++;
            dibujar();
          }
        });
      }

      const finalizar = () => {
        if (window.SisteNume && window.SisteNume.estado) {
          window.SisteNume.estado.tutorialSistemasVisto = true;
          window.SisteNume.guardarEstado();
        }
        if (typeof opts.alTerminar === "function") opts.alTerminar();
      };

      const btnFin = cont.querySelector("#btn-tut-fin");
      if (btnFin) btnFin.addEventListener("click", finalizar);

      const btnSaltar = cont.querySelector("#btn-saltar-tut-sistemas");
      if (btnSaltar) btnSaltar.addEventListener("click", finalizar);

      const btnSaltarInf = cont.querySelector("#btn-saltar-tut-sistemas-inf");
      if (btnSaltarInf) btnSaltarInf.addEventListener("click", finalizar);
    }

    dibujar();
  }

  function abrirTutorialSistemas(indiceInicial) {
    abrirModalPersonalizado(
      "Tutorial de los 5 Sistemas de Numeración",
      `<div id="modal-tut-sistemas-host"></div>`,
      ""
    );
    const footer = document.querySelector("#modal-backdrop .modal-footer");
    if (footer) footer.classList.add("hidden");
    const host = document.getElementById("modal-tut-sistemas-host");
    renderTutorialSistemas(host, {
      enModal: true,
      indiceInicial: indiceInicial || 0,
      textoFinal: "¡Entendido, cerrar!",
      alTerminar: () => {
        if (footer) footer.classList.remove("hidden");
        cerrarModal();
      }
    });
    onCerrarModalCb = () => {
      if (footer) footer.classList.remove("hidden");
      restaurarFooterModalPorDefecto();
    };
  }

  function renderGuiaCompleta() {
    const cont = document.getElementById("teoria-contenido");
    if (!cont) return;

    const filasTabla = [];
    for (let i = 0; i <= 15; i++) {
      const bcdVal = i <= 9 ? i.toString(2).padStart(4, "0") : `<span style="color:var(--danger)">Inválido* (${window.SisteNume.aBCD(i)})</span>`;
      filasTabla.push(`
        <tr>
          <td><strong>${i}</strong></td>
          <td>${i.toString(2).padStart(4, "0")}</td>
          <td>${i.toString(8)}</td>
          <td>${i.toString(16).toUpperCase()}</td>
          <td>${bcdVal}</td>
        </tr>
      `);
    }

    cont.innerHTML = `
      <div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <div>
          <strong>¿Primera vez con estos sistemas?</strong>
          <span class="muted" style="display:block;font-size:0.88rem;">Recorre el tutorial paso a paso de Decimal, Binario, BCD, Octal y Hexadecimal.</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-guia-abrir-tut">📘 Abrir Tutorial de los 5 Sistemas</button>
      </div>

      <div class="cards-grid">
        <article class="panel">${CAPSULAS.binario.html}</article>
        <article class="panel">${CAPSULAS.octal.html}</article>
        <article class="panel">${CAPSULAS.hex.html}</article>
        <article class="panel">${CAPSULAS.bcd.html}</article>
      </div>

      <section class="panel">
        <h3>Tabla rápida de equivalencias (0 al 15)</h3>
        <p class="muted">Observa cómo a partir del 10 el <strong>Hexadecimal</strong> usa letras (A–F), mientras que el <strong>BCD</strong> necesita dos bloques de 4 bits (uno para el 1 y otro para las unidades).</p>
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Decimal (10)</th>
                <th>Binario (2)</th>
                <th>Octal (8)</th>
                <th>Hexadecimal (16)</th>
                <th>BCD (8421)</th>
              </tr>
            </thead>
            <tbody>${filasTabla.join("")}</tbody>
          </table>
        </div>
        <p class="muted" style="font-size:0.82rem;margin-top:0.5rem;">*En un único bloque de 4 bits BCD, los patrones 1010–1111 no son válidos; para representar 10–15 en BCD se requieren dos bloques (ej. 10 = 0001 0000).</p>
      </section>

      <section class="panel" id="guia-complementos">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.75rem;">
          <div>
            <h3 style="margin-bottom:0.25rem;">Resta Binaria por Complemento a 1 y Complemento a 2</h3>
            <p class="muted" style="margin:0;">En electrónica digital, restar <code>A − B</code> equivale a sumar <code>A + (−B)</code>. Así el procesador usa el mismo circuito sumador para ambas operaciones.</p>
          </div>
          <div class="header-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-guia-ir-simulador">Abrir Simulador en Laboratorio</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-guia-ir-restador">Practicar en Restador por Complemento</button>
          </div>
        </div>

        <div class="cards-grid">
          <article class="sys-tut-card">
            <h4 style="margin-top:0;">Complemento a 1 (C1) — Paso a paso</h4>
            <ol style="margin:0.4rem 0 0;padding-left:1.25rem;display:grid;gap:0.35rem;">
              <li><strong>Alinea ambos números</strong> con la misma cantidad de bits (ej. 4 u 8 bits).</li>
              <li><strong>Invierte todos los bits</strong> del sustraendo <code>B</code> (<code>0 → 1</code> y <code>1 → 0</code>) para obtener <code>C1(B)</code>.</li>
              <li><strong>Suma</strong> <code>A + C1(B)</code> como una suma binaria normal.</li>
              <li><strong>Si Carry final = 1</strong> (<code>A &gt; B</code>): aplica <em>acarreo circular</em> sumando ese <code>1</code> al resultado.</li>
              <li><strong>Si Carry final = 0</strong> (<code>A &lt; B</code>): el resultado es negativo; invierte sus bits para leer la magnitud y antepón <code>−</code>. <em>(Si <code>A = B</code>, resulta <code>1111₂</code> = <code>−0</code>).</em></li>
            </ol>
          </article>

          <article class="sys-tut-card">
            <h4 style="margin-top:0;">Complemento a 2 (C2) — Paso a paso</h4>
            <ol style="margin:0.4rem 0 0;padding-left:1.25rem;display:grid;gap:0.35rem;">
              <li><strong>Calcula <code>C2(B)</code>:</strong> invierte los bits de <code>B</code> (<code>C1(B)</code>) y suma <code>1</code>. <em>Atajo:</em> de derecha a izquierda, deja igual hasta el primer <code>1</code> e invierte el resto hacia la izquierda.</li>
              <li><strong>Suma</strong> <code>A + C2(B)</code> con acarreos normales.</li>
              <li><strong>Si Carry final = 1</strong> (<code>A ≥ B</code>): <strong>descarta el carry</strong>; los <code>n</code> bits obtenidos son directamente el resultado positivo (o <code>0</code>).</li>
              <li><strong>Si Carry final = 0</strong> (<code>A &lt; B</code>): el resultado es negativo (salvo <code>B = 0</code>); vuelve a aplicar <code>C2</code> al resultado para hallar su magnitud y antepón <code>−</code>.</li>
            </ol>
          </article>
        </div>

        <h4 style="margin:1.1rem 0 0.5rem;">Dos ejemplos resueltos en 4 bits</h4>
        <div class="cards-grid">
          <div class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo 1 · Resultado positivo: 11 − 6 = +5 (1011₂ − 0110₂)</div>
            <p style="margin:0.35rem 0;"><strong>Con Complemento a 1:</strong><br/>
              <code>C1(0110) = 1001</code><br/>
              <code>1011 + 1001 = <strong style="color:var(--warning);">1</strong> 0100</code> (Carry = 1)<br/>
              Acarreo circular: <code>0100 + 0001 = <strong>0101₂</strong></code> ⇒ <strong>+5₁₀</strong>
            </p>
            <p style="margin:0.5rem 0 0;"><strong>Con Complemento a 2:</strong><br/>
              <code>C2(0110) = 1001 + 1 = 1010</code><br/>
              <code>1011 + 1010 = <strong style="color:var(--warning);">1</strong> 0101</code> (Carry = 1, se descarta)<br/>
              Resultado directo: <strong><code>0101₂</code></strong> ⇒ <strong>+5₁₀</strong>
            </p>
          </div>

          <div class="sys-tut-box">
            <div class="sys-tut-label">Ejemplo 2 · Resultado negativo: 5 − 9 = −4 (0101₂ − 1001₂)</div>
            <p style="margin:0.35rem 0;"><strong>Con Complemento a 1:</strong><br/>
              <code>C1(1001) = 0110</code><br/>
              <code>0101 + 0110 = <strong style="color:var(--danger);">0</strong> 1011</code> (Carry = 0 → negativo)<br/>
              Invertimos <code>1011</code> → <code><strong>0100₂</strong></code> (4) ⇒ <strong>−4₁₀</strong>
            </p>
            <p style="margin:0.5rem 0 0;"><strong>Con Complemento a 2:</strong><br/>
              <code>C2(1001) = 0110 + 1 = 0111</code><br/>
              <code>0101 + 0111 = <strong style="color:var(--danger);">0</strong> 1100</code> (Carry = 0 → negativo)<br/>
              <code>C2(1100) = 0011 + 1 = <strong>0100₂</strong></code> (4) ⇒ <strong>−4₁₀</strong>
            </p>
          </div>
        </div>

        <h4 style="margin:1.1rem 0 0.5rem;">Tabla comparativa: C1 vs. C2</h4>
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Aspecto</th>
                <th>Complemento a 1 (C1)</th>
                <th>Complemento a 2 (C2)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Cómo se calcula</strong></td>
                <td>Invertir todos los bits (<code>0 ↔ 1</code>)</td>
                <td>Invertir todos los bits y sumar <code>1</code> (<code>C1 + 1</code>)</td>
              </tr>
              <tr>
                <td><strong>Si Carry final = 1</strong></td>
                <td>Positivo: sumar ese <code>1</code> al resultado (acarreo circular)</td>
                <td>Positivo (o <code>0</code>): descartar el carry; resultado directo</td>
              </tr>
              <tr>
                <td><strong>Si Carry final = 0</strong></td>
                <td>Negativo (o <code>−0</code> si todos son <code>1</code>): invertir bits y poner <code>−</code></td>
                <td>Negativo (si <code>B &gt; 0</code>): aplicar <code>C2</code> al resultado y poner <code>−</code></td>
              </tr>
              <tr>
                <td><strong>Representación del 0</strong></td>
                <td>Dos formas: <code>0000</code> (+0) y <code>1111</code> (−0)</td>
                <td>Una sola forma: <code>0000</code></td>
              </tr>
              <tr>
                <td><strong>Uso en hardware</strong></td>
                <td>Didáctico / protocolos históricos</td>
                <td>Estándar universal en procesadores y ALU modernas</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 style="margin:1.1rem 0 0.5rem;">Flags del microprocesador en la resta binaria (Simulador)</h4>
        <p class="muted" style="margin:0 0 0.6rem;font-size:0.88rem;">En el simulador del Laboratorio puedes editar los flags iniciales (<code>ANTES</code>), alternar entre <code>SUB (A − B)</code> y resta con préstamo <code>SBB / SBC</code>, y observar cómo quedan los 6 flags después de ejecutar la resta:</p>
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Flag</th>
                <th>Nombre</th>
                <th>Cuándo vale 1 tras restar</th>
                <th>Uso típico en la CPU</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>CF</code></td><td>Carry / Borrow</td><td>En <strong>x86/8085</strong>: hubo préstamo (<code>¬Cout</code>). En <strong>ARM/ALU</strong>: <code>Cout = 1</code> (sin préstamo)</td><td>Comparaciones sin signo y restas encadenadas (<code>SBB</code> / <code>SBC</code>)</td></tr>
              <tr><td><code>ZF</code></td><td>Zero (Cero)</td><td>Todos los bits del resultado son <code>0</code></td><td>Saltos condicionales de igualdad (<code>JZ</code> / <code>JE</code>)</td></tr>
              <tr><td><code>SF</code></td><td>Sign (Signo / N)</td><td>El bit más significativo (<code>MSB</code>) del resultado es <code>1</code></td><td>Detectar resultado negativo en C1/C2</td></tr>
              <tr><td><code>OF</code></td><td>Overflow (V)</td><td><code>cₙ ⊕ cₙ₋₁ = 1</code> en C2 (resultado fuera de rango con signo)</td><td>Detectar desbordamiento aritmético con signo</td></tr>
              <tr><td><code>AF</code></td><td>Auxiliary Carry</td><td>Préstamo o acarreo entre el nibble bajo (bits 0–3) y el bit 4</td><td>Ajuste decimal BCD (<code>DAS</code> / <code>AAS</code>)</td></tr>
              <tr><td><code>PF</code></td><td>Parity (Paridad)</td><td>El resultado tiene cantidad <strong>par</strong> de bits en <code>1</code></td><td>Verificación rápida de paridad en 8085/x86</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel" id="guia-ieee754">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.75rem;">
          <div>
            <h3 style="margin-bottom:0.25rem;">Notación de Punto Flotante IEEE-754 (32 bits — Precisión Simple)</h3>
            <p class="muted" style="margin:0;">Es la notación científica binaria estándar que usan computadoras, GPUs y lenguajes de programación para representar números con decimales.</p>
          </div>
          <div class="header-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-guia-ir-presentacion-ieee">📘 Abrir Presentación Visual de Clase</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-guia-ir-ieee">Abrir Conversor IEEE-754</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-guia-ir-juego-ieee">Practicar en Desafío IEEE-754</button>
          </div>
        </div>

        <div class="cards-grid">
          <article class="sys-tut-card">
            <h4 style="margin-top:0;">Estructura de los 32 bits (<code>1 + 8 + 23</code>)</h4>
            <ol style="margin:0.4rem 0 0;padding-left:1.25rem;display:grid;gap:0.35rem;">
              <li><strong>Signo (1 bit):</strong> <code>0</code> indica positivo (<code>+</code>) y <code>1</code> indica negativo (<code>−</code>).</li>
              <li><strong>Exponente con sesgo 127 (8 bits):</strong> almacena <code>E = exponente_real + 127</code> (rango normalizado <code>1..254</code>, que equivale a <code>2⁻¹²⁶ .. 2¹²⁷</code>).</li>
              <li><strong>Mantisa o Fracción (23 bits):</strong> guarda los bits a la derecha del punto binario. Como todo binario normalizado empieza por <code>1.xxxx₂</code>, ese <strong><code>1.</code> inicial es implícito</strong> y no gasta bit.</li>
              <li><strong>Fórmula:</strong> <code>Valor = (−1)^S × 2^(E − 127) × (1 + Mantisa)</code>.</li>
            </ol>
          </article>

          <article class="sys-tut-card">
            <h4 style="margin-top:0;">Ejemplo paso a paso: <code>−12.625₁₀</code> → IEEE-754</h4>
            <ol style="margin:0.4rem 0 0;padding-left:1.25rem;display:grid;gap:0.35rem;">
              <li><strong>Signo:</strong> es negativo ⇒ <code>S = <strong>1</strong></code>.</li>
              <li><strong>Binario puro:</strong> <code>12 = 1100₂</code> y <code>0.625 = 0.5 + 0.125 = .101₂</code> ⇒ <code>1100.101₂</code>.</li>
              <li><strong>Normalizar:</strong> corremos la coma 3 lugares a la izquierda: <code>1.100101₂ × 2³</code>.</li>
              <li><strong>Exponente:</strong> <code>3 + 127 = 130₁₀ = <strong>10000010₂</strong></code>.</li>
              <li><strong>Mantisa (23 bits):</strong> tomamos lo que sigue al <code>1.</code> y completamos con ceros: <code><strong>10010100000000000000000</strong></code>.</li>
              <li><strong>Resultado:</strong> <code>1 10000010 10010100000000000000000₂</code> = <code><strong>0xC14A0000</strong></code>.</li>
            </ol>
            <p class="muted" style="margin:0.55rem 0 0;font-size:0.84rem;"><strong>Nota sobre <code>0.1₁₀</code>:</strong> en binario es <code>0.0001100110011...₂</code> (infinito), por lo que en 32 bits se redondea a <code>0.100000001490116119384765625</code>.</p>
          </article>
        </div>

        <h4 style="margin:1.1rem 0 0.5rem;">Casos especiales del Exponente (<code>E</code>)</h4>
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Exponente (8 bits)</th>
                <th>Mantisa (23 bits)</th>
                <th>Significado en IEEE-754</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>E = 0</code> (<code>00000000</code>)</td>
                <td><code>M = 0</code></td>
                <td><strong>Cero con signo:</strong> <code>+0</code> (si S=0) o <code>−0</code> (si S=1)</td>
              </tr>
              <tr>
                <td><code>E = 0</code> (<code>00000000</code>)</td>
                <td><code>M ≠ 0</code></td>
                <td><strong>Número subnormal:</strong> sin <code>1.</code> implícito (<code>0.M × 2⁻¹²⁶</code>) para acercarse más al cero</td>
              </tr>
              <tr>
                <td><code>1 ≤ E ≤ 254</code></td>
                <td>Cualquiera</td>
                <td><strong>Número normalizado:</strong> <code>(−1)^S × 1.M₂ × 2^(E − 127)</code></td>
              </tr>
              <tr>
                <td><code>E = 255</code> (<code>11111111</code>)</td>
                <td><code>M = 0</code></td>
                <td><strong>Infinito:</strong> <code>+Infinity</code> (S=0) o <code>−Infinity</code> (S=1)</td>
              </tr>
              <tr>
                <td><code>E = 255</code> (<code>11111111</code>)</td>
                <td><code>M ≠ 0</code></td>
                <td><strong>NaN (Not a Number):</strong> <strong>QNaN</strong> si el MSB de M es <code>1</code> (indeterminado, ej. <code>0/0</code>) · <strong>SNaN</strong> si es <code>0</code> (operación no válida)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 style="margin:1.1rem 0 0.5rem;">Formatos del estándar IEEE-754</h4>
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead>
              <tr>
                <th>Precisión</th>
                <th>Bytes / Bits</th>
                <th>Signo</th>
                <th>Exponente</th>
                <th>Mantisa</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Simple (<code>float</code>)</strong></td><td>4 B / 32 bits</td><td>1 bit</td><td>8 bits (sesgo 127)</td><td>23 bits</td></tr>
              <tr><td><strong>Doble (<code>double</code>)</strong></td><td>8 B / 64 bits</td><td>1 bit</td><td>11 bits (sesgo 1023)</td><td>52 bits</td></tr>
              <tr><td><strong>Extendida (<code>long double</code>)</strong></td><td>≥ 10 B / ≥ 80 bits</td><td>1 bit</td><td>≥ 15 bits</td><td>≥ 64 bits</td></tr>
              <tr><td><strong>Cuádruple</strong></td><td>16 B / 128 bits</td><td>1 bit</td><td>15 bits (sesgo 16383)</td><td>112 bits</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    `;

    const btnTut = cont.querySelector("#btn-guia-abrir-tut");
    if (btnTut) {
      btnTut.addEventListener("click", () => abrirTutorialSistemas(0));
    }

    const btnIrSim = cont.querySelector("#btn-guia-ir-simulador");
    if (btnIrSim) {
      btnIrSim.addEventListener("click", () => {
        window.SisteNume.navegar("laboratorio");
        setTimeout(() => {
          const sim = document.getElementById("lab-comp-sim");
          if (sim) sim.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 40);
      });
    }

    const btnIrRestador = cont.querySelector("#btn-guia-ir-restador");
    if (btnIrRestador) {
      btnIrRestador.addEventListener("click", () => {
        window.SisteNume.navegar("juegos");
        if (window.SisteNume.Juegos && window.SisteNume.Juegos.lanzarJuego) {
          window.SisteNume.Juegos.lanzarJuego("restador");
        }
      });
    }

    const btnIrPresIeee = cont.querySelector("#btn-guia-ir-presentacion-ieee");
    if (btnIrPresIeee) {
      btnIrPresIeee.addEventListener("click", () => {
        window.SisteNume.navegar("ieee754");
        if (window.SisteNume.IEEE754 && window.SisteNume.IEEE754.abrirPresentacionClase) {
          window.SisteNume.IEEE754.abrirPresentacionClase(0);
        }
      });
    }

    const btnIrIeee = cont.querySelector("#btn-guia-ir-ieee");
    if (btnIrIeee) {
      btnIrIeee.addEventListener("click", () => window.SisteNume.navegar("ieee754"));
    }

    const btnIrJuegoIeee = cont.querySelector("#btn-guia-ir-juego-ieee");
    if (btnIrJuegoIeee) {
      btnIrJuegoIeee.addEventListener("click", () => {
        window.SisteNume.navegar("juegos");
        if (window.SisteNume.Juegos && window.SisteNume.Juegos.lanzarJuego) {
          window.SisteNume.Juegos.lanzarJuego("ieee754");
        }
      });
    }
  }

  window.SisteNume.Teoria = {
    CAPSULAS,
    TUTORIAL_SISTEMAS,
    abrirCapsula,
    abrirModalPersonalizado,
    cerrarModal,
    renderTutorialSistemas,
    abrirTutorialSistemas,
    renderGuiaCompleta
  };
})();
