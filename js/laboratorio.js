/* ==========================================================================
   js/laboratorio.js — Laboratorio interactivo de los 5 sistemas + 7 segmentos
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;
  let valorActual = 12; // 12 es excelente para ver la diferencia Binario (1100) vs BCD (0001 0010)
  let numBits = 8;
  let mensajeError = "";
  let simA = 11;
  let simB = 6;
  let simMetodo = "c2"; // "c1" | "c2"
  let simError = "";
  let simFlagsIniciales = { CF: 0, ZF: 0, SF: 0, OF: 0, AF: 0, PF: 0 };
  let simUsarCarryEntrada = true;
  let simConvencionCarry = "x86"; // "x86" | "alu"

  const DESCRIPCION_FLAGS_CORTA = {
    CF: "Carry / Borrow",
    ZF: "Zero",
    SF: "Sign (MSB)",
    OF: "Overflow",
    AF: "Aux. Carry",
    PF: "Parity"
  };

  function acotarValoresSimulador() {
    const maxVal = Math.pow(2, numBits) - 1;
    if (simA > maxVal) simA = simA % (maxVal + 1);
    if (simB > maxVal) simB = simB % (maxVal + 1);
  }

  function renderTiraBits(binStr, compararConBin) {
    return `
      <span class="comp-bit-strip">
        ${binStr.split("").map((bit, i) => {
          const inv = compararConBin && compararConBin[i] !== bit;
          return `<span class="comp-bit-chip ${inv ? "inv" : ""}">${bit}</span>`;
        }).join("")}
      </span>
    `;
  }

  function construirPaso4Simulador(calc) {
    const etiquetaComp = calc.metodo === "c1" ? "C1" : "C2";
    const fc = calc.flagsCPU;
    const borrowIn = fc ? fc.borrowIn : 0;

    if (calc.metodo === "c1") {
      if (borrowIn === 1 && fc && fc.ajustePrestamoC1) {
        const aj = fc.ajustePrestamoC1;
        const paso1Texto = calc.usaAcarreoCircular
          ? `${calc.sumaBajosBin} + ${SN.aBinario(1, calc.bits)} = ${aj.binAntes} (con acarreo circular)`
          : `${calc.sumaBajosBin} = ${aj.binAntes}`;
        const paso2Texto = aj.carryCircular
          ? `${aj.binAntes} + ${aj.c1Uno} = ${aj.sumaBajosBin} (+1 circular) ⇒ <strong>${calc.resultadoFinalBin}₂</strong>`
          : `${aj.binAntes} + ${aj.c1Uno} = <strong>${calc.resultadoFinalBin}₂</strong>`;
        const resultadoTexto = calc.esNegativo
          ? `Negativo en C1: C1(${calc.resultadoFinalBin}) = <strong>${calc.magnitudBin}₂</strong> ⇒ <strong>−${calc.magnitudDec}₁₀</strong>`
          : calc.esDobleCero
            ? `Doble cero «−0» en C1: invertimos ${calc.resultadoFinalBin} → <strong>${calc.magnitudBin}₂</strong> ⇒ <strong>0₁₀</strong>`
            : `Positivo${calc.magnitudDec === 0 ? " (cero)" : ""}: <strong>${calc.resultadoFinalBin}₂</strong> ⇒ <strong>${calc.magnitudDec > 0 ? "+" : ""}${calc.magnitudDec}₁₀</strong>`;

        return `
          <p style="margin:0 0 0.45rem;">
            Por el <strong>préstamo entrante (−1)</strong>, primero resolvemos <code>A + C1(B)</code> y luego restamos <code>1</code> en C1 sumando <code>C1(1) = ${aj.c1Uno}</code>:
          </p>
          <div class="comp-step-formula mono" style="display:grid;gap:0.25rem;">
            <span>1) Suma base: ${paso1Texto}</span>
            <span>2) Ajuste préstamo (−1): ${paso2Texto}</span>
            <span>3) ${resultadoTexto}</span>
          </div>
        `;
      }

      if (calc.usaAcarreoCircular) {
        return `
          <p style="margin:0 0 0.45rem;">
            Como el <strong>Carry final = 1</strong> (<span class="mono">${calc.a} &gt; ${calc.b}</span>), el resultado es <strong>positivo</strong> y se aplica <strong>acarreo circular</strong> (sumamos ese 1 a la derecha):
          </p>
          <div class="comp-step-formula mono">
            ${calc.sumaBajosBin} + ${SN.aBinario(1, calc.bits)} = <strong>${calc.resultadoFinalBin}₂</strong> ⇒ <strong>+${calc.magnitudDec}₁₀</strong>
          </div>
        `;
      }
      if (calc.esDobleCero) {
        return `
          <p style="margin:0 0 0.45rem;">
            Como <strong>Carry final = 0</strong> y todos los bits son <code>1</code> (<span class="mono">${calc.resultadoFinalBin}₂</span>), es el famoso <strong>«−0» del Complemento a 1</strong> (porque <code>${calc.a} − ${calc.b} = 0</code>):
          </p>
          <div class="comp-step-formula mono">
            Invertimos ${calc.resultadoFinalBin} → <strong>${calc.magnitudBin}₂</strong> ⇒ <strong>0₁₀</strong>
          </div>
        `;
      }
      return `
        <p style="margin:0 0 0.45rem;">
          Como el <strong>Carry final = 0</strong> (<span class="mono">${calc.a} &lt; ${calc.b}</span>), el resultado está en <strong>Complemento a 1 negativo</strong>. Invertimos sus bits para conocer la magnitud y anteponemos <code>−</code>:
        </p>
        <div class="comp-step-formula mono">
          C1(${calc.resultadoFinalBin}) = <strong>${calc.magnitudBin}₂</strong> (${calc.magnitudDec}₁₀) ⇒ <strong>−${calc.magnitudDec}₁₀</strong>
        </div>
      `;
    }

    if (borrowIn === 1) {
      if (!calc.esNegativo) {
        return `
          <p style="margin:0 0 0.45rem;">
            Con <strong>préstamo entrante (−1)</strong>, la ALU sumó <code>A + C1(B)</code> (= <code>A + C2(B) − 1</code>). Como <strong>Carry final = 1</strong> (<span class="mono">${calc.a} ≥ ${calc.b} + 1</span>), el resultado es <strong>no negativo</strong> y descartamos el carry:
          </p>
          <div class="comp-step-formula mono">
            <span class="comp-carry-discard">1</span> <strong>${calc.resultadoFinalBin}₂</strong> ⇒ <strong>${calc.magnitudDec > 0 ? "+" : ""}${calc.magnitudDec}₁₀</strong>
          </div>
        `;
      }
      const invNegBorrow = SN.complementoA1(parseInt(calc.resultadoFinalBin, 2), calc.bits);
      return `
        <p style="margin:0 0 0.45rem;">
          Con <strong>préstamo entrante (−1)</strong>, la ALU sumó <code>A + C1(B)</code>. Como <strong>Carry final = 0</strong> (<span class="mono">${calc.a} &lt; ${calc.b} + 1</span>), el resultado está en <strong>C2 negativo</strong>; aplicamos Complemento a 2 y anteponemos <code>−</code>:
        </p>
        <div class="comp-step-formula mono">
          C2(${calc.resultadoFinalBin}) = ${invNegBorrow} + 1 = <strong>${calc.magnitudBin}₂</strong> (${calc.magnitudDec}₁₀) ⇒ <strong>−${calc.magnitudDec}₁₀</strong>
        </div>
      `;
    }

    if (calc.esRestaCero) {
      return `
        <p style="margin:0 0 0.45rem;">
          Al restar <strong>0</strong> (<span class="mono">B = 0</span>), <code>C2(0)</code> desborda <code>${calc.c1B} + 1</code> volviendo a <code>${calc.sustraendoComp}</code>, por lo que <code>A − 0 = A</code>:
        </p>
        <div class="comp-step-formula mono">
          ${calc.binA} + ${calc.sustraendoComp} = <strong>${calc.resultadoFinalBin}₂</strong> ⇒ <strong>${calc.magnitudDec}₁₀</strong>
        </div>
      `;
    }

    if (!calc.esNegativo) {
      return `
        <p style="margin:0 0 0.45rem;">
          Como el <strong>Carry final = 1</strong> (<span class="mono">${calc.a} ≥ ${calc.b}</span>), el resultado es <strong>positivo</strong> (o cero) y <strong>descartamos el carry</strong> directamente:
        </p>
        <div class="comp-step-formula mono">
          <span class="comp-carry-discard">1</span> <strong>${calc.resultadoFinalBin}₂</strong> ⇒ <strong>${calc.magnitudDec > 0 ? "+" : ""}${calc.magnitudDec}₁₀</strong>
        </div>
      `;
    }

    const invNeg = SN.complementoA1(parseInt(calc.resultadoFinalBin, 2), calc.bits);
    return `
      <p style="margin:0 0 0.45rem;">
        Como el <strong>Carry final = 0</strong> (<span class="mono">${calc.a} &lt; ${calc.b}</span>), el resultado está en <strong>${etiquetaComp} negativo</strong>. Volvemos a aplicar Complemento a 2 (invertir + 1) y anteponemos <code>−</code>:
      </p>
      <div class="comp-step-formula mono">
        C2(${calc.resultadoFinalBin}) = ${invNeg} + 1 = <strong>${calc.magnitudBin}₂</strong> (${calc.magnitudDec}₁₀) ⇒ <strong>−${calc.magnitudDec}₁₀</strong>
      </div>
    `;
  }

  function renderSimuladorComplementos() {
    const maxVal = Math.pow(2, numBits) - 1;
    const calc = SN.restarPorComplemento(simA, simB, numBits, simMetodo, {
      flagsIniciales: simFlagsIniciales,
      usarCarryEntrada: simUsarCarryEntrada,
      convencionCarry: simConvencionCarry
    });
    const fc = calc.flagsCPU;
    const totalCols = numBits + 1;
    const usaC1PorPrestamo = simMetodo === "c2" && fc.borrowIn === 1;
    const labelComp = simMetodo === "c1" || usaC1PorPrestamo ? "C1(B)" : "C2(B)";

    const idxPrimerUno = calc.binB.lastIndexOf("1");
    const atajoC2Texto = idxPrimerUno === -1
      ? "Como B = 0, todos sus bits quedan en 0."
      : `Atajo: copia de derecha a izquierda hasta el 1.er '1' (posición ${numBits - idxPrimerUno}) e invierte lo anterior.`;

    const carryRowHtml = calc.carries
      .map((val, i) => {
        if (i === totalCols - 1) {
          if (simUsarCarryEntrada && simMetodo === "c2") {
            const cinVal = fc.carryInSumador;
            return `<span class="comp-carry-cell ${fc.borrowIn === 1 ? "on" : ""}" title="Carry de entrada a la ALU (Cin = ${cinVal}, por préstamo = ${fc.borrowIn})">Cin=${cinVal}</span>`;
          }
          return `<span class="adder-spacer" aria-hidden="true"></span>`;
        }
        return `<span class="comp-carry-cell ${val === 1 ? "on" : ""}" title="${i === 0 ? "Carry final saliente (c" + numBits + ")" : (i === 1 ? "Acarreo entrante al MSB (c" + (numBits - 1) + ")" : "Acarreo")}">${val}</span>`;
      })
      .join("");

    const filaA = `<span class="adder-spacer"></span>` + calc.binA.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");
    const filaComp = `<span class="adder-spacer"></span>` + calc.sustraendoComp.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");

    const filaSuma = `
      <span class="comp-carry-pill ${calc.carryFinal === 1 ? "pos" : "neg"}" title="Carry final = ${calc.carryFinal}">${calc.carryFinal}</span>
      ${calc.sumaBajosBin.split("").map((ch) => `<span class="adder-bit comp-sum-bit">${ch}</span>`).join("")}
    `;

    const cfVal = simFlagsIniciales.CF ? 1 : 0;
    let cfSubTexto = "Ignorado en SUB";
    if (simUsarCarryEntrada) {
      if (simConvencionCarry === "x86") {
        cfSubTexto = cfVal === 1 ? "Préstamo activo (−1)" : "Sin préstamo (−0)";
      } else {
        cfSubTexto = cfVal === 0 ? "Préstamo activo (−1)" : "Sin préstamo (−0)";
      }
    }

    const flagCfEditableHtml = `
      <button type="button"
        class="cpu-flag-toggle ${cfVal === 1 ? "on" : ""} ${simUsarCarryEntrada ? "entra" : ""}"
        data-sim-flag="CF"
        aria-pressed="${cfVal === 1}"
        title="Clic para alternar CF (0 ↔ 1)">
        <span class="cpu-flag-id">CF</span>
        <span class="cpu-flag-bit mono">${cfVal}</span>
        <span class="cpu-flag-sub">${cfSubTexto}</span>
      </button>
    `;

    const flagsPreviosHtml = ["ZF", "SF", "OF", "AF", "PF"].map((flagId) => {
      const val = simFlagsIniciales[flagId] ? 1 : 0;
      return `
        <button type="button"
          class="cpu-flag-toggle ${val === 1 ? "on" : ""}"
          data-sim-flag="${flagId}"
          aria-pressed="${val === 1}"
          title="Clic para alternar ${flagId} (0 ↔ 1)">
          <span class="cpu-flag-id">${flagId}</span>
          <span class="cpu-flag-bit mono">${val}</span>
          <span class="cpu-flag-sub">${DESCRIPCION_FLAGS_CORTA[flagId]}</span>
        </button>
      `;
    }).join("");

    const flagsLiveAfterHtml = fc.detalle.map((item) => {
      const chgCls = item.cambio === "subio" ? "changed-up" : (item.cambio === "bajo" ? "changed-down" : "");
      const flecha = item.cambio === "subio" ? "↑" : (item.cambio === "bajo" ? "↓" : "");
      return `
        <span class="cpu-live-chip ${item.despues === 1 ? "on" : ""} ${chgCls}" title="${item.nombre}: Antes ${item.antes} → Después ${item.despues}">
          <strong>${item.id}</strong>
          <span class="mono">${item.despues}${flecha}</span>
        </span>
      `;
    }).join("");

    const subGrillaPrestamoC1Html = (simMetodo === "c1" && fc.borrowIn === 1 && fc.ajustePrestamoC1) ? (() => {
      const aj = fc.ajustePrestamoC1;
      const carryAjHtml = aj.carries
        .map((val, i) => {
          if (i === totalCols - 1) return `<span class="adder-spacer" aria-hidden="true"></span>`;
          return `<span class="comp-carry-cell ${val === 1 ? "on" : ""}" title="Acarreo">${val}</span>`;
        })
        .join("");
      const filaParcialAj = `<span class="adder-spacer"></span>` + aj.binAntes.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");
      const filaC1UnoAj = `<span class="adder-spacer"></span>` + aj.c1Uno.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");
      const filaFinalAj = `
        <span class="comp-carry-pill ${aj.carryFinal === 1 ? "pos" : "neg"}" title="Carry final = ${aj.carryFinal}">${aj.carryFinal}</span>
        ${aj.sumaBajosBin.split("").map((ch) => `<span class="adder-bit comp-sum-bit">${ch}</span>`).join("")}
      `;
      return `
        <div class="comp-borrow-subgrid">
          <div class="comp-borrow-pill">Ajuste en la resta por préstamo entrante (${simConvencionCarry === "x86" ? "CF = 1" : "C = 0"} → sumar C1(1) = −1)</div>
          <div class="adder-wrap" style="margin:0.35rem 0 0;">
            <div class="adder-grid" style="--adder-cols:${totalCols};">
              <div class="adder-row">
                <span class="adder-label muted">Carry ↑</span>
                ${carryAjHtml}
                <span class="adder-dec muted">acarreo</span>
              </div>
              <div class="adder-row">
                <span class="adder-label">Parcial</span>
                ${filaParcialAj}
                <span class="adder-dec mono muted">${calc.usaAcarreoCircular ? "+1 circ." : "suma"}</span>
              </div>
              <div class="adder-row borrow-active">
                <span class="adder-label">+ C1(1)</span>
                ${filaC1UnoAj}
                <span class="adder-dec mono">−1 (prést.)</span>
              </div>
              <div class="adder-divider"></div>
              <div class="adder-row">
                <span class="adder-label" style="color:var(--primary);">Final</span>
                ${filaFinalAj}
                <span class="adder-dec mono" style="font-weight:700;color:${aj.carryCircular ? "var(--success)" : "var(--warning)"};">${aj.carryCircular ? `+1 circ. ⇒ ${calc.resultadoFinalBin}` : `Carry=${aj.carryFinal}`}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    })() : "";

    const eqBannerHtml = simUsarCarryEntrada
      ? `Operación activa (<strong>${fc.instruccion}</strong>): <span class="mono">${calc.a} − ${calc.b} − ${fc.borrowIn}</span> (${simConvencionCarry === "x86" ? `CF=${fc.iniciales.CF}` : `¬C=${fc.borrowIn}`}) = <strong class="mono">${calc.diferenciaDecimal}₁₀</strong> → <strong class="mono">${calc.resultadoFinalBin}₂</strong>`
      : `Operación activa (<strong>SUB</strong>): <span class="mono">${calc.a} − ${calc.b}</span> = <strong class="mono">${calc.diferenciaDecimal}₁₀</strong> → <strong class="mono">${calc.resultadoFinalBin}₂</strong>`;

    const flagsResultadoHtml = fc.detalle.map((item) => {
      let badgeCls = "same";
      let badgeTxt = "Sin cambio";
      if (item.cambio === "subio") {
        badgeCls = "up";
        badgeTxt = "0 → 1 Se activó";
      } else if (item.cambio === "bajo") {
        badgeCls = "down";
        badgeTxt = "1 → 0 Se limpió";
      }
      return `
        <div class="cpu-flag-card ${item.despues === 1 ? "active" : ""}">
          <div class="cpu-flag-card-top">
            <div>
              <span class="cpu-flag-card-id">${item.id}</span>
              <span class="cpu-flag-card-name">${item.nombre}</span>
            </div>
            <span class="cpu-flag-val mono ${item.despues === 1 ? "on" : ""}">${item.despues}</span>
          </div>
          <div class="cpu-flag-card-mid">
            <span class="muted mono" style="font-size:0.78rem;">Antes: ${item.antes} → Después: <strong>${item.despues}</strong></span>
            <span class="flag-diff-badge ${badgeCls}">${badgeTxt}</span>
          </div>
          <p class="cpu-flag-reason">${item.razon}</p>
        </div>
      `;
    }).join("");

    const etiquetaSbb = simConvencionCarry === "x86"
      ? "SBB (A − B − CF)"
      : "SBC (A − B − ¬C)";
    const textoOperacionSim = simUsarCarryEntrada
      ? `${fc.instruccion} (${simConvencionCarry === "x86" ? "x86" : "ARM/ALU"}): <strong>${calc.a} − ${calc.b} − ${fc.borrowIn}</strong> ${simConvencionCarry === "x86" ? `(por CF inicial = ${fc.iniciales.CF})` : `(por C inicial = ${fc.iniciales.CF}, préstamo = ¬C = ${fc.borrowIn})`} = <strong>${calc.diferenciaDecimal}</strong>`
      : `SUB: <strong>${calc.a} − ${calc.b}</strong> = <strong>${calc.diferenciaDecimal}</strong> (los flags iniciales sirven para comparar qué bits cambian tras la resta)`;

    const textoSinSigno = fc.borrowOut === 1
      ? `Préstamo (Borrow = 1): ${calc.a} < ${calc.b + fc.borrowIn} en rango sin signo (0–${maxVal}).`
      : `Sin préstamo (Borrow = 0): ${calc.a} − ${calc.b}${fc.borrowIn ? " − 1" : ""} = ${fc.resultadoUnsigned} válido en 0–${maxVal}.`;

    const textoConSigno = fc.finales.OF === 1
      ? `¡Overflow (OF = 1)! (${fc.aSigned}) − (${fc.bSigned})${fc.borrowIn ? " − 1" : ""} = <strong>${fc.diferenciaConSignoExacta}</strong>, pero ${numBits} bits con signo solo cubren [${fc.rangoSignedMin}, +${fc.rangoSignedMax}]. Los bits muestran ${fc.resultadoSigned}.`
      : `Válido en rango con signo [${fc.rangoSignedMin}, +${fc.rangoSignedMax}]: (${fc.aSigned}) − (${fc.bSigned})${fc.borrowIn ? " − 1" : ""} = <strong>${fc.resultadoSigned}</strong> (SF = ${fc.finales.SF}).`;

    return `
      <section class="panel" id="lab-comp-sim" style="margin-top:1.2rem;">
        <div class="comp-sim-header">
          <div>
            <h3 style="margin-bottom:0.2rem;">Simulador paso a paso: Resta Binaria por Complemento a 1 y a 2</h3>
            <p class="muted" style="margin:0;font-size:0.88rem;">Prueba cualquier resta <code>A − B</code> en <strong>${numBits} bits</strong> (rango sin signo <code>0–${maxVal}</code>, con signo <code>${fc.rangoSignedMin}..+${fc.rangoSignedMax}</code>) y simula los flags del microprocesador.</p>
          </div>
          <div class="header-actions">
            <div class="modo-selector" role="group" aria-label="Método de complemento">
              <button type="button" class="chip ${simMetodo === "c1" ? "active" : ""}" data-sim-metodo="c1">Complemento a 1 (C1)</button>
              <button type="button" class="chip ${simMetodo === "c2" ? "active" : ""}" data-sim-metodo="c2">Complemento a 2 (C2)</button>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="sim-ver-teoria">Ver teoría C1 / C2</button>
          </div>
        </div>

        <div class="comp-sim-controls">
          <div class="comp-input-card">
            <div class="sys-box-title"><span>Minuendo (A)</span><span class="mono">${calc.binA}₂</span></div>
            <div class="comp-stepper">
              <button type="button" class="btn btn-secondary btn-sm" data-sim-step="a" data-delta="-1" aria-label="Restar 1 a A">−</button>
              <input type="number" id="sim-input-a" class="sys-input" min="0" max="${maxVal}" value="${simA}" aria-label="Minuendo A decimal" />
              <button type="button" class="btn btn-secondary btn-sm" data-sim-step="a" data-delta="1" aria-label="Sumar 1 a A">+</button>
            </div>
            <span class="muted mono" style="font-size:0.76rem;text-align:center;">Sin signo: ${calc.a} · Con signo (${simMetodo.toUpperCase()}): ${fc.aSigned}</span>
          </div>

          <div class="comp-op-sign" aria-hidden="true">−</div>

          <div class="comp-input-card">
            <div class="sys-box-title"><span>Sustraendo (B)</span><span class="mono">${calc.binB}₂</span></div>
            <div class="comp-stepper">
              <button type="button" class="btn btn-secondary btn-sm" data-sim-step="b" data-delta="-1" aria-label="Restar 1 a B">−</button>
              <input type="number" id="sim-input-b" class="sys-input" min="0" max="${maxVal}" value="${simB}" aria-label="Sustraendo B decimal" />
              <button type="button" class="btn btn-secondary btn-sm" data-sim-step="b" data-delta="1" aria-label="Sumar 1 a B">+</button>
            </div>
            <span class="muted mono" style="font-size:0.76rem;text-align:center;">Sin signo: ${calc.b} · Con signo (${simMetodo.toUpperCase()}): ${fc.bSigned}</span>
          </div>
        </div>

        <div class="comp-eq-banner ${fc.borrowIn === 1 ? "borrow-on" : ""}">
          ${eqBannerHtml}
        </div>

        <div class="comp-presets">
          <span class="muted" style="font-size:0.82rem;font-weight:700;">Casos rápidos:</span>
          <button type="button" class="btn btn-ghost btn-sm" data-sim-preset="11,6">Positivo (11 − 6)</button>
          <button type="button" class="btn btn-ghost btn-sm" data-sim-preset="5,9">Negativo (5 − 9)</button>
          <button type="button" class="btn btn-ghost btn-sm" data-sim-preset="7,7">Iguales (7 − 7)</button>
          <button type="button" class="btn btn-ghost btn-sm" data-sim-preset-overflow="1">Overflow (${numBits === 4 ? "7 − 15" : "120 − 240"})</button>
          <button type="button" class="btn btn-ghost btn-sm" id="sim-usar-actual">Usar valor actual (${valorActual}) como A</button>
        </div>

        <div class="cpu-flags-panel">
          <div class="cpu-flags-toolbar">
            <div>
              <strong style="font-size:0.94rem;">Registro de Flags del Microprocesador (ANTES — clic para editar 0 ↔ 1)</strong>
              <span class="muted" style="display:block;font-size:0.8rem;">Configura los flags previos para comparar el cambio o activar la resta con préstamo (SBB / SBC).</span>
            </div>
            <div class="header-actions">
              <div class="modo-selector" role="group" aria-label="Instrucción de resta">
                <button type="button" class="chip ${!simUsarCarryEntrada ? "active" : ""}" data-sim-cin="0">SUB (A − B)</button>
                <button type="button" class="chip ${simUsarCarryEntrada ? "active" : ""}" data-sim-cin="1">${etiquetaSbb}</button>
              </div>
              <div class="modo-selector" role="group" aria-label="Convención de Carry">
                <button type="button" class="chip ${simConvencionCarry === "x86" ? "active" : ""}" data-sim-conv="x86" title="CF = 1 cuando hay préstamo (Intel x86 / 8085)">x86 (CF=Borrow)</button>
                <button type="button" class="chip ${simConvencionCarry === "alu" ? "active" : ""}" data-sim-conv="alu" title="C = Cout directo del sumador (ARM / ALU pura)">ARM/ALU (C=Cout)</button>
              </div>
            </div>
          </div>

          <div class="cpu-flags-split">
            <div class="cpu-flags-group cpu-flags-group-in">
              <div class="cpu-flags-group-title">Entrada a la ALU (afecta la resta)</div>
              ${flagCfEditableHtml}
            </div>
            <div class="cpu-flags-group cpu-flags-group-prev">
              <div class="cpu-flags-group-title">Estado previo del registro FLAGS (comparación Antes → Después)</div>
              <div class="cpu-flags-edit-grid-5">
                ${flagsPreviosHtml}
              </div>
              <span class="muted" style="font-size:0.75rem;">No ingresan como operando en una ALU real; se sobrescriben al terminar la resta para ver qué bits cambiaron.</span>
            </div>
          </div>

          <div class="cpu-flags-live-after">
            <span class="cpu-flags-live-label">Resultado inmediato · Flags DESPUÉS de la resta:</span>
            <div class="cpu-flags-live-chips">
              ${flagsLiveAfterHtml}
            </div>
            <button type="button" class="link-btn" id="sim-ir-paso5" style="font-size:0.78rem;">Ver explicación ↓</button>
          </div>

          <div class="cpu-flags-actions">
            <span class="muted" style="font-size:0.82rem;">${textoOperacionSim}</span>
            <div class="header-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="sim-flags-ceros">Todos 0</button>
              <button type="button" class="btn btn-ghost btn-sm" id="sim-flags-unos">Todos 1</button>
              <button type="button" class="btn btn-ghost btn-sm" id="sim-flags-invertir">Invertir</button>
              <button type="button" class="btn btn-secondary btn-sm" id="sim-flags-copiar-final" title="Copia los flags resultantes de esta resta al registro inicial para simular operaciones encadenadas">Copiar resultado → Inicial</button>
            </div>
          </div>
        </div>

        ${simError ? `<div class="feedback-box error" style="margin-top:0.75rem;">${simError}</div>` : ""}

        <div class="comp-steps-grid comp-sim-steps">
          <article class="comp-step-card">
            <div class="comp-step-badge">Paso 1 · Representación en ${numBits} bits</div>
            <div class="comp-step-line"><strong>A (${calc.a}₁₀):</strong> ${renderTiraBits(calc.binA)}</div>
            <div class="comp-step-line"><strong>B (${calc.b}₁₀):</strong> ${renderTiraBits(calc.binB)}</div>
          </article>

          <article class="comp-step-card">
            <div class="comp-step-badge">Paso 2 · ${simMetodo === "c1" ? "Invertir bits de B (C1)" : (usaC1PorPrestamo ? "Préstamo activo: usar C1(B) (= C2(B) − 1)" : "Complemento a 2 de B (C1 + 1)")}</div>
            <div class="comp-step-line"><strong>C1(B):</strong> ${renderTiraBits(calc.c1B, calc.binB)} <span class="muted" style="font-size:0.8rem;">(cada 0↔1)</span></div>
            ${simMetodo === "c2" ? `
              <div class="comp-step-line"><strong>C2(B):</strong> ${renderTiraBits(calc.c2B, calc.binB)} <span class="muted" style="font-size:0.8rem;">(+1)</span></div>
              <p class="muted" style="margin:0.35rem 0 0;font-size:0.8rem;">${usaC1PorPrestamo ? "Como hay préstamo entrante (borrow = 1), la ALU entra con Cin = 0: suma A + C1(B) en lugar de A + C2(B)." : atajoC2Texto}</p>
            ` : `<p class="muted" style="margin:0.35rem 0 0;font-size:0.8rem;">Todos los bits de B se invierten respecto al original.</p>`}
          </article>

          <article class="comp-step-card comp-step-wide">
            <div class="comp-step-badge">Paso 3 · Suma binaria A + ${labelComp}${usaC1PorPrestamo ? " (con préstamo entrante)" : ""}</div>
            ${usaC1PorPrestamo ? `<div class="comp-borrow-pill">Préstamo ${simConvencionCarry === "x86" ? "CF = 1" : "C = 0"} aplicado (−1): la ALU suma A + C1(B) en lugar de A + C2(B).</div>` : ""}
            <div class="adder-wrap" style="margin:0.4rem 0;">
              <div class="adder-grid" style="--adder-cols:${totalCols};">
                <div class="adder-row">
                  <span class="adder-label muted">Carry ↑</span>
                  ${carryRowHtml}
                  <span class="adder-dec muted">acarreo</span>
                </div>
                <div class="adder-row">
                  <span class="adder-label">A</span>
                  ${filaA}
                  <span class="adder-dec mono muted">${calc.a}₁₀</span>
                </div>
                <div class="adder-row ${usaC1PorPrestamo ? "borrow-active" : ""}">
                  <span class="adder-label">+ ${labelComp}</span>
                  ${filaComp}
                  <span class="adder-dec mono muted">${usaC1PorPrestamo ? "por CF" : "comp."}</span>
                </div>
                <div class="adder-divider"></div>
                <div class="adder-row">
                  <span class="adder-label" style="color:var(--primary);">Suma</span>
                  ${filaSuma}
                  <span class="adder-dec mono" style="font-weight:700;color:${calc.carryFinal === 1 ? "var(--success)" : "var(--warning)"};">Carry=${calc.carryFinal}</span>
                </div>
              </div>
            </div>
            ${subGrillaPrestamoC1Html}
            <div class="cpu-msb-carries mono">
              <span>Acarreo saliente MSB (c<sub>${numBits}</sub>) = <strong>${fc.carryOutSumador}</strong></span>
              <span>Acarreo entrante al MSB (c<sub>${numBits - 1}</sub>) = <strong>${fc.carryIntoMsb}</strong></span>
              <span>${simMetodo === "c2" ? `OF = c<sub>${numBits}</sub> ⊕ c<sub>${numBits - 1}</sub> = <strong>${fc.finales.OF}</strong>` : `Rango C1 con signo [${fc.rangoSignedMin}, +${fc.rangoSignedMax}] → OF = <strong>${fc.finales.OF}</strong>`}</span>
            </div>
          </article>

          <article class="comp-step-card comp-step-wide">
            <div class="comp-step-badge">Paso 4 · Interpretación del Carry final y resultado</div>
            ${construirPaso4Simulador(calc)}
            <div class="comp-check-line">
              Comprobación decimal: <strong>${calc.a} − ${calc.b}${fc.borrowIn ? " − 1" : ""} = ${calc.diferenciaDecimal}</strong> ✓
            </div>
          </article>

          <article class="comp-step-card comp-step-wide" id="sim-paso-5-flags">
            <div class="comp-step-badge">Paso 5 · Flags del Microprocesador DESPUÉS de la resta (Antes → Después)</div>
            <div class="cpu-flags-result-grid">
              ${flagsResultadoHtml}
            </div>
            <div class="cpu-dual-summary">
              <div class="cpu-dual-box">
                <strong>Lectura Sin signo (0–${maxVal}) · Flag CF</strong>
                <p>${textoSinSigno}</p>
              </div>
              <div class="cpu-dual-box ${fc.finales.OF === 1 ? "overflow" : ""}">
                <strong>Lectura Con signo (${fc.rangoSignedMin}..+${fc.rangoSignedMax}) · Flags SF y OF</strong>
                <p>${textoConSigno}</p>
              </div>
            </div>
          </article>
        </div>
      </section>
    `;
  }

  function sincronizarBitsConNivel() {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const sel = document.getElementById("lab-bits-select");
    if (sel) {
      numBits = cfg.bitsDefecto;
      sel.value = String(numBits);
      const maxVal = Math.pow(2, numBits) - 1;
      if (valorActual > maxVal) valorActual = Math.min(12, maxVal);
      acotarValoresSimulador();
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

      ${renderSimuladorComplementos()}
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

    // Eventos del simulador de resta por complemento
    cont.querySelectorAll("[data-sim-metodo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        simMetodo = btn.dataset.simMetodo;
        simError = "";
        renderLaboratorio();
      });
    });

    const btnSimTeoria = cont.querySelector("#sim-ver-teoria");
    if (btnSimTeoria) {
      btnSimTeoria.addEventListener("click", () => SN.Teoria.abrirCapsula("complementos"));
    }

    const aplicarInputSim = (cual, valStr) => {
      const maxVal = Math.pow(2, numBits) - 1;
      const n = Number(valStr);
      if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > maxVal) {
        simError = `Ingresa un entero entre 0 y ${maxVal} para ${numBits} bits.`;
        renderLaboratorio();
        return;
      }
      if (cual === "a") simA = n;
      else simB = n;
      simError = "";
      renderLaboratorio();
    };

    const inpA = cont.querySelector("#sim-input-a");
    const inpB = cont.querySelector("#sim-input-b");
    if (inpA) {
      inpA.addEventListener("change", () => aplicarInputSim("a", inpA.value));
      inpA.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); aplicarInputSim("a", inpA.value); }
      });
    }
    if (inpB) {
      inpB.addEventListener("change", () => aplicarInputSim("b", inpB.value));
      inpB.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); aplicarInputSim("b", inpB.value); }
      });
    }

    cont.querySelectorAll("[data-sim-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const maxVal = Math.pow(2, numBits) - 1;
        const delta = Number(btn.dataset.delta);
        if (btn.dataset.simStep === "a") {
          simA = Math.max(0, Math.min(maxVal, simA + delta));
        } else {
          simB = Math.max(0, Math.min(maxVal, simB + delta));
        }
        simError = "";
        renderLaboratorio();
      });
    });

    cont.querySelectorAll("[data-sim-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pa, pb] = btn.dataset.simPreset.split(",").map(Number);
        const maxVal = Math.pow(2, numBits) - 1;
        simA = Math.min(maxVal, pa);
        simB = Math.min(maxVal, pb);
        simError = "";
        renderLaboratorio();
      });
    });

    const btnOverflow = cont.querySelector("[data-sim-preset-overflow]");
    if (btnOverflow) {
      btnOverflow.addEventListener("click", () => {
        if (numBits === 4) {
          simA = 7;
          simB = 15;
        } else {
          simA = 120;
          simB = 240;
        }
        simError = "";
        renderLaboratorio();
      });
    }

    cont.querySelectorAll("[data-sim-flag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const flagId = btn.dataset.simFlag;
        simFlagsIniciales[flagId] = simFlagsIniciales[flagId] === 1 ? 0 : 1;
        simError = "";
        renderLaboratorio();
      });
    });

    cont.querySelectorAll("[data-sim-cin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        simUsarCarryEntrada = btn.dataset.simCin === "1";
        simError = "";
        renderLaboratorio();
      });
    });

    cont.querySelectorAll("[data-sim-conv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        simConvencionCarry = btn.dataset.simConv === "alu" ? "alu" : "x86";
        simError = "";
        renderLaboratorio();
      });
    });

    const btnFlagsCeros = cont.querySelector("#sim-flags-ceros");
    if (btnFlagsCeros) {
      btnFlagsCeros.addEventListener("click", () => {
        simFlagsIniciales = { CF: 0, ZF: 0, SF: 0, OF: 0, AF: 0, PF: 0 };
        renderLaboratorio();
      });
    }

    const btnFlagsUnos = cont.querySelector("#sim-flags-unos");
    if (btnFlagsUnos) {
      btnFlagsUnos.addEventListener("click", () => {
        simFlagsIniciales = { CF: 1, ZF: 1, SF: 1, OF: 1, AF: 1, PF: 1 };
        renderLaboratorio();
      });
    }

    const btnFlagsInvertir = cont.querySelector("#sim-flags-invertir");
    if (btnFlagsInvertir) {
      btnFlagsInvertir.addEventListener("click", () => {
        ["CF", "ZF", "SF", "OF", "AF", "PF"].forEach((id) => {
          simFlagsIniciales[id] = simFlagsIniciales[id] === 1 ? 0 : 1;
        });
        renderLaboratorio();
      });
    }

    const btnFlagsCopiar = cont.querySelector("#sim-flags-copiar-final");
    if (btnFlagsCopiar) {
      btnFlagsCopiar.addEventListener("click", () => {
        const res = SN.restarPorComplemento(simA, simB, numBits, simMetodo, {
          flagsIniciales: simFlagsIniciales,
          usarCarryEntrada: simUsarCarryEntrada,
          convencionCarry: simConvencionCarry
        });
        simFlagsIniciales = Object.assign({}, res.flagsCPU.finales);
        renderLaboratorio();
      });
    }

    const btnIrPaso5 = cont.querySelector("#sim-ir-paso5");
    if (btnIrPaso5) {
      btnIrPaso5.addEventListener("click", () => {
        const p5 = cont.querySelector("#sim-paso-5-flags");
        if (p5) p5.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    const btnUsarActual = cont.querySelector("#sim-usar-actual");
    if (btnUsarActual) {
      btnUsarActual.addEventListener("click", () => {
        const maxVal = Math.pow(2, numBits) - 1;
        simA = Math.min(maxVal, valorActual);
        simError = "";
        renderLaboratorio();
      });
    }
  }

  function inicializarEventosLab() {
    const sel = document.getElementById("lab-bits-select");
    if (sel) {
      sel.addEventListener("change", () => {
        numBits = Number(sel.value);
        const maxVal = Math.pow(2, numBits) - 1;
        if (valorActual > maxVal) valorActual = valorActual % (maxVal + 1);
        acotarValoresSimulador();
        mensajeError = "";
        simError = "";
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
