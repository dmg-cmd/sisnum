/* ==========================================================================
   js/laboratorio.js — Laboratorio interactivo de los 5 sistemas + 7 segmentos
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;
  let valorActual = 12; // 12 es excelente para ver la diferencia Binario (1100) vs BCD (0001 0010)
  let numBits = 8;
  let mensajeError = "";

  function sincronizarBitsConNivel() {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const sel = document.getElementById("lab-bits-select");
    if (sel) {
      numBits = cfg.bitsDefecto;
      sel.value = String(numBits);
      const maxVal = Math.pow(2, numBits) - 1;
      if (valorActual > maxVal) valorActual = Math.min(12, maxVal);
    }
  }

  function renderLaboratorio() {
    const cont = document.getElementById("laboratorio-contenido");
    if (!cont) return;

    const bin = SN.aBinario(valorActual, numBits);
    const oct = SN.aOctal(valorActual);
    const hex = SN.aHex(valorActual);
    const bcd = SN.aBCD(valorActual);
    const mostrarPesos = SN.estado.ayudas === "completo";

    // Interruptores agrupados en nibbles de 4 bits para claridad visual
    const bitsHtml = [];
    for (let g = 0; g < numBits; g += 4) {
      let grupo = `<div class="bit-group-4">`;
      for (let i = g; i < g + 4 && i < numBits; i++) {
        const peso = Math.pow(2, numBits - 1 - i);
        const encendido = bin[i] === "1";
        grupo += `
          <div class="bit-cell">
            <span class="bit-weight">${mostrarPesos ? peso : "·"}</span>
            <button type="button" class="bit-btn ${encendido ? "on" : ""}" data-bit-index="${i}" aria-pressed="${encendido}">
              ${bin[i]}
            </button>
          </div>
        `;
      }
      grupo += `</div>`;
      bitsHtml.push(grupo);
    }

    // Bloques visuales de agrupación
    const gruposOct = SN.agruparBits(bin, 3)
      .map((g) => `<span class="group-chip group-oct">${g} → ${parseInt(g, 2)}</span>`)
      .join("");
    const gruposHex = SN.agruparBits(bin, 4)
      .map((g) => `<span class="group-chip group-hex">${g} → ${parseInt(g, 2).toString(16).toUpperCase()}</span>`)
      .join("");

    // Displays 7 segmentos para BCD
    const digitosDec = String(valorActual).split("");
    const displaysHtml = digitosDec
      .map((d) => {
        const nib = Number(d).toString(2).padStart(4, "0");
        return `
          <div class="bcd-digit-unit" style="min-width:130px;padding:0.65rem;">
            ${SN.render7Segmentos(Number(d))}
            <span class="group-chip group-bcd">${nib}</span>
            <span class="muted" style="font-size:0.8rem;">Dígito ${d}</span>
          </div>
        `;
      })
      .join("");

    cont.innerHTML = `
      <div class="panel">
        <div class="bits-header-labels">
          <span>← MSB (Bit más significativo)</span>
          <span>LSB (Bit menos significativo) →</span>
        </div>
        <div class="bits-row">${bitsHtml.join("")}</div>
        <p class="muted" style="text-align:center;margin:0.4rem 0 0;font-size:0.88rem;">
          ${SN.explicarPesosBinarios(valorActual, numBits)}
        </p>
      </div>

      ${mensajeError ? `<div class="feedback-box error" style="margin-bottom:1rem;"><strong>Validación educativa:</strong> ${mensajeError}</div>` : ""}

      <div class="systems-grid">
        <div class="sys-box">
          <div class="sys-box-title"><span>Decimal</span><span>Base 10</span></div>
          <input class="sys-input" data-base="decimal" value="${valorActual}" aria-label="Valor Decimal" />
        </div>
        <div class="sys-box">
          <div class="sys-box-title"><span>Binario</span><span>Base 2</span></div>
          <input class="sys-input" data-base="binario" value="${bin}" aria-label="Valor Binario" />
        </div>
        <div class="sys-box">
          <div class="sys-box-title"><span>Octal</span><span>Base 8</span></div>
          <input class="sys-input" data-base="octal" value="${oct}" aria-label="Valor Octal" />
        </div>
        <div class="sys-box">
          <div class="sys-box-title"><span>Hexadecimal</span><span>Base 16</span></div>
          <input class="sys-input" data-base="hex" value="${hex}" aria-label="Valor Hexadecimal" />
        </div>
        <div class="sys-box">
          <div class="sys-box-title"><span>BCD (8421)</span><span>4 bits/dígito</span></div>
          <input class="sys-input" data-base="bcd" value="${bcd}" aria-label="Valor BCD" />
        </div>
      </div>

      <div class="cards-grid" style="margin-top:1.2rem;">
        <div class="panel">
          <h3>Atajos de agrupación desde Binario</h3>
          <p class="muted" style="margin:0 0 0.5rem;font-size:0.88rem;"><strong>Octal (grupos de 3 bits):</strong></p>
          <div>${gruposOct}</div>
          <p class="muted" style="margin:0.85rem 0 0.5rem;font-size:0.88rem;"><strong>Hexadecimal (grupos de 4 bits):</strong></p>
          <div>${gruposHex}</div>
          <div class="header-actions" style="margin-top:0.9rem;">
            <button class="btn btn-ghost btn-sm" id="lab-ver-oct">Teoría Octal</button>
            <button class="btn btn-ghost btn-sm" id="lab-ver-hex">Teoría Hex</button>
          </div>
        </div>

        <div class="panel">
          <h3>Comparador: Binario puro vs. BCD (7 segmentos)</h3>
          <p class="muted" style="margin:0 0 0.6rem;font-size:0.88rem;">
            Binario puro usa <strong>${bin.replace(/^0+/, "").length || 1}</strong> bit(s) significativos (<span class="mono">${bin}</span>).<br/>
            BCD codifica cada dígito decimal en 4 bits independientes (<span class="mono">${bcd}</span>):
          </p>
          <div class="bcd-board" style="margin:0.5rem 0;">${displaysHtml}</div>
          <button class="btn btn-ghost btn-sm" id="lab-ver-bcd">¿Por qué BCD es distinto al Binario?</button>
        </div>
      </div>
    `;

    // Eventos de interruptores de bits
    cont.querySelectorAll("[data-bit-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.bitIndex);
        const mascara = 1 << (numBits - 1 - idx);
        valorActual = valorActual ^ mascara;
        mensajeError = "";
        renderLaboratorio();
      });
    });

    // Eventos de inputs editables (al confirmar con Enter o al salir del campo)
    cont.querySelectorAll(".sys-input").forEach((inp) => {
      const aplicar = () => {
        const base = inp.dataset.base;
        const res = SN.validarYConvertir(inp.value, base);
        if (!res.ok) {
          mensajeError = res.error;
          renderLaboratorio();
          return;
        }
        const maxVal = Math.pow(2, numBits) - 1;
        if (res.valor > maxVal) {
          if (res.valor <= 255 && numBits === 4) {
            numBits = 8;
            const sel = document.getElementById("lab-bits-select");
            if (sel) sel.value = "8";
            valorActual = res.valor;
            mensajeError = "";
          } else {
            mensajeError = `El valor ${res.valor} supera el límite actual de ${numBits} bits (máximo ${maxVal}).`;
          }
        } else {
          valorActual = res.valor;
          mensajeError = "";
        }
        renderLaboratorio();
      };

      inp.addEventListener("change", aplicar);
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          aplicar();
        }
      });
    });

    cont.querySelector("#lab-ver-oct").addEventListener("click", () => SN.Teoria.abrirCapsula("octal"));
    cont.querySelector("#lab-ver-hex").addEventListener("click", () => SN.Teoria.abrirCapsula("hex"));
    cont.querySelector("#lab-ver-bcd").addEventListener("click", () => SN.Teoria.abrirCapsula("bcd"));
  }

  function inicializarEventosLab() {
    const sel = document.getElementById("lab-bits-select");
    if (sel) {
      sel.addEventListener("change", () => {
        numBits = Number(sel.value);
        const maxVal = Math.pow(2, numBits) - 1;
        if (valorActual > maxVal) valorActual = valorActual % (maxVal + 1);
        mensajeError = "";
        renderLaboratorio();
      });
    }

    const btnRnd = document.getElementById("lab-btn-aleatorio");
    if (btnRnd) {
      btnRnd.addEventListener("click", () => {
        const maxVal = Math.pow(2, numBits) - 1;
        valorActual = SN.aleatorioEntre(1, maxVal);
        mensajeError = "";
        renderLaboratorio();
      });
    }

    const btnClear = document.getElementById("lab-btn-limpiar");
    if (btnClear) {
      btnClear.addEventListener("click", () => {
        valorActual = 0;
        mensajeError = "";
        renderLaboratorio();
      });
    }
  }

  window.SisteNume.Laboratorio = {
    sincronizarBitsConNivel,
    renderLaboratorio,
    inicializarEventosLab
  };
})();
