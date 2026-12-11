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
    },
    empaquetador: {
      titulo: "¿Cómo funciona Empaquetador de Bits?",
      pasos: [
        {
          subtitulo: "1. Usa el atajo directo sin pasar por Decimal",
          texto: "Para convertir de <strong>Binario</strong> a <strong>Octal</strong> agrupa de a <strong>3 bits</strong> (pesos <code>4-2-1</code>). Para <strong>Hexadecimal</strong> agrupa de a <strong>4 bits</strong> (pesos <code>8-4-2-1</code>).",
          demo: `<div class="onboarding-demo mono"><code>110 011₂</code> → <code>6</code> y <code>3</code> ⇒ <strong>63₈</strong></div>`
        },
        {
          subtitulo: "2. Agrupa siempre de derecha a izquierda",
          texto: "Si el último paquete de la izquierda queda incompleto, se rellena con ceros a la izquierda (sin cambiar el valor). Puedes activar o desactivar las cajas visuales.",
          demo: `<div class="onboarding-demo mono"><code>10 110₂</code> → <span class="pkg-pad-zero">0</span><code>10</code> | <code>110</code> ⇒ <strong>26₈</strong></div>`
        },
        {
          subtitulo: "3. Asigna cada dígito y verifica",
          texto: "Elige el dígito Octal (<code>0–7</code>) o Hexadecimal (<code>0–F</code>) debajo de cada paquete y pulsa <strong>Verificar paquetes</strong>.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> En <em>Ayudas: Completo</em> verás los pesos de cada bit sobre los paquetes.</div>`
        }
      ]
    },
    matriz: {
      titulo: "¿Cómo funciona Matriz Lógica?",
      pasos: [
        {
          subtitulo: "1. Cada fila y cada columna es un número binario",
          texto: "En la cuadrícula, cada fila se lee de izquierda a derecha (<strong>MSB → LSB</strong>) y cada columna de arriba hacia abajo (<strong>MSB ↓ LSB</strong>).",
          demo: `<div class="onboarding-demo mono">Fila [<code>1</code> <code>0</code> <code>1</code>] = 4 + 0 + 1 = <strong>5₁₀</strong></div>`
        },
        {
          subtitulo: "2. Haz coincidir filas y columnas a la vez",
          texto: "Toca las celdas para alternar entre <code>0</code> y <code>1</code> hasta que todas las filas y columnas alcancen exactamente su número objetivo (en Decimal, Octal o Hex).",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Empieza por las filas o columnas cuyo objetivo es <code>0</code> o el máximo posible.</div>`
        },
        {
          subtitulo: "3. Verifica la cuadrícula completa",
          texto: "Las filas y columnas no mostrarán si están correctas hasta que termines de colocar los 1 y pulses <strong>Verificar matriz</strong>, evitando el tanteo visual.",
          demo: `<div class="onboarding-demo">¿Trabado? Usa <strong>Ver pista</strong> (en Zen/Práctica) para revelar un bit clave.</div>`
        }
      ]
    },
    colorhex: {
      titulo: "¿Cómo funciona Estudio de Color Hex?",
      pasos: [
        {
          subtitulo: "1. Los colores web combinan 3 luces: #RRGGBB",
          texto: "Cada par hexadecimal controla una luz: <strong>Rojo (RR)</strong>, <strong>Verde (GG)</strong> y <strong>Azul (BB)</strong>. En valores básicos: <code>00</code> = apagado, <code>80</code> = medio y <code>FF</code> = máximo.",
          demo: `<div class="onboarding-demo mono"><span style="color:#ef4444;font-weight:800;">#FF</span><span style="color:#22c55e;font-weight:800;">80</span><span style="color:#38bdf8;font-weight:800;">00</span></div>`
        },
        {
          subtitulo: "2. Progresión paso a paso sin divisiones difíciles",
          texto: "En nivel <strong>Inicial</strong> eliges directo entre <code>00</code>, <code>80</code> y <code>FF</code>. En <strong>Intermedio y Avanzado</strong> traduces 2 bloques de <strong>4 bits</strong> (ej. <code>1100 0000₂</code> → <code>C0</code>).",
          demo: `<div class="onboarding-demo mono"><code>1100</code> (12=C) · <code>0000</code> (0) ⇒ <strong>C0</strong></div>`
        },
        {
          subtitulo: "3. Mezcla en vivo hasta igualar el color",
          texto: "Mira cómo cambia la barra de cada canal y <strong>Tu Mezcla Actual</strong> en tiempo real frente al <strong>Color Objetivo</strong>, luego pulsa <strong>Verificar color</strong>.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Si tienes dudas en Avanzado, usa <strong>Ver pista</strong> para ver el primer canal resuelto.</div>`
        }
      ]
    },
    campana: {
      titulo: "¿Cómo funciona Desafío Campaña?",
      pasos: [
        {
          subtitulo: "1. Recorre los 5 mundos temáticos",
          texto: "Cada mundo entrena un sistema clave: <strong>Binario/Decimal</strong>, <strong>Octal</strong>, <strong>Hexadecimal</strong>, <strong>BCD 8421</strong> y un <strong>Gran Desafío Mixto</strong>.",
          demo: `<div class="onboarding-demo">🌍 5 Mundos · 5 retos por mundo · Hasta <strong>15 ★</strong> en total</div>`
        },
        {
          subtitulo: "2. Gana estrellas según tus aciertos",
          texto: "Consigue <strong>★★★</strong> con 5/5 aciertos, <strong>★★</strong> con 4/5 o <strong>★</strong> con 3/5. Puedes rejugar cualquier mundo para mejorar tus estrellas.",
          demo: `<div class="onboarding-demo">🥇 <strong>5/5 = ★★★</strong> · 🥈 <strong>4/5 = ★★</strong> · 🥉 <strong>3/5 = ★</strong></div>`
        },
        {
          subtitulo: "3. Aprende con cada explicación",
          texto: "Al responder cada reto verás inmediatamente por qué es correcto o cómo se convierte paso a paso.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> ¡Completa los 5 mundos para dominar todos los sistemas!</div>`
        }
      ]
    },
    sumador: {
      titulo: "¿Cómo funciona Sumador de Bits?",
      pasos: [
        {
          subtitulo: "1. Suma de derecha a izquierda (LSB → MSB)",
          texto: "En binario solo hay 4 combinaciones básicas: <code>0+0=0</code>, <code>0+1=1</code>, <code>1+1=0</code> (llevas <strong>1</strong>) y <code>1+1+1=1</code> (llevas <strong>1</strong>).",
          demo: `<div class="onboarding-demo mono"><code>1 + 1 = 10₂</code> (escribes <strong>0</strong> y llevas <strong>1</strong>)</div>`
        },
        {
          subtitulo: "2. Usa la fila superior de Acarreo (Carry)",
          texto: "La fila superior es tu borrador interactivo para anotar los <code>1</code> que te llevas de una columna a la izquierda.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> El bit extra de la izquierda en el resultado recibe el acarreo final.</div>`
        },
        {
          subtitulo: "3. Verifica el resultado completo",
          texto: "Toca los botones de la fila inferior para armar la suma binaria y pulsa <strong>Verificar suma</strong>.",
          demo: `<div class="onboarding-demo mono">Ejemplo: <code>0101₂ (5) + 0011₂ (3) = 01000₂ (8)</code></div>`
        }
      ]
    },
    ascii: {
      titulo: "¿Cómo funciona Descifrador ASCII / Hex?",
      pasos: [
        {
          subtitulo: "1. Cada letra ocupa 1 byte (8 bits / 2 dígitos Hex)",
          texto: "En memoria, los textos se guardan como números según el estándar <strong>ASCII</strong>. Por ejemplo, la letra <code>A</code> es el número <code>65₁₀</code> = <code>0x41</code> = <code>0100 0001₂</code>.",
          demo: `<div class="onboarding-demo mono"><code>0x48</code> (72) → <strong>H</strong> · <code>0x49</code> (73) → <strong>I</strong></div>`
        },
        {
          subtitulo: "2. Usa la tabla ASCII de referencia",
          texto: "Puedes abrir o cerrar la tabla <strong>A–Z</strong> en cualquier momento para buscar cada código hexadecimal o binario y escribir la letra debajo.",
          demo: `<div class="onboarding-demo">💡 <strong>Truco:</strong> En Hex, las letras <code>A–O</code> empiezan con <code>0x4...</code> y <code>P–Z</code> con <code>0x5...</code></div>`
        },
        {
          subtitulo: "3. Descifra la palabra secreta",
          texto: "Escribe las letras en cada casilla (el cursor salta solo al siguiente byte) y pulsa <strong>Verificar mensaje</strong>.",
          demo: `<div class="onboarding-demo mono"><code>0x42 0x49 0x54</code> ⇒ <strong>BIT</strong></div>`
        }
      ]
    },
    restador: {
      titulo: "¿Cómo funciona Restador por Complemento?",
      pasos: [
        {
          subtitulo: "1. Convierte el sustraendo B a C1 o C2",
          texto: "En el <strong>Paso 1</strong> transforma <code>B</code> según el método indicado: en <strong>Complemento a 1</strong> invierte todos los bits (<code>0 ↔ 1</code>); en <strong>Complemento a 2</strong> invierte y suma <code>1</code>.",
          demo: `<div class="onboarding-demo mono"><code>0110</code> → C1: <code>1001</code> · C2: <code>1010</code></div>`
        },
        {
          subtitulo: "2. Suma A + complemento con acarreos",
          texto: "En el <strong>Paso 2</strong> suma de derecha a izquierda anotando tus acarreos en la fila borrador <code>Carry ↑</code> y arma el resultado junto con el bit extra de <strong>Carry final</strong>.",
          demo: `<div class="onboarding-demo mono"><code>1011 + 1010 = <strong>1</strong> 0101₂</code></div>`
        },
        {
          subtitulo: "3. Interpreta el Carry final",
          texto: "Si <strong>Carry = 1</strong> el resultado es <strong>positivo (+)</strong>: en C1 suma <code>+1</code> al final (<em>acarreo circular</em>); en C2 solo <strong>descarta el carry</strong>. Si <strong>Carry = 0</strong>, es <strong>negativo (−)</strong>.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> Puedes alternar entre <em>Mixto</em>, <em>Solo C1</em> o <em>Solo C2</em> cuando quieras.</div>`
        }
      ]
    },
    ieee754: {
      titulo: "¿Cómo funciona Desafío IEEE-754?",
      pasos: [
        {
          subtitulo: "1. Signo (1 bit) y Exponente con sesgo 127 (8 bits)",
          texto: "Pon <code>0</code> en Signo para positivo o <code>1</code> para negativo. En el Exponente de 8 bits guarda <code>E = exponente_real + 127</code>.",
          demo: `<div class="onboarding-demo mono"><code>2⁰</code> → <code>127</code> (<code>01111111₂</code>) · <code>2³</code> → <code>130</code> (<code>10000010₂</code>)</div>`
        },
        {
          subtitulo: "2. Mantisa con '1.' implícito",
          texto: "Normaliza el número a <code>1.xxxx₂ × 2^e</code> y coloca los bits después de la coma en la <strong>Mantisa</strong> (pesos <code>0.5 · 0.25 · 0.125...</code>).",
          demo: `<div class="onboarding-demo mono"><code>−12.625</code> = <code>−1.100101₂ × 2³</code> → Mantisa: <code>100101...</code></div>`
        },
        {
          subtitulo: "3. Casos especiales (en nivel Avanzado)",
          texto: "Recuerda los patrones reservados: <code>E = 0, M = 0</code> es <code>±0</code>; <code>E = 255, M = 0</code> es <code>±Infinity</code>; y <code>E = 255, M ≠ 0</code> es <code>NaN</code>.",
          demo: `<div class="onboarding-demo">💡 <strong>Tip:</strong> En <em>Ayudas: Completo</em> verás en vivo el valor de <code>E</code> y <code>E − 127</code>.</div>`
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
    const mapa = [
      ["best-cascada", "cascada"],
      ["best-bcd", "bcd"],
      ["best-impostor", "impostor"],
      ["best-empaquetador", "empaquetador"],
      ["best-matriz", "matriz"],
      ["best-colorhex", "colorhex"],
      ["best-campana", "campana"],
      ["best-sumador", "sumador"],
      ["best-ascii", "ascii"],
      ["best-restador", "restador"],
      ["best-ieee754", "ieee754"]
    ];
    mapa.forEach(([elId, clave]) => {
      const el = document.getElementById(elId);
      if (el) el.textContent = `Récord: ${SN.estado.records[clave] || 0} pts`;
    });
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
    else if (tipo === "empaquetador") iniciarEmpaquetador();
    else if (tipo === "matriz") iniciarMatriz();
    else if (tipo === "colorhex") iniciarColorHex();
    else if (tipo === "campana") iniciarCampana();
    else if (tipo === "sumador") iniciarSumador();
    else if (tipo === "ascii") iniciarAscii();
    else if (tipo === "restador") iniciarRestador();
    else if (tipo === "ieee754") iniciarIEEE754();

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

  function renderGameHud(titulo) {
    return `
      <div class="game-hud">
        <div class="header-actions">
          <button class="btn btn-ghost btn-sm" id="btn-volver">← Menú</button>
          <strong>${titulo}</strong>
          <button type="button" class="btn btn-ghost btn-sm btn-como-funciona" id="btn-como-funciona" title="Ver tutorial interactivo de 3 pasos">❓ ¿Cómo funciona?</button>
        </div>
        <div class="hud-stats">
          <span>Ronda #${ronda}</span>
          <span>Racha: 🔥 ${racha}</span>
          <span>Puntos: ★ ${puntosSesion}</span>
          ${SN.estado.modoJuego === "arcade" ? `<span id="hud-tiempo" style="color:var(--warning);">⏱ ${tiempoRestante}s</span>` : `<span class="muted">${SN.estado.modoJuego.toUpperCase()}</span>`}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     JUEGO 4: EMPAQUETADOR DE BITS (Binario -> Octal / Hexadecimal directo)
     ======================================================================== */
  let empState = {};

  function iniciarEmpaquetador() {
    iniciarTimerArcade(() => mostrarFinArcade("Empaquetador de Bits"));
    nuevaRondaEmpaquetador();
  }

  function nuevaRondaEmpaquetador() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const destino = Math.random() < 0.5 ? "octal" : "hex";
    const tamGrupo = destino === "octal" ? 3 : 4;

    let bitsLen = 8;
    if (nivel === "inicial") bitsLen = destino === "octal" ? 6 : 8;
    else if (nivel === "intermedio") bitsLen = destino === "octal" ? SN.aleatorioEntre(8, 9) : 8;
    else bitsLen = destino === "octal" ? SN.aleatorioEntre(9, 12) : 12;

    const minVal = Math.pow(2, bitsLen - 1);
    const maxVal = Math.pow(2, bitsLen) - 1;
    const numero = SN.aleatorioEntre(minVal, maxVal);
    const binOrig = SN.aBinario(numero, bitsLen);
    const resto = binOrig.length % tamGrupo;
    const padCeros = resto === 0 ? 0 : tamGrupo - resto;
    const grupos = SN.agruparBits(binOrig, tamGrupo);

    empState = {
      destino,
      tamGrupo,
      bitsLen,
      numero,
      binOrig,
      padCeros,
      grupos,
      respuestas: Array(grupos.length).fill(""),
      agrupadoVisual: SN.estado.ayudas === "completo",
      resuelto: false,
      mostrarPista: false
    };
    renderEmpaquetador();
  }

  function renderEmpaquetador() {
    const esc = document.getElementById("juego-escenario");
    const st = empState;
    const esOctal = st.destino === "octal";
    const mostrarPesos = SN.estado.ayudas === "completo";
    const pesos = esOctal ? [4, 2, 1] : [8, 4, 2, 1];
    const simbolosValid = esOctal
      ? ["0", "1", "2", "3", "4", "5", "6", "7"]
      : ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F"];

    const tarjetasHtml = st.grupos
      .map((g, idx) => {
        const esperado = parseInt(g, 2).toString(esOctal ? 8 : 16).toUpperCase();
        const elegido = st.respuestas[idx];
        let cls = "";
        if (st.resuelto) cls = elegido === esperado ? "correct" : "wrong";

        const bitsSpans = g
          .split("")
          .map((bit, bIdx) => {
            const esRelleno = idx === 0 && bIdx < st.padCeros;
            return `
              <div class="pkg-bit-col">
                <span class="bit-weight">${mostrarPesos ? pesos[bIdx] : "·"}</span>
                <span class="pkg-bit ${esRelleno ? "pkg-pad-zero" : ""}" title="${esRelleno ? "Cero de relleno a la izquierda" : "Bit original"}">${bit}</span>
              </div>
            `;
          })
          .join("");

        const opcionesHtml = [`<option value="">?</option>`]
          .concat(simbolosValid.map((s) => `<option value="${s}" ${elegido === s ? "selected" : ""}>${s}</option>`))
          .join("");

        return `
          <div class="pkg-card ${cls}">
            <span class="muted" style="font-size:0.74rem;font-weight:700;">Bloque #${idx + 1}</span>
            ${st.agrupadoVisual
              ? `<div class="pkg-bits">${bitsSpans}</div>`
              : `<div class="muted mono" style="font-size:0.85rem;padding:0.45rem 0;">(${st.tamGrupo} bits)</div>`
            }
            <span class="muted" style="font-size:0.78rem;">↓</span>
            <select class="pkg-select mono" data-pkg-idx="${idx}" aria-label="Dígito para bloque ${idx + 1}" ${st.resuelto ? "disabled" : ""}>
              ${opcionesHtml}
            </select>
            ${st.resuelto ? `<span class="mono" style="font-size:0.8rem;font-weight:700;color:${elegido === esperado ? "var(--success)" : "var(--danger)"};">Correcto: ${esperado}</span>` : ""}
          </div>
        `;
      })
      .join("");

    const etiquetaDestino = esOctal ? "Octal (bloques de 3 bits)" : "Hexadecimal (bloques de 4 bits)";
    const resultadoUsuario = st.respuestas.every((r) => r !== "")
      ? (esOctal ? `${st.respuestas.join("")}₈` : `0x${st.respuestas.join("")}`)
      : "Completa cada bloque";

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Empaquetador de Bits")}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Atajo profesional:</strong> Agrupa los bits <strong>de derecha a izquierda</strong> en paquetes de ${st.tamGrupo} (${pesos.join("-")}). ${st.padCeros > 0 ? "Completa con 0 a la izquierda si falta algún bit." : ""}</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="target-banner">
          <div class="conversion-route">
            <span class="base-pill base-binario"><span class="pill-role">DE:</span> Binario (${st.bitsLen} bits)</span>
            <span class="conversion-arrow" aria-hidden="true">➜</span>
            <span class="base-pill base-${st.destino} destino"><span class="pill-role">PASAR A:</span> ${etiquetaDestino}</span>
          </div>
          <div class="target-number" style="letter-spacing:0.08em;">${st.binOrig}₂</div>
          <div class="header-actions" style="justify-content:center;margin-top:0.5rem;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-agrupar">
              ${st.agrupadoVisual ? "👁 Ocultar cajas de bits" : "✂ Agrupar visualmente de a " + st.tamGrupo + " bits"}
            </button>
          </div>
        </div>

        <div class="answer-zone-label">
          <span>▼ Asigna el dígito en</span>
          <span class="base-pill base-${st.destino}" style="padding:0.18rem 0.6rem;font-size:0.78rem;">${esOctal ? "Octal (0–7)" : "Hexadecimal (0–F)"}</span>
          <span>▼</span>
        </div>

        <div class="pkg-grid">${tarjetasHtml}</div>

        <p class="muted" style="text-align:center;font-size:0.88rem;margin:0.5rem 0;">
          Tu número armado: <strong class="mono">${resultadoUsuario}</strong>
        </p>

        <div class="header-actions" style="justify-content:center;margin-top:0.9rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-emp">Verificar paquetes</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-emp">Ver pista</button>` : ""}
        </div>

        ${st.mostrarPista && !st.resuelto ? `
          <div class="feedback-box info">
            <strong>Pista:</strong> Empieza por el bloque de la <strong>derecha</strong> (<span class="mono">${st.grupos[st.grupos.length - 1]}</span>) sumando los pesos <span class="mono">${pesos.join("-")}</span> donde hay un <code>1</code>. Vale <strong>${parseInt(st.grupos[st.grupos.length - 1], 2).toString(esOctal ? 8 : 16).toUpperCase()}</strong>.
          </div>
        ` : ""}

        <div id="emp-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("empaquetador", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula(st.destino));

    esc.querySelector("#btn-toggle-agrupar").addEventListener("click", () => {
      st.agrupadoVisual = !st.agrupadoVisual;
      renderEmpaquetador();
    });

    esc.querySelectorAll("[data-pkg-idx]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.pkgIdx);
        st.respuestas[idx] = sel.value;
        renderEmpaquetador();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-emp");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.agrupadoVisual = true;
        st.mostrarPista = true;
        renderEmpaquetador();
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-emp");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        if (st.respuestas.some((r) => r === "")) {
          const fb = esc.querySelector("#emp-feedback");
          fb.className = "feedback-box info";
          fb.innerHTML = `<strong>Falta elegir un dígito:</strong> selecciona una opción en todos los bloques antes de verificar.`;
          return;
        }
        st.resuelto = true;
        st.agrupadoVisual = true;
        const esperadoStr = esOctal ? SN.aOctal(st.numero) : SN.aHex(st.numero);
        const ok = st.respuestas.join("") === esperadoStr;
        if (ok) {
          racha++;
          const ganados = 25 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "empaquetador", puntosSesion);
        } else {
          racha = 0;
        }
        renderEmpaquetador();

        const fb = document.getElementById("emp-feedback");
        const paso = esOctal
          ? SN.explicarAgrupacionOctal(st.numero, st.bitsLen)
          : SN.explicarAgrupacionHex(st.numero, st.bitsLen);
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Empaquetado perfecto!" : "Revisemos cada paquete:"}</strong>
          <p style="margin:0.4rem 0;">${paso}</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-emp">Siguiente cadena →</button>
        `;
        fb.querySelector("#btn-sig-emp").addEventListener("click", () => {
          ronda++;
          nuevaRondaEmpaquetador();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 5: MATRIZ LÓGICA (Puzle de filas y columnas MSB -> LSB)
     ======================================================================== */
  let matrizState = {};

  function formatearEnBase(val, base) {
    if (base === "octal") return `${SN.aOctal(val)}₈`;
    if (base === "hex") return `0x${SN.aHex(val)}`;
    return `${val}₁₀`;
  }

  function iniciarMatriz() {
    iniciarTimerArcade(() => mostrarFinArcade("Matriz Lógica"));
    nuevaRondaMatriz();
  }

  function nuevaRondaMatriz() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    let tam = 3;
    let base = "decimal";
    if (nivel === "intermedio") {
      tam = 4;
      base = Math.random() < 0.5 ? "decimal" : "hex";
    } else if (nivel === "avanzado") {
      tam = 5;
      const bases = ["decimal", "octal", "hex"];
      base = bases[SN.aleatorioEntre(0, bases.length - 1)];
    }

    const solucion = [];
    for (let r = 0; r < tam; r++) {
      const fila = [];
      for (let c = 0; c < tam; c++) {
        fila.push(Math.random() < 0.5 ? 1 : 0);
      }
      if (fila.every((v) => v === 0)) {
        fila[SN.aleatorioEntre(0, tam - 1)] = 1;
      }
      solucion.push(fila);
    }
    // Asegurar que ninguna columna quede completamente en 0
    for (let c = 0; c < tam; c++) {
      if (solucion.every((fila) => fila[c] === 0)) {
        solucion[SN.aleatorioEntre(0, tam - 1)][c] = 1;
      }
    }

    const objFilas = solucion.map((fila) => parseInt(fila.join(""), 2));
    const objCols = [];
    for (let c = 0; c < tam; c++) {
      const colStr = solucion.map((fila) => fila[c]).join("");
      objCols.push(parseInt(colStr, 2));
    }

    const usuario = Array.from({ length: tam }, () => Array(tam).fill(0));

    matrizState = {
      tam,
      base,
      solucion,
      objFilas,
      objCols,
      usuario,
      resuelto: false,
      celdaPista: null
    };
    renderMatriz();
  }

  function renderMatriz() {
    const esc = document.getElementById("juego-escenario");
    const st = matrizState;
    const mostrarPesos = SN.estado.ayudas === "completo";
    const etiquetaBase = st.base === "hex" ? "Hexadecimal (16)" : st.base === "octal" ? "Octal (8)" : "Decimal (10)";

    const valsFilas = st.usuario.map((fila) => parseInt(fila.join(""), 2));
    const valsCols = [];
    for (let c = 0; c < st.tam; c++) {
      valsCols.push(parseInt(st.usuario.map((f) => f[c]).join(""), 2));
    }

    let headColsHtml = `<th class="matrix-corner muted">${mostrarPesos ? "MSB ↓" : ""}</th>`;
    for (let c = 0; c < st.tam; c++) {
      const peso = Math.pow(2, st.tam - 1 - c);
      headColsHtml += `<th class="matrix-col-head">${mostrarPesos ? peso : `C${c + 1}`}</th>`;
    }
    headColsHtml += `<th class="matrix-col-head">Fila →</th>`;

    const bodyRowsHtml = st.usuario
      .map((fila, r) => {
        const pesoFila = Math.pow(2, st.tam - 1 - r);
        const celdasHtml = fila
          .map((bit, c) => {
            const esPista = st.celdaPista && st.celdaPista[0] === r && st.celdaPista[1] === c;
            return `
              <td>
                <button type="button" class="matrix-cell-btn ${bit === 1 ? "on" : ""} ${esPista ? "pista" : ""}" data-mr="${r}" data-mc="${c}" ${st.resuelto ? "disabled" : ""}>
                  ${bit}
                </button>
              </td>
            `;
          })
          .join("");

        const okFila = valsFilas[r] === st.objFilas[r];
        let clsTarget = "";
        if (st.resuelto) clsTarget = okFila ? "ok" : "err";

        return `
          <tr>
            <th class="matrix-row-head">${mostrarPesos ? pesoFila : `F${r + 1}`}</th>
            ${celdasHtml}
            <td>
              <span class="matrix-target base-${st.base} ${clsTarget}" title="Objetivo fila ${r + 1}">${formatearEnBase(st.objFilas[r], st.base)}</span>
            </td>
          </tr>
        `;
      })
      .join("");

    let footerColsHtml = `<th class="matrix-row-head muted">Col ↓</th>`;
    for (let c = 0; c < st.tam; c++) {
      const okCol = valsCols[c] === st.objCols[c];
      let clsTarget = "";
      if (st.resuelto) clsTarget = okCol ? "ok" : "err";

      footerColsHtml += `
        <td>
          <span class="matrix-target base-${st.base} ${clsTarget}" title="Objetivo columna ${c + 1}">${formatearEnBase(st.objCols[c], st.base)}</span>
        </td>
      `;
    }
    footerColsHtml += `<td></td>`;

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud(`Matriz Lógica (${st.tam}×${st.tam})`)}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Regla fija:</strong> Filas de izquierda a derecha (<code>MSB → LSB</code>) y columnas de arriba hacia abajo (<code>MSB ↓ LSB</code>). ¡Todas deben cuadrar!</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="conversion-route" style="margin:0.65rem 0 1rem;">
          <span class="base-pill base-binario"><span class="pill-role">GRILLA:</span> Binario (${st.tam}×${st.tam})</span>
          <span class="conversion-arrow" aria-hidden="true">↔</span>
          <span class="base-pill base-${st.base} destino"><span class="pill-role">OBJETIVOS EN:</span> ${etiquetaBase}</span>
        </div>

        <div class="matrix-wrap">
          <table class="logic-matrix" aria-label="Cuadrícula Matriz Lógica ${st.tam} por ${st.tam}">
            <thead><tr>${headColsHtml}</tr></thead>
            <tbody>
              ${bodyRowsHtml}
              <tr class="matrix-targets-row">${footerColsHtml}</tr>
            </tbody>
          </table>
        </div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-matriz">Verificar matriz</button>` : ""}
          ${!st.resuelto ? `<button class="btn btn-ghost btn-sm" id="btn-limpiar-matriz">Limpiar ceros</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-matriz">Ver pista</button>` : ""}
        </div>

        <div id="matriz-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("matriz", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula(st.base === "decimal" ? "binario" : st.base));

    esc.querySelectorAll("[data-mr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = Number(btn.dataset.mr);
        const c = Number(btn.dataset.mc);
        st.usuario[r][c] = st.usuario[r][c] === 1 ? 0 : 1;
        renderMatriz();
      });
    });

    const btnLimpiar = esc.querySelector("#btn-limpiar-matriz");
    if (btnLimpiar) {
      btnLimpiar.addEventListener("click", () => {
        st.usuario = Array.from({ length: st.tam }, () => Array(st.tam).fill(0));
        st.celdaPista = null;
        renderMatriz();
      });
    }

    const btnPista = esc.querySelector("#btn-pista-matriz");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        const diffs = [];
        for (let r = 0; r < st.tam; r++) {
          for (let c = 0; c < st.tam; c++) {
            if (st.usuario[r][c] !== st.solucion[r][c]) diffs.push([r, c]);
          }
        }
        if (diffs.length > 0) {
          const pick = diffs[SN.aleatorioEntre(0, diffs.length - 1)];
          st.usuario[pick[0]][pick[1]] = st.solucion[pick[0]][pick[1]];
          st.celdaPista = pick;
          renderMatriz();
        }
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-matriz");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const okFilas = valsFilas.every((v, r) => v === st.objFilas[r]);
        const okCols = valsCols.every((v, c) => v === st.objCols[c]);
        const ok = okFilas && okCols;

        if (ok) {
          racha++;
          const ganados = 35 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "matriz", puntosSesion);
        } else {
          racha = 0;
        }
        renderMatriz();

        const resumenSol = st.solucion
          .map((fila, idx) => `F${idx + 1}: <code>${fila.join("")}</code> (${formatearEnBase(st.objFilas[idx], st.base)})`)
          .join(" · ");

        const fb = document.getElementById("matriz-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Matriz resuelta con precisión!" : "Faltó cuadrar alguna fila o columna:"}</strong>
          <p style="margin:0.4rem 0;font-size:0.88rem;">Solución válida por filas: ${resumenSol}</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-matriz">Siguiente matriz →</button>
        `;
        fb.querySelector("#btn-sig-matriz").addEventListener("click", () => {
          ronda++;
          nuevaRondaMatriz();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 6: ESTUDIO DE COLOR HEX (#RRGGBB · Luz RGB + Práctica Aproximación)
     ======================================================================== */
  let colorState = {};

  function iniciarColorHex() {
    iniciarTimerArcade(() => mostrarFinArcade("Estudio de Color Hex"));
    nuevaRondaColorHex("exacto");
  }

  function generarCanalPorNivel(nivel) {
    if (nivel === "inicial") {
      const vals = [0x00, 0x80, 0xFF];
      return vals[SN.aleatorioEntre(0, vals.length - 1)];
    }
    if (nivel === "intermedio") {
      const vals = [0x00, 0x40, 0x80, 0xC0, 0xFF];
      return vals[SN.aleatorioEntre(0, vals.length - 1)];
    }
    const nibs = [0, 3, 5, 8, 10, 12, 15];
    return nibs[SN.aleatorioEntre(0, nibs.length - 1)] * 16 + nibs[SN.aleatorioEntre(0, nibs.length - 1)];
  }

  function generarColorVivoAprox() {
    let arr = [
      SN.aleatorioEntre(0, 15) * 17,
      SN.aleatorioEntre(0, 15) * 17,
      SN.aleatorioEntre(0, 15) * 17
    ];
    if (Math.max(arr[0], arr[1], arr[2]) - Math.min(arr[0], arr[1], arr[2]) < 80) {
      const hi = SN.aleatorioEntre(0, 2);
      const lo = (hi + SN.aleatorioEntre(1, 2)) % 3;
      arr[hi] = SN.aleatorioEntre(190, 255);
      arr[lo] = SN.aleatorioEntre(0, 65);
    }
    return arr;
  }

  function nuevaRondaColorHex(modoForzado) {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const modoPractica = modoForzado || (colorState && colorState.modoPractica) || "exacto";

    let r, g, b;
    if (modoPractica === "aprox") {
      [r, g, b] = generarColorVivoAprox();
    } else {
      r = generarCanalPorNivel(nivel);
      g = generarCanalPorNivel(nivel);
      b = generarCanalPorNivel(nivel);
      if (r === g && g === b) {
        r = r === 0xFF ? 0x00 : 0xFF;
      }
    }

    colorState = {
      modoPractica,
      nivel,
      objetivo: [r, g, b],
      usuarioHex: ["0", "0", "0", "0", "0", "0"],
      aproxRgb: [128, 128, 128],
      resuelto: false,
      mostrarPista: false
    };
    renderColorHex();
  }

  function renderColorHex() {
    const esc = document.getElementById("juego-escenario");
    const st = colorState;
    const hexDigs = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F"];
    const mostrarAyudasCanal = SN.estado.ayudas !== "experto";
    const esAprox = st.modoPractica === "aprox";

    const objHexStr = "#" + st.objetivo.map((v) => SN.aHex(v).padStart(2, "0")).join("");
    const usrHexStr = esAprox
      ? "#" + st.aproxRgb.map((v) => SN.aHex(v).padStart(2, "0")).join("")
      : "#" + st.usuarioHex.join("");

    const selectorSubmodoHtml = `
      <div class="header-actions" style="justify-content:center;margin-bottom:0.85rem;">
        <button type="button" class="chip ${!esAprox ? "active" : ""}" id="btn-color-modo-exacto">🔢 Conversión Exacta</button>
        <button type="button" class="chip ${esAprox ? "active" : ""}" id="btn-color-modo-aprox">🎯 Práctica de Aproximación (entrena para Aula LAN)</button>
      </div>
    `;

    const canalesMeta = [
      { nombre: "Rojo (RR)", clave: "R", color: "#ef4444", hiIdx: 0, loIdx: 1, objVal: st.objetivo[0] },
      { nombre: "Verde (GG)", clave: "G", color: "#22c55e", hiIdx: 2, loIdx: 3, objVal: st.objetivo[1] },
      { nombre: "Azul (BB)", clave: "B", color: "#38bdf8", hiIdx: 4, loIdx: 5, objVal: st.objetivo[2] }
    ];

    if (esAprox) {
      const slidersHtml = [
        ["Rojo (RR)", 0, "#ef4444"],
        ["Verde (GG)", 1, "#22c55e"],
        ["Azul (BB)", 2, "#38bdf8"]
      ].map(([lbl, idx, col]) => `
        <div class="rgb-slider-card" style="border-left:4px solid ${col};">
          <div style="display:flex;justify-content:space-between;font-size:0.9rem;font-weight:700;">
            <span>${lbl}</span>
            <span class="mono" id="prx-lbl-${idx}">0x${SN.aHex(st.aproxRgb[idx]).padStart(2, "0")} (${st.aproxRgb[idx]})</span>
          </div>
          <input type="range" class="rgb-range" min="0" max="255" value="${st.aproxRgb[idx]}" data-prx-idx="${idx}" ${st.resuelto ? "disabled" : ""} />
        </div>
      `).join("");

      esc.innerHTML = `
        <div class="panel">
          ${renderGameHud("Estudio de Color Hex")}
          ${selectorSubmodoHtml}

          <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <span><strong>Entrenamiento Aula LAN:</strong> Mira el <strong>Color Objetivo</strong> (sin números) y desliza Rojo, Verde y Azul hasta acercarte lo máximo posible.</span>
            <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
          </div>

          <div class="color-compare">
            <div class="color-swatch-box">
              <div class="color-swatch" style="background:${objHexStr};" aria-label="Color objetivo"></div>
              <strong>Color Objetivo</strong>
              <span class="muted mono" style="font-size:0.86rem;">${st.resuelto ? objHexStr : "#??????"}</span>
            </div>
            <div class="color-swatch-box">
              <div class="color-swatch" id="prx-swatch" style="background:${usrHexStr};" aria-label="Tu mezcla actual"></div>
              <strong>Tu Mezcla Actual</strong>
              <span class="mono" id="prx-hex" style="font-size:0.98rem;font-weight:800;color:var(--primary);">${usrHexStr}</span>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:0.65rem;max-width:600px;margin:0 auto;">${slidersHtml}</div>

          <div class="header-actions" style="justify-content:center;margin-top:1rem;">
            ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-aprox">Medir cercanía (${usrHexStr})</button>` : ""}
          </div>

          <div id="color-aprox-feedback"></div>
        </div>
      `;

      esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
      esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("colorhex", false));
      esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("hex"));
      esc.querySelector("#btn-color-modo-exacto").addEventListener("click", () => nuevaRondaColorHex("exacto"));
      esc.querySelector("#btn-color-modo-aprox").addEventListener("click", () => nuevaRondaColorHex("aprox"));

      esc.querySelectorAll("[data-prx-idx]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.prxIdx);
          st.aproxRgb[idx] = Number(inp.value);
          const nuevoHex = "#" + st.aproxRgb.map((v) => SN.aHex(v).padStart(2, "0")).join("");
          const sw = document.getElementById("prx-swatch");
          const hx = document.getElementById("prx-hex");
          const lb = document.getElementById(`prx-lbl-${idx}`);
          const bt = document.getElementById("btn-verificar-aprox");
          if (sw) sw.style.background = nuevoHex;
          if (hx) hx.textContent = nuevoHex;
          if (lb) lb.textContent = `0x${SN.aHex(st.aproxRgb[idx]).padStart(2, "0")} (${st.aproxRgb[idx]})`;
          if (bt) bt.textContent = `Medir cercanía (${nuevoHex})`;
        });
      });

      const mostrarResultadoAprox = () => {
        const dr = st.aproxRgb[0] - st.objetivo[0];
        const dg = st.aproxRgb[1] - st.objetivo[1];
        const db = st.aproxRgb[2] - st.objetivo[2];
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        const cercania = Number(Math.max(0, (1 - dist / 441.67295593) * 100).toFixed(1));

        const consejoCanal = (nombre, diff) => {
          if (Math.abs(diff) <= 18) return `${nombre}: muy bien`;
          return diff < 0 ? `${nombre}: faltó luz (+${Math.abs(diff)})` : `${nombre}: te pasaste (-${Math.abs(diff)})`;
        };
        const consejos = [
          consejoCanal("Rojo", dr),
          consejoCanal("Verde", dg),
          consejoCanal("Azul", db)
        ].join(" · ");

        const ok = cercania >= 80;
        const fb = document.getElementById("color-aprox-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "info"}`;
        fb.innerHTML = `
          <strong>${cercania >= 93 ? "🥇 ¡Ojo clínico!" : ok ? "🥈 ¡Excelente aproximación!" : "🥉 ¡Sigue afinando la vista!"} — ${cercania}% de cercanía</strong>
          <p style="margin:0.35rem 0;font-size:0.9rem;">Color real: <strong class="mono">${objHexStr}</strong> (R=${st.objetivo[0]}, G=${st.objetivo[1]}, B=${st.objetivo[2]})</p>
          <p class="muted" style="margin:0 0 0.75rem;font-size:0.84rem;">${consejos}</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-aprox">Siguiente color →</button>
        `;
        fb.querySelector("#btn-sig-aprox").addEventListener("click", () => {
          ronda++;
          nuevaRondaColorHex("aprox");
        });
      };

      if (st.resuelto) {
        mostrarResultadoAprox();
      } else {
        const btnVerAprox = esc.querySelector("#btn-verificar-aprox");
        if (btnVerAprox) {
          btnVerAprox.addEventListener("click", () => {
            st.resuelto = true;
            const dr = st.aproxRgb[0] - st.objetivo[0];
            const dg = st.aproxRgb[1] - st.objetivo[1];
            const db = st.aproxRgb[2] - st.objetivo[2];
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            const cercania = Math.max(0, (1 - dist / 441.67295593) * 100);
            if (cercania >= 80) {
              racha++;
              const ganados = Math.round(cercania / 2) + racha * 5;
              puntosSesion += ganados;
              SN.sumarPuntos(ganados, "colorhex", puntosSesion);
            } else {
              racha = 0;
              if (cercania >= 60) {
                const ganados = Math.round(cercania / 3);
                puntosSesion += ganados;
                SN.sumarPuntos(ganados, "colorhex", puntosSesion);
              }
            }
            renderColorHex();
          });
        }
      }
      return;
    }

    const etiquetaMetaInicial = (val) => {
      if (val === 0xFF) return "Máximo (255)";
      if (val === 0x80) return "Medio (128)";
      return "Apagado (0)";
    };

    const canalesHtml = canalesMeta
      .map((ch) => {
        const hi = st.usuarioHex[ch.hiIdx];
        const lo = st.usuarioHex[ch.loIdx];
        const parActual = hi + lo;
        const usrVal = parseInt(parActual, 16);
        const pctCanal = Math.round((usrVal / 255) * 100);
        const bin8 = SN.aBinario(ch.objVal, 8);
        const objTexto = st.nivel === "inicial"
          ? etiquetaMetaInicial(ch.objVal)
          : `${bin8.slice(0, 4)} ${bin8.slice(4)}₂`;

        let controlesHtml = "";
        if (st.nivel === "inicial") {
          const opciones = [
            ["00", "Apagado · 0"],
            ["80", "Medio · 128"],
            ["FF", "Máximo · 255"]
          ];
          controlesHtml = `
            <div class="rgb-quick-btns">
              ${opciones.map(([hexPar, desc]) => `
                <button type="button" class="rgb-quick-btn ${parActual === hexPar ? "active" : ""}" data-ch-par="${ch.hiIdx}:${hexPar}" ${st.resuelto ? "disabled" : ""}>
                  <strong>${hexPar}</strong>
                  <span>${desc}</span>
                </button>
              `).join("")}
            </div>
          `;
        } else if (st.nivel === "intermedio") {
          const opciones = ["00", "40", "80", "C0", "FF"];
          controlesHtml = `
            <div class="rgb-quick-btns">
              ${opciones.map((hexPar) => `
                <button type="button" class="rgb-quick-btn ${parActual === hexPar ? "active" : ""}" data-ch-par="${ch.hiIdx}:${hexPar}" ${st.resuelto ? "disabled" : ""}>
                  <strong>${hexPar}</strong>
                </button>
              `).join("")}
            </div>
          `;
        } else {
          const optsHi = hexDigs.map((d) => `<option value="${d}" ${hi === d ? "selected" : ""}>${d}</option>`).join("");
          const optsLo = hexDigs.map((d) => `<option value="${d}" ${lo === d ? "selected" : ""}>${d}</option>`).join("");
          controlesHtml = `
            <div class="hex-pair-controls">
              <select class="hex-nibble-select mono" data-ch-idx="${ch.hiIdx}" aria-label="${ch.nombre} dígito alto" ${st.resuelto ? "disabled" : ""}>${optsHi}</select>
              <select class="hex-nibble-select mono" data-ch-idx="${ch.loIdx}" aria-label="${ch.nombre} dígito bajo" ${st.resuelto ? "disabled" : ""}>${optsLo}</select>
            </div>
          `;
        }

        return `
          <div class="rgb-channel-card" style="border-top:3px solid ${ch.color};">
            <div class="rgb-channel-head">
              <strong>${ch.nombre}</strong>
              <span class="mono" style="font-size:0.86rem;color:var(--primary);font-weight:700;">Meta: ${objTexto}</span>
            </div>
            <div class="rgb-bar" aria-hidden="true">
              <div class="rgb-bar-fill" style="width:${pctCanal}%;background:${ch.color};"></div>
            </div>
            ${controlesHtml}
            ${mostrarAyudasCanal ? `
              <div class="muted mono" style="font-size:0.78rem;text-align:center;">
                Tu canal: 0x${parActual} · ${usrVal}₁₀
              </div>
            ` : ""}
          </div>
        `;
      })
      .join("");

    const etiquetaFuente = st.nivel === "inicial"
      ? "Intensidad RGB (0 · 128 · 255)"
      : "Binario (2 bloques de 4 bits)";
    const textoCapsula = st.nivel === "inicial"
      ? "Elige en cada luz entre <code>00</code> (apagado), <code>80</code> (medio) o <code>FF</code> (máximo) hasta igualar el color."
      : "Traduce cada bloque de 4 bits (<code>8-4-2-1</code>) a su dígito Hex (<code>A=10 … F=15</code>).";

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Estudio de Color Hex")}
        ${selectorSubmodoHtml}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Código #RRGGBB:</strong> ${textoCapsula}</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="conversion-route" style="margin:0.65rem 0 0.85rem;">
          <span class="base-pill base-${st.nivel === "inicial" ? "decimal" : "binario"}"><span class="pill-role">CANALES EN:</span> ${etiquetaFuente}</span>
          <span class="conversion-arrow" aria-hidden="true">➜</span>
          <span class="base-pill base-hex destino"><span class="pill-role">ARMAR COLOR:</span> Hexadecimal #RRGGBB</span>
        </div>

        <div class="color-compare">
          <div class="color-swatch-box">
            <div class="color-swatch" style="background:${objHexStr};" aria-label="Color objetivo"></div>
            <strong>Color Objetivo</strong>
            <span class="muted mono" style="font-size:0.84rem;">${st.resuelto ? objHexStr : "#??????"}</span>
          </div>
          <div class="color-swatch-box">
            <div class="color-swatch" style="background:${usrHexStr};" aria-label="Tu mezcla actual"></div>
            <strong>Tu Mezcla Actual</strong>
            <span class="mono" style="font-size:0.95rem;font-weight:800;color:var(--primary);">${usrHexStr}</span>
          </div>
        </div>

        <div class="rgb-channels">${canalesHtml}</div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-color">Verificar color ${usrHexStr}</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-color">Ver pista</button>` : ""}
        </div>

        ${st.mostrarPista && !st.resuelto ? `
          <div class="feedback-box info">
            <strong>Pista para Rojo:</strong> El canal Rojo vale <strong>0x${SN.aHex(st.objetivo[0]).padStart(2, "0")}</strong> (${SN.explicarAgrupacionHex(st.objetivo[0], 8)}).
          </div>
        ` : ""}

        <div id="color-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("colorhex", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("hex"));
    esc.querySelector("#btn-color-modo-exacto").addEventListener("click", () => nuevaRondaColorHex("exacto"));
    esc.querySelector("#btn-color-modo-aprox").addEventListener("click", () => nuevaRondaColorHex("aprox"));

    esc.querySelectorAll("[data-ch-par]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const partes = btn.dataset.chPar.split(":");
        const hiIdx = Number(partes[0]);
        const par = partes[1];
        st.usuarioHex[hiIdx] = par[0];
        st.usuarioHex[hiIdx + 1] = par[1];
        renderColorHex();
      });
    });

    esc.querySelectorAll("[data-ch-idx]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.chIdx);
        st.usuarioHex[idx] = sel.value;
        renderColorHex();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-color");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.mostrarPista = true;
        renderColorHex();
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-color");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const ok = usrHexStr === objHexStr;
        if (ok) {
          racha++;
          const ganados = 30 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "colorhex", puntosSesion);
        } else {
          racha = 0;
        }
        renderColorHex();

        const detalle = canalesMeta
          .map((ch) => {
            const b = SN.aBinario(ch.objVal, 8);
            return `${ch.clave}: <strong>0x${SN.aHex(ch.objVal).padStart(2, "0")}</strong> = ${ch.objVal}₁₀ = <code>${b.slice(0, 4)} ${b.slice(4)}₂</code>`;
          })
          .join(" · ");

        const fb = document.getElementById("color-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Color exacto igualado!" : `El color objetivo era ${objHexStr}:`}</strong>
          <p style="margin:0.4rem 0;font-size:0.88rem;">${detalle}</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-color">Siguiente color →</button>
        `;
        fb.querySelector("#btn-sig-color").addEventListener("click", () => {
          ronda++;
          nuevaRondaColorHex();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 7: DESAFÍO CAMPAÑA (5 Mundos Temáticos · Medallas y Estrellas)
     ======================================================================== */
  const MUNDOS_CAMPANA = [
    { id: "m1", num: 1, nombre: "Mundo 1: Binario y Decimal", desc: "Potencias de 2, MSB → LSB y conversiones de 4 a 6 bits.", baseTag: "Binario · Decimal", clave: "binario" },
    { id: "m2", num: 2, nombre: "Mundo 2: El Reino Octal", desc: "Dígitos válidos (0–7) y agrupación rápida en bloques de 3 bits.", baseTag: "Octal (Base 8)", clave: "octal" },
    { id: "m3", num: 3, nombre: "Mundo 3: Dominio Hexadecimal", desc: "Letras A–F y bloques de 4 bits (nibbles) sin pasar por decimal.", baseTag: "Hex (Base 16)", clave: "hex" },
    { id: "m4", num: 4, nombre: "Mundo 4: Código BCD (8421)", desc: "4 bits por dígito decimal y detección de estados prohibidos 1010–1111.", baseTag: "BCD 8421", clave: "bcd" },
    { id: "m5", num: 5, nombre: "Mundo 5: Gran Desafío Mixto", desc: "Prueba final combinando los 5 sistemas de numeración.", baseTag: "Los 5 Sistemas", clave: "decimal" }
  ];

  let campState = { vista: "mapa", mundo: null, preguntas: [], idx: 0, aciertos: 0, elegido: null, puntosMundo: 0 };

  function iniciarCampana() {
    detenerTimer();
    campState = { vista: "mapa", mundo: null, preguntas: [], idx: 0, aciertos: 0, elegido: null, puntosMundo: 0 };
    renderCampana();
  }

  function barajarOpcionesCamp(correcta, distractores) {
    const lista = [correcta];
    for (let i = 0; i < distractores.length && lista.length < 4; i++) {
      if (distractores[i] && lista.indexOf(distractores[i]) === -1) lista.push(distractores[i]);
    }
    const bar = SN.barajar(lista);
    return { opciones: bar, correcta: bar.indexOf(correcta) };
  }

  function generarRetoMundo(mundoId) {
    if (mundoId === "m1") {
      if (Math.random() < 0.5) {
        const n = SN.aleatorioEntre(5, 31);
        const bits = n > 15 ? 5 : 4;
        const bin = SN.aBinario(n, bits);
        const d = SN.barajar([-4, -2, -1, 1, 2, 4]).map((off) => `${Math.max(1, n + off)}₁₀`);
        const pack = barajarOpcionesCamp(`${n}₁₀`, d);
        return {
          origen: { clave: "binario", label: `Binario (${bits} bits)` },
          destino: { clave: "decimal", label: "Decimal (Base 10)" },
          enunciado: `¿A qué número decimal equivale <span class="mono">${bin}₂</span>?`,
          opciones: pack.opciones,
          correcta: pack.correcta,
          explicacion: SN.explicarPesosBinarios(n, bits)
        };
      }
      const n = SN.aleatorioEntre(3, 15);
      const corr = `${SN.aBinario(n, 4)}₂`;
      const d = SN.barajar([0, 1, 2, 3]).map((b) => `${SN.aBinario(n ^ (1 << b), 4)}₂`);
      const pack = barajarOpcionesCamp(corr, d);
      return {
        origen: { clave: "decimal", label: "Decimal (Base 10)" },
        destino: { clave: "binario", label: "Binario (4 bits)" },
        enunciado: `¿Cómo se escribe <span class="mono">${n}₁₀</span> en Binario de 4 bits?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: SN.explicarPesosBinarios(n, 4)
      };
    }

    if (mundoId === "m2") {
      if (Math.random() < 0.5) {
        const digIlegal = Math.random() < 0.5 ? "8" : "9";
        const inv = `${SN.aleatorioEntre(1, 7)}${digIlegal}₈`;
        const valids = [];
        while (valids.length < 3) {
          const cand = `${SN.aOctal(SN.aleatorioEntre(8, 63))}₈`;
          if (valids.indexOf(cand) === -1) valids.push(cand);
        }
        const pack = barajarOpcionesCamp(inv, valids);
        return {
          origen: null,
          destino: { clave: "octal", label: "Octal (Base 8)" },
          enunciado: "¿Cuál de estos números NO puede existir en Octal?",
          opciones: pack.opciones,
          correcta: pack.correcta,
          explicacion: `En Octal solo existen dígitos del 0 al 7. El '${digIlegal}' hace imposible a ${inv}.`
        };
      }
      const n = SN.aleatorioEntre(9, 62);
      const bin6 = SN.aBinario(n, 6);
      const corr = `${SN.aOctal(n)}₈`;
      const d = SN.barajar([-8, -2, -1, 1, 2, 8]).map((o) => `${SN.aOctal(Math.max(1, n + o))}₈`);
      const pack = barajarOpcionesCamp(corr, d);
      return {
        origen: { clave: "binario", label: "Binario (6 bits)" },
        destino: { clave: "octal", label: "Octal (Base 8)" },
        enunciado: `Agrupando de a 3 bits, ¿a qué Octal equivale <span class="mono">${bin6.slice(0, 3)} ${bin6.slice(3)}₂</span>?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: SN.explicarAgrupacionOctal(n, 6)
      };
    }

    if (mundoId === "m3") {
      if (Math.random() < 0.5) {
        const n = SN.aleatorioEntre(10, 15);
        const bin4 = SN.aBinario(n, 4);
        const corr = `0x${SN.aHex(n)}`;
        const d = SN.barajar(["A", "B", "C", "D", "E", "F"]).filter((l) => l !== SN.aHex(n)).map((l) => `0x${l}`);
        const pack = barajarOpcionesCamp(corr, d);
        return {
          origen: { clave: "binario", label: "Binario (4 bits)" },
          destino: { clave: "hex", label: "Hexadecimal (16)" },
          enunciado: `¿Qué dígito Hexadecimal corresponde a <span class="mono">${bin4}₂</span>?`,
          opciones: pack.opciones,
          correcta: pack.correcta,
          explicacion: `${SN.explicarPesosBinarios(n, 4)} ⇒ 0x${SN.aHex(n)}.`
        };
      }
      const n = SN.aleatorioEntre(18, 127);
      const corr = `${n}₁₀`;
      const d = SN.barajar([-16, -2, -1, 1, 2, 16]).map((o) => `${Math.max(1, n + o)}₁₀`);
      const pack = barajarOpcionesCamp(corr, d);
      return {
        origen: { clave: "hex", label: "Hexadecimal (16)" },
        destino: { clave: "decimal", label: "Decimal (Base 10)" },
        enunciado: `¿Qué valor decimal representa <span class="mono">0x${SN.aHex(n)}</span>?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `0x${SN.aHex(n)} = ${n}₁₀ (${SN.explicarAgrupacionHex(n, 8)}).`
      };
    }

    if (mundoId === "m4") {
      if (Math.random() < 0.5) {
        const n = SN.aleatorioEntre(12, 59);
        const corr = SN.aBCD(n);
        const d = [
          SN.aBinario(n, 8),
          SN.aBCD(n + 1),
          SN.aBCD(Math.max(10, n - 10))
        ];
        const pack = barajarOpcionesCamp(corr, d);
        return {
          origen: { clave: "decimal", label: "Decimal (Base 10)" },
          destino: { clave: "bcd", label: "BCD (8421)" },
          enunciado: `¿Cómo se codifica <span class="mono">${n}₁₀</span> en <strong>BCD 8421</strong>?`,
          opciones: pack.opciones,
          correcta: pack.correcta,
          explicacion: SN.explicarBCD(n)
        };
      }
      const proh = SN.aleatorioEntre(10, 15);
      const pBin = SN.aBinario(proh, 4);
      const valids = SN.barajar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map((v) => SN.aBinario(v, 4));
      const pack = barajarOpcionesCamp(pBin, valids);
      return {
        origen: null,
        destino: { clave: "bcd", label: "BCD (8421)" },
        enunciado: "¿Cuál de estos bloques de 4 bits está <strong>PROHIBIDO</strong> en BCD?",
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `${pBin} vale ${proh}₁₀. En BCD solo se usan códigos del 0000 (0) al 1001 (9).`
      };
    }

    const subs = ["m1", "m2", "m3", "m4"];
    return generarRetoMundo(subs[SN.aleatorioEntre(0, subs.length - 1)]);
  }

  function iniciarMundoCampana(mundo) {
    const pregs = [];
    for (let i = 0; i < 5; i++) pregs.push(generarRetoMundo(mundo.id));
    campState = {
      vista: "jugando",
      mundo,
      preguntas: pregs,
      idx: 0,
      aciertos: 0,
      elegido: null,
      puntosMundo: 0
    };
    renderCampana();
  }

  function renderCampana() {
    const esc = document.getElementById("juego-escenario");
    const est = SN.estado.campanaEstrellas || {};

    if (campState.vista === "mapa") {
      const totalEst = MUNDOS_CAMPANA.reduce((acc, m) => acc + (est[m.id] || 0), 0);
      const mundosHtml = MUNDOS_CAMPANA.map((m) => {
        const s = est[m.id] || 0;
        const starsHtml = [1, 2, 3]
          .map((n) => `<span class="${n <= s ? "star-on" : "star-off"}">★</span>`)
          .join("");
        const medalla = s === 3 ? "🥇 Dominado" : s >= 1 ? "🏅 Completado" : "🔓 Disponible";
        return `
          <article class="mundo-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <span class="base-pill base-${m.clave}">${m.baseTag}</span>
              <span class="muted" style="font-size:0.78rem;font-weight:700;">${medalla}</span>
            </div>
            <h3 style="margin:0.55rem 0 0.25rem;font-size:1.05rem;">${m.nombre}</h3>
            <p class="muted" style="margin:0 0 0.75rem;font-size:0.86rem;">${m.desc}</p>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;">
              <div class="mundo-stars" aria-label="${s} de 3 estrellas">${starsHtml}</div>
              <button type="button" class="btn btn-primary btn-sm" data-mundo-id="${m.id}">${s > 0 ? "Rejugar" : "Explorar"}</button>
            </div>
          </article>
        `;
      }).join("");

      esc.innerHTML = `
        <div class="panel">
          ${renderGameHud("Desafío Campaña (5 Mundos)")}
          <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <span><strong>Progreso de Campaña:</strong> Llevas <strong class="mono">${totalEst} / 15 ★</strong> conseguidas entre los 5 mundos.</span>
            <span class="muted" style="font-size:0.84rem;">5/5 = ★★★ · 4/5 = ★★ · 3/5 = ★</span>
          </div>
          <div class="campana-grid">${mundosHtml}</div>
        </div>
      `;

      esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
      esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("campana", false));
      esc.querySelectorAll("[data-mundo-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = MUNDOS_CAMPANA.find((x) => x.id === btn.dataset.mundoId);
          if (m) iniciarMundoCampana(m);
        });
      });
      return;
    }

    if (campState.vista === "fin") {
      const m = campState.mundo;
      const ac = campState.aciertos;
      const estrellas = ac === 5 ? 3 : ac === 4 ? 2 : ac >= 3 ? 1 : 0;
      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="${n <= estrellas ? "star-on" : "star-off"}">★</span>`)
        .join("");

      esc.innerHTML = `
        <div class="panel" style="text-align:center;padding:2rem 1.25rem;">
          ${renderGameHud(m.nombre)}
          <div class="mundo-stars" style="font-size:2.3rem;margin:0.75rem 0;">${starsHtml}</div>
          <h2>${estrellas === 3 ? "🏆 ¡Mundo dominado!" : estrellas >= 1 ? "🏅 ¡Mundo superado!" : "Sigue practicando este mundo"}</h2>
          <p class="target-number">${ac} / 5 aciertos</p>
          <p class="muted">Sumaste <strong>+${campState.puntosMundo} pts</strong> en este recorrido.</p>
          <div class="header-actions" style="justify-content:center;margin-top:1.15rem;">
            <button type="button" class="btn btn-primary" id="btn-camp-rejugar">Repetir ${m.nombre}</button>
            <button type="button" class="btn btn-secondary" id="btn-camp-mapa">Volver al mapa de mundos</button>
          </div>
        </div>
      `;
      esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
      esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("campana", false));
      esc.querySelector("#btn-camp-rejugar").addEventListener("click", () => iniciarMundoCampana(m));
      esc.querySelector("#btn-camp-mapa").addEventListener("click", () => {
        campState.vista = "mapa";
        renderCampana();
      });
      return;
    }

    const q = campState.preguntas[campState.idx];
    const resuelto = campState.elegido !== null;
    const pct = Math.round((campState.idx / campState.preguntas.length) * 100);

    const optsHtml = q.opciones
      .map((op, i) => {
        let cls = "";
        if (resuelto) {
          if (i === q.correcta) cls = "correct";
          else if (i === campState.elegido) cls = "wrong";
        }
        return `<button type="button" class="quiz-opt-btn mono ${cls}" data-camp-op="${i}" ${resuelto ? "disabled" : ""}>${op}</button>`;
      })
      .join("");

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud(campState.mundo.nombre)}
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:0.4rem;">
          <span>Reto <strong>${campState.idx + 1} de ${campState.preguntas.length}</strong></span>
          <span>Aciertos: <strong>${campState.aciertos}</strong></span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>

        <div class="target-banner" style="margin-top:0.85rem;">
          <div class="conversion-route">
            ${q.origen ? `
              <span class="base-pill base-${q.origen.clave}"><span class="pill-role">DE:</span> ${q.origen.label}</span>
              <span class="conversion-arrow" aria-hidden="true">➜</span>
              <span class="base-pill base-${q.destino.clave} destino"><span class="pill-role">PASAR A:</span> ${q.destino.label}</span>
            ` : `
              <span class="base-pill base-${q.destino.clave} destino"><span class="pill-role">SISTEMA:</span> ${q.destino.label}</span>
            `}
          </div>
          <h3 style="margin:0.5rem 0 0;">${q.enunciado}</h3>
        </div>

        <div class="quiz-options">${optsHtml}</div>
        <div id="camp-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("campana", false));

    if (!resuelto) {
      esc.querySelectorAll("[data-camp-op]").forEach((btn) => {
        btn.addEventListener("click", () => {
          campState.elegido = Number(btn.dataset.campOp);
          if (campState.elegido === q.correcta) {
            campState.aciertos++;
            racha++;
            const ganados = 20 + racha * 5;
            campState.puntosMundo += ganados;
            puntosSesion += ganados;
            SN.sumarPuntos(ganados, "campana", puntosSesion);
          } else {
            racha = 0;
          }
          renderCampana();
        });
      });
    } else {
      const ok = campState.elegido === q.correcta;
      const fb = esc.querySelector("#camp-feedback");
      fb.className = `feedback-box ${ok ? "ok" : "error"}`;
      fb.innerHTML = `
        <strong>${ok ? "¡Correcto!" : "Revisemos:"}</strong>
        <p style="margin:0.4rem 0 0.8rem;">${q.explicacion}</p>
        <button type="button" class="btn btn-primary btn-sm" id="btn-camp-sig">${campState.idx + 1 < campState.preguntas.length ? "Siguiente reto →" : "Ver resultado del mundo ★"}</button>
      `;
      fb.querySelector("#btn-camp-sig").addEventListener("click", () => {
        if (campState.idx + 1 < campState.preguntas.length) {
          campState.idx++;
          campState.elegido = null;
          renderCampana();
        } else {
          const ac = campState.aciertos;
          const estrellas = ac === 5 ? 3 : ac === 4 ? 2 : ac >= 3 ? 1 : 0;
          if (!SN.estado.campanaEstrellas) SN.estado.campanaEstrellas = {};
          if (estrellas > (SN.estado.campanaEstrellas[campState.mundo.id] || 0)) {
            SN.estado.campanaEstrellas[campState.mundo.id] = estrellas;
            SN.guardarEstado();
          }
          campState.vista = "fin";
          renderCampana();
        }
      });
    }
  }

  /* ========================================================================
     JUEGO 8: SUMADOR DE BITS (Aritmética Binaria con Acarreo / Carry)
     ======================================================================== */
  let sumadorState = {};

  function iniciarSumador() {
    iniciarTimerArcade(() => mostrarFinArcade("Sumador de Bits"));
    nuevaRondaSumador();
  }

  function nuevaRondaSumador() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const bits = nivel === "avanzado" ? 6 : nivel === "intermedio" ? 5 : 4;
    const maxVal = Math.pow(2, bits) - 1;
    const a = SN.aleatorioEntre(2, maxVal);
    const b = SN.aleatorioEntre(2, maxVal);

    sumadorState = {
      bits,
      a,
      b,
      sumaReal: a + b,
      carryUsuario: Array(bits + 1).fill(0),
      resUsuario: Array(bits + 1).fill(0),
      resuelto: false,
      mostrarPista: false
    };
    renderSumador();
  }

  function renderSumador() {
    const esc = document.getElementById("juego-escenario");
    const st = sumadorState;
    const totalCols = st.bits + 1;
    const aPad = " " + SN.aBinario(st.a, st.bits);
    const bPad = " " + SN.aBinario(st.b, st.bits);
    const sumaRealBin = SN.aBinario(st.sumaReal, totalCols);
    const mostrarDec = SN.estado.ayudas !== "experto";

    const carryBtns = st.carryUsuario
      .map((val, i) => {
        const esLsb = i === totalCols - 1;
        if (esLsb) return `<span class="adder-spacer" aria-hidden="true"></span>`;
        return `<button type="button" class="adder-carry-btn ${val === 1 ? "on" : ""}" data-carry-idx="${i}" title="Anotar acarreo (carry)" ${st.resuelto ? "disabled" : ""}>${val}</button>`;
      })
      .join("");

    const filaA = aPad.split("").map((ch, i) => i === 0 ? `<span class="adder-spacer"></span>` : `<span class="adder-bit">${ch}</span>`).join("");
    const filaB = bPad.split("").map((ch, i) => i === 0 ? `<span class="adder-spacer"></span>` : `<span class="adder-bit">${ch}</span>`).join("");

    const resBtns = st.resUsuario
      .map((val, i) => {
        const esCarryFinal = i === 0;
        let cls = val === 1 ? "on" : "";
        if (st.resuelto) {
          cls += Number(sumaRealBin[i]) === val ? " ok" : " err";
        }
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;">
            <button type="button" class="adder-res-btn ${cls}" data-res-idx="${i}" ${st.resuelto ? "disabled" : ""}>${val}</button>
            ${esCarryFinal ? `<span class="muted" style="font-size:0.65rem;font-weight:700;">Carry</span>` : ""}
          </div>
        `;
      })
      .join("");

    const valorUsuario = parseInt(st.resUsuario.join(""), 2);

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Sumador de Bits")}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Reglas de suma binaria (derecha → izquierda):</strong> <code>0+0=0</code> · <code>0+1=1</code> · <code>1+1=0</code> (llevas 1) · <code>1+1+1=1</code> (llevas 1).</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="adder-wrap">
          <div class="adder-grid" style="--adder-cols:${totalCols};">
            <div class="adder-row">
              <span class="adder-label muted">Carry ↑</span>
              ${carryBtns}
              <span class="adder-dec muted">borrador</span>
            </div>
            <div class="adder-row">
              <span class="adder-label">A</span>
              ${filaA}
              <span class="adder-dec mono muted">${mostrarDec ? `${st.a}₁₀` : ""}</span>
            </div>
            <div class="adder-row">
              <span class="adder-label">+ B</span>
              ${filaB}
              <span class="adder-dec mono muted">${mostrarDec ? `${st.b}₁₀` : ""}</span>
            </div>
            <div class="adder-divider"></div>
            <div class="adder-row">
              <span class="adder-label" style="color:var(--primary);">Suma</span>
              ${resBtns}
              <span class="adder-dec mono" style="color:var(--primary);font-weight:700;">${mostrarDec ? `${valorUsuario}₁₀` : ""}</span>
            </div>
          </div>
        </div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-sum">Verificar suma</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-sum">Ver pista</button>` : ""}
        </div>

        ${st.mostrarPista && !st.resuelto ? `
          <div class="feedback-box info">
            <strong>Pista:</strong> En la columna de más a la derecha (LSB), sumas <code>${SN.aBinario(st.a, st.bits)[st.bits - 1]} + ${SN.aBinario(st.b, st.bits)[st.bits - 1]}</code>. Resultado del LSB: <strong>${sumaRealBin[totalCols - 1]}</strong>${(st.a & 1) + (st.b & 1) >= 2 ? " y llevas <strong>1</strong> a la columna siguiente." : "."}
          </div>
        ` : ""}

        <div id="sum-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("sumador", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("binario"));

    esc.querySelectorAll("[data-carry-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.carryIdx);
        st.carryUsuario[i] = st.carryUsuario[i] === 1 ? 0 : 1;
        renderSumador();
      });
    });

    esc.querySelectorAll("[data-res-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.resIdx);
        st.resUsuario[i] = st.resUsuario[i] === 1 ? 0 : 1;
        renderSumador();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-sum");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.mostrarPista = true;
        renderSumador();
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-sum");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const ok = st.resUsuario.join("") === sumaRealBin;
        if (ok) {
          racha++;
          const ganados = 25 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "sumador", puntosSesion);
        } else {
          racha = 0;
        }
        renderSumador();

        const fb = document.getElementById("sum-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Suma binaria exacta!" : "Revisa los acarreos:"}</strong>
          <p style="margin:0.4rem 0;"><code>${SN.aBinario(st.a, st.bits)}₂</code> (${st.a}₁₀) + <code>${SN.aBinario(st.b, st.bits)}₂</code> (${st.b}₁₀) = <strong class="mono">${sumaRealBin}₂</strong> (${st.sumaReal}₁₀).</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-sum">Siguiente suma →</button>
        `;
        fb.querySelector("#btn-sig-sum").addEventListener("click", () => {
          ronda++;
          nuevaRondaSumador();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 9: DESCIFRADOR ASCII / HEX (Mensajes Secretos en Bytes)
     ======================================================================== */
  const PALABRAS_ASCII = {
    3: ["BIT", "HEX", "CPU", "RAM", "ROM", "LED", "BUS", "BIN", "RED", "SOL"],
    4: ["BYTE", "DATA", "CODE", "CHIP", "WIFI", "PORT", "GATE", "JAVA", "HTML", "NODE"],
    5: ["LOGIC", "OCTAL", "PIXEL", "SHIFT", "ASCII", "CLOCK", "STACK", "CACHE", "LINUX", "BYTES"]
  };

  let asciiState = {};

  function iniciarAscii() {
    iniciarTimerArcade(() => mostrarFinArcade("Descifrador ASCII / Hex"));
    nuevaRondaAscii();
  }

  function nuevaRondaAscii() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const largo = nivel === "avanzado" ? 5 : nivel === "intermedio" ? 4 : 3;
    const pool = PALABRAS_ASCII[largo];
    const palabra = pool[SN.aleatorioEntre(0, pool.length - 1)];
    const formato = nivel === "inicial" ? "hex" : (Math.random() < 0.5 ? "hex" : "binario");

    asciiState = {
      palabra,
      formato,
      letrasUsuario: Array(palabra.length).fill(""),
      tablaAbierta: SN.estado.ayudas === "completo",
      resuelto: false
    };
    renderAscii();
  }

  function renderAscii() {
    const esc = document.getElementById("juego-escenario");
    const st = asciiState;
    const chars = st.palabra.split("");

    const bytesHtml = chars
      .map((ch, idx) => {
        const code = ch.charCodeAt(0);
        const codTxt = st.formato === "hex"
          ? `0x${code.toString(16).toUpperCase()}`
          : `${SN.aBinario(code, 8).slice(0, 4)} ${SN.aBinario(code, 8).slice(4)}`;
        const valUsr = st.letrasUsuario[idx] || "";
        let cls = "";
        if (st.resuelto) cls = valUsr === ch ? "ok" : "err";

        return `
          <div class="ascii-byte-card ${cls}">
            <span class="muted" style="font-size:0.72rem;font-weight:700;">Byte #${idx + 1}</span>
            <span class="mono" style="font-weight:800;font-size:${st.formato === "hex" ? "1.15rem" : "0.9rem"};color:var(--primary);">${codTxt}</span>
            <input type="text" maxlength="1" class="ascii-letter-input mono" data-ascii-idx="${idx}" value="${valUsr}" aria-label="Letra para byte ${idx + 1}" ${st.resuelto ? "disabled" : ""} />
            ${st.resuelto ? `<span class="mono" style="font-size:0.78rem;color:${valUsr === ch ? "var(--success)" : "var(--danger)"};">${ch} (${code})</span>` : ""}
          </div>
        `;
      })
      .join("");

    let tablaHtml = "";
    if (st.tablaAbierta) {
      const celdas = [];
      for (let c = 65; c <= 90; c++) {
        const letra = String.fromCharCode(c);
        const sub = st.formato === "hex"
          ? `0x${c.toString(16).toUpperCase()}`
          : `${SN.aBinario(c, 8).slice(0, 4)} ${SN.aBinario(c, 8).slice(4)}`;
        celdas.push(`<div class="ascii-ref-item mono"><strong>${letra}</strong><span>${sub}</span></div>`);
      }
      tablaHtml = `<div class="ascii-ref-grid">${celdas.join("")}</div>`;
    }

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Descifrador ASCII / Hex")}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span><strong>Estándar ASCII:</strong> Cada carácter equivale a 1 byte (${st.formato === "hex" ? "2 dígitos Hex" : "8 bits"}). <code>A = 65₁₀ (0x41)</code> hasta <code>Z = 90₁₀ (0x5A)</code>.</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="conversion-route" style="margin:0.6rem 0 0.9rem;">
          <span class="base-pill base-${st.formato === "hex" ? "hex" : "binario"}"><span class="pill-role">BYTES EN:</span> ${st.formato === "hex" ? "Hexadecimal (ASCII)" : "Binario (8 bits ASCII)"}</span>
          <span class="conversion-arrow" aria-hidden="true">➜</span>
          <span class="base-pill base-decimal destino"><span class="pill-role">MENSAJE:</span> Texto A–Z (${st.palabra.length} letras)</span>
        </div>

        <div class="ascii-bytes-row">${bytesHtml}</div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button class="btn btn-primary" id="btn-verificar-ascii">Verificar mensaje</button>` : ""}
          <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-tabla-ascii">${st.tablaAbierta ? "🙈 Ocultar tabla ASCII" : "📖 Ver tabla ASCII (A–Z)"}</button>
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button class="btn btn-secondary btn-sm" id="btn-pista-ascii">Ver pista</button>` : ""}
        </div>

        ${tablaHtml}
        <div id="ascii-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("ascii", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("hex"));

    esc.querySelector("#btn-toggle-tabla-ascii").addEventListener("click", () => {
      st.tablaAbierta = !st.tablaAbierta;
      renderAscii();
    });

    const inputs = Array.from(esc.querySelectorAll("[data-ascii-idx]"));
    inputs.forEach((inp, pos) => {
      inp.addEventListener("input", () => {
        const clean = inp.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
        inp.value = clean;
        st.letrasUsuario[pos] = clean;
        if (clean && pos + 1 < inputs.length) {
          inputs[pos + 1].focus();
        }
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !inp.value && pos > 0) {
          inputs[pos - 1].focus();
        } else if (e.key === "Enter" && !st.resuelto) {
          const btnV = esc.querySelector("#btn-verificar-ascii");
          if (btnV) btnV.click();
        }
      });
    });

    const btnPista = esc.querySelector("#btn-pista-ascii");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        const faltaIdx = chars.findIndex((c, i) => st.letrasUsuario[i] !== c);
        if (faltaIdx !== -1) {
          st.letrasUsuario[faltaIdx] = chars[faltaIdx];
          renderAscii();
        }
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-ascii");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const armada = st.letrasUsuario.join("");
        const ok = armada === st.palabra;
        if (ok) {
          racha++;
          const ganados = 25 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "ascii", puntosSesion);
        } else {
          racha = 0;
        }
        renderAscii();

        const desglose = chars.map((ch) => {
          const c = ch.charCodeAt(0);
          return `<strong>${ch}</strong> = ${c}₁₀ = <code>0x${c.toString(16).toUpperCase()}</code> = <code>${SN.aBinario(c, 8)}₂</code>`;
        }).join(" · ");

        const fb = document.getElementById("ascii-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? `¡Mensaje "${st.palabra}" descifrado!` : `La palabra secreta era "${st.palabra}":`}</strong>
          <p style="margin:0.4rem 0;font-size:0.86rem;">${desglose}</p>
          <button class="btn btn-primary btn-sm" id="btn-sig-ascii">Siguiente mensaje →</button>
        `;
        fb.querySelector("#btn-sig-ascii").addEventListener("click", () => {
          ronda++;
          nuevaRondaAscii();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 10: RESTADOR POR COMPLEMENTO (Complemento a 1 y a 2)
     ======================================================================== */
  let restadorState = {};
  let restadorModoMetodo = "mixto"; // "c1" | "c2" | "mixto"

  function iniciarRestador() {
    iniciarTimerArcade(() => mostrarFinArcade("Restador por Complemento"));
    nuevaRondaRestador();
  }

  function nuevaRondaRestador() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const bits = nivel === "avanzado" ? 5 : 4;
    const maxVal = Math.pow(2, bits) - 1;
    const metodoRonda = restadorModoMetodo === "mixto"
      ? (ronda % 2 === 1 ? "c2" : "c1")
      : restadorModoMetodo;

    let a;
    let b;
    if (nivel === "inicial") {
      b = SN.aleatorioEntre(1, Math.floor(maxVal / 2));
      a = SN.aleatorioEntre(b + 1, maxVal);
    } else if (Math.random() < 0.55) {
      b = SN.aleatorioEntre(1, maxVal - 1);
      a = SN.aleatorioEntre(b + 1, maxVal);
    } else {
      a = SN.aleatorioEntre(1, maxVal - 1);
      b = SN.aleatorioEntre(a + 1, maxVal);
    }

    const calc = SN.restarPorComplemento(a, b, bits, metodoRonda);
    restadorState = {
      bits,
      metodo: metodoRonda,
      a,
      b,
      calc,
      fase: 1,
      compUsuario: Array(bits).fill(0),
      compError: false,
      carryUsuario: Array(bits + 1).fill(0),
      sumaUsuario: Array(bits + 1).fill(0),
      signoUsuario: null,
      signoFaltante: false,
      eacUsuario: Array(bits).fill(0),
      resuelto: false,
      mostrarPista: false
    };
    renderRestador();
  }

  function construirFeedbackRestador(st, ok) {
    const c = st.calc;
    const labelComp = st.metodo === "c1" ? "C1(B)" : "C2(B)";
    const signoStr = c.esNegativo ? `−${c.magnitudDec}` : `+${c.magnitudDec}`;

    let detalleCarry = "";
    if (st.metodo === "c1") {
      if (c.usaAcarreoCircular) {
        detalleCarry = `Como <strong>Carry final = 1</strong>, se aplica acarreo circular: <code>${c.sumaBajosBin} + ${SN.aBinario(1, st.bits)} = <strong>${c.resultadoFinalBin}₂</strong></code> ⇒ <strong>${signoStr}₁₀</strong>.`;
      } else {
        detalleCarry = `Como <strong>Carry final = 0</strong>, el resultado está en C1 negativo (<code>${c.resultadoFinalBin}</code>). Al invertir sus bits obtenemos <code><strong>${c.magnitudBin}₂</strong></code> ⇒ <strong>${signoStr}₁₀</strong>.`;
      }
    } else if (!c.esNegativo) {
      detalleCarry = `Como <strong>Carry final = 1</strong>, el carry se descarta y queda directamente <code><strong>${c.resultadoFinalBin}₂</strong></code> ⇒ <strong>${signoStr}₁₀</strong>.`;
    } else {
      detalleCarry = `Como <strong>Carry final = 0</strong>, el resultado está en C2 negativo (<code>${c.resultadoFinalBin}</code>). Aplicando C2 recuperamos la magnitud <code><strong>${c.magnitudBin}₂</strong></code> ⇒ <strong>${signoStr}₁₀</strong>.`;
    }

    const fCpu = c.flagsCPU && c.flagsCPU.finales ? c.flagsCPU.finales : null;
    const flagsLine = fCpu
      ? `<br/><span class="muted mono" style="font-size:0.84rem;">Flags CPU (x86): CF=${fCpu.CF} · ZF=${fCpu.ZF} · SF=${fCpu.SF} · OF=${fCpu.OF} · AF=${fCpu.AF} · PF=${fCpu.PF}</span>`
      : "";

    return `
      <strong>${ok ? "¡Resta binaria exacta por complemento!" : "Revisemos el procedimiento completo:"}</strong>
      <p style="margin:0.4rem 0;">
        1) ${labelComp} de <code>${c.binB}₂</code> = <code>${c.sustraendoComp}₂</code>.<br/>
        2) Suma: <code>${c.binA} + ${c.sustraendoComp} = <strong>${c.carryFinal}</strong> ${c.sumaBajosBin}</code>.<br/>
        3) ${detalleCarry}<br/>
        <span class="muted">Comprobación decimal: ${c.a} − ${c.b} = <strong>${c.diferenciaDecimal}</strong>.</span>
        ${flagsLine}
      </p>
      <button class="btn btn-primary btn-sm" id="btn-sig-restador">Siguiente resta →</button>
    `;
  }

  function renderRestador() {
    const esc = document.getElementById("juego-escenario");
    const st = restadorState;
    const calc = st.calc;
    const esC1 = st.metodo === "c1";
    const labelComp = esC1 ? "C1(B)" : "C2(B)";
    const totalCols = st.bits + 1;
    const mostrarDec = SN.estado.ayudas !== "experto";

    const compBtnsHtml = st.compUsuario
      .map((val, i) => {
        let cls = val === 1 ? "on" : "";
        if (st.fase === 2) {
          cls += " ok";
        } else if (st.compError && Number(calc.sustraendoComp[i]) !== val) {
          cls += " err";
        }
        return `<button type="button" class="adder-res-btn ${cls}" data-comp-idx="${i}" ${st.fase === 2 || st.resuelto ? "disabled" : ""}>${val}</button>`;
      })
      .join("");

    const mostrarEac = esC1 && st.fase === 2 && (st.signoUsuario === "pos" || st.sumaUsuario[0] === 1 || (st.resuelto && calc.usaAcarreoCircular));

    let fase2Html = "";
    if (st.fase === 2) {
      const carryBtns = st.carryUsuario
        .map((val, i) => {
          if (i === totalCols - 1) return `<span class="adder-spacer" aria-hidden="true"></span>`;
          return `<button type="button" class="adder-carry-btn ${val === 1 ? "on" : ""}" data-rcarry-idx="${i}" title="Anotar acarreo (carry)" ${st.resuelto ? "disabled" : ""}>${val}</button>`;
        })
        .join("");

      const filaA = `<span class="adder-spacer"></span>` + calc.binA.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");
      const filaComp = `<span class="adder-spacer"></span>` + calc.sustraendoComp.split("").map((ch) => `<span class="adder-bit">${ch}</span>`).join("");

      const sumaBtns = st.sumaUsuario
        .map((val, i) => {
          const esCarryFinal = i === 0;
          let cls = val === 1 ? "on" : "";
          if (st.resuelto) {
            cls += Number(calc.sumaCompletaBin[i]) === val ? " ok" : " err";
          }
          return `
            <div style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;">
              <button type="button" class="adder-res-btn ${cls}" data-rsum-idx="${i}" ${st.resuelto ? "disabled" : ""}>${val}</button>
              ${esCarryFinal ? `<span class="muted" style="font-size:0.65rem;font-weight:700;">Carry</span>` : ""}
            </div>
          `;
        })
        .join("");

      const eacBtns = st.eacUsuario
        .map((val, i) => {
          let cls = val === 1 ? "on" : "";
          if (st.resuelto && calc.usaAcarreoCircular) {
            cls += Number(calc.resultadoFinalBin[i]) === val ? " ok" : " err";
          }
          return `<button type="button" class="adder-res-btn ${cls}" data-reac-idx="${i}" ${st.resuelto ? "disabled" : ""}>${val}</button>`;
        })
        .join("");

      fase2Html = `
        <div class="restador-phase-box">
          <div class="comp-step-badge">Paso 2 · Suma A + ${labelComp} e interpreta el Carry final</div>

          <div class="adder-wrap">
            <div class="adder-grid" style="--adder-cols:${totalCols};">
              <div class="adder-row">
                <span class="adder-label muted">Carry ↑</span>
                ${carryBtns}
                <span class="adder-dec muted">borrador</span>
              </div>
              <div class="adder-row">
                <span class="adder-label">A</span>
                ${filaA}
                <span class="adder-dec mono muted">${mostrarDec ? `${st.a}₁₀` : ""}</span>
              </div>
              <div class="adder-row">
                <span class="adder-label">+ ${labelComp}</span>
                ${filaComp}
                <span class="adder-dec mono muted">comp.</span>
              </div>
              <div class="adder-divider"></div>
              <div class="adder-row">
                <span class="adder-label" style="color:var(--primary);">Suma</span>
                ${sumaBtns}
                <span class="adder-dec muted" style="font-size:0.75rem;">Carry + ${st.bits} bits</span>
              </div>
            </div>
          </div>

          <div style="margin-top:0.85rem;">
            <p class="answer-zone-label" style="margin:0 0 0.45rem;">Interpretación del Carry final:</p>
            <div class="restador-sign-grid">
              <button type="button" class="restador-sign-btn ${st.signoUsuario === "pos" ? "selected" : ""} ${st.resuelto && !calc.esNegativo ? "ok" : ""}" data-rsigno="pos" ${st.resuelto ? "disabled" : ""}>
                <strong>Carry = 1 → Positivo (+)</strong>
                <span>${esC1 ? "Sumar +1 al final (acarreo circular)" : "Descartar carry; resultado directo"}</span>
              </button>
              <button type="button" class="restador-sign-btn ${st.signoUsuario === "neg" ? "selected" : ""} ${st.resuelto && calc.esNegativo ? "ok" : ""}" data-rsigno="neg" ${st.resuelto ? "disabled" : ""}>
                <strong>Carry = 0 → Negativo (−)</strong>
                <span>${esC1 ? "Resultado en C1 negativo" : "Resultado en C2 negativo"}</span>
              </button>
            </div>
          </div>

          ${mostrarEac ? `
            <div class="restador-eac-box">
              <p style="margin:0 0 0.45rem;font-size:0.88rem;">
                <strong>Acarreo circular (C1):</strong> suma <code>+1</code> a los ${st.bits} bits inferiores de la suma (<code>${st.sumaUsuario.slice(1).join("")} + 1</code>):
              </p>
              <div class="restador-bits-row">${eacBtns}</div>
            </div>
          ` : ""}

          ${st.signoFaltante && !st.resuelto ? `<div class="feedback-box error" style="margin-top:0.75rem;">Selecciona si el resultado es <strong>Positivo (Carry = 1)</strong> o <strong>Negativo (Carry = 0)</strong> antes de verificar.</div>` : ""}
        </div>
      `;
    }

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Restador por Complemento")}

        <div class="restador-method-bar">
          <div class="modo-selector" role="group" aria-label="Método de resta">
            <button type="button" class="chip ${restadorModoMetodo === "mixto" ? "active" : ""}" data-rmetodo="mixto">Mixto (C1 y C2)</button>
            <button type="button" class="chip ${restadorModoMetodo === "c1" ? "active" : ""}" data-rmetodo="c1">Solo Complemento a 1</button>
            <button type="button" class="chip ${restadorModoMetodo === "c2" ? "active" : ""}" data-rmetodo="c2">Solo Complemento a 2</button>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-capsula">Ver teoría C1 / C2</button>
        </div>

        <div class="conversion-route" style="margin:0.75rem 0 0.5rem;">
          <span class="base-pill ${esC1 ? "base-octal" : "base-binario"} destino">
            <span class="pill-role">MÉTODO ACTIVO:</span> ${esC1 ? "COMPLEMENTO A 1 (C1)" : "COMPLEMENTO A 2 (C2)"}
          </span>
        </div>

        <div style="text-align:center;margin:0.4rem 0 0.9rem;">
          <div class="target-number" style="font-size:clamp(1.5rem,4vw,2.2rem);">
            ${calc.binA}₂ − ${calc.binB}₂
          </div>
          ${mostrarDec ? `<span class="muted mono" style="font-size:0.9rem;">(${st.a}₁₀ − ${st.b}₁₀ en ${st.bits} bits)</span>` : ""}
        </div>

        <div class="restador-phase-box ${st.fase === 2 ? "done" : ""}">
          <div class="comp-step-badge">Paso 1 · Calcula ${labelComp} del sustraendo B = ${calc.binB}₂</div>
          <p class="muted" style="margin:0.2rem 0 0.55rem;font-size:0.86rem;">
            ${esC1
              ? "Invierte cada bit de B (0 ↔ 1)."
              : "Invierte cada bit de B y suma 1 (o usa el atajo del primer '1' desde la derecha)."}
          </p>
          ${!esC1 && SN.estado.ayudas === "completo" && st.fase === 1 ? `
            <p class="muted mono" style="margin:0 0 0.5rem;font-size:0.82rem;">Ayuda: C1(${calc.binB}) = <strong>${calc.c1B}</strong> → ahora súmale +1.</p>
          ` : ""}
          <div class="restador-bits-row">${compBtnsHtml}</div>
          ${st.compError && st.fase === 1 ? `
            <div class="feedback-box error" style="margin-top:0.75rem;">
              Todavía no coincide con <strong>${labelComp}</strong>. ${esC1 ? "Recuerda invertir todos los bits de " + calc.binB + "." : "Calcula C1(" + calc.binB + ") = " + calc.c1B + " y súmale 1."}
            </div>
          ` : ""}
        </div>

        ${fase2Html}

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${st.fase === 1 ? `<button type="button" class="btn btn-primary" id="btn-confirmar-comp">Confirmar complemento →</button>` : ""}
          ${st.fase === 2 && !st.resuelto ? `<button type="button" class="btn btn-primary" id="btn-verificar-restador">Verificar resta</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-pista-restador">Ver pista</button>` : ""}
        </div>

        ${st.mostrarPista && !st.resuelto ? `
          <div class="feedback-box info" style="margin-top:0.75rem;">
            ${st.fase === 1
              ? `<strong>Pista Paso 1:</strong> ${esC1 ? `Invierte cada dígito de <code>${calc.binB}</code>: el bit más a la izquierda pasa de <code>${calc.binB[0]}</code> a <code>${calc.c1B[0]}</code>.` : `<code>C1(${calc.binB}) = ${calc.c1B}</code>; al sumarle <code>1</code> cambia desde el último <code>0</code> a la derecha.`}`
              : `<strong>Pista Paso 2:</strong> En el LSB (derecha), sumas <code>${calc.binA[st.bits - 1]} + ${calc.sustraendoComp[st.bits - 1]}</code> = <strong>${calc.sumaBajosBin[st.bits - 1]}</strong>${Number(calc.binA[st.bits - 1]) + Number(calc.sustraendoComp[st.bits - 1]) >= 2 ? " y llevas <strong>1</strong>." : "."} El Carry final será <strong>${calc.carryFinal}</strong>.`
            }
          </div>
        ` : ""}

        <div id="restador-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("restador", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("complementos"));

    esc.querySelectorAll("[data-rmetodo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (restadorModoMetodo === btn.dataset.rmetodo) return;
        restadorModoMetodo = btn.dataset.rmetodo;
        nuevaRondaRestador();
      });
    });

    esc.querySelectorAll("[data-comp-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.compIdx);
        st.compUsuario[i] = st.compUsuario[i] === 1 ? 0 : 1;
        st.compError = false;
        renderRestador();
      });
    });

    esc.querySelectorAll("[data-rcarry-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.rcarryIdx);
        st.carryUsuario[i] = st.carryUsuario[i] === 1 ? 0 : 1;
        renderRestador();
      });
    });

    esc.querySelectorAll("[data-rsum-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.rsumIdx);
        st.sumaUsuario[i] = st.sumaUsuario[i] === 1 ? 0 : 1;
        renderRestador();
      });
    });

    esc.querySelectorAll("[data-rsigno]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.signoUsuario = btn.dataset.rsigno;
        st.signoFaltante = false;
        renderRestador();
      });
    });

    esc.querySelectorAll("[data-reac-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.reacIdx);
        st.eacUsuario[i] = st.eacUsuario[i] === 1 ? 0 : 1;
        renderRestador();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-restador");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.mostrarPista = true;
        renderRestador();
      });
    }

    const btnConfirmComp = esc.querySelector("#btn-confirmar-comp");
    if (btnConfirmComp) {
      btnConfirmComp.addEventListener("click", () => {
        if (st.compUsuario.join("") === calc.sustraendoComp) {
          st.fase = 2;
          st.compError = false;
          st.mostrarPista = false;
        } else {
          st.compError = true;
        }
        renderRestador();
      });
    }

    const btnVerificar = esc.querySelector("#btn-verificar-restador");
    if (btnVerificar) {
      btnVerificar.addEventListener("click", () => {
        if (!st.signoUsuario) {
          st.signoFaltante = true;
          renderRestador();
          return;
        }
        st.signoFaltante = false;
        st.resuelto = true;

        const okSuma = st.sumaUsuario.join("") === calc.sumaCompletaBin;
        const okSigno = st.signoUsuario === (calc.esNegativo ? "neg" : "pos");
        const okEac = calc.usaAcarreoCircular ? st.eacUsuario.join("") === calc.resultadoFinalBin : true;
        const ok = okSuma && okSigno && okEac;

        if (ok) {
          racha++;
          const ganados = 30 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "restador", puntosSesion);
        } else {
          racha = 0;
        }

        renderRestador();
        const fb = document.getElementById("restador-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = construirFeedbackRestador(st, ok);
        fb.querySelector("#btn-sig-restador").addEventListener("click", () => {
          ronda++;
          nuevaRondaRestador();
        });
      });
    }
  }

  /* ========================================================================
     JUEGO 11: DESAFÍO IEEE-754 (Precisión Simple 32 bits)
     ======================================================================== */
  const IEEE_POOL_INICIAL = [1, -1, 2, -2, 4, -4, 0.5, -0.5, 1.5, -1.5, 3, -3, 2.5, 0.25, 6];
  const IEEE_POOL_INTERMEDIO = [-12.625, 0.15625, 5.75, -9.5, 0.375, -0.125, 13.25, 7.5, -3.25, 10.5, 0.625, 11.25, -6.75];
  const IEEE_ESPECIALES_AVANZADO = [
    { etiqueta: "+Infinity (+∞)", tipoEspecial: "+inf", u32: 0x7F800000 },
    { etiqueta: "−Infinity (−∞)", tipoEspecial: "-inf", u32: 0xFF800000 },
    { etiqueta: "NaN (No es un número)", tipoEspecial: "nan", u32: 0x7FC00000 },
    { etiqueta: "−0 (Cero negativo)", tipoEspecial: "-0", u32: 0x80000000 },
    { etiqueta: "+0 (Cero positivo)", tipoEspecial: "+0", u32: 0x00000000 }
  ];

  let ieeeJuegoState = {};

  function iniciarIEEE754() {
    iniciarTimerArcade(() => mostrarFinArcade("Desafío IEEE-754"));
    nuevaRondaIEEE754();
  }

  function nuevaRondaIEEE754() {
    const nivel = SN.estado.nivelAsignado || "inicial";
    const nMant = nivel === "inicial" ? 4 : 6;

    let objetivo;
    if (nivel === "avanzado" && Math.random() < 0.35) {
      const esp = IEEE_ESPECIALES_AVANZADO[SN.aleatorioEntre(0, IEEE_ESPECIALES_AVANZADO.length - 1)];
      objetivo = {
        etiqueta: esp.etiqueta,
        tipoEspecial: esp.tipoEspecial,
        u32: esp.u32,
        info: SN.ieee754Descomponer(esp.u32)
      };
    } else {
      const pool = nivel === "inicial" ? IEEE_POOL_INICIAL : IEEE_POOL_INTERMEDIO;
      const val = pool[SN.aleatorioEntre(0, pool.length - 1)];
      const u32 = SN.ieee754DesdeFloat(val);
      objetivo = {
        etiqueta: `${val}₁₀`,
        tipoEspecial: null,
        u32,
        info: SN.ieee754Descomponer(u32)
      };
    }

    ieeeJuegoState = {
      nMant,
      objetivo,
      signoUsuario: 0,
      expUsuario: Array(8).fill(0),
      mantUsuario: Array(nMant).fill(0),
      resuelto: false,
      mostrarPista: false
    };
    renderJuegoIEEE754();
  }

  function construirU32UsuarioIEEE(st) {
    const expInt = parseInt(st.expUsuario.join(""), 2);
    const mantStr23 = st.mantUsuario.join("") + "0".repeat(23 - st.nMant);
    const mantInt = parseInt(mantStr23, 2);
    return ((st.signoUsuario << 31) | (expInt << 23) | mantInt) >>> 0;
  }

  function renderJuegoIEEE754() {
    const esc = document.getElementById("juego-escenario");
    const st = ieeeJuegoState;
    const objInfo = st.objetivo.info;
    const mostrarPesos = SN.estado.ayudas === "completo";
    const expIntUsuario = parseInt(st.expUsuario.join(""), 2);
    const cerosFijos = 23 - st.nMant;

    const u32Usr = construirU32UsuarioIEEE(st);
    const usrInfo = SN.ieee754Descomponer(u32Usr);

    const clsSigno = st.resuelto
      ? (st.signoUsuario === objInfo.signo ? "ok" : "err")
      : "";

    const expBtnsHtml = st.expUsuario.map((b, i) => {
      const peso = Math.pow(2, 7 - i);
      let cls = b === 1 ? "on" : "";
      if (st.resuelto) cls += Number(objInfo.expBits[i]) === b ? " ok" : " err";
      return `
        <div class="ieee-bit-wrap">
          <span class="ieee-bit-idx">${mostrarPesos ? peso : `e${7 - i}`}</span>
          <button type="button" class="ieee-bit-btn ${cls}" data-jexp-idx="${i}" ${st.resuelto ? "disabled" : ""}>${b}</button>
        </div>
      `;
    }).join("");

    const mantBtnsHtml = st.mantUsuario.map((b, i) => {
      const pesoFrac = Math.pow(2, -(i + 1));
      let cls = b === 1 ? "on" : "";
      if (st.resuelto && st.objetivo.tipoEspecial !== "nan") {
        cls += Number(objInfo.mantBits[i]) === b ? " ok" : " err";
      }
      return `
        <div class="ieee-bit-wrap">
          <span class="ieee-bit-idx">${mostrarPesos ? pesoFrac : `m${i + 1}`}</span>
          <button type="button" class="ieee-bit-btn ${cls}" data-jmant-idx="${i}" ${st.resuelto ? "disabled" : ""}>${b}</button>
        </div>
      `;
    }).join("");

    let pistaHtml = "";
    if (st.mostrarPista && !st.resuelto) {
      if (st.objetivo.tipoEspecial) {
        pistaHtml = `<div class="feedback-box info" style="margin-top:0.75rem;"><strong>Pista:</strong> Para casos especiales recuerda: <code>E = 0</code> produce <code>±0</code>, mientras que <code>E = 255</code> (<code>11111111₂</code>) produce <code>±Infinity</code> (con M=0) o <code>NaN</code> (con M≠0).</div>`;
      } else {
        pistaHtml = `<div class="feedback-box info" style="margin-top:0.75rem;"><strong>Pista:</strong> Este valor en notación binaria normalizada es <code>${objInfo.notacionBinariaCientifica}</code>. Suma <code>127</code> al exponente real (<code>${objInfo.expReal} + 127 = ${objInfo.expCodificado}</code>).</div>`;
      }
    }

    esc.innerHTML = `
      <div class="panel">
        ${renderGameHud("Desafío IEEE-754")}

        <div class="theory-capsule" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span>Arma la representación <strong>IEEE-754 de 32 bits</strong>: <strong>Signo</strong> (1 bit) · <strong>Exponente</strong> (sesgo 127) · <strong>Mantisa</strong> (con <code>1.</code> implícito).</span>
          <button class="btn btn-ghost btn-sm" id="btn-capsula">Ver guía rápida</button>
        </div>

        <div class="conversion-route" style="margin-top:0.75rem;">
          <span class="base-pill base-decimal"><span class="pill-role">VALOR OBJETIVO:</span> Decimal / Especial</span>
          <span class="conversion-arrow" aria-hidden="true">➜</span>
          <span class="base-pill base-hex destino"><span class="pill-role">CODIFICAR EN:</span> IEEE-754 (32 bits)</span>
        </div>

        <p class="target-number" style="margin:0.4rem 0 0.85rem;">${st.objetivo.etiqueta}</p>

        <div class="ieee-fields-grid">
          <div class="ieee-field-block ieee-sign">
            <div class="ieee-field-head">
              <strong>Signo (1 bit)</strong>
              <span class="mono">${st.signoUsuario === 0 ? "+ (0)" : "− (1)"}</span>
            </div>
            <div class="ieee-bits-strip" style="justify-content:center;">
              <div class="ieee-bit-wrap">
                <span class="ieee-bit-idx">S</span>
                <button type="button" class="ieee-bit-btn ${st.signoUsuario === 1 ? "on" : ""} ${clsSigno}" id="btn-jsigno" ${st.resuelto ? "disabled" : ""}>${st.signoUsuario}</button>
              </div>
            </div>
          </div>

          <div class="ieee-field-block ieee-exp">
            <div class="ieee-field-head">
              <strong>Exponente (8 bits · sesgo 127)</strong>
              <span class="mono">${mostrarPesos ? `E=${expIntUsuario} (e=${expIntUsuario - 127})` : "8 bits"}</span>
            </div>
            <div class="ieee-bits-strip">${expBtnsHtml}</div>
          </div>

          <div class="ieee-field-block ieee-mant">
            <div class="ieee-field-head">
              <strong>Mantisa (${st.nMant} bits editables + ${cerosFijos} ceros)</strong>
              <span class="mono">${mostrarPesos ? `Bit implícito: ${expIntUsuario === 0 ? "0." : "1."}` : "Fracción"}</span>
            </div>
            <div class="ieee-bits-strip">
              <div class="ieee-bit-wrap">
                <span class="ieee-bit-idx">impl.</span>
                <span class="ieee-implicit-bit">${expIntUsuario === 0 ? "0." : "1."}</span>
              </div>
              ${mantBtnsHtml}
              <span class="ieee-fixed-zeros mono" title="${cerosFijos} bits restantes en 0">+ ${cerosFijos}×<code>0</code></span>
            </div>
          </div>
        </div>

        <div class="header-actions" style="justify-content:center;margin-top:1rem;">
          ${!st.resuelto ? `<button type="button" class="btn btn-primary" id="btn-verificar-ieee">Verificar IEEE-754</button>` : ""}
          ${SN.estado.modoJuego !== "arcade" && !st.resuelto ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-pista-ieee">Ver pista</button>` : ""}
        </div>

        ${pistaHtml}
        <div id="ieee-juego-feedback"></div>
      </div>
    `;

    esc.querySelector("#btn-volver").addEventListener("click", volverAlMenuJuegos);
    esc.querySelector("#btn-como-funciona").addEventListener("click", () => abrirOnboardingJuego("ieee754", false));
    esc.querySelector("#btn-capsula").addEventListener("click", () => SN.Teoria.abrirCapsula("ieee754"));

    esc.querySelector("#btn-jsigno").addEventListener("click", () => {
      st.signoUsuario = st.signoUsuario === 1 ? 0 : 1;
      renderJuegoIEEE754();
    });

    esc.querySelectorAll("[data-jexp-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.jexpIdx);
        st.expUsuario[i] = st.expUsuario[i] === 1 ? 0 : 1;
        renderJuegoIEEE754();
      });
    });

    esc.querySelectorAll("[data-jmant-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.jmantIdx);
        st.mantUsuario[i] = st.mantUsuario[i] === 1 ? 0 : 1;
        renderJuegoIEEE754();
      });
    });

    const btnPista = esc.querySelector("#btn-pista-ieee");
    if (btnPista) {
      btnPista.addEventListener("click", () => {
        st.mostrarPista = true;
        renderJuegoIEEE754();
      });
    }

    const btnVer = esc.querySelector("#btn-verificar-ieee");
    if (btnVer) {
      btnVer.addEventListener("click", () => {
        st.resuelto = true;
        const mantIntUsr = parseInt(st.mantUsuario.join("") + "0".repeat(cerosFijos), 2);
        const ok = st.objetivo.tipoEspecial === "nan"
          ? (expIntUsuario === 255 && mantIntUsr !== 0)
          : (u32Usr === st.objetivo.u32);

        if (ok) {
          racha++;
          const ganados = 30 + racha * 5 + calcularBonoAyudas();
          puntosSesion += ganados;
          SN.sumarPuntos(ganados, "ieee754", puntosSesion);
        } else {
          racha = 0;
        }

        renderJuegoIEEE754();
        const fb = document.getElementById("ieee-juego-feedback");
        fb.className = `feedback-box ${ok ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${ok ? "¡Codificación IEEE-754 exacta!" : "Revisemos la codificación correcta:"}</strong>
          <p style="margin:0.4rem 0;">
            • Objetivo: <strong>${st.objetivo.etiqueta}</strong> (${objInfo.notacionBinariaCientifica})<br/>
            • Signo: <code>${objInfo.signo}</code> · Exponente: <code>${objInfo.expBits}₂</code> (E = ${objInfo.expCodificado}${objInfo.expReal !== null ? `, e = ${objInfo.expReal}` : ""}) · Mantisa: <code>${objInfo.mantBits}</code><br/>
            • Hexadecimal: <code>0x${objInfo.hex8}</code>
            ${!ok ? `<br/><span class="muted">Tu patrón representaba: <strong>${usrInfo.valorExacto}</strong> (<code>0x${usrInfo.hex8}</code>).</span>` : ""}
          </p>
          <button type="button" class="btn btn-primary btn-sm" id="btn-sig-ieee">Siguiente desafío →</button>
        `;
        fb.querySelector("#btn-sig-ieee").addEventListener("click", () => {
          ronda++;
          nuevaRondaIEEE754();
        });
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
    lanzarJuego,
    rerenderSiActivo: () => {
      if (juegoActivo === "cascada") renderCascada();
      else if (juegoActivo === "bcd") renderBCD();
      else if (juegoActivo === "impostor") renderImpostor();
      else if (juegoActivo === "empaquetador") renderEmpaquetador();
      else if (juegoActivo === "matriz") renderMatriz();
      else if (juegoActivo === "colorhex") renderColorHex();
      else if (juegoActivo === "campana") renderCampana();
      else if (juegoActivo === "sumador") renderSumador();
      else if (juegoActivo === "ascii") renderAscii();
      else if (juegoActivo === "restador") renderRestador();
      else if (juegoActivo === "ieee754") renderJuegoIEEE754();
    }
  };
})();
