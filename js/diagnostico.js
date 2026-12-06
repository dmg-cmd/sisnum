/* ==========================================================================
   js/diagnostico.js — Diagnóstico de saberes previos y prueba de nivelación
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;

  /* ---- Generador dinámico de preguntas de nivelación (cambia en cada intento) ---- */
  function construirOpcionesBarajadas(correctaTxt, distractores) {
    const unicos = [correctaTxt];
    for (let i = 0; i < distractores.length && unicos.length < 4; i++) {
      if (distractores[i] && unicos.indexOf(distractores[i]) === -1) {
        unicos.push(distractores[i]);
      }
    }
    const barajadas = SN.barajar(unicos);
    return {
      opciones: barajadas,
      correcta: barajadas.indexOf(correctaTxt)
    };
  }

  function generarPreguntaBinADec() {
    const n = SN.aleatorioEntre(3, 14);
    const bin = SN.aBinario(n, 4);
    const dist = [];
    const offsets = SN.barajar([-3, -2, -1, 1, 2, 3, 4]);
    for (let i = 0; i < offsets.length && dist.length < 3; i++) {
      const cand = n + offsets[i];
      if (cand >= 1 && cand <= 15 && cand !== n) dist.push(String(cand));
    }
    const pack = construirOpcionesBarajadas(String(n), dist);
    return {
      tema: "Binario (4 bits)",
      origen: { clave: "binario", label: "Binario (Base 2)" },
      destino: { clave: "decimal", label: "Decimal (Base 10)" },
      enunciado: `¿A qué número decimal equivale el binario <span class='mono'>${bin}₂</span>?`,
      pista: "Pesos de 4 bits: 8 · 4 · 2 · 1. Suma donde hay un 1.",
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: SN.explicarPesosBinarios(n, 4)
    };
  }

  function generarPreguntaDecABin(evitarNum) {
    let n = SN.aleatorioEntre(5, 15);
    if (n === evitarNum) n = n < 15 ? n + 1 : n - 1;
    const correcta = `${SN.aBinario(n, 4)}₂`;
    const dist = [];
    // Distractores realistas: voltear un bit del número real
    const bitsFlip = SN.barajar([0, 1, 2, 3]);
    for (let i = 0; i < bitsFlip.length && dist.length < 3; i++) {
      const alt = n ^ (1 << bitsFlip[i]);
      if (alt >= 1 && alt <= 15 && alt !== n) {
        dist.push(`${SN.aBinario(alt, 4)}₂`);
      }
    }
    const pack = construirOpcionesBarajadas(correcta, dist);
    return {
      tema: "Decimal a Binario",
      origen: { clave: "decimal", label: "Decimal (Base 10)" },
      destino: { clave: "binario", label: "Binario (4 bits)" },
      enunciado: `¿Cómo se escribe el número decimal <span class='mono'>${n}₁₀</span> en binario puro de 4 bits?`,
      pista: `Busca qué pesos entre 8, 4, 2 y 1 suman ${n}.`,
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: SN.explicarPesosBinarios(n, 4)
    };
  }

  function generarPreguntaOctal() {
    if (Math.random() < 0.5) {
      // Variante A: detectar número imposible en octal (contiene 8 o 9)
      const digIlegal = Math.random() < 0.5 ? "8" : "9";
      const dValido = String(SN.aleatorioEntre(1, 7));
      const invalido = Math.random() < 0.5 ? `${dValido}${digIlegal}₈` : `${digIlegal}${dValido}₈`;

      const validos = [];
      while (validos.length < 3) {
        const cand = `${SN.aOctal(SN.aleatorioEntre(9, 63))}₈`;
        if (validos.indexOf(cand) === -1) validos.push(cand);
      }
      const pack = construirOpcionesBarajadas(invalido, validos);
      return {
        tema: "Sistema Octal",
        origen: null,
        destino: { clave: "octal", label: "Octal (Base 8)" },
        enunciado: "¿Cuál de los siguientes números <strong>NO puede existir</strong> en sistema Octal (base 8)?",
        pista: "La base 8 usa exactamente 8 símbolos: del 0 al 7.",
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `El dígito ${digIlegal} no existe en Octal (solo 0 al 7). Por eso ${invalido} es inválido.`
      };
    }

    // Variante B: Binario (6 bits) -> Octal por agrupación de 3 bits
    const n = SN.aleatorioEntre(9, 62);
    const bin6 = SN.aBinario(n, 6);
    const correcta = `${SN.aOctal(n)}₈`;
    const dist = [];
    const offsets = SN.barajar([-8, -2, -1, 1, 2, 8]);
    for (let i = 0; i < offsets.length && dist.length < 3; i++) {
      const alt = n + offsets[i];
      if (alt >= 1 && alt <= 63 && alt !== n) dist.push(`${SN.aOctal(alt)}₈`);
    }
    const pack = construirOpcionesBarajadas(correcta, dist);
    return {
      tema: "Sistema Octal",
      origen: { clave: "binario", label: "Binario (6 bits)" },
      destino: { clave: "octal", label: "Octal (Base 8)" },
      enunciado: `Agrupando de a 3 bits, ¿a qué número octal equivale <span class='mono'>${bin6.slice(0, 3)} ${bin6.slice(3)}₂</span>?`,
      pista: "Convierte cada bloque de 3 bits por separado usando los pesos 4 · 2 · 1.",
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: SN.explicarAgrupacionOctal(n, 6)
    };
  }

  function generarPreguntaHex() {
    const n = SN.aleatorioEntre(10, 15);
    const letra = SN.aHex(n);

    if (Math.random() < 0.5) {
      // Variante A: Letra A-F -> Decimal
      const dist = [];
      const candidatos = SN.barajar([10, 11, 12, 13, 14, 15, 16]);
      for (let i = 0; i < candidatos.length && dist.length < 3; i++) {
        if (candidatos[i] !== n) dist.push(String(candidatos[i]));
      }
      const pack = construirOpcionesBarajadas(String(n), dist);
      return {
        tema: "Sistema Hexadecimal",
        origen: { clave: "hex", label: "Hexadecimal (Base 16)" },
        destino: { clave: "decimal", label: "Decimal (Base 10)" },
        enunciado: `En Hexadecimal (base 16), ¿qué valor decimal representa la letra <span class='mono'>${letra}</span>?`,
        pista: "Después del 9 siguen las letras A=10, B=11, C=12, D=13, E=14 y F=15.",
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `En Hexadecimal la letra ${letra} equivale exactamente a ${n}₁₀.`
      };
    }

    // Variante B: Binario 4 bits -> Hexadecimal
    const bin4 = SN.aBinario(n, 4);
    const dist = [];
    const letras = SN.barajar(["A", "B", "C", "D", "E", "F"]);
    for (let i = 0; i < letras.length && dist.length < 3; i++) {
      if (letras[i] !== letra) dist.push(`0x${letras[i]}`);
    }
    const pack = construirOpcionesBarajadas(`0x${letra}`, dist);
    return {
      tema: "Sistema Hexadecimal",
      origen: { clave: "binario", label: "Binario (4 bits)" },
      destino: { clave: "hex", label: "Hexadecimal (Base 16)" },
      enunciado: `¿Qué dígito hexadecimal corresponde al bloque de 4 bits <span class='mono'>${bin4}₂</span>?`,
      pista: "Calcula el valor decimal (pesos 8-4-2-1) y pásalo a su letra (A=10 hasta F=15).",
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: `${SN.explicarPesosBinarios(n, 4)} ⇒ en Hexadecimal es 0x${letra}.`
    };
  }

  function generarPreguntaBCD() {
    if (Math.random() < 0.5) {
      // Variante A: Decimal 2 dígitos -> BCD 8421
      let d1 = SN.aleatorioEntre(1, 5);
      let d2 = SN.aleatorioEntre(1, 9);
      if (d1 === d2) d2 = d2 < 9 ? d2 + 1 : 2;
      const n = d1 * 10 + d2;
      const correcta = SN.aBCD(n);
      const invertido = `${SN.aBinario(d2, 4)} ${SN.aBinario(d1, 4)}`;
      const binPuro = SN.aBinario(n, n > 15 ? 8 : 4);
      const invalidoNibble = `${SN.aBinario(SN.aleatorioEntre(10, 15), 4)} ${SN.aBinario(d2, 4)}`;
      const pack = construirOpcionesBarajadas(correcta, [binPuro, invertido, invalidoNibble]);
      return {
        tema: "Código BCD (8421)",
        origen: { clave: "decimal", label: "Decimal (Base 10)" },
        destino: { clave: "bcd", label: "BCD (8421)" },
        enunciado: `¿Cómo se representa el decimal <span class='mono'>${n}₁₀</span> en código <strong>BCD (8421)</strong>?`,
        pista: "BCD codifica cada dígito decimal por separado en bloques de 4 bits.",
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `${SN.explicarBCD(n)} (en binario puro sería ${binPuro}, pero BCD separa cada dígito).`
      };
    }

    // Variante B: Detectar bloque prohibido en BCD (1010-1111)
    const prohibidoNum = SN.aleatorioEntre(10, 15);
    const prohibidoBin = SN.aBinario(prohibidoNum, 4);
    const validos = [];
    const poolVal = SN.barajar([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let i = 0; i < 3; i++) {
      validos.push(SN.aBinario(poolVal[i], 4));
    }
    const pack = construirOpcionesBarajadas(prohibidoBin, validos);
    return {
      tema: "Código BCD (8421)",
      origen: null,
      destino: { clave: "bcd", label: "BCD (8421)" },
      enunciado: "¿Cuál de estos bloques de 4 bits es un <strong>código prohibido / inválido</strong> en BCD (8421)?",
      pista: "En BCD un bloque de 4 bits solo puede valer del 0 (0000) al 9 (1001).",
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: `${prohibidoBin} equivale a ${prohibidoNum}₁₀, y en BCD los valores del 10 (1010) al 15 (1111) están prohibidos.`
    };
  }

  function generarSetNivelacion() {
    const p1 = generarPreguntaBinADec();
    const numP1 = Number(p1.opciones[p1.correcta]);
    return [
      p1,
      generarPreguntaDecABin(numP1),
      generarPreguntaOctal(),
      generarPreguntaHex(),
      generarPreguntaBCD()
    ];
  }

  let preguntasActuales = [];
  let pasoQuiz = 0;
  let aciertosQuiz = 0;
  let respondida = false;

  function renderInicio() {
    const cont = document.getElementById("inicio-contenido");
    if (!cont) return;

    if (!SN.estado.diagnosticoCompleto && !SN.estado.tutorialSistemasVisto && SN.Teoria && SN.Teoria.renderTutorialSistemas) {
      SN.Teoria.renderTutorialSistemas(cont, {
        enModal: false,
        indiceInicial: 0,
        textoFinal: "Continuar al diagnóstico →",
        alTerminar: () => renderPasoPerfil(cont)
      });
      return;
    }

    if (!SN.estado.diagnosticoCompleto) {
      renderPasoPerfil(cont);
    } else {
      renderPanelResumen(cont);
    }
  }

  /* ---- Paso 1: Perfil y saberes previos ---- */
  function renderPasoPerfil(cont) {
    const perfil = SN.estado.perfilDeclarado || "principiante";
    const saberes = SN.estado.saberesPrevios || ["decimal"];

    cont.innerHTML = `
      <div class="hero-box">
        <h2>¡Bienvenido a SisteNume!</h2>
        <p>Antes de empezar a jugar, cuéntanos brevemente tu punto de partida para adaptar los ejercicios, la cantidad de bits y las ayudas visuales a tu nivel.</p>
      </div>

      <div class="panel">
        <h3>1. ¿Cuál es tu nivel de aprendizaje actual?</h3>
        <div class="option-grid" id="diag-perfiles">
          <button type="button" class="option-card ${perfil === "principiante" ? "selected" : ""}" data-perfil="principiante">
            <strong>Principiante / Secundaria</strong>
            <span>Es mi primera vez o recién estoy viendo binario y conversiones básicas.</span>
          </button>
          <button type="button" class="option-card ${perfil === "intermedio" ? "selected" : ""}" data-perfil="intermedio">
            <strong>Intermedio / Escuela Técnica</strong>
            <span>Ya vi binario y quiero dominar octal, hexadecimal y código BCD.</span>
          </button>
          <button type="button" class="option-card ${perfil === "avanzado" ? "selected" : ""}" data-perfil="avanzado">
            <strong>Avanzado / Universitario</strong>
            <span>Conozco las bases y busco agilidad mental, retos mixtos y menos ayudas.</span>
          </button>
        </div>

        <h3 style="margin-top:1.2rem;">2. ¿Qué sistemas conoces o viste antes?</h3>
        <div class="checks-row" id="diag-saberes">
          ${[
            ["decimal", "Decimal (Base 10)"],
            ["binario", "Binario (Base 2)"],
            ["octal", "Octal (Base 8)"],
            ["hex", "Hexadecimal (Base 16)"],
            ["bcd", "BCD (8421)"]
          ].map(([id, label]) => `
            <label class="check-pill">
              <input type="checkbox" value="${id}" ${saberes.includes(id) ? "checked" : ""} />
              <span>${label}</span>
            </label>
          `).join("")}
        </div>

        <div class="theory-capsule">
          <strong>Prueba breve de nivelación (5 preguntas, ~1 minuto):</strong> No lleva nota ni límite de tiempo. Solo nos sirve para ubicarte en el nivel ideal y mostrarte micro-teoría justa cuando la necesites.
        </div>

        <div class="header-actions" style="margin-top:1rem;">
          <button class="btn btn-primary" id="btn-iniciar-quiz">Hacer prueba breve de nivelación (Recomendado)</button>
          <button class="btn btn-secondary" id="btn-omitir-quiz">Empezar desde cero (Nivel Inicial)</button>
          <button class="btn btn-ghost" id="btn-ver-tut-sistemas">📘 Repasar los 5 sistemas</button>
        </div>
      </div>
    `;

    cont.querySelectorAll("[data-perfil]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SN.estado.perfilDeclarado = btn.dataset.perfil;
        cont.querySelectorAll("[data-perfil]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
      });
    });

    const leerSaberes = () => {
      const marcados = [];
      cont.querySelectorAll("#diag-saberes input:checked").forEach((inp) => marcados.push(inp.value));
      SN.estado.saberesPrevios = marcados.length ? marcados : ["decimal"];
    };

    cont.querySelector("#btn-iniciar-quiz").addEventListener("click", () => {
      leerSaberes();
      preguntasActuales = generarSetNivelacion();
      pasoQuiz = 0;
      aciertosQuiz = 0;
      respondida = false;
      renderPreguntaQuiz(cont);
    });

    cont.querySelector("#btn-omitir-quiz").addEventListener("click", () => {
      leerSaberes();
      aplicarResultadoNivelacion("inicial", null);
      renderPanelResumen(cont);
    });

    const btnTut = cont.querySelector("#btn-ver-tut-sistemas");
    if (btnTut && SN.Teoria && SN.Teoria.abrirTutorialSistemas) {
      btnTut.addEventListener("click", () => SN.Teoria.abrirTutorialSistemas(0));
    }
  }

  /* ---- Paso 2: Prueba breve de nivelación ---- */
  function renderPreguntaQuiz(cont) {
    const q = preguntasActuales[pasoQuiz];
    const pct = Math.round((pasoQuiz / preguntasActuales.length) * 100);
    respondida = false;

    cont.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <div>
            <strong>Prueba de Nivelación</strong> · Pregunta ${pasoQuiz + 1} de ${preguntasActuales.length}
          </div>
          <span class="game-card-tag">${q.tema}</span>
        </div>

        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>

        <div class="conversion-route" style="margin-top:0.9rem;">
          ${q.origen ? `
            <span class="base-pill base-${q.origen.clave}"><span class="pill-role">DE:</span> ${q.origen.label}</span>
            <span class="conversion-arrow" aria-hidden="true">➜</span>
            <span class="base-pill base-${q.destino.clave} destino"><span class="pill-role">PASAR A:</span> ${q.destino.label}</span>
          ` : `
            <span class="base-pill base-${q.destino.clave} destino"><span class="pill-role">SISTEMA:</span> ${q.destino.label}</span>
          `}
        </div>

        <h3 style="font-size:1.2rem;margin-top:0.6rem;text-align:center;">${q.enunciado}</h3>
        <p class="muted" style="font-size:0.88rem;">💡 Pista: ${q.pista}</p>

        <div class="quiz-options" id="quiz-opts">
          ${q.opciones.map((op, idx) => `
            <button type="button" class="quiz-opt-btn mono" data-idx="${idx}">${op}</button>
          `).join("")}
        </div>

        <div id="quiz-feedback" class="hidden"></div>
      </div>
    `;

    cont.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (respondida) return;
        respondida = true;
        const elegido = Number(btn.dataset.idx);
        const esOk = elegido === q.correcta;
        if (esOk) aciertosQuiz++;

        cont.querySelectorAll(".quiz-opt-btn").forEach((b, i) => {
          b.disabled = true;
          if (i === q.correcta) b.classList.add("correct");
          else if (i === elegido) b.classList.add("wrong");
        });

        const fb = cont.querySelector("#quiz-feedback");
        fb.className = `feedback-box ${esOk ? "ok" : "error"}`;
        fb.innerHTML = `
          <strong>${esOk ? "¡Correcto!" : "No pasa nada, para eso sirve la nivelación:"}</strong>
          <p style="margin:0.4rem 0 0.8rem;">${q.explicacion}</p>
          <button class="btn btn-primary btn-sm" id="btn-quiz-siguiente">
            ${pasoQuiz < preguntasActuales.length - 1 ? "Siguiente pregunta →" : "Ver mi nivel recomendado"}
          </button>
        `;

        fb.querySelector("#btn-quiz-siguiente").addEventListener("click", () => {
          pasoQuiz++;
          if (pasoQuiz < preguntasActuales.length) {
            renderPreguntaQuiz(cont);
          } else {
            finalizarQuiz(cont);
          }
        });
      });
    });
  }

  function finalizarQuiz(cont) {
    let nivel = "inicial";
    if (aciertosQuiz >= 4) {
      nivel = SN.estado.perfilDeclarado === "avanzado" || aciertosQuiz === 5 ? "avanzado" : "intermedio";
    } else if (aciertosQuiz >= 2) {
      nivel = "intermedio";
    } else {
      nivel = "inicial";
    }
    aplicarResultadoNivelacion(nivel, aciertosQuiz);
    renderPanelResumen(cont);
  }

  function aplicarResultadoNivelacion(nivel, puntaje) {
    SN.estado.nivelAsignado = nivel;
    SN.estado.puntajeNivelacion = puntaje;
    SN.estado.diagnosticoCompleto = true;
    SN.estado.ayudas = nivel === "avanzado" ? "parcial" : "completo";
    SN.guardarEstado();
    if (SN.actualizarBarraSuperior) SN.actualizarBarraSuperior();
  }

  /* ---- Panel de inicio una vez nivelado ---- */
  function renderPanelResumen(cont) {
    const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
    const puntajeTxt =
      SN.estado.puntajeNivelacion !== null
        ? `Resultado de nivelación: <strong>${SN.estado.puntajeNivelacion} / 5</strong>.`
        : "Iniciaste directamente desde el nivel base.";

    cont.innerHTML = `
      <div class="hero-box">
        <h2>Tu ruta activa: Nivel ${cfg.etiqueta}</h2>
        <p>${puntajeTxt} ${cfg.descripcion}</p>
        <div class="header-actions" style="margin-top:0.9rem;">
          <button class="btn btn-primary" data-go="juegos">Ir a los Juegos</button>
          <button class="btn btn-secondary" data-go="laboratorio">Abrir Laboratorio Vivo</button>
          <button class="btn btn-ghost" id="btn-resumen-tut-sistemas">📘 Tutorial de los 5 Sistemas</button>
          <button class="btn btn-ghost" data-go="teoria">Leer Mini-Guía</button>
        </div>
      </div>

      <div class="cards-grid">
        <div class="panel">
          <h3>Configuración adaptada</h3>
          <ul style="margin:0;padding-left:1.2rem;color:var(--text-muted);">
            <li>Bits recomendados: <strong>${cfg.bitsDefecto} bits</strong></li>
            <li>Dígitos en Relojero BCD: <strong>${cfg.digitosBCD} display(s)</strong></li>
            <li>Ayudas visuales actuales: <strong>${SN.estado.ayudas}</strong></li>
            <li>Modo de juego: <strong>${SN.estado.modoJuego.toUpperCase()}</strong></li>
          </ul>
        </div>

        <div class="panel">
          <h3>Ajustar nivel manualmente</h3>
          <p class="muted" style="margin-top:0;">Si sientes que los ejercicios son muy fáciles o difíciles, cambia tu nivel al instante:</p>
          <div class="header-actions">
            <button class="btn btn-sm ${SN.estado.nivelAsignado === "inicial" ? "btn-primary" : "btn-secondary"}" data-setnivel="inicial">Inicial</button>
            <button class="btn btn-sm ${SN.estado.nivelAsignado === "intermedio" ? "btn-primary" : "btn-secondary"}" data-setnivel="intermedio">Intermedio</button>
            <button class="btn btn-sm ${SN.estado.nivelAsignado === "avanzado" ? "btn-primary" : "btn-secondary"}" data-setnivel="avanzado">Avanzado</button>
          </div>
          <p style="margin-top:0.75rem;margin-bottom:0;">
            <button class="link-btn" id="btn-repetir-quiz">Volver a hacer la prueba de nivelación</button>
          </p>
        </div>
      </div>
    `;

    cont.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => SN.navegar(btn.dataset.go));
    });

    const btnResumenTut = cont.querySelector("#btn-resumen-tut-sistemas");
    if (btnResumenTut && SN.Teoria && SN.Teoria.abrirTutorialSistemas) {
      btnResumenTut.addEventListener("click", () => SN.Teoria.abrirTutorialSistemas(0));
    }

    cont.querySelectorAll("[data-setnivel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SN.estado.nivelAsignado = btn.dataset.setnivel;
        SN.guardarEstado();
        SN.actualizarBarraSuperior();
        renderPanelResumen(cont);
      });
    });

    cont.querySelector("#btn-repetir-quiz").addEventListener("click", () => {
      SN.estado.diagnosticoCompleto = false;
      SN.guardarEstado();
      renderPasoPerfil(cont);
    });
  }

  window.SisteNume.Diagnostico = {
    renderInicio
  };
})();
