/* ==========================================================================
   js/qr.js — Generador compacto de Código QR (ISO/IEC 18004, Nivel L, Byte)
   100% offline, sin dependencias externas. Soporta URLs LAN hasta 78 bytes.
   ========================================================================== */
(function () {
  "use strict";

  // Tablas GF(256) con polinomio primitivo 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Array(ecCount).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  // Especificaciones QR Nivel L (versiones 1 a 4, 1 solo bloque RS)
  // [version, size, dataCodewords, ecCodewords, alignCenters]
  const VERSIONES = [
    { v: 1, size: 21, dc: 19, ec: 7, align: [] },
    { v: 2, size: 25, dc: 34, ec: 10, align: [6, 18] },
    { v: 3, size: 29, dc: 55, ec: 15, align: [6, 22] },
    { v: 4, size: 33, dc: 80, ec: 20, align: [6, 26] }
  ];

  // Formatos precalculados para Nivel L (01) y máscaras 0..7 (con BCH y XOR 0x5412)
  const FORMAT_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d,
    0x662f, 0x6318, 0x6c41, 0x6976
  ];

  function elegirVersion(lenBytes) {
    for (let i = 0; i < VERSIONES.length; i++) {
      // Modo byte (4 bits) + longitud (8 bits) + datos + terminador (<=4 bits)
      if (lenBytes + 2 <= VERSIONES[i].dc) return VERSIONES[i];
    }
    return VERSIONES[VERSIONES.length - 1];
  }

  function codificarDatos(texto, spec) {
    const bytes = [];
    for (let i = 0; i < texto.length; i++) {
      bytes.push(texto.charCodeAt(i) & 0xff);
    }

    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Modo Byte
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = spec.dc * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }

    const pad = [0xec, 0x11];
    let pIdx = 0;
    while (codewords.length < spec.dc) {
      codewords.push(pad[pIdx % 2]);
      pIdx++;
    }

    const ec = rsEncode(codewords, spec.ec);
    return codewords.concat(ec);
  }

  function crearMatrizQR(texto) {
    const spec = elegirVersion(texto.length);
    const n = spec.size;
    const mat = Array.from({ length: n }, () => new Int8Array(n)); // 0=vacío, 1=blanco, 2=negro
    const func = Array.from({ length: n }, () => new Uint8Array(n));

    const setMod = (r, c, negro, esFunc) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      mat[r][c] = negro ? 2 : 1;
      if (esFunc) func[r][c] = 1;
    };

    const dibujarFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r, cc = c0 + c;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          const borde = r === -1 || r === 7 || c === -1 || c === 7;
          const negro = !borde && (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          );
          setMod(rr, cc, negro, true);
        }
      }
    };

    dibujarFinder(0, 0);
    dibujarFinder(0, n - 7);
    dibujarFinder(n - 7, 0);

    // Patrones de sincronización
    for (let i = 8; i < n - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    // Patrón de alineamiento (v2..v4)
    if (spec.align.length >= 2) {
      const cr = spec.align[1], cc = spec.align[1];
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const negro = Math.max(Math.abs(r), Math.abs(c)) !== 1;
          setMod(cr + r, cc + c, negro, true);
        }
      }
    }

    // Reservar áreas de formato y módulo oscuro fijo
    setMod(n - 8, 8, true, true);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!func[8][i]) setMod(8, i, false, true);
        if (!func[i][8]) setMod(i, 8, false, true);
      }
    }
    for (let i = 0; i < 8; i++) {
      setMod(8, n - 1 - i, false, true);
      setMod(n - 1 - i, 8, false, true);
    }

    // Colocar bits de datos en zigzag
    const allBytes = codificarDatos(texto, spec);
    const dataBits = [];
    for (let i = 0; i < allBytes.length; i++) {
      for (let b = 7; b >= 0; b--) dataBits.push((allBytes[i] >> b) & 1);
    }

    let bitIdx = 0;
    let subir = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < n; i++) {
        const r = subir ? n - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!func[r][c]) {
            const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
            // Máscara 0: (r + c) % 2 === 0
            const inv = ((r + c) % 2) === 0 ? 1 : 0;
            setMod(r, c, (bit ^ inv) === 1, false);
          }
        }
      }
      subir = !subir;
    }

    // Escribir información de formato (Nivel L, Máscara 0)
    const fmt = FORMAT_L[0];
    for (let i = 0; i < 15; i++) {
      const bit = ((fmt >> i) & 1) === 1;
      // Copia 1
      if (i < 6) setMod(i, 8, bit, true);
      else if (i === 6) setMod(7, 8, bit, true);
      else if (i === 7) setMod(8, 8, bit, true);
      else if (i === 8) setMod(8, 7, bit, true);
      else setMod(8, 14 - i, bit, true);
      // Copia 2
      if (i < 8) setMod(8, n - 1 - i, bit, true);
      else setMod(n - 15 + i, 8, bit, true);
    }

    return mat;
  }

  function renderSvgQR(texto, tamPx, modoHD) {
    const mat = crearMatrizQR(texto);
    const n = mat.length;
    const quiet = modoHD ? 4 : 3;
    const total = n + quiet * 2;
    const rects = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 2) {
          rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
        }
      }
    }
    const estilo = modoHD
      ? `width:min(76vh, 88vw);height:min(76vh, 88vw);max-width:780px;max-height:780px;background:#ffffff;border-radius:16px;display:block;margin:0 auto;box-shadow:0 12px 40px rgba(0,0,0,0.45);`
      : `width:${tamPx || 190}px;height:${tamPx || 190}px;background:#ffffff;border-radius:12px;padding:6px;display:block;cursor:zoom-in;`;
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="Código QR para ${texto}" style="${estilo}">
        <rect width="${total}" height="${total}" fill="#ffffff"/>
        <g fill="#000000">${rects.join("")}</g>
      </svg>
    `;
  }

  function abrirQrPantallaCompleta(urlTexto) {
    let overlay = document.getElementById("qr-fullscreen-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "qr-fullscreen-overlay";
      overlay.className = "qr-fullscreen-overlay";
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `
      <div class="qr-fullscreen-box">
        <div class="qr-fullscreen-top">
          <span>Escanea el Código QR desde tu celular (misma Wi-Fi del aula)</span>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-cerrar-qr-fs">✕ Cerrar (ESC)</button>
        </div>
        <div class="qr-fullscreen-svg">${renderSvgQR(urlTexto, 720, true)}</div>
        <div class="qr-fullscreen-url mono">${urlTexto}</div>
      </div>
    `;
    overlay.classList.remove("hidden");

    const cerrar = () => {
      overlay.classList.add("hidden");
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (e) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("keydown", onKey);
    overlay.querySelector("#btn-cerrar-qr-fs").addEventListener("click", cerrar);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) cerrar();
    });
  }

  window.SisteNume.QR = {
    renderSvgQR,
    abrirQrPantallaCompleta
  };
})();
