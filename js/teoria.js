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
