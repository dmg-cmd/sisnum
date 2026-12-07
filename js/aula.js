/* ==========================================================================
   js/aula.js — Competencia en Aula por Wi-Fi / LAN (Docente servidor + Alumnos)
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;

  let rol = null; // "docente" (PC servidor) | "alumno" (celular Wi-Fi)
  let infoServidor = null;
  let ipSeleccionada = localStorage.getItem("sistenume_ip_elegida") || "";
  let listasCursos = { archivos: [], carpeta: "lista_alumnos", modo: "anonimo", archivoActual: "" };
  let pollId = null;
  let alumnoId = sessionStorage.getItem("sistenume_aula_alumno_id") || "";
  let alumnoNombre = sessionStorage.getItem("sistenume_aula_alumno_nombre") || "";
  let ultimaRev = -1;
  let ultimoEstado = null;
  let errorRegistro = "";
  let viendoEvolucion = false;
  let tabEvolucion = "sesiones"; // "sesiones" | "evaluaciones" | "anonimos"
  let configDocente = {
    tema: "mixto",
    cantidad: 8
  };
  let alumnoRgb = [128, 128, 128];
  let ultimaPreguntaAlumno = -1;

  function esModoHttp() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function esHostLocal() {
    const h = window.location.hostname;
    return h === "127.0.0.1" || h === "localhost";
  }

  function esHostLanPrivado() {
    if (window.location.protocol !== "http:") return false;
    const h = window.location.hostname || "";
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
    if (h.endsWith(".local")) return true;
    return false;
  }

  async function apiGet(ruta) {
    const r = await fetch(ruta, { cache: "no-store" });
    return await r.json();
  }

  async function apiPost(ruta, payload) {
    const r = await fetch(ruta, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {})
    });
    return await r.json();
  }

  function detenerPolling() {
    if (pollId) {
      clearInterval(pollId);
      pollId = null;
    }
  }

  /* ---- Generador dinámico de preguntas para la competencia LAN ---- */
  function barajarOpciones(correctaTxt, distractores) {
    const lista = [correctaTxt];
    for (let i = 0; i < distractores.length && lista.length < 4; i++) {
      if (distractores[i] && lista.indexOf(distractores[i]) === -1) lista.push(distractores[i]);
    }
    const barajadas = SN.barajar(lista);
    return { opciones: barajadas, correcta: barajadas.indexOf(correctaTxt) };
  }

  function preguntaBinario() {
    if (Math.random() < 0.5) {
      const n = SN.aleatorioEntre(5, 31);
      const bits = n > 15 ? 6 : 4;
      const bin = SN.aBinario(n, bits);
      const dist = SN.barajar([-4, -2, -1, 1, 2, 4, 8])
        .map((d) => n + d)
        .filter((x) => x >= 1 && x !== n)
        .slice(0, 3)
        .map(String);
      const pack = barajarOpciones(String(n), dist);
      return {
        tema: "Binario ↔ Decimal",
        categoria: "Binario",
        origen: { clave: "binario", label: `Binario (${bits} bits)` },
        destino: { clave: "decimal", label: "Decimal (Base 10)" },
        enunciado: `¿A qué número decimal equivale <span class="mono">${bin}₂</span>?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: SN.explicarPesosBinarios(n, bits)
      };
    }
    const n = SN.aleatorioEntre(6, 15);
    const correcta = `${SN.aBinario(n, 4)}₂`;
    const dist = SN.barajar([0, 1, 2, 3])
      .map((b) => n ^ (1 << b))
      .filter((x) => x >= 1 && x <= 15 && x !== n)
      .slice(0, 3)
      .map((x) => `${SN.aBinario(x, 4)}₂`);
    const pack = barajarOpciones(correcta, dist);
    return {
      tema: "Decimal ↔ Binario",
      categoria: "Binario",
      origen: { clave: "decimal", label: "Decimal (Base 10)" },
      destino: { clave: "binario", label: "Binario (4 bits)" },
      enunciado: `¿Cómo se escribe <span class="mono">${n}₁₀</span> en Binario de 4 bits?`,
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: SN.explicarPesosBinarios(n, 4)
    };
  }

  function preguntaOctal() {
    if (Math.random() < 0.4) {
      const digIlegal = Math.random() < 0.5 ? "8" : "9";
      const d = SN.aleatorioEntre(1, 7);
      const invalido = Math.random() < 0.5 ? `${d}${digIlegal}₈` : `${digIlegal}${d}₈`;
      const validos = [];
      while (validos.length < 3) {
        const c = `${SN.aOctal(SN.aleatorioEntre(9, 63))}₈`;
        if (validos.indexOf(c) === -1) validos.push(c);
      }
      const pack = barajarOpciones(invalido, validos);
      return {
        tema: "Reglas de Octal",
        categoria: "Octal",
        origen: null,
        destino: { clave: "octal", label: "Octal (Base 8)" },
        enunciado: "¿Cuál de estos números es <strong>INVÁLIDO</strong> en sistema Octal?",
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `En Octal solo existen dígitos del 0 al 7. El dígito ${digIlegal} hace que ${invalido} sea inválido.`
      };
    }
    const n = SN.aleatorioEntre(9, 62);
    const bin6 = SN.aBinario(n, 6);
    const correcta = `${SN.aOctal(n)}₈`;
    const dist = SN.barajar([-8, -2, -1, 1, 2, 8])
      .map((d) => n + d)
      .filter((x) => x >= 1 && x <= 63 && x !== n)
      .slice(0, 3)
      .map((x) => `${SN.aOctal(x)}₈`);
    const pack = barajarOpciones(correcta, dist);
    return {
      tema: "Binario ➜ Octal",
      categoria: "Octal",
      origen: { clave: "binario", label: "Binario (6 bits)" },
      destino: { clave: "octal", label: "Octal (Base 8)" },
      enunciado: `Convierte <span class="mono">${bin6.slice(0, 3)} ${bin6.slice(3)}₂</span> a Octal:`,
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: SN.explicarAgrupacionOctal(n, 6)
    };
  }

  function preguntaHex() {
    if (Math.random() < 0.5) {
      const n = SN.aleatorioEntre(10, 15);
      const bin4 = SN.aBinario(n, 4);
      const correcta = `0x${SN.aHex(n)}`;
      const dist = SN.barajar(["A", "B", "C", "D", "E", "F"])
        .filter((l) => l !== SN.aHex(n))
        .slice(0, 3)
        .map((l) => `0x${l}`);
      const pack = barajarOpciones(correcta, dist);
      return {
        tema: "Binario ➜ Hexadecimal",
        categoria: "Hexadecimal",
        origen: { clave: "binario", label: "Binario (4 bits)" },
        destino: { clave: "hex", label: "Hexadecimal (Base 16)" },
        enunciado: `¿Qué dígito Hexadecimal corresponde a <span class="mono">${bin4}₂</span>?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `${SN.explicarPesosBinarios(n, 4)} ⇒ en Hexadecimal es ${correcta}.`
      };
    }
    const n = SN.aleatorioEntre(16, 63);
    const hex = `0x${SN.aHex(n)}`;
    const dist = SN.barajar([-16, -4, -1, 1, 4, 16])
      .map((d) => n + d)
      .filter((x) => x >= 10 && x !== n)
      .slice(0, 3)
      .map(String);
    const pack = barajarOpciones(String(n), dist);
    return {
      tema: "Hexadecimal ➜ Decimal",
      categoria: "Hexadecimal",
      origen: { clave: "hex", label: "Hexadecimal (Base 16)" },
      destino: { clave: "decimal", label: "Decimal (Base 10)" },
      enunciado: `¿A qué número decimal equivale <span class="mono">${hex}</span>?`,
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: `${SN.explicarAgrupacionHex(n, 8)} ⇒ ${n}₁₀.`
    };
  }

  function preguntaBCD() {
    if (Math.random() < 0.55) {
      let d1 = SN.aleatorioEntre(1, 7);
      let d2 = SN.aleatorioEntre(1, 9);
      if (d1 === d2) d2 = d2 < 9 ? d2 + 1 : 2;
      const n = d1 * 10 + d2;
      const correcta = SN.aBCD(n);
      const binPuro = SN.aBinario(n, 8);
      const inv = `${SN.aBinario(d2, 4)} ${SN.aBinario(d1, 4)}`;
      const ilegal = `${SN.aBinario(SN.aleatorioEntre(10, 15), 4)} ${SN.aBinario(d2, 4)}`;
      const pack = barajarOpciones(correcta, [binPuro, inv, ilegal]);
      return {
        tema: "Decimal ➜ BCD (8421)",
        categoria: "BCD",
        origen: { clave: "decimal", label: "Decimal (Base 10)" },
        destino: { clave: "bcd", label: "BCD (8421)" },
        enunciado: `¿Cómo se representa <span class="mono">${n}₁₀</span> en <strong>BCD (8421)</strong>?`,
        opciones: pack.opciones,
        correcta: pack.correcta,
        explicacion: `${SN.explicarBCD(n)} (en binario puro sería ${binPuro}, no BCD).`
      };
    }
    const prohibido = SN.aleatorioEntre(10, 15);
    const pBin = SN.aBinario(prohibido, 4);
    const validos = SN.barajar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
      .slice(0, 3)
      .map((x) => SN.aBinario(x, 4));
    const pack = barajarOpciones(pBin, validos);
    return {
      tema: "Códigos prohibidos BCD",
      categoria: "BCD",
      origen: null,
      destino: { clave: "bcd", label: "BCD (8421)" },
      enunciado: "¿Cuál de estos bloques de 4 bits está <strong>PROHIBIDO</strong> en BCD (8421)?",
      opciones: pack.opciones,
      correcta: pack.correcta,
      explicacion: `${pBin} vale ${prohibido}₁₀. En BCD solo son válidos del 0000 (0) al 1001 (9).`
    };
  }

  function preguntaColorHexAprox() {
    let r = SN.aleatorioEntre(0, 15) * 17;
    let g = SN.aleatorioEntre(0, 15) * 17;
    let b = SN.aleatorioEntre(0, 15) * 17;
    // Asegurar contraste vivo entre canales (evitar grises casi iguales)
    if (Math.max(r, g, b) - Math.min(r, g, b) < 80) {
      const canalAlto = SN.aleatorioEntre(0, 2);
      const canalBajo = (canalAlto + SN.aleatorioEntre(1, 2)) % 3;
      const arr = [r, g, b];
      arr[canalAlto] = SN.aleatorioEntre(190, 255);
      arr[canalBajo] = SN.aleatorioEntre(0, 65);
      r = arr[0]; g = arr[1]; b = arr[2];
    }
    const hex = `#${SN.aHex(r).padStart(2, "0")}${SN.aHex(g).padStart(2, "0")}${SN.aHex(b).padStart(2, "0")}`;
    return {
      tipo: "colorhex",
      tema: "Color Hex por Aproximación",
      categoria: "Color Hex",
      origen: null,
      destino: { clave: "hex", label: "Hexadecimal (#RRGGBB)" },
      enunciado: "Observa el color proyectado en el pizarrón y acércate lo máximo posible armando su código #RRGGBB:",
      objetivoHex: hex,
      opciones: [],
      correcta: 0,
      explicacion: `Color real: ${hex} (Rojo=${r}, Verde=${g}, Azul=${b}).`
    };
  }

  function generarPaquetePreguntas(tema, cantidad) {
    const lista = [];
    const generadoresMix = [preguntaBinario, preguntaOctal, preguntaHex, preguntaBCD];
    for (let i = 0; i < cantidad; i++) {
      if (tema === "binario") lista.push(preguntaBinario());
      else if (tema === "octal") lista.push(preguntaOctal());
      else if (tema === "hex") lista.push(preguntaHex());
      else if (tema === "bcd") lista.push(preguntaBCD());
      else if (tema === "colorhex") lista.push(preguntaColorHexAprox());
      else lista.push(generadoresMix[i % generadoresMix.length]());
    }
    return lista;
  }

  /* ---- Renderizado de la vista Aula LAN ---- */
  async function abrirVistaAula() {
    const cont = document.getElementById("aula-contenido");
    if (!cont) return;
    detenerPolling();
    ultimaRev = -1;
    ultimoEstado = null;

    if (!esModoHttp() || (!esHostLocal() && !esHostLanPrivado())) {
      cont.innerHTML = `
        <div class="panel">
          <h3>Modo Aula LAN (Competencia por Wi-Fi + Código QR)</h3>
          <p>Para conectar los celulares y notebooks de los alumnos a tu PC por la Wi-Fi del aula, necesitas abrir la aplicación mediante el ejecutable del docente:</p>
          <div class="theory-capsule">
            <strong>Cómo iniciar el servidor del aula:</strong><br/>
            1. Ejecuta <code>SisteNume.exe</code> en la computadora del docente (inicia el servidor Wi-Fi/LAN automáticamente).<br/>
            2. Si Windows Firewall solicita permiso, marca <strong>Redes privadas</strong> y pulsa <em>Permitir acceso</em>.<br/>
            3. Entra a esta pestaña <strong>Aula LAN</strong> y proyecta el <strong>Código QR</strong> para que todos los alumnos se conecten.<br/>
            4. Para tomar <strong>examen con nota</strong>, coloca una planilla Excel (<code>.xlsx</code>) o <code>.csv</code> con la lista de alumnos en la carpeta <code>lista_alumnos/</code> junto a <code>SisteNume.exe</code>.
          </div>
          <p class="muted" style="margin-top:0.75rem;font-size:0.86rem;">Si estás usando la versión web online para estudiar o practicar, las secciones <strong>Inicio, Laboratorio, Juegos y Mini-Guía</strong> funcionan al 100% directamente desde aquí.</p>
        </div>
      `;
      return;
    }

    try {
      infoServidor = await apiGet("/api/aula/info");
      if (esHostLocal() || infoServidor.esLocal) {
        rol = "docente";
        listasCursos = await apiGet("/api/aula/listas");
      } else {
        rol = "alumno";
        document.documentElement.setAttribute("data-cliente-alumno", "true");
      }
    } catch (_) {
      cont.innerHTML = `<div class="feedback-box error">No se pudo contactar con el servidor LAN de SisteNume.</div>`;
      return;
    }

    viendoEvolucion = false;
    iniciarPolling(cont);
  }

  function iniciarPolling(cont) {
    detenerPolling();
    const tick = async () => {
      const vista = document.getElementById("view-aula");
      if (!vista || !vista.classList.contains("active")) {
        detenerPolling();
        return;
      }
      if (viendoEvolucion && rol === "docente") return;
      try {
        const q = `/api/aula/estado?rol=${encodeURIComponent(rol)}&alumnoId=${encodeURIComponent(alumnoId)}&rev=${ultimaRev}`;
        const est = await apiGet(q);
        if (est.sinCambios) return; // Ahorro de datos: ~35 bytes, sin redibujar
        ultimaRev = typeof est.rev === "number" ? est.rev : -1;
        ultimoEstado = est;
        if (rol === "docente") renderVistaDocente(cont, est);
        else renderVistaAlumno(cont, est);
      } catch (_) {
        // Reintentará en el siguiente ciclo
      }
    };
    tick();
    pollId = setInterval(tick, 1400);
  }

  /* ---- Vista de Evolución del Curso (en pantalla para el docente) ---- */
  async function abrirVistaEvolucion(cont) {
    viendoEvolucion = true;
    const data = await apiGet("/api/aula/evolucion");
    const sesiones = data.sesiones || [];
    const evals = data.evaluaciones || [];
    const anons = data.anonimos || [];

    let cuerpoTab = "";
    if (tabEvolucion === "sesiones") {
      if (!sesiones.length) {
        cuerpoTab = `<p class="muted">Todavía no hay competencias finalizadas registradas. Al terminar una ronda se guarda automáticamente en el Excel de estadísticas.</p>`;
      } else {
        cuerpoTab = sesiones
          .slice()
          .reverse()
          .map((s) => {
            const badge = s.modo === "examen" ? `<span class="base-pill base-hex">Examen (${s.curso})</span>` : `<span class="base-pill base-bcd">Anónimo</span>`;
            const pctStr = (v) => (v >= 0 ? `${v}%` : "-");
            return `
              <div class="sys-box" style="margin-bottom:0.75rem;">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;">
                  <div><strong>${s.fecha}</strong> · ${s.tema} · ${badge}</div>
                  <div><strong>Promedio: ${s.promedio}%</strong> (${s.participantes} participantes)</div>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${s.promedio}%"></div></div>
                <div class="muted" style="font-size:0.84rem;display:flex;flex-wrap:wrap;gap:1rem;">
                  <span>Binario: <strong>${pctStr(s.binario)}</strong></span>
                  <span>Octal: <strong>${pctStr(s.octal)}</strong></span>
                  <span>Hex: <strong>${pctStr(s.hex)}</strong></span>
                  <span>BCD: <strong>${pctStr(s.bcd)}</strong></span>
                </div>
              </div>
            `;
          })
          .join("");
      }
    } else if (tabEvolucion === "evaluaciones") {
      const filas = evals
        .slice()
        .reverse()
        .map(
          (r) => `
        <tr>
          <td>${r.fecha}</td>
          <td>${r.curso}</td>
          <td style="text-align:left;"><strong>${r.alumno}</strong></td>
          <td>${r.aciertos}/${r.total}</td>
          <td>${r.porcentaje}%</td>
          <td><strong>${r.nota}</strong></td>
        </tr>
      `
        )
        .join("");
      cuerpoTab = `
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead><tr><th>Fecha</th><th>Curso</th><th>Alumno</th><th>Aciertos</th><th>%</th><th>Nota</th></tr></thead>
            <tbody>${filas || `<tr><td colspan="6" class="muted">Sin evaluaciones con nombre registradas aún.</td></tr>`}</tbody>
          </table>
        </div>
      `;
    } else {
      const filas = anons
        .slice()
        .reverse()
        .map(
          (r) => `
        <tr>
          <td>${r.fecha}</td>
          <td>${r.tema}</td>
          <td style="text-align:left;">${r.alumno}</td>
          <td>${r.aciertos}/${r.total}</td>
          <td>${r.porcentaje}%</td>
          <td>${r.puntos}</td>
        </tr>
      `
        )
        .join("");
      cuerpoTab = `
        <div style="overflow-x:auto;">
          <table class="ref-table">
            <thead><tr><th>Fecha</th><th>Tema</th><th>Participante Anónimo</th><th>Aciertos</th><th>%</th><th>Pts</th></tr></thead>
            <tbody>${filas || `<tr><td colspan="6" class="muted">Sin sesiones anónimas registradas aún.</td></tr>`}</tbody>
          </table>
        </div>
      `;
    }

    cont.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <div class="header-actions">
            <button class="btn btn-ghost btn-sm" id="btn-volver-sala">← Volver a la Sala</button>
            <strong>📈 Evolución del Curso (Estadísticas acumuladas)</strong>
          </div>
          <a class="btn btn-primary btn-sm" href="/api/aula/exportar.xls" download="SisteNume_Estadisticas.xls">📥 Descargar Excel Multi-Hoja (.xls)</a>
        </div>

        <p class="muted" style="font-size:0.84rem;margin-top:0;">
          Guardado automático en <code>estadisticas/SisteNume_Estadisticas.xls</code> (compatible con <strong>Excel</strong> y <strong>Google Sheets</strong>, con hojas separadas para Evaluaciones con Nombre y Datos Anónimos). La lista original de <code>lista_alumnos/</code> nunca se modifica.
        </p>

        <div class="modo-selector" style="margin-bottom:1rem;">
          <button class="chip ${tabEvolucion === "sesiones" ? "active" : ""}" data-evtab="sesiones">Evolución por Sesión (${sesiones.length})</button>
          <button class="chip ${tabEvolucion === "evaluaciones" ? "active" : ""}" data-evtab="evaluaciones">Hoja: Evaluaciones (${evals.length})</button>
          <button class="chip ${tabEvolucion === "anonimos" ? "active" : ""}" data-evtab="anonimos">Hoja: Anónimos (${anons.length})</button>
        </div>

        <div>${cuerpoTab}</div>
      </div>
    `;

    cont.querySelector("#btn-volver-sala").addEventListener("click", () => {
      viendoEvolucion = false;
      ultimaRev = -1;
      iniciarPolling(cont);
    });
    cont.querySelectorAll("[data-evtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tabEvolucion = btn.dataset.evtab;
        abrirVistaEvolucion(cont);
      });
    });
  }

  function renderRutaHtml(p) {
    if (!p || !p.destino) return "";
    if (p.origen) {
      return `
        <div class="conversion-route">
          <span class="base-pill base-${p.origen.clave}"><span class="pill-role">DE:</span> ${p.origen.label}</span>
          <span class="conversion-arrow">➜</span>
          <span class="base-pill base-${p.destino.clave} destino"><span class="pill-role">PASAR A:</span> ${p.destino.label}</span>
        </div>
      `;
    }
    return `
      <div class="conversion-route">
        <span class="base-pill base-${p.destino.clave} destino"><span class="pill-role">SISTEMA:</span> ${p.destino.label}</span>
      </div>
    `;
  }

  function obtenerAdaptadoresYUrl() {
    const adaptadores =
      infoServidor && Array.isArray(infoServidor.adaptadores) && infoServidor.adaptadores.length
        ? infoServidor.adaptadores
        : (infoServidor && infoServidor.ips ? infoServidor.ips : ["127.0.0.1"]).map((ip) => ({
            ip,
            etiqueta: ip
          }));

    const existe = adaptadores.some((a) => a.ip === ipSeleccionada);
    if (!existe) {
      ipSeleccionada = adaptadores[0].ip;
    }
    const puerto = (infoServidor && infoServidor.puerto) || 8765;
    return {
      adaptadores,
      ipActual: ipSeleccionada,
      urlActual: `http://${ipSeleccionada}:${puerto}`
    };
  }

  /* ========================================================================
     VISTA DOCENTE (Proyección en pizarrón + control de la competencia)
     ======================================================================== */
  function renderVistaDocente(cont, est) {
    const red = obtenerAdaptadoresYUrl();
    const urlActiva = red.urlActual;

    if (est.fase === "lobby") {
      const chipsAlumnos = est.alumnos.length
        ? est.alumnos.map((a) => `<span class="alumno-chip">${a.nombre}</span>`).join("")
        : `<p class="muted">Esperando a que los alumnos escaneen el QR desde la misma Wi-Fi…</p>`;
      const qrSvg = SN.QR ? SN.QR.renderSvgQR(urlActiva, 195) : "";
      const esExamen = est.modoParticipacion === "examen";
      const opcionesArchivos = (listasCursos.archivos || []).length
        ? listasCursos.archivos
            .map((f) => `<option value="${f}" ${est.archivoListaActual === f ? "selected" : ""}>${f}</option>`)
            .join("")
        : `<option value="">(Sin archivos .xlsx/.csv/.txt en lista_alumnos/)</option>`;

      const opcionesIp = red.adaptadores
        .map((a) => `<option value="${a.ip}" ${a.ip === red.ipActual ? "selected" : ""}>${a.etiqueta}</option>`)
        .join("");

      cont.innerHTML = `
        <div class="panel">
          <div class="game-hud">
            <div><strong>Panel Docente (Servidor LAN)</strong></div>
            <div class="header-actions">
              <button class="btn btn-secondary btn-sm" id="btn-ver-evolucion">📈 Evolución y Estadísticas</button>
              <a class="btn btn-ghost btn-sm" href="/api/aula/exportar.xls" download="SisteNume_Estadisticas.xls">📥 Excel Multi-Hoja</a>
            </div>
          </div>

          <div class="target-banner" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.5rem;text-align:left;">
            <button type="button" class="qr-clickable" id="btn-agrandar-qr" title="Clic para ver en pantalla completa HD">
              ${qrSvg}
              <span>🔍 Clic para QR Pantalla Completa (HD)</span>
            </button>
            <div style="max-width:480px;">
              <div class="muted" style="font-size:0.9rem;">Los alumnos escanean el QR (misma Wi-Fi) y entran directo como participantes:</div>
              <div class="lan-url-box mono">${urlActiva}</div>
              <div style="margin-top:0.55rem;">
                <label class="inline-select" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;">
                  <span>Red / IP del QR:</span>
                  <select id="doc-select-ip" style="max-width:300px;">${opcionesIp}</select>
                </label>
              </div>
              <div style="margin-top:0.55rem;">
                <span class="base-pill ${esExamen ? "base-hex" : "base-bcd"}">
                  ${esExamen ? `Modo Examen con Nota (${est.totalEnLista} en lista)` : "Modo Anónimo (Repaso rápido)"}
                </span>
              </div>
            </div>
          </div>

          <div class="cards-grid" style="margin-top:1rem;">
            <div class="sys-box">
              <div class="sys-box-title"><span>1. Participación (Anónimo o Examen)</span></div>
              <div class="header-actions" style="margin:0.45rem 0 0.7rem;">
                <button class="btn btn-sm ${!esExamen ? "btn-primary" : "btn-secondary"}" id="btn-modo-anon">Anónimo</button>
                <button class="btn btn-sm ${esExamen ? "btn-primary" : "btn-secondary"}" id="btn-modo-exam">Examen con Lista (Excel)</button>
              </div>
              ${esExamen ? `
                <label class="inline-select" style="display:flex;justify-content:space-between;gap:0.4rem;margin:0.45rem 0;">
                  Planilla:
                  <select id="doc-archivo-lista" style="max-width:210px;">${opcionesArchivos}</select>
                </label>
                <div class="header-actions" style="margin-top:0.45rem;">
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                    📂 Cargar Excel (.xlsx / .csv / .txt)
                    <input type="file" id="inp-subir-lista" accept=".xlsx,.csv,.txt" style="display:none;" />
                  </label>
                  <button class="btn btn-ghost btn-sm" id="btn-recargar-listas">↻ Recargar carpeta</button>
                </div>
                <p class="muted" style="font-size:0.78rem;margin:0.45rem 0 0;">Soporta <strong>Excel (.xlsx)</strong>, <code>.csv</code> y <code>.txt</code>. Tu archivo original <strong>nunca se modifica</strong>; las estadísticas se guardan aparte en <code>estadisticas/SisteNume_Estadisticas.xls</code>.</p>
              ` : `<p class="muted" style="font-size:0.82rem;margin:0.3rem 0 0;">Los alumnos entran en 1 toque sin datos personales. Los resultados anónimos se guardan en una hoja separada del Excel.</p>`}
            </div>

            <div class="sys-box">
              <div class="sys-box-title"><span>2. Configurar Competencia</span></div>
              <label class="inline-select" style="display:flex;justify-content:space-between;margin:0.5rem 0;">
                Tema:
                <select id="doc-tema">
                  <option value="mixto" ${configDocente.tema === "mixto" ? "selected" : ""}>Torneo Mixto (Los 5 sistemas)</option>
                  <option value="binario" ${configDocente.tema === "binario" ? "selected" : ""}>Binario ↔ Decimal</option>
                  <option value="octal" ${configDocente.tema === "octal" ? "selected" : ""}>Sistema Octal</option>
                  <option value="hex" ${configDocente.tema === "hex" ? "selected" : ""}>Sistema Hexadecimal</option>
                  <option value="bcd" ${configDocente.tema === "bcd" ? "selected" : ""}>Código BCD (8421)</option>
                  <option value="colorhex" ${configDocente.tema === "colorhex" ? "selected" : ""}>🎨 Color Hex por Aproximación (Escala)</option>
                </select>
              </label>
              <label class="inline-select" style="display:flex;justify-content:space-between;margin:0.5rem 0;">
                Preguntas:
                <select id="doc-cant">
                  <option value="5" ${configDocente.cantidad === 5 ? "selected" : ""}>5 preguntas (rápida)</option>
                  <option value="8" ${configDocente.cantidad === 8 ? "selected" : ""}>8 preguntas (recomendada)</option>
                  <option value="12" ${configDocente.cantidad === 12 ? "selected" : ""}>12 preguntas (completa)</option>
                </select>
              </label>
              <div class="header-actions" style="margin-top:0.9rem;">
                <button class="btn btn-primary" id="btn-iniciar-comp">▶ Iniciar Competencia</button>
                ${est.totalAlumnos > 0 ? `<button class="btn btn-ghost btn-sm" id="btn-limpiar-sala">Vaciar lista</button>` : ""}
              </div>
            </div>

            <div class="sys-box">
              <div class="sys-box-title"><span>3. Alumnos conectados</span><span>${est.totalAlumnos}</span></div>
              <div class="alumnos-cloud">${chipsAlumnos}</div>
            </div>
          </div>
        </div>
      `;

      cont.querySelector("#btn-agrandar-qr").addEventListener("click", () => {
        if (SN.QR && SN.QR.abrirQrPantallaCompleta) SN.QR.abrirQrPantallaCompleta(urlActiva);
      });

      const selIp = cont.querySelector("#doc-select-ip");
      if (selIp) {
        selIp.addEventListener("change", (e) => {
          ipSeleccionada = e.target.value;
          try { localStorage.setItem("sistenume_ip_elegida", ipSeleccionada); } catch (_) {}
          renderVistaDocente(cont, est);
        });
      }

      cont.querySelector("#btn-ver-evolucion").addEventListener("click", () => {
        abrirVistaEvolucion(cont);
      });

      const inpSubir = cont.querySelector("#inp-subir-lista");
      if (inpSubir) {
        inpSubir.addEventListener("change", (e) => {
          const archivo = e.target.files && e.target.files[0];
          if (!archivo) return;
          const esXlsx = archivo.name.toLowerCase().endsWith(".xlsx");
          const reader = new FileReader();
          reader.onload = async () => {
            let contenidoEnviar = "";
            if (esXlsx) {
              const bytes = new Uint8Array(reader.result);
              let bin = "";
              for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
              contenidoEnviar = btoa(bin);
            } else {
              contenidoEnviar = String(reader.result || "");
            }
            await apiPost("/api/aula/importar_lista", {
              nombreArchivo: archivo.name,
              contenido: contenidoEnviar,
              esBase64: esXlsx
            });
            listasCursos = await apiGet("/api/aula/listas");
            ultimaRev = -1;
          };
          if (esXlsx) reader.readAsArrayBuffer(archivo);
          else reader.readAsText(archivo, "UTF-8");
        });
      }

      cont.querySelector("#btn-modo-anon").addEventListener("click", async () => {
        await apiPost("/api/aula/configurar", { modo: "anonimo", archivoLista: "" });
        ultimaRev = -1;
      });

      cont.querySelector("#btn-modo-exam").addEventListener("click", async () => {
        listasCursos = await apiGet("/api/aula/listas");
        const primero = (listasCursos.archivos && listasCursos.archivos[0]) || "";
        await apiPost("/api/aula/configurar", { modo: "examen", archivoLista: primero });
        ultimaRev = -1;
      });

      const selLista = cont.querySelector("#doc-archivo-lista");
      if (selLista) {
        selLista.addEventListener("change", async (e) => {
          await apiPost("/api/aula/configurar", { modo: "examen", archivoLista: e.target.value });
          ultimaRev = -1;
        });
      }

      const btnRecargar = cont.querySelector("#btn-recargar-listas");
      if (btnRecargar) {
        btnRecargar.addEventListener("click", async () => {
          listasCursos = await apiGet("/api/aula/listas");
          const actual = est.archivoListaActual || (listasCursos.archivos && listasCursos.archivos[0]) || "";
          await apiPost("/api/aula/configurar", { modo: "examen", archivoLista: actual });
          ultimaRev = -1;
        });
      }

      cont.querySelector("#doc-tema").addEventListener("change", (e) => {
        configDocente.tema = e.target.value;
      });
      cont.querySelector("#doc-cant").addEventListener("change", (e) => {
        configDocente.cantidad = Number(e.target.value);
      });
      cont.querySelector("#btn-iniciar-comp").addEventListener("click", async () => {
        const pregs = generarPaquetePreguntas(configDocente.tema, configDocente.cantidad);
        await apiPost("/api/aula/iniciar", {
          titulo: `Competencia LAN (${configDocente.tema.toUpperCase()})`,
          preguntas: pregs
        });
        ultimaRev = -1;
      });
      const btnLimpiar = cont.querySelector("#btn-limpiar-sala");
      if (btnLimpiar) {
        btnLimpiar.addEventListener("click", async () => {
          await apiPost("/api/aula/reiniciar", { limpiarAlumnos: true });
          ultimaRev = -1;
        });
      }
      return;
    }

    if (est.fase === "pregunta" || est.fase === "revelada") {
      const p = est.pregunta;
      const revelada = est.fase === "revelada";

      if (p && p.tipo === "colorhex") {
        const escala = est.escalaRonda || [];
        const medallas = ["🥇", "🥈", "🥉"];
        const escalaHtml = escala.length
          ? escala.map((item, idx) => `
              <div class="escala-row">
                <span class="escala-badge">${medallas[idx] || `#${item.puesto}`}</span>
                <span class="escala-swatch" style="background:${item.valorHex};" title="${item.valorHex}"></span>
                <div style="flex:1;min-width:140px;">
                  <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
                    <strong>${item.nombre}</strong>
                    <span class="mono" style="font-size:0.86rem;">${item.valorHex} · <strong>${item.cercania}%</strong></span>
                  </div>
                  <div class="escala-bar"><div class="escala-bar-fill" style="width:${item.cercania}%;"></div></div>
                </div>
                <span class="votos-pill" style="color:var(--success);">+${item.puntosRonda} pts</span>
              </div>
            `).join("")
          : `<p class="muted">Ningún alumno envió un color en esta ronda.</p>`;

        cont.innerHTML = `
          <div class="panel">
            <div class="game-hud">
              <div>
                <strong>Ronda ${est.indicePregunta + 1} de ${est.totalPreguntas}</strong> · <span class="muted">${p.tema}</span>
              </div>
              <div class="hud-stats">
                <span>Enviaron color: <strong>${est.conteoRespuestas} / ${est.totalAlumnos}</strong></span>
                <button class="btn btn-ghost btn-sm" id="btn-cancelar-comp">Terminar</button>
              </div>
            </div>

            <div class="target-banner">
              ${renderRutaHtml(p)}
              <h2 style="margin:0.45rem 0 0.75rem;">${p.enunciado}</h2>
              <div class="color-big-target" style="background:${p.objetivoHex || "#000000"};" aria-label="Color objetivo proyectado"></div>
              <div class="target-number" style="margin-top:0.5rem;">${revelada ? (p.objetivoHex || "#000000") : "#??????"}</div>
            </div>

            ${revelada ? `
              <div class="feedback-box ok">
                <strong>Escala de aproximación al color real (${p.objetivoHex}):</strong>
                <p style="margin:0.3rem 0 0.7rem;font-size:0.88rem;">${p.explicacion} · Escala: 0–100 pts según cercanía + bono podio (🥇 +50 · 🥈 +30 · 🥉 +15).</p>
                <div class="escala-list">${escalaHtml}</div>
              </div>
            ` : ""}

            <div class="header-actions" style="justify-content:center;margin-top:1.1rem;">
              ${!revelada
                ? `<button class="btn btn-primary" id="btn-revelar">Revelar color real y escala 🏆</button>`
                : `<button class="btn btn-primary" id="btn-siguiente">${est.indicePregunta + 1 < est.totalPreguntas ? "Siguiente color →" : "Ver Podio y Diagnóstico del Curso 🏆"}</button>`
              }
            </div>
          </div>
        `;
      } else {
        const letras = ["A", "B", "C", "D"];

        const optsHtml = (p.opciones || [])
          .map((op, idx) => {
            let cls = "";
            if (revelada && idx === p.correcta) cls = "correct";
            const votos = revelada ? `<span class="votos-pill">${est.distribucion[idx] || 0} voto(s)</span>` : "";
            return `
              <div class="quiz-opt-btn mono ${cls}" style="cursor:default;display:flex;justify-content:space-between;align-items:center;">
                <span><strong style="opacity:0.7;margin-right:0.45rem;">${letras[idx]}.</strong> ${op}</span>
                ${votos}
              </div>
            `;
          })
          .join("");

        cont.innerHTML = `
          <div class="panel">
            <div class="game-hud">
              <div>
                <strong>Pregunta ${est.indicePregunta + 1} de ${est.totalPreguntas}</strong> · <span class="muted">${p.tema}</span>
              </div>
              <div class="hud-stats">
                <span>Respondieron: <strong>${est.conteoRespuestas} / ${est.totalAlumnos}</strong></span>
                <button class="btn btn-ghost btn-sm" id="btn-cancelar-comp">Terminar</button>
              </div>
            </div>

            <div class="target-banner">
              ${renderRutaHtml(p)}
              <h2 style="margin:0.5rem 0 0;">${p.enunciado}</h2>
            </div>

            <div class="quiz-options">${optsHtml}</div>

            ${revelada ? `
              <div class="feedback-box ok">
                <strong>Explicación para repasar en el pizarrón:</strong>
                <p style="margin:0.4rem 0 0;">${p.explicacion}</p>
              </div>
            ` : ""}

            <div class="header-actions" style="justify-content:center;margin-top:1.1rem;">
              ${!revelada
                ? `<button class="btn btn-primary" id="btn-revelar">Revelar respuesta y explicación</button>`
                : `<button class="btn btn-primary" id="btn-siguiente">${est.indicePregunta + 1 < est.totalPreguntas ? "Siguiente pregunta →" : "Ver Podio y Diagnóstico del Curso 🏆"}</button>`
              }
            </div>
          </div>
        `;
      }

      cont.querySelector("#btn-cancelar-comp").addEventListener("click", async () => {
        await apiPost("/api/aula/reiniciar", { limpiarAlumnos: false });
        ultimaRev = -1;
      });
      const btnRev = cont.querySelector("#btn-revelar");
      if (btnRev) {
        btnRev.addEventListener("click", async () => {
          await apiPost("/api/aula/revelar", {});
          ultimaRev = -1;
        });
      }
      const btnSig = cont.querySelector("#btn-siguiente");
      if (btnSig) {
        btnSig.addEventListener("click", async () => {
          await apiPost("/api/aula/siguiente", {});
          ultimaRev = -1;
        });
      }
      return;
    }

    // Fase FINAL: Podio + Diagnóstico grupal por sistema + Exportar Excel/CSV
    const filasRanking = est.alumnos.length
      ? est.alumnos
          .map(
            (a, idx) => `
          <tr>
            <td><strong>#${idx + 1}</strong></td>
            <td style="text-align:left;">${a.nombre}</td>
            <td><strong>${a.nota !== undefined ? a.nota : "-"}</strong></td>
            <td>${a.aciertos} / ${a.respondidas}</td>
            <td>${a.puntos}</td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="5" class="muted">Sin participantes registrados.</td></tr>`;

    const statsHtml = (est.estadisticas || [])
      .map((s) => {
        const alerta = s.porcentaje < 60 ? " — ⚠ Conviene repasar" : s.porcentaje >= 85 ? " — ✔ Muy bien" : "";
        return `
          <div style="margin-bottom:0.8rem;">
            <div style="display:flex;justify-content:space-between;font-size:0.9rem;font-weight:700;">
              <span>${s.categoria}${alerta}</span>
              <span>${s.porcentaje}% (${s.aciertos}/${s.total})</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${s.porcentaje}%"></div></div>
          </div>
        `;
      })
      .join("");

    cont.innerHTML = `
      <div class="panel">
        <div class="game-hud">
          <h2>🏆 Resultados de la Competencia</h2>
          <div class="header-actions">
            <button class="btn btn-secondary" id="btn-ver-evol-fin">📈 Ver Evolución del Curso</button>
            <a class="btn btn-secondary" href="/api/aula/exportar.xls" download="SisteNume_Estadisticas.xls">📥 Excel Multi-Hoja (.xls)</a>
            <button class="btn btn-primary" id="btn-nueva-comp">Nueva competencia (misma clase)</button>
            <button class="btn btn-ghost btn-sm" id="btn-nueva-vacia">Nueva sala vacía</button>
          </div>
        </div>

        <div class="cards-grid">
          <div class="sys-box">
            <h3>Termómetro del Grupo por Sistema</h3>
            <p class="muted" style="font-size:0.85rem;margin-top:0;">Detecta de un vistazo qué sistema necesita repaso en el pizarrón:</p>
            ${statsHtml || `<p class="muted">No hubo respuestas registradas.</p>`}
          </div>

          <div class="sys-box">
            <h3>Tabla de Posiciones y Notas</h3>
            <div style="overflow-x:auto;">
              <table class="ref-table">
                <thead>
                  <tr><th>#</th><th>Alumno</th><th>Nota</th><th>Aciertos</th><th>Pts</th></tr>
                </thead>
                <tbody>${filasRanking}</tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    cont.querySelector("#btn-ver-evol-fin").addEventListener("click", () => {
      abrirVistaEvolucion(cont);
    });
    cont.querySelector("#btn-nueva-comp").addEventListener("click", async () => {
      await apiPost("/api/aula/reiniciar", { limpiarAlumnos: false });
      ultimaRev = -1;
    });
    cont.querySelector("#btn-nueva-vacia").addEventListener("click", async () => {
      await apiPost("/api/aula/reiniciar", { limpiarAlumnos: true });
      ultimaRev = -1;
    });
  }

  /* ========================================================================
     VISTA ALUMNO (Celular / Tablet / Notebook en la Wi-Fi — bajo tráfico)
     ======================================================================== */
  function renderVistaAlumno(cont, est) {
    if (!alumnoId || !est.registrado) {
      const esExamen = est.modoParticipacion === "examen" && Array.isArray(est.listaDisponibles);

      if (esExamen) {
        const opts = est.listaDisponibles.length
          ? est.listaDisponibles.map((n) => `<option value="${n}">${n}</option>`).join("")
          : `<option value="">(Todos los alumnos de la lista ya ingresaron)</option>`;

        cont.innerHTML = `
          <div class="panel" style="max-width:480px;margin:0 auto;">
            <span class="base-pill base-hex" style="margin-bottom:0.6rem;">Examen con Nota</span>
            <h3>Selecciona tu nombre de la lista</h3>
            <p class="muted">El docente activó la lista oficial del curso:</p>
            <select id="sel-nombre-examen" class="sys-input" style="font-family:inherit;font-size:1rem;">
              <option value="">-- Elige tu nombre --</option>
              ${opts}
            </select>
            ${errorRegistro ? `<div class="feedback-box error">${errorRegistro}</div>` : ""}
            <div class="header-actions" style="margin-top:1rem;">
              <button class="btn btn-primary" id="btn-unirme-aula" style="width:100%;">Ingresar al Examen</button>
            </div>
          </div>
        `;

        cont.querySelector("#btn-unirme-aula").addEventListener("click", async () => {
          const nom = cont.querySelector("#sel-nombre-examen").value;
          if (!nom) return;
          const res = await apiPost("/api/aula/unirse", { nombre: nom });
          if (res.ok) {
            errorRegistro = "";
            alumnoId = res.alumnoId;
            alumnoNombre = res.nombre;
            sessionStorage.setItem("sistenume_aula_alumno_id", alumnoId);
            sessionStorage.setItem("sistenume_aula_alumno_nombre", alumnoNombre);
            ultimaRev = -1;
          } else {
            errorRegistro = res.error || "No se pudo ingresar.";
            renderVistaAlumno(cont, est);
          }
        });
        return;
      }

      // Modo Anónimo: 1 toque o apodo opcional
      cont.innerHTML = `
        <div class="panel" style="max-width:480px;margin:0 auto;">
          <span class="base-pill base-bcd" style="margin-bottom:0.6rem;">Modo Anónimo</span>
          <h3>Unirme a la Competencia</h3>
          <p class="muted">Puedes entrar de forma anónima en un toque o escribir un apodo opcional:</p>
          <input type="text" id="inp-nombre-alumno" class="sys-input" placeholder="Opcional (si lo dejas vacío entras como Anónimo)" maxlength="24" value="${alumnoNombre}" />
          ${errorRegistro ? `<div class="feedback-box error">${errorRegistro}</div>` : ""}
          <div class="header-actions" style="margin-top:1rem;">
            <button class="btn btn-primary" id="btn-unirme-aula" style="width:100%;">Entrar a la sala</button>
          </div>
        </div>
      `;

      const unir = async () => {
        const nom = (cont.querySelector("#inp-nombre-alumno").value || "").trim();
        const res = await apiPost("/api/aula/unirse", { nombre: nom });
        if (res.ok) {
          errorRegistro = "";
          alumnoId = res.alumnoId;
          alumnoNombre = res.nombre;
          sessionStorage.setItem("sistenume_aula_alumno_id", alumnoId);
          sessionStorage.setItem("sistenume_aula_alumno_nombre", alumnoNombre);
          ultimaRev = -1;
        } else {
          errorRegistro = res.error || "No se pudo ingresar.";
          renderVistaAlumno(cont, est);
        }
      };

      cont.querySelector("#btn-unirme-aula").addEventListener("click", unir);
      cont.querySelector("#inp-nombre-alumno").addEventListener("keydown", (e) => {
        if (e.key === "Enter") unir();
      });
      return;
    }

    if (est.fase === "lobby") {
      cont.innerHTML = `
        <div class="panel" style="text-align:center;max-width:520px;margin:0 auto;padding:2rem 1.25rem;">
          <span class="game-card-tag tag-bcd">Conectado a la Wi-Fi del aula</span>
          <h2 style="margin-top:0.8rem;">¡Hola, ${alumnoNombre}!</h2>
          <p class="muted">Ya figuras en la pantalla del docente. Espera a que inicie la competencia…</p>
          <p class="muted" style="font-size:0.85rem;">Alumnos en sala: <strong>${est.totalAlumnos}</strong></p>
        </div>
      `;
      return;
    }

    if (est.fase === "pregunta" || est.fase === "revelada") {
      const p = est.pregunta;
      const revelada = est.fase === "revelada";

      if (ultimaPreguntaAlumno !== est.indicePregunta) {
        ultimaPreguntaAlumno = est.indicePregunta;
        alumnoRgb = [128, 128, 128];
      }

      if (p && p.tipo === "colorhex") {
        const hexActual = `#${SN.aHex(alumnoRgb[0]).padStart(2, "0")}${SN.aHex(alumnoRgb[1]).padStart(2, "0")}${SN.aHex(alumnoRgb[2]).padStart(2, "0")}`;

        if (!est.yaRespondio && !revelada) {
          cont.innerHTML = `
            <div class="panel" style="max-width:560px;margin:0 auto;">
              <div class="game-hud">
                <strong>${alumnoNombre}</strong>
                <span>Ronda ${est.indicePregunta + 1} / ${est.totalPreguntas}</span>
              </div>

              <div class="target-banner" style="padding:0.85rem;">
                ${renderRutaHtml(p)}
                <p style="margin:0.4rem 0 0;font-size:0.95rem;"><strong>${p.enunciado}</strong></p>
              </div>

              <div class="color-swatch-box" style="margin:0.75rem 0;">
                <div class="color-swatch" id="al-rgb-swatch" style="background:${hexActual};height:78px;"></div>
                <strong class="mono" id="al-rgb-hex" style="font-size:1.2rem;color:var(--primary);">${hexActual}</strong>
              </div>

              <div style="display:flex;flex-direction:column;gap:0.65rem;">
                ${[
                  ["Rojo (RR)", 0, "#ef4444"],
                  ["Verde (GG)", 1, "#22c55e"],
                  ["Azul (BB)", 2, "#38bdf8"]
                ].map(([lbl, idx, col]) => `
                  <div class="rgb-slider-card" style="border-left:4px solid ${col};">
                    <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;">
                      <span>${lbl}</span>
                      <span class="mono" id="al-rgb-lbl-${idx}">0x${SN.aHex(alumnoRgb[idx]).padStart(2, "0")} (${alumnoRgb[idx]})</span>
                    </div>
                    <input type="range" class="rgb-range" min="0" max="255" value="${alumnoRgb[idx]}" data-al-rgb="${idx}" />
                  </div>
                `).join("")}
              </div>

              <div class="header-actions" style="justify-content:center;margin-top:1rem;">
                <button type="button" class="btn btn-primary" id="btn-enviar-rgb">Enviar mi color ${hexActual}</button>
              </div>
            </div>
          `;

          cont.querySelectorAll("[data-al-rgb]").forEach((inp) => {
            inp.addEventListener("input", () => {
              const idx = Number(inp.dataset.alRgb);
              alumnoRgb[idx] = Number(inp.value);
              const nuevoHex = `#${SN.aHex(alumnoRgb[0]).padStart(2, "0")}${SN.aHex(alumnoRgb[1]).padStart(2, "0")}${SN.aHex(alumnoRgb[2]).padStart(2, "0")}`;
              const sw = document.getElementById("al-rgb-swatch");
              const hx = document.getElementById("al-rgb-hex");
              const lb = document.getElementById(`al-rgb-lbl-${idx}`);
              const bt = document.getElementById("btn-enviar-rgb");
              if (sw) sw.style.background = nuevoHex;
              if (hx) hx.textContent = nuevoHex;
              if (lb) lb.textContent = `0x${SN.aHex(alumnoRgb[idx]).padStart(2, "0")} (${alumnoRgb[idx]})`;
              if (bt) bt.textContent = `Enviar mi color ${nuevoHex}`;
            });
          });

          cont.querySelector("#btn-enviar-rgb").addEventListener("click", async () => {
            const envioHex = `#${SN.aHex(alumnoRgb[0]).padStart(2, "0")}${SN.aHex(alumnoRgb[1]).padStart(2, "0")}${SN.aHex(alumnoRgb[2]).padStart(2, "0")}`;
            await apiPost("/api/aula/responder", { alumnoId, opcion: 0, valorHex: envioHex });
            ultimaRev = -1;
          });
          return;
        }

        const miHex = est.miValorHex || hexActual;
        const miEsc = est.miEscala;

        cont.innerHTML = `
          <div class="panel" style="max-width:560px;margin:0 auto;">
            <div class="game-hud">
              <strong>${alumnoNombre}</strong>
              <span>Ronda ${est.indicePregunta + 1} / ${est.totalPreguntas}</span>
            </div>

            ${!revelada ? `
              <div class="color-swatch-box" style="margin:0.8rem 0;">
                <div class="color-swatch" style="background:${miHex};height:88px;"></div>
                <strong class="mono">${miHex}</strong>
              </div>
              <div class="feedback-box info">
                <strong>¡Color enviado!</strong> Espera a que el docente revele el color real y la escala en el pizarrón…
              </div>
            ` : `
              <div class="color-compare">
                <div class="color-swatch-box">
                  <div class="color-swatch" style="background:${p.objetivoHex || "#000000"};"></div>
                  <strong>Color Real</strong>
                  <span class="mono">${p.objetivoHex || "#000000"}</span>
                </div>
                <div class="color-swatch-box">
                  <div class="color-swatch" style="background:${est.miValorHex || "#000000"};"></div>
                  <strong>Tu Color</strong>
                  <span class="mono">${est.miValorHex || "Sin envío"}</span>
                </div>
              </div>
              <div class="feedback-box ${miEsc && miEsc.cercania >= 80 ? "ok" : "info"}">
                ${miEsc
                  ? `<strong>Puesto #${miEsc.puesto} en la escala · ${miEsc.cercania}% de cercanía (+${miEsc.puntosRonda} pts)</strong>`
                  : `<strong>No enviaste color en esta ronda.</strong>`
                }
                <p style="margin:0.4rem 0 0;">${p.explicacion}</p>
              </div>
            `}
          </div>
        `;
        return;
      }

      const letras = ["A", "B", "C", "D"];

      const botonesHtml = (p.opciones || [])
        .map((op, idx) => {
          let cls = "";
          if (revelada) {
            if (idx === p.correcta) cls = "correct";
            else if (idx === est.miOpcion) cls = "wrong";
          } else if (est.yaRespondio && idx === est.miOpcion) {
            cls = "selected-pending";
          }
          return `
            <button type="button" class="quiz-opt-btn mono ${cls}" data-aop="${idx}" ${est.yaRespondio || revelada ? "disabled" : ""}>
              <strong style="opacity:0.7;margin-right:0.35rem;">${letras[idx]}.</strong> ${op}
            </button>
          `;
        })
        .join("");

      cont.innerHTML = `
        <div class="panel">
          <div class="game-hud">
            <strong>${alumnoNombre}</strong>
            <span>Pregunta ${est.indicePregunta + 1} / ${est.totalPreguntas}</span>
          </div>

          <div class="target-banner">
            ${renderRutaHtml(p)}
            <h3 style="margin:0.5rem 0 0;">${p.enunciado}</h3>
          </div>

          <div class="quiz-options">${botonesHtml}</div>

          ${!revelada && est.yaRespondio ? `
            <div class="feedback-box info">
              <strong>¡Respuesta enviada!</strong> Espera a que el docente revele la solución en el pizarrón…
            </div>
          ` : ""}

          ${revelada ? `
            <div class="feedback-box ${est.miOpcion === p.correcta ? "ok" : "error"}">
              <strong>${est.miOpcion === p.correcta ? "¡Correcto! Sumaste puntos." : "Incorrecto en esta ronda."}</strong>
              <p style="margin:0.4rem 0 0;">${p.explicacion}</p>
            </div>
          ` : ""}
        </div>
      `;

      if (!est.yaRespondio && !revelada) {
        cont.querySelectorAll("[data-aop]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const op = Number(btn.dataset.aop);
            await apiPost("/api/aula/responder", { alumnoId, opcion: op });
            ultimaRev = -1;
          });
        });
      }
      return;
    }

    // Fase FINAL para el alumno (payload ultraligero: solo miResultado)
    const mi = est.miResultado || { puesto: "-", puntos: 0, aciertos: 0, respondidas: 0, nota: "-" };

    cont.innerHTML = `
      <div class="panel" style="text-align:center;max-width:520px;margin:0 auto;padding:2rem 1.25rem;">
        <h2>🏆 ¡Competencia finalizada!</h2>
        <p class="muted">${alumnoNombre}</p>
        <div class="target-number">Puesto #${mi.puesto}</div>
        ${est.modoParticipacion === "examen" ? `<p style="font-size:1.3rem;"><strong>Nota: ${mi.nota} / 10</strong></p>` : ""}
        <p style="font-size:1.05rem;"><strong>${mi.puntos} puntos</strong> · ${mi.aciertos} acierto(s) de ${mi.respondidas}</p>
        <p class="muted" style="font-size:0.86rem;">Mira el pizarrón para el repaso grupal con el docente.</p>
      </div>
    `;
  }

  window.SisteNume.Aula = {
    abrirVistaAula,
    detenerPolling,
    esClienteRemotoLan: () => esHostLanPrivado()
  };
})();
