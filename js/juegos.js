/* ==========================================================================
   js/juegos.js — Los 3 Juegos MVP: Cascada de Bits, Relojero BCD e Impostor
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;

  let juegoActivo = null; // "cascada" | "bcd" | "impostor" | null
  let timerId = null;
  let timerCallback = null;
  let tiempoRestante = 60;
  let puntosSesion = 0;
  let racha = 0;
  let ronda = 1;

  /* ---- Onboarding interactivo de 3 pasos por juego ---- */
  const ONBOARDING_JUEGOS = {
    cascada: {
      titulo: "¿Cómo funciona Cascada de Bits?",
      pasos: [
        {
          subtitulo: "1. Mira la banda DE ➜ PASAR A",
          texto: "En la parte superior verás en qué sistema viene el número objetivo (<strong>Decimal</strong>, <strong>Octal</strong> o <strong>Hexadecimal</strong>). Tu meta es construir exactamente ese valor en <strong>Binario</strong>.",
          demo: `<div class="onboarding-demo"><span class="base-pill base-decimal">DE: Decimal</span> <span class="conversion-arrow">➜</span> <span class="base-pill base-binario destino">PASAR A: Binario</span></div>`
        },
        {
          subtitulo: "2. Toca los interruptores de bits (MSB → LSB)",
          texto: "Cada botón alterna entre <code>0</code> y <code>1</code>. Suma los pesos de las potencias de 2 que enciendas (<code>8 · 4 · 2 · 1</code>), o usa el atajo de <strong>3 bits para Octal</strong> y <strong>4 bits para Hex</strong>.",
          demo: `<div class="onboarding-demo mono">Ejemplo: <strong>10₁₀</strong> = <code>1010₂</code> (8 + 2)</div>`
        },
        {
          subtitulo: "3. Verifica y regula tus ayudas visuales",
          texto: "Pulsa <strong>Verificar respuesta</strong> para ver el paso a paso. Puedes usar <em>Ver pista</em> (en Zen/Práctica) o cambiar <strong>Ayudas: Completo / Parcial / Experto</strong> en la barra superior para ganar puntos extra.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Puedes reabrir esta guía cuando quieras con el botón <strong>❓ ¿Cómo funciona?</strong></div>`
        }
      ]
    },
    bcd: {
      titulo: "¿Cómo funciona Relojero BCD?",
      pasos: [
        {
          subtitulo: "1. Cada dígito lleva su propio bloque de 4 bits",
          texto: "En <strong>BCD (8421)</strong> NO se convierte el número entero de una sola vez: cada display de 7 segmentos representa <strong>un único dígito decimal</strong> usando 4 bits (<code>8-4-2-1</code>).",
          demo: `<div class="onboarding-demo mono">Ejemplo: <strong>25</strong> → Dígito 2 (<code>0010</code>) | Dígito 5 (<code>0101</code>)</div>`
        },
        {
          subtitulo: "2. ¡Evita los 6 códigos prohibidos (1010–1111)!",
          texto: "Un display solo puede mostrar dígitos del <code>0</code> (<code>0000</code>) al <code>9</code> (<code>1001</code>). Si un bloque suma entre 10 y 15 (<code>1010</code>–<code>1111</code>), saltará una <strong>alerta de cortocircuito BCD</strong>.",
          demo: `<div class="onboarding-demo" style="color:var(--danger);font-weight:700;">⚠ 1010 (10) a 1111 (15) = Estados prohibidos en BCD</div>`
        },
        {
          subtitulo: "3. Programa primero y enciende los displays al final",
          texto: "Los displays permanecen apagados mientras ajustas los bits para entrenar el cálculo real. Cuando estés listo, pulsa <strong>Probar y encender displays</strong> para ver el resultado.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Si tienes dudas sobre BCD vs. Binario, abre <strong>¿Qué es BCD?</strong> o este botón <strong>❓ ¿Cómo funciona?</strong></div>`
        }
      ]
    },
    impostor: {
      titulo: "¿Cómo funciona El Impostor Numérico?",
      pasos: [
        {
          subtitulo: "1. Tres tarjetas dicen la verdad y una miente",
          texto: "Verás 4 tarjetas en distintos sistemas de numeración. Tres representan exactamente el <strong>mismo valor</strong> y <strong>una es la impostora</strong>.",
          demo: `<div class="onboarding-demo"><span class="base-pill base-decimal">12₁₀</span> <span class="base-pill base-binario">1100₂</span> <span class="base-pill base-hex">0xC</span> <span class="base-pill base-bcd" style="border-color:var(--danger);">1100 (¿BCD?)</span></div>`
        },
        {
          subtitulo: "2. Busca los 3 tipos clásicos de trampa",
          texto: "El impostor puede ser: <strong>(a)</strong> un valor numérico distinto, <strong>(b)</strong> un dígito ilegal en esa base (como un <code>8</code> en Octal), o <strong>(c)</strong> Binario puro haciéndose pasar por BCD.",
          demo: `<div class="onboarding-demo mono">Ejemplo de trampa: <code>28₈</code> es imposible en Octal (solo 0–7)</div>`
        },
        {
          subtitulo: "3. Toca al sospechoso y revisa la explicación",
          texto: "Al tocar una tarjeta descubrirás de inmediato el valor real de las 4 opciones y el motivo exacto por el que la impostora era falsa.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Puedes consultar <strong>Estrategias</strong> o <strong>❓ ¿Cómo funciona?</strong> en cualquier ronda.</div>`
        }
      ]
    }
  };

  function pausarTimerArcade() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function reanudarTimerArcade() {
    if (SN.estado.modoJuego !== "arcade" || !timerCallback || timerId || tiempoRestante <= 0) return;
    timerId = setInterval(() => {
      tiempoRestante--;
      const el = document.getElementById("hud-tiempo");
      if (el) el.textContent = `⏱ ${tiempoRestante}s`;
      if (tiempoRestante <= 0) {
        detenerTimer();
        if (timerCallback) timerCallback();
      }
    }, 1000);
  }

  function abrirOnboardingJuego(tipo, esAutomatico) {
    const cfg = ONBOARDING_JUEGOS[tipo];
    if (!cfg || !SN.Teoria || !SN.Teoria.abrirModalPersonalizado) return;
    pausarTimerArcade();
    let paso = 0;

    const marcarVistoYReanudar = () => {
      if (!SN.estado.tutorialesJuegos) SN.estado.tutorialesJuegos = {};
      SN.estado.tutorialesJuegos[tipo] = true;
      SN.guardarEstado();
      reanudarTimerArcade();
    };

    function renderPaso() {
      const p = cfg.pasos[paso];
      const esPrimero = paso === 0;
      const esUltimo = paso === cfg.pasos.length - 1;

      const dotsHtml = cfg.pasos
        .map((_, i) => `<span class="onboarding-dot ${i === paso ? "active" : i < paso ? "done" : ""}"></span>`)
        .join("");

      const cuerpoHtml = `
        <div class="onboarding-steps">
          <div class="onboarding-dots" aria-label="Paso ${paso + 1} de ${cfg.pasos.length}">${dotsHtml}</div>
          <span class="muted" style="font-size:0.8rem;font-weight:700;">Paso ${paso + 1} de ${cfg.pasos.length}</span>
        </div>
        <h4 style="margin:0.5rem 0 0.45rem;font-size:1.05rem;">${p.subtitulo}</h4>
        <p style="margin:0 0 0.75rem;">${p.texto}</p>
        ${p.demo || ""}
      `;

      const footerHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="onb-saltar">${esAutomatico ? "Saltar" : "Cerrar"}</button>
          <div class="header-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="onb-prev" ${esPrimero ? "disabled" : ""}>← Anterior</button>
            ${!esUltimo
              ? `<button type="button" class="btn btn-primary btn-sm" id="onb-next">Siguiente →</button>`
              : `<button type="button" class="btn btn-primary btn-sm" id="onb-fin">¡Entendido, a jugar!</button>`
            }
          </div>
        </div>
      `;

      SN.Teoria.abrirModalPersonalizado(cfg.titulo, cuerpoHtml, footerHtml, marcarVistoYReanudar);

      const btnSaltar = document.getElementById("onb-saltar");
      const btnPrev = document.getElementById("onb-prev");
      const btnNext = document.getElementById("onb-next");
      const btnFin = document.getElementById("onb-fin");

      if (btnSaltar) btnSaltar.addEventListener("click", () => SN.Teoria.cerrarModal());
      if (btnFin) btnFin.addEventListener("click", () => SN.Teoria.cerrarModal());
      if (btnPrev) {
        btnPrev.addEventListener("click", () => {
          if (paso > 0) {
            paso--;
            renderPaso();
          }
        });
      }
      if (btnNext) {
        btnNext.addEventListener("click", () => {
          if (paso < cfg.pasos.length - 1) {
            paso++;
            renderPaso();
          }
        });
      }
    }

    renderPaso();
  }

  function detenerTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    timerCallback = null;
  }

  function calcularBonoAyudas() {
    if (SN.estado.ayudas === "experto") return 15;
    if (SN.estado.ayudas === "parcial") return 5;
    return 0;
  }

  function actualizarTarjetasRecords() {
    const c = document.getElementById("best-cascada");
    const b = document.getElementById("best-bcd");
    const i = document.getElementById("best-impostor");
    if (c) c.textContent = `Récord: ${SN.estado.records.cascada || 0} pts`;
    if (b) b.textContent = `Récord: ${SN.estado.records.bcd || 0} pts`;
    if (i) i.textContent = `Récord: ${SN.estado.records.impostor || 0} pts`;
  }

  function volverAlMenuJuegos() {
    detenerTimer();
    juegoActivo = null;
    document.getElementById("juegos-menu").classList.remove("hidden");
    document.getElementById("juego-escenario").classList.add("hidden");
    actualizarTarjetasRecords();
  }

  function iniciarTimerArcade(alTerminar) {
    detenerTimer();
    if (SN.estado.modoJuego !== "arcade") return;
    tiempoRestante = 60;
    timerCallback = alTerminar;
    reanudarTimerArcade();
  }

  function mostrarFinArcade(tituloJuego) {
    const esc = document.getElementById("juego-escenario");
    esc.innerHTML = `
      <div class="panel" style="text-align:center;padding:2rem 1.25rem;">
        <h2>¡Tiempo cumplido en ${tituloJuego}!</h2>
        <p class="target-number">${puntosSesion} pts</p>
        <p class="muted">Racha máxima alcanzada en la sesión · Nivel ${SN.CONFIG_NIVEL[SN.estado.nivelAsignado].etiqueta}</p>
        <div class="header-actions" style="justify-content:center;margin-top:1.25rem;">
          <button class="btn btn-primary" id="btn-rejugar">Jugar de nuevo</button>
          <button class="btn btn-secondary" id="btn-salir-menu">Volver a Juegos</button>
        </div>
      </div>
    `;
    esc.querySelector("#btn-rejugar").addEventListener("click", () => lanzarJuego(juegoActivo));
    esc.querySelector("#btn-salir-menu").addEventListener("click", volverAlMenuJuegos);
  }

  function lanzarJuego(tipo) {
    detenerTimer();
    juegoActivo = tipo;
    puntosSesion = 0;
    racha = 0;
    ronda = 1;

    document.getElementById("juegos-menu").classList.add("hidden");
    document.getElementById("juego-escenario").classList.remove("hidden");

    if (tipo === "cascada") iniciarCascada();
    else if (tipo === "bcd") iniciarRelojeroBCD();
    else if (tipo === "impostor") iniciarImpostor();

    if (!SN.estado.tutorialesJuegos || !SN.estado.tutorialesJuegos[tipo]) {
      abrirOnboardingJuego(tipo, true);
    }
  }

  /* ========================================================================
     JUEGO 1: CASCADA DE BITS (Decimal / Octal / Hex -> Binario)
     ======================================================================== */
  let cascadaState = {};

  function iniciarCascada() {
    iniciarTimerArcade(() => mostrarFinArcade("Cascada de Bits"));
    nuevaRondaCascada();
  }

  function nuevaRondaCascada() {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const bits = cfg.bitsDefecto;
    const baseOrigen = cfg.basesCascada[SN.aleatorioEntre(0, cfg.basesCascada.length - 1)];
    const objetivo = SN.aleatorioEntre(1, cfg.rangoMax);

    cascadaState = {
      bits,
      baseOrigen,
      objetivo,
      valorUsuario: 0,
      resuelto: false,
      mostrarPista: false
    };
    renderCascada();
  }

  function renderCascada() {
    const esc = document.getElementById("juego-escenario");
    const st = cascadaState;
    const binUsuario = SN.aBinario(st.valorUsuario, st.bits);
    const mostrarPesos = SN.estado.ayudas === "completo";

    let textoObjetivo = `${st.objetivo}₁₀`;
    let etiquetaBase = "Decimal (Base 10)";
    let claveTeoria = "binario";
    let microConsejo = "Activa los bits cuyos pesos (potencias de 2) sumen el número pedido.";

    if (st.baseOrigen === "octal") {
      textoObjetivo = `${SN.aOctal(st.objetivo)}₈`;
      etiquetaBase = "Octal (Base 8)";
      claveTeoria = "octal";
      microConsejo = "Atajo: convierte cada dígito octal en un bloque de 3 bits (de derecha a izquierda).";
    } else if (st.baseOrigen === "hex") {
      textoObjetivo = `0x${SN.aHex(st.objetivo)}`;
      etiquetaBase = "Hexadecimal (Base 16)";
      claveTeoria = "hex";
      microConsejo = "Atajo: cada dígito hexadecimal equivale a un bloque exacto de 4 bits (nibble).";
    }

    const bitsHtml = [];
    for (let g = 0; g < st.bits; g += 4) {
      let grupo = `<div class="bit-group-4">`;
      for (let i = g; i < g + 4 && i < st.bits; i++) {
        const peso = Math.pow(2, st.bits - 1 - i);
        const on = binUsuario[i] === "1";
        grupo += `
          <div class="bit-cell">
            <span class="bit-weight">${mostrarPesos ? peso : "·"}</span>
            <button type="button" class="bit-btn ${on ? "on" : ""}" data-cbit="${i}" ${st.resuelto ? "disabled" : ""}>${binUsuario[i]}</button>
          </div>
        `;
      }
      grupo += `</div>`;
      bitsHtml.push(grupo);
    }

    esc.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <div class="header-actions">
            <button class="btn btn-ghost btn-sm" id="btn-volver">← Menú</button>
            <strong>Cascada de Bits</strong>
            <button type="button" class="btn btn-ghost btn-sm btn-como-funciona" id="btn-como-funciona" title="Ver tutorial interactivo de 3 pasos">❓ ¿Cómo funciona?</button>
          </div>
          <div class="hud-stats">
            <span>Ronda #${ronda}</span>
            <span>Racha: 🔥 ${racha}</span>
            <span>Puntos: ★ ${puntosSesion}</span>
            ${SN.estado.modoJuego === "arcade" ? `<span id="hud-tiempo" style="color:var(--warning);">⏱ ${tiempoRestante}s</span>` : `<span class="muted">${SN.estado.modoJuego.toUpperCase()}</span>`}
          </div>
        </div>

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Micro-teoría:</strong> ${microConsejo}</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="target-banner">
          <div class="conversion-route" aria-label="Conversión de ${etiquetaBase} a Binario">
            <span class="base-pill base-${st.baseOrigen}">
              <span class="pill-role">DE:</span> ${etiquetaBase}
            </span>
            <span class="conversion-arrow" aria-hidden="true">➜</span>
            <span class="base-pill base-binario destino">
              <span class="pill-role">PASAR A:</span> Binario (${st.bits} bits)
            </span>
          </div>
          <div class="target-number">${textoObjetivo}</div>
          ${SN.estado.ayudas !== "experto" ? `<div class="muted" style="font-size:0.82rem;">Tu selección actual equivale a: <strong class="mono">${st.valorUsuario}₁₀</strong></div>` : ""}
        </div>

        <div class="answer-zone-label">
          <span>▼ Tu respuesta en</span>
          <span class="base-pill base-binario" style="padding:0.18rem 0.6rem;font-size:0.78rem;">Binario (Base 2)</span>
          <span>▼</span>
        </div>

        <div class="bits-header-labels">
          <span>← MSB</span>
          <span>LSB →</span>
        </div>
        <div class="bits-row">${bitsHtml.join("")}</div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-cascada">Verificar respuesta</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-cascada">Ver pista</button>` : ""}
        </div>

        ${st.mostrarPista && !st.resuelto ? `
          <div class="feedback-box info">
            <strong>Pista:</strong> ${
              st.baseOrigen === "octal"
                ? SN.explicarAgrupacionOctal(st.objetivo, st.bits)
                : st.baseOrigen === "hex"
                  ? SN.explicarAgrupacionHex(st.objetivo, st.bits)
                  : `Busca qué potencias de 2 suman ${st.objetivo}. El bit más grande necesario es ${Math.pow(2, Math.floor(Math.log2(st.objetivo)))}.`
            }
          </div>
        ` : ""}

        <div id="cascada-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("cascada", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula(claveTeoria));

    esc.querySelectorAll("[data-cbit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.cbit);
        st.valorUsuario = st.valorUsuario ^ (1 << (st.bits - 1 - idx));
        renderCascada();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-cascada");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.mostrarPista = true;
        renderCascada();
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-cascada");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const ok = st.valorUsuario === st.objetivo;
        if (ok) {
          racha++;
          const ganados = 20 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "cascada", puntosSesion);
        } else {
          racha = 0;
        }
        renderCascada();
        const fb = document.getElementById("cascada-feedback");
        const paso =
          st.baseOrigen === "octal"
            ? SN.explicarAgrupacionOctal(st.objetivo, st.bits)
            : st.baseOrigen === "hex"
              ? SN.explicarAgrupacionHex(st.objetivo, st.bits)
              : SN.explicarPesosBinarios(st.objetivo, st.bits);

        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Excelente conversión!" : "Casi… revisemos el paso a paso:"}</strong>
          <p style="margin:0.4rem 0;">${paso}</p>
          <p class="muted" style="margin:0 0 0.8rem;font-size:0.86rem;">Respuesta correcta: <strong class="mono">${SN.aBinario(st.objetivo, st.bits)}₂</strong></p>
          <button class="btn btn-primary btn-sm" id="btn-sig-cascada">Siguiente desafío →</button>
        `;
        fb.querySelector("#btn-sig-cascada").addEventListener("click", () => {
          ronda++;
          nuevaRondaCascada();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 2: RELOJERO BCD (7 Segmentos + Alerta de códigos prohibidos)
     ======================================================================== */
  let bcdState = {};

  function iniciarRelojeroBCD() {
    iniciarTimerArcade(() => mostrarFinArcade("Relojero BCD"));
    nuevaRondaBCD();
  }

  function nuevaRondaBCD() {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const digitos = cfg.digitosBCD;
    const min = digitos === 1 ? 1 : Math.pow(10, digitos - 1);
    const max = Math.pow(10, digitos) - 1;
    const objetivo = SN.aleatorioEntre(min, max);

    bcdState = {
      digitos,
      objetivo,
      objetivoStr: String(objetivo).padStart(digitos, "0"),
      nibblesUsuario: Array(digitos).fill(0),
      resuelto: false
    };
    renderBCD();
  }

  function renderBCD() {
    const esc = document.getElementById("juego-escenario");
    const st = bcdState;
    const mostrarPesos = SN.estado.ayudas === "completo";
    let hayCodigoProhibido = false;

    const unidadesHtml = st.nibblesUsuario
      .map((val, dIdx) => {
        const invalido = st.resuelto && val > 9;
        if (invalido) hayCodigoProhibido = true;
        const bin4 = val.toString(2).padStart(4, "0");
        const pesos = [8, 4, 2, 1];
        const botones = pesos
          .map((p, bIdx) => {
            const on = bin4[bIdx] === "1";
            return `
              <div class="bit-cell">
                <span class="bit-weight">${mostrarPesos ? p : "·"}</span>
                <button type="button" class="bit-btn ${on ? (invalido ? "bcd-err" : "on") : ""}" style="width:38px;height:44px;font-size:1.1rem;" data-bcd-d="${dIdx}" data-bcd-b="${bIdx}" ${st.resuelto ? "disabled" : ""}>${bin4[bIdx]}</button>
              </div>
            `;
          })
          .join("");

        const pillTexto = !st.resuelto
          ? `${bin4} (sin probar)`
          : invalido
            ? `ERR (${bin4} = ${val})`
            : `${bin4} → ${val}`;

        return `
          <div class="bcd-digit-unit ${invalido ? "invalid" : ""}">
            <span class="muted" style="font-size:0.78rem;font-weight:700;">Dígito #${dIdx + 1}</span>
            ${SN.render7Segmentos(st.resuelto ? val : "OFF")}
            <span class="bcd-status-pill ${invalido ? "err" : ""}">
              ${pillTexto}
            </span>
            <div style="display:flex;gap:0.3rem;">${botones}</div>
          </div>
        `;
      })
      .join("");

    esc.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <div class="header-actions">
            <button class="btn btn-ghost btn-sm" id="btn-volver">← Menú</button>
            <strong>Relojero BCD (8421)</strong>
            <button type="button" class="btn btn-ghost btn-sm btn-como-funciona" id="btn-como-funciona" title="Ver tutorial interactivo de 3 pasos">❓ ¿Cómo funciona?</button>
          </div>
          <div class="hud-stats">
            <span>Ronda #${ronda}</span>
            <span>Racha: 🔥 ${racha}</span>
            <span>Puntos: ★ ${puntosSesion}</span>
            ${SN.estado.modoJuego === "arcade" ? `<span id="hud-tiempo" style="color:var(--warning);">⏱ ${tiempoRestante}s</span>` : `<span class="muted">${SN.estado.modoJuego.toUpperCase()}</span>`}
          </div>
        </div>

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Regla BCD:</strong> Cada display se programa por separado con 4 bits (<code>8-4-2-1</code>). Solo valen del 0 (<code>0000</code>) al 9 (<code>1001</code>).</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">¿Qué es BCD?</button>
        </div>

        <div class="target-banner">
          <div class="conversion-route" aria-label="Conversión de Decimal a BCD 8421">
            <span class="base-pill base-decimal">
              <span class="pill-role">DE:</span> Decimal (Base 10)
            </span>
            <span class="conversion-arrow" aria-hidden="true">➜</span>
            <span class="base-pill base-bcd destino">
              <span class="pill-role">PASAR A:</span> BCD (8421 · 4 bits/dígito)
            </span>
          </div>
          <div class="target-number">${st.objetivoStr}</div>
        </div>

        <div class="answer-zone-label">
          <span>▼ Programa los displays en</span>
          <span class="base-pill base-bcd" style="padding:0.18rem 0.6rem;font-size:0.78rem;">BCD (8421)</span>
          <span>▼</span>
        </div>

        ${hayCodigoProhibido ? `
          <div class="feedback-box error" style="margin-bottom:0.8rem;">
            <strong>⚠ Alerta de cortocircuito BCD:</strong> Uno de tus bloques forma un valor entre 10 y 15 (<code>1010</code>–<code>1111</code>). Esos 6 estados están <strong>prohibidos en BCD 8421</strong> porque un display de 7 segmentos solo muestra dígitos del 0 al 9.
          </div>
        ` : ""}

        <div class="bcd-board">${unidadesHtml}</div>

        <div class="header-actions" style="justify-content:center;margin-top:0.8rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-bcd">Probar y encender displays</button>` : ""}
        </div>

        <div id="bcd-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("bcd", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("bcd"));

    esc.querySelectorAll("[data-bcd-d]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dIdx = Number(btn.dataset.bcdD);
        const bIdx = Number(btn.dataset.bcdB);
        st.nibblesUsuario[dIdx] = st.nibblesUsuario[dIdx] ^ (1 << (3 - bIdx));
        renderBCD();
      });
    });

    const btnVer = esc.querySelector("#btn-verificar-bcd");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const esperado = st.objetivoStr.split("").map(Number);
        const ok = esperado.every((dig, idx) => st.nibblesUsuario[idx] === dig);

        if (ok) {
          racha++;
          const ganados = 25 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "bcd", puntosSesion);
        } else {
          racha = 0;
        }
        renderBCD();

        const fb = document.getElementById("bcd-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Displays programados a la perfección!" : "Revisa los bloques BCD:"}</strong>
          <p style="margin:0.4rem 0;">${SN.explicarBCD(st.objetivo)}</p>
          <p class="muted" style="margin:0 0 0.8rem;font-size:0.86rem;">Dato curioso: en <strong>Binario puro</strong> este mismo número sería <span class="mono">${SN.aBinario(st.objetivo)}₂</span> (¡muy diferente al BCD!).</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-bcd">Siguiente número →</button>
        `;
        fb.querySelector("#btn-sig-bcd").addEventListener("click", () => {
          ronda++;
          nuevaRondaBCD();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 3: EL IMPOSTOR NUMÉRICO (Detección de equivalencias y trampas)
     ======================================================================== */
  let impState = {};

  function iniciarImpostor() {
    iniciarTimerArcade(() => mostrarFinArcade("El Impostor Numérico"));
    nuevaRondaImpostor();
  }

  function formatearTarjeta(sistema, num) {
    if (sistema === "decimal") return { clave: "decimal", sistema: "Decimal (10)", texto: `${num}₁₀`, real: `${num}₁₀` };
    if (sistema === "binario") return { clave: "binario", sistema: "Binario (2)", texto: `${SN.aBinario(num, num > 15 ? 8 : 4)}₂`, real: `${num}₁₀` };
    if (sistema === "octal") return { clave: "octal", sistema: "Octal (8)", texto: `${SN.aOctal(num)}₈`, real: `${num}₁₀` };
    if (sistema === "hex") return { clave: "hex", sistema: "Hexadecimal (16)", texto: `0x${SN.aHex(num)}`, real: `${num}₁₀` };
    return { clave: "bcd", sistema: "BCD (8421)", texto: SN.aBCD(num), real: `${num}₁₀` };
  }

  function nuevaRondaImpostor() {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const baseNum = SN.aleatorioEntre(10, Math.min(cfg.rangoMax, 63));
    const poolSistemas = cfg.sistemasImpostor.length >= 4 ? cfg.sistemasImpostor : ["decimal", "binario", "bcd", "hex"];
    const elegidos = SN.barajar(poolSistemas).slice(0, 4);

    // Las primeras 3 son verdaderas; la 4ta es la impostora
    const tarjetas = elegidos.slice(0, 3).map((s) => {
      const f = formatearTarjeta(s, baseNum);
      return Object.assign(f, { esImpostor: false, detalle: `Equivale a ${baseNum}₁₀.` });
    });

    const sisImp = elegidos[3];
    let impostorCard;
    const tipoTrampa = SN.aleatorioEntre(1, 3);

    if (tipoTrampa === 1 && sisImp === "bcd") {
      // Trampa clásica: poner binario puro como si fuera BCD
      impostorCard = {
        clave: "bcd",
        sistema: "BCD (8421)",
        texto: SN.aBinario(baseNum, baseNum > 15 ? 8 : 4),
        esImpostor: true,
        detalle: `¡Trampa clásica! Eso es Binario puro, NO BCD. En BCD ${baseNum}₁₀ se escribe ${SN.aBCD(baseNum)}.`
      };
    } else if (tipoTrampa === 2 && sisImp === "octal") {
      // Trampa de dígito ilegal en octal
      const digIlegal = `${SN.aleatorioEntre(1, 6)}8`;
      impostorCard = {
        clave: "octal",
        sistema: "Octal (8)",
        texto: `${digIlegal}₈`,
        esImpostor: true,
        detalle: `¡Dígito ilegal! El '8' no existe en sistema Octal (solo 0–7). ${baseNum}₁₀ en octal es ${SN.aOctal(baseNum)}₈.`
      };
    } else {
      const falsoNum = baseNum + (Math.random() < 0.5 ? 1 : -1) * SN.aleatorioEntre(1, 3);
      const f = formatearTarjeta(sisImp, Math.max(1, falsoNum));
      impostorCard = Object.assign(f, {
        esImpostor: true,
        detalle: `¡Era el impostor! Ese valor equivale a ${Math.max(1, falsoNum)}₁₀, mientras los demás valen ${baseNum}₁₀.`
      });
    }

    tarjetas.push(impostorCard);

    impState = {
      baseNum,
      tarjetas: SN.barajar(tarjetas),
      elegidoIdx: null
    };
    renderImpostor();
  }

  function renderImpostor() {
    const esc = document.getElementById("juego-escenario");
    const st = impState;
    const resuelto = st.elegidoIdx !== null;

    const cardsHtml = st.tarjetas
      .map((t, idx) => {
        let cls = "";
        if (resuelto) {
          if (t.esImpostor) cls = "correct";
          else if (idx === st.elegidoIdx) cls = "wrong";
        }
        return `
          <button type="button" class="impostor-card ${cls}" data-imp-idx="${idx}" ${resuelto ? "disabled" : ""}>
            <span class="base-pill base-${t.clave || "decimal"}" style="margin-bottom:0.65rem;">${t.sistema}</span>
            <span class="card-val">${t.texto}</span>
            ${resuelto ? `<span class="muted" style="font-size:0.8rem;display:block;margin-top:0.5rem;">${t.detalle}</span>` : ""}
          </button>
        `;
      })
      .join("");

    esc.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <div class="header-actions">
            <button class="btn btn-ghost btn-sm" id="btn-volver">← Menú</button>
            <strong>El Impostor Numérico</strong>
            <button type="button" class="btn btn-ghost btn-sm btn-como-funciona" id="btn-como-funciona" title="Ver tutorial interactivo de 3 pasos">❓ ¿Cómo funciona?</button>
          </div>
          <div class="hud-stats">
            <span>Ronda #${ronda}</span>
            <span>Racha: 🔥 ${racha}</span>
            <span>Puntos: ★ ${puntosSesion}</span>
            ${SN.estado.modoJuego === "arcade" ? `<span id="hud-tiempo" style="color:var(--warning);">⏱ ${tiempoRestante}s</span>` : `<span class="muted">${SN.estado.modoJuego.toUpperCase()}</span>`}
          </div>
        </div>

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Misión:</strong> Tres tarjetas representan exactamente el mismo número y <strong>una es impostora</strong> (otro valor o error de sistema). ¡Atrápala!</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Estrategias</button>
        </div>

        <div class="impostor-grid">${cardsHtml}</div>

        <div id="imp-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("impostor", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("impostor"));

    if (!resuelto) {
      esc.querySelectorAll("[data-imp-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          st.elegidoIdx = Number(btn.dataset.impIdx);
          const ok = st.tarjetas[st.elegidoIdx].esImpostor;
          if (ok) {
            racha++;
            const ganados = 25 + racha * 5 + calcularBonoAyudas();
            puntosSesion += ganados;
            SN.sumarPuntos(ganados, "impostor", puntosSesion);
          } else {
            racha = 0;
          }
          renderImpostor();
        });
      });
    } else {
      const ok = st.tarjetas[st.elegidoIdx].esImpostor;
      const imp = st.tarjetas.find((t) => t.esImpostor);
      const fb = esc.querySelector("#imp-feedback");
      fb.className = `feedback-box ${ok ? "ok" : "error"}`;
      fb.innerHTML = `
        <strong>${ok ? "¡Impostor atrapado!" : "Te engañó el impostor:"}</strong>
        <p style="margin:0.4rem 0 0.8rem;">${imp.detalle}</p>
        <button class="btn btn-primary btn-sm" id="btn-sig-imp">Siguiente ronda →</button>
      `;
      fb.querySelector("#btn-sig-imp").addEventListener("click", () => {
        ronda++;
        nuevaRondaImpostor();
      });
    }
  }

  function inicializarEventosJuegos() {
    // Selector de modo de juego
    document.querySelectorAll("[data-modo]").forEach((btn) => {
      if (btn.dataset.modo === SN.estado.modoJuego) btn.classList.add("active");
      else btn.classList.remove("active");

      btn.addEventListener("click", () => {
        SN.estado.modoJuego = btn.dataset.modo;
        SN.guardarEstado();
        document.querySelectorAll("[data-modo]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Botones de lanzar juego
    document.querySelectorAll("[data-launch]").forEach((btn) => {
      btn.addEventListener("click", () => lanzarJuego(btn.dataset.launch));
    });
  }

  window.SisteNume.Juegos = {
    inicializarEventosJuegos,
    actualizarTarjetasRecords,
    volverAlMenuJuegos,
    rerenderSiActivo: () => {
      if (juegoActivo === "cascada") renderCascada();
      else if (juegoActivo === "bcd") renderBCD();
      else if (juegoActivo === "impostor") renderImpostor();
    }
  };
})();
