/* ==========================================================================
   js/core.js — Motor numérico, validaciones pedagógicas, 7 segmentos y estado
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "sistenume_estado_v1";

  const ESTADO_INICIAL = {
    tema: "dark",
    ayudas: "completo", // "completo" | "parcial" | "experto"
    modoJuego: "zen",   // "zen" | "practica" | "arcade"
    diagnosticoCompleto: false,
    perfilDeclarado: "principiante", // "principiante" | "intermedio" | "avanzado"
    saberesPrevios: ["decimal"],
    nivelAsignado: "inicial",        // "inicial" | "intermedio" | "avanzado"
    puntajeNivelacion: null,
    puntos: 0,
    tutorialSistemasVisto: false,
    tutorialesJuegos: {
      cascada: false,
      bcd: false,
      impostor: false,
      empaquetador: false,
      matriz: false,
      colorhex: false,
      campana: false,
      sumador: false,
      ascii: false,
      restador: false,
      ieee754: false
    },
    campanaEstrellas: {
      m1: 0,
      m2: 0,
      m3: 0,
      m4: 0,
      m5: 0
    },
    records: {
      cascada: 0,
      bcd: 0,
      impostor: 0,
      empaquetador: 0,
      matriz: 0,
      colorhex: 0,
      campana: 0,
      sumador: 0,
      ascii: 0,
      restador: 0,
      ieee754: 0
    }
  };

  // Configuración didáctica según el nivel obtenido en la nivelación
  const CONFIG_NIVEL = {
    inicial: {
      etiqueta: "Inicial",
      bitsDefecto: 4,
      rangoMax: 15,
      basesCascada: ["decimal"],
      digitosBCD: 1,
      sistemasImpostor: ["decimal", "binario", "bcd"],
      descripcion: "Empezamos con 4 bits (0–15), relación Decimal ↔ Binario y BCD de 1 dígito con ayudas visuales activas."
    },
    intermedio: {
      etiqueta: "Intermedio",
      bitsDefecto: 8,
      rangoMax: 99,
      basesCascada: ["decimal", "octal", "hex"],
      digitosBCD: 2,
      sistemasImpostor: ["decimal", "binario", "octal", "hex", "bcd"],
      descripcion: "Trabajas con 8 bits, agrupaciones para Octal y Hexadecimal, y BCD de 2 dígitos (00–99)."
    },
    avanzado: {
      etiqueta: "Avanzado",
      bitsDefecto: 8,
      rangoMax: 255,
      basesCascada: ["decimal", "octal", "hex"],
      digitosBCD: 3,
      sistemasImpostor: ["decimal", "binario", "octal", "hex", "bcd"],
      descripcion: "Dominio de los 5 sistemas hasta 255 (y BCD de 3 dígitos), ideal para practicar con ayudas reducidas o Modo Arcade."
    }
  };

  // Mapa de segmentos a-g para displays de 7 segmentos (0-9 y E de error)
  const MAPA_7SEG = {
    0: ["a", "b", "c", "d", "e", "f"],
    1: ["b", "c"],
    2: ["a", "b", "g", "e", "d"],
    3: ["a", "b", "g", "c", "d"],
    4: ["f", "g", "b", "c"],
    5: ["a", "f", "g", "c", "d"],
    6: ["a", "f", "e", "d", "c", "g"],
    7: ["a", "b", "c"],
    8: ["a", "b", "c", "d", "e", "f", "g"],
    9: ["a", "b", "c", "d", "f", "g"],
    E: ["a", "f", "g", "e", "d"]
  };

  function cargarEstado() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(ESTADO_INICIAL));
      const parsed = JSON.parse(raw);
      return Object.assign(
        JSON.parse(JSON.stringify(ESTADO_INICIAL)),
        parsed,
        {
          tutorialesJuegos: Object.assign({}, ESTADO_INICIAL.tutorialesJuegos, parsed.tutorialesJuegos || {}),
          campanaEstrellas: Object.assign({}, ESTADO_INICIAL.campanaEstrellas, parsed.campanaEstrellas || {}),
          records: Object.assign({}, ESTADO_INICIAL.records, parsed.records || {})
        }
      );
    } catch (_) {
      return JSON.parse(JSON.stringify(ESTADO_INICIAL));
    }
  }

  const estado = cargarEstado();

  function guardarEstado() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch (_) {
      // Silencioso si el navegador bloquea almacenamiento en file:// privado
    }
  }

  /* ---- Conversiones puras ---- */
  function aBinario(num, bits) {
    const n = Math.max(0, Math.floor(Number(num) || 0));
    const str = n.toString(2);
    return bits ? str.padStart(bits, "0") : str;
  }

  function aOctal(num) {
    const n = Math.max(0, Math.floor(Number(num) || 0));
    return n.toString(8);
  }

  function aHex(num) {
    const n = Math.max(0, Math.floor(Number(num) || 0));
    return n.toString(16).toUpperCase();
  }

  function aBCD(num, minDigitos) {
    const n = Math.max(0, Math.floor(Number(num) || 0));
    let decStr = String(n);
    if (minDigitos && decStr.length < minDigitos) {
      decStr = decStr.padStart(minDigitos, "0");
    }
    return decStr
      .split("")
      .map((d) => Number(d).toString(2).padStart(4, "0"))
      .join(" ");
  }

  function agruparBits(binStr, tam) {
    const clean = binStr.replace(/\s+/g, "");
    const resto = clean.length % tam;
    const padded = resto === 0 ? clean : clean.padStart(clean.length + (tam - resto), "0");
    const grupos = [];
    for (let i = 0; i < padded.length; i += tam) {
      grupos.push(padded.slice(i, i + tam));
    }
    return grupos;
  }

  /* ---- Complemento a 1, Complemento a 2 y Resta Binaria ---- */
  function complementoA1(num, bits) {
    const b = Math.max(1, Math.min(16, Math.floor(Number(bits) || 4)));
    const mask = (1 << b) - 1;
    const n = Math.floor(Number(num) || 0) & mask;
    return aBinario((~n) & mask, b);
  }

  function complementoA2(num, bits) {
    const b = Math.max(1, Math.min(16, Math.floor(Number(bits) || 4)));
    const mask = (1 << b) - 1;
    const n = Math.floor(Number(num) || 0) & mask;
    return aBinario(((~n) + 1) & mask, b);
  }

  function calcularAcarreosSumaBin(binA, binB) {
    const n = Math.max(binA.length, binB.length);
    const aStr = String(binA).padStart(n, "0");
    const bStr = String(binB).padStart(n, "0");
    const carries = Array(n + 1).fill(0);
    const sumBits = Array(n).fill("0");
    let carry = 0;

    for (let i = n - 1; i >= 0; i--) {
      const bitA = Number(aStr[i]);
      const bitB = Number(bStr[i]);
      const total = bitA + bitB + carry;
      sumBits[i] = String(total & 1);
      carry = total >= 2 ? 1 : 0;
      carries[i] = carry;
    }

    const sumaBajosBin = sumBits.join("");
    return {
      carries,
      sumaBajosBin,
      carryFinal: carry,
      sumaCompletaBin: String(carry) + sumaBajosBin
    };
  }

  function restarPorComplemento(a, b, bits, metodo) {
    const nBits = Math.max(2, Math.min(16, Math.floor(Number(bits) || 4)));
    const mask = (1 << nBits) - 1;
    const valA = Math.max(0, Math.min(mask, Math.floor(Number(a) || 0)));
    const valB = Math.max(0, Math.min(mask, Math.floor(Number(b) || 0)));

    const binA = aBinario(valA, nBits);
    const binB = aBinario(valB, nBits);
    const c1B = complementoA1(valB, nBits);
    const c2B = complementoA2(valB, nBits);
    const metodoNorm = metodo === "c1" ? "c1" : "c2";
    const sustraendoComp = metodoNorm === "c1" ? c1B : c2B;

    const sumaInfo = calcularAcarreosSumaBin(binA, sustraendoComp);
    const sumaBajosNum = parseInt(sumaInfo.sumaBajosBin, 2);
    const diferenciaDecimal = valA - valB;

    let usaAcarreoCircular = false;
    let esNegativo = false;
    let esDobleCero = false;
    let esRestaCero = false;
    let resultadoFinalBin = sumaInfo.sumaBajosBin;
    let magnitudBin = sumaInfo.sumaBajosBin;
    let magnitudDec = sumaBajosNum;

    if (metodoNorm === "c1") {
      if (sumaInfo.carryFinal === 1) {
        usaAcarreoCircular = true;
        const resultadoFinalNum = (sumaBajosNum + 1) & mask;
        resultadoFinalBin = aBinario(resultadoFinalNum, nBits);
        magnitudBin = resultadoFinalBin;
        magnitudDec = resultadoFinalNum;
      } else if (valA === valB) {
        esDobleCero = true;
        resultadoFinalBin = sumaInfo.sumaBajosBin;
        magnitudBin = aBinario(0, nBits);
        magnitudDec = 0;
      } else {
        esNegativo = true;
        resultadoFinalBin = sumaInfo.sumaBajosBin;
        magnitudBin = complementoA1(sumaBajosNum, nBits);
        magnitudDec = parseInt(magnitudBin, 2);
      }
    } else {
      if (valB === 0) {
        esRestaCero = true;
        resultadoFinalBin = binA;
        magnitudBin = binA;
        magnitudDec = valA;
      } else if (sumaInfo.carryFinal === 1) {
        resultadoFinalBin = sumaInfo.sumaBajosBin;
        magnitudBin = sumaInfo.sumaBajosBin;
        magnitudDec = sumaBajosNum;
      } else {
        esNegativo = true;
        resultadoFinalBin = sumaInfo.sumaBajosBin;
        magnitudBin = complementoA2(sumaBajosNum, nBits);
        magnitudDec = parseInt(magnitudBin, 2);
      }
    }

    return {
      metodo: metodoNorm,
      bits: nBits,
      a: valA,
      b: valB,
      binA,
      binB,
      c1B,
      c2B,
      sustraendoComp,
      carries: sumaInfo.carries,
      carryFinal: sumaInfo.carryFinal,
      sumaBajosBin: sumaInfo.sumaBajosBin,
      sumaCompletaBin: sumaInfo.sumaCompletaBin,
      usaAcarreoCircular,
      esNegativo,
      esDobleCero,
      esRestaCero,
      resultadoFinalBin,
      magnitudBin,
      magnitudDec,
      diferenciaDecimal
    };
  }

  /* ---- Punto Flotante IEEE-754 (Precisión Simple 32 bits) ---- */
  function ieee754DesdeFloat(num) {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    dv.setFloat32(0, Number(num), false);
    return dv.getUint32(0, false);
  }

  function ieee754AFloat(u32) {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    dv.setUint32(0, u32 >>> 0, false);
    return dv.getFloat32(0, false);
  }

  function formatearBigIntDecimal(enteroPos, kDecimales) {
    const str = enteroPos.toString();
    if (kDecimales <= 0) return str;
    const padded = str.length <= kDecimales ? str.padStart(kDecimales + 1, "0") : str;
    const corte = padded.length - kDecimales;
    const parteEnt = padded.slice(0, corte);
    const parteFrac = padded.slice(corte).replace(/0+$/, "");
    return parteFrac ? `${parteEnt}.${parteFrac}` : parteEnt;
  }

  function ieee754ExactoDecimal(u32) {
    const u = u32 >>> 0;
    const sign = (u >>> 31) & 1;
    const exp = (u >>> 23) & 0xFF;
    const frac = u & 0x7FFFFF;

    if (exp === 255) {
      return frac === 0 ? (sign ? "-Infinity" : "Infinity") : "NaN";
    }
    if (exp === 0 && frac === 0) {
      return sign ? "-0" : "0";
    }

    const sig = exp === 0 ? BigInt(frac) : BigInt(0x800000 | frac);
    const pot2 = exp === 0 ? -149 : exp - 150;
    let absStr;
    if (pot2 >= 0) {
      absStr = (sig << BigInt(pot2)).toString();
    } else {
      const k = -pot2;
      const scaled = sig * (5n ** BigInt(k));
      absStr = formatearBigIntDecimal(scaled, k);
    }
    return (sign ? "-" : "") + absStr;
  }

  function parsearDecimalExactoBigInt(texto) {
    const norm = String(texto || "").trim().replace(/\s+/g, "").replace(",", ".");
    const m = norm.match(/^([+-]?)(\d+(?:\.\d*)?|\.\d+)(?:[eE]([+-]?\d+))?$/);
    if (!m) return null;
    const signo = m[1] === "-" ? -1n : 1n;
    const mantStr = m[2];
    const puntoIdx = mantStr.indexOf(".");
    const cantDecimales = puntoIdx === -1 ? 0 : mantStr.length - 1 - puntoIdx;
    const digitos = mantStr.replace(".", "");
    const expCient = m[3] ? parseInt(m[3], 10) : 0;
    if (!Number.isFinite(expCient)) {
      return { fueraDeRango: true, signo, exp10: 999 };
    }
    const exp10 = expCient - cantDecimales;
    if (Math.abs(exp10) > 350) {
      return { fueraDeRango: true, signo, exp10 };
    }
    return { signo, coef: BigInt(digitos || "0"), exp10 };
  }

  function ieee754ErrorConversion(textoIngresado, u32) {
    if (textoIngresado === null || textoIngresado === undefined || String(textoIngresado).trim() === "") {
      return "0";
    }
    const t = String(textoIngresado).trim().replace(/\s+/g, "").replace(",", ".");
    const u = u32 >>> 0;
    const sign = (u >>> 31) & 1;
    const exp = (u >>> 23) & 0xFF;
    const frac = u & 0x7FFFFF;

    if (exp === 255 && frac !== 0) {
      return "— (NaN)";
    }
    if (exp === 255 && frac === 0) {
      if (/^[+-]?inf(inity)?$/i.test(t)) {
        const inNeg = t.startsWith("-");
        return inNeg === (sign === 1) ? "0" : "Desbordamiento (Overflow)";
      }
      return "Desbordamiento (Overflow)";
    }

    const inObj = parsearDecimalExactoBigInt(t);
    if (!inObj) return "—";
    if (inObj.fueraDeRango) {
      return inObj.exp10 > 0 ? "Desbordamiento (Overflow)" : "Subdesbordamiento (Underflow)";
    }

    const stStr = ieee754ExactoDecimal(u);
    const stObj = parsearDecimalExactoBigInt(stStr);
    if (!stObj || stObj.fueraDeRango) return "—";

    const minExp = Math.min(inObj.exp10, stObj.exp10);
    const inScaled = inObj.signo * inObj.coef * (10n ** BigInt(inObj.exp10 - minExp));
    const stScaled = stObj.signo * stObj.coef * (10n ** BigInt(stObj.exp10 - minExp));
    const diff = stScaled - inScaled;

    if (diff === 0n) return "0";
    const signStr = diff > 0n ? "+" : "-";
    const absDiff = diff < 0n ? -diff : diff;
    const mag = minExp >= 0
      ? (absDiff * (10n ** BigInt(minExp))).toString()
      : formatearBigIntDecimal(absDiff, -minExp);
    return signStr + mag;
  }

  function ieee754Descomponer(u32) {
    const u = u32 >>> 0;
    const bin32 = u.toString(2).padStart(32, "0");
    const hex8 = u.toString(16).toUpperCase().padStart(8, "0");
    const signo = (u >>> 31) & 1;
    const expCodificado = (u >>> 23) & 0xFF;
    const mantInt = u & 0x7FFFFF;
    const expBits = bin32.slice(1, 9);
    const mantBits = bin32.slice(9);

    let tipo;
    let tipoEtiqueta;
    if (expCodificado === 255 && mantInt === 0) {
      tipo = "infinito";
      tipoEtiqueta = signo ? "Infinito negativo (−∞)" : "Infinito positivo (+∞)";
    } else if (expCodificado === 255 && mantInt !== 0) {
      tipo = "nan";
      tipoEtiqueta = (mantInt & 0x400000) ? "NaN silencioso (qNaN)" : "NaN señalizado (sNaN)";
    } else if (expCodificado === 0 && mantInt === 0) {
      tipo = "cero";
      tipoEtiqueta = signo ? "Cero negativo (−0)" : "Cero positivo (+0)";
    } else if (expCodificado === 0 && mantInt !== 0) {
      tipo = "subnormal";
      tipoEtiqueta = "Número subnormal (denormalizado)";
    } else {
      tipo = "normalizado";
      tipoEtiqueta = "Número normalizado";
    }

    const expReal = tipo === "normalizado"
      ? expCodificado - 127
      : (tipo === "subnormal" || tipo === "cero") ? -126 : null;
    const bitImplicito = tipo === "normalizado"
      ? 1
      : (tipo === "subnormal" || tipo === "cero") ? 0 : null;

    let mantisaValorExacto = null;
    if (tipo !== "infinito" && tipo !== "nan") {
      const sigM = BigInt((bitImplicito === 1 ? 0x800000 : 0) | mantInt);
      const scaledM = sigM * (5n ** 23n);
      mantisaValorExacto = formatearBigIntDecimal(scaledM, 23);
    }

    let notacionBinariaCientifica;
    if (tipo === "normalizado" || tipo === "subnormal") {
      const mantTrim = mantBits.replace(/0+$/, "") || "0";
      notacionBinariaCientifica = `${signo ? "−" : "+"}${bitImplicito}.${mantTrim}₂ × 2^${expReal}`;
    } else if (tipo === "cero") {
      notacionBinariaCientifica = `${signo ? "−" : "+"}0.0₂`;
    } else if (tipo === "infinito") {
      notacionBinariaCientifica = signo ? "−∞" : "+∞";
    } else {
      notacionBinariaCientifica = "NaN";
    }

    return {
      u32: u,
      bin32,
      hex8,
      signo,
      expCodificado,
      expBits,
      mantInt,
      mantBits,
      tipo,
      tipoEtiqueta,
      expReal,
      bitImplicito,
      mantisaValorExacto,
      notacionBinariaCientifica,
      valorFloat: ieee754AFloat(u),
      valorExacto: ieee754ExactoDecimal(u)
    };
  }

  function ieee754ParsearDecimal(texto) {
    const norm = String(texto || "").trim().replace(/\s+/g, "").replace(",", ".");
    if (!norm) {
      return { ok: false, error: "Escribe un valor decimal (o Infinity / -Infinity / NaN) para convertir." };
    }
    if (/^[+-]?inf(inity)?$/i.test(norm)) {
      const u32 = norm.startsWith("-") ? 0xFF800000 : 0x7F800000;
      return { ok: true, u32, textoNormalizado: norm.startsWith("-") ? "-Infinity" : "Infinity" };
    }
    if (/^nan$/i.test(norm)) {
      return { ok: true, u32: 0x7FC00000, textoNormalizado: "NaN" };
    }
    const num = Number(norm);
    if (Number.isNaN(num)) {
      return { ok: false, error: `El valor '${texto}' no es un número decimal válido ni Infinity/NaN.` };
    }
    if (num === 0) {
      const esNeg = norm.startsWith("-");
      return { ok: true, u32: esNeg ? 0x80000000 : 0, textoNormalizado: norm };
    }
    return { ok: true, u32: ieee754DesdeFloat(num), textoNormalizado: norm };
  }

  function ieee754ParsearBinario(texto) {
    const limpio = String(texto || "").trim().replace(/\s+/g, "");
    if (!limpio) {
      return { ok: false, error: "Escribe una cadena binaria de 32 bits (0 y 1)." };
    }
    const ilegal = limpio.match(/[^01]/);
    if (ilegal) {
      return { ok: false, error: `El símbolo '${ilegal[0]}' no pertenece al formato binario (solo 0 y 1).` };
    }
    if (limpio.length !== 32) {
      return { ok: false, error: `IEEE-754 precisión simple requiere exactamente 32 bits (ingresaste ${limpio.length}).` };
    }
    return { ok: true, u32: parseInt(limpio, 2) >>> 0 };
  }

  function ieee754ParsearHex(texto) {
    const limpio = String(texto || "").trim().toUpperCase().replace(/\s+/g, "").replace(/^0X/, "");
    if (!limpio) {
      return { ok: false, error: "Escribe un valor hexadecimal de hasta 8 dígitos (ej. 3E200000)." };
    }
    const ilegal = limpio.match(/[^0-9A-F]/);
    if (ilegal) {
      return { ok: false, error: `El símbolo '${ilegal[0]}' no pertenece al sistema Hexadecimal (0–9 y A–F).` };
    }
    if (limpio.length > 8) {
      return { ok: false, error: `Un float de 32 bits ocupa máximo 8 dígitos hexadecimales (ingresaste ${limpio.length}).` };
    }
    return { ok: true, u32: parseInt(limpio.padStart(8, "0"), 16) >>> 0 };
  }

  function ieee754PasoExponente(u32, delta) {
    const u = u32 >>> 0;
    const s = u & 0x80000000;
    const e = (u >>> 23) & 0xFF;
    const m = u & 0x7FFFFF;
    const nuevoE = Math.max(0, Math.min(255, e + Number(delta || 0)));
    return (s | (nuevoE << 23) | m) >>> 0;
  }

  function ieee754PasoMantisa(u32, delta) {
    const u = u32 >>> 0;
    const s = u & 0x80000000;
    const mag = u & 0x7FFFFFFF;
    if (mag > 0x7F800000) return u; // NaN no se altera con pasos de magnitud
    const nuevaMag = Math.max(0, Math.min(0x7F800000, mag + Number(delta || 0)));
    return (s | nuevaMag) >>> 0;
  }

  /* ---- Validación pedagógica de entradas ---- */
  function validarYConvertir(texto, base) {
    const limpio = String(texto || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!limpio) {
      return { ok: false, error: "Escribe un valor para convertir." };
    }

    if (base === "decimal") {
      const ilegal = limpio.match(/[^0-9]/);
      if (ilegal) {
        return {
          ok: false,
          error: `El símbolo '${ilegal[0]}' no pertenece al sistema Decimal (base 10), porque solo admite los 10 dígitos del 0 al 9.`
        };
      }
      return { ok: true, valor: parseInt(limpio, 10) };
    }

    if (base === "binario") {
      const ilegal = limpio.match(/[^01]/);
      if (ilegal) {
        return {
          ok: false,
          error: `El símbolo '${ilegal[0]}' no pertenece al sistema Binario (base 2), donde únicamente existen 0 y 1.`
        };
      }
      return { ok: true, valor: parseInt(limpio, 2) };
    }

    if (base === "octal") {
      const ilegal = limpio.match(/[^0-7]/);
      if (ilegal) {
        return {
          ok: false,
          error: `El símbolo '${ilegal[0]}' no pertenece al sistema Octal (base 8), porque solo usa dígitos del 0 al 7 (el 8 y el 9 no existen en octal).`
        };
      }
      return { ok: true, valor: parseInt(limpio, 8) };
    }

    if (base === "hex") {
      const ilegal = limpio.match(/[^0-9A-F]/);
      if (ilegal) {
        return {
          ok: false,
          error: `El símbolo '${ilegal[0]}' no pertenece al sistema Hexadecimal (base 16), que solo usa 0–9 y las letras A–F (A=10 hasta F=15).`
        };
      }
      return { ok: true, valor: parseInt(limpio, 16) };
    }

    if (base === "bcd") {
      const ilegal = limpio.match(/[^01]/);
      if (ilegal) {
        return {
          ok: false,
          error: `El símbolo '${ilegal[0]}' no es válido en BCD: se escribe únicamente con bits (0 y 1) en bloques de 4 bits por cada dígito decimal.`
        };
      }
      if (limpio.length % 4 !== 0) {
        return { ok: false, error: "En BCD cada dígito decimal ocupa exactamente 4 bits (nibble). Completa con ceros a la izquierda." };
      }
      let dec = "";
      for (let i = 0; i < limpio.length; i += 4) {
        const nibble = limpio.slice(i, i + 4);
        const val = parseInt(nibble, 2);
        if (val > 9) {
          return {
            ok: false,
            error: `El bloque ${nibble} vale ${val}, pero en BCD solo son válidos del 0000 (0) al 1001 (9). Los códigos 1010–1111 están prohibidos.`
          };
        }
        dec += String(val);
      }
      return { ok: true, valor: parseInt(dec, 10) };
    }

    return { ok: false, error: "Sistema no reconocido." };
  }

  /* ---- Explicaciones paso a paso ---- */
  function explicarPesosBinarios(num, bits) {
    const bin = aBinario(num, bits);
    const partes = [];
    for (let i = 0; i < bin.length; i++) {
      const peso = Math.pow(2, bin.length - 1 - i);
      if (bin[i] === "1") {
        partes.push(`${peso}`);
      }
    }
    if (partes.length === 0) return `${bin}₂ = 0 (ningún bit encendido).`;
    return `${bin}₂ = ${partes.join(" + ")} = ${num}₁₀`;
  }

  function explicarAgrupacionOctal(num, bits) {
    const bin = aBinario(num, bits);
    const grupos = agruparBits(bin, 3);
    const detalle = grupos.map((g) => `${g}→${parseInt(g, 2)}`).join(" | ");
    return `Agrupamos de a 3 bits (de derecha a izquierda): ${detalle} ⇒ ${aOctal(num)}₈`;
  }

  function explicarAgrupacionHex(num, bits) {
    const bin = aBinario(num, bits);
    const grupos = agruparBits(bin, 4);
    const detalle = grupos.map((g) => `${g}→${parseInt(g, 2).toString(16).toUpperCase()}`).join(" | ");
    return `Agrupamos de a 4 bits (nibbles): ${detalle} ⇒ 0x${aHex(num)}`;
  }

  function explicarBCD(num) {
    const digitos = String(Math.max(0, Math.floor(num))).split("");
    const detalle = digitos.map((d) => `${d}→${Number(d).toString(2).padStart(4, "0")}`).join(" | ");
    return `Cada dígito decimal en 4 bits: ${detalle} ⇒ ${aBCD(num)} (BCD)`;
  }

  /* ---- Renderizador HTML del display 7 segmentos ---- */
  function render7Segmentos(valor0a15) {
    if (valor0a15 === null || valor0a15 === undefined || valor0a15 === "OFF") {
      const segsOff = ["a", "b", "c", "d", "e", "f", "g"]
        .map((s) => `<span class="seg seg-${s}"></span>`)
        .join("");
      return `<div class="seven-seg" aria-label="Display 7 segmentos apagado en espera de verificación">${segsOff}</div>`;
    }
    const clave = valor0a15 >= 0 && valor0a15 <= 9 ? valor0a15 : "E";
    const activos = MAPA_7SEG[clave] || [];
    const segs = ["a", "b", "c", "d", "e", "f", "g"]
      .map((s) => `<span class="seg seg-${s} ${activos.includes(s) ? "on" : ""}"></span>`)
      .join("");
    return `<div class="seven-seg" aria-label="Display 7 segmentos mostrando ${clave === "E" ? "Error BCD" : clave}">${segs}</div>`;
  }

  function sumarPuntos(cantidad, juegoClave, puntajeSesion) {
    estado.puntos += cantidad;
    if (juegoClave && typeof puntajeSesion === "number") {
      if (puntajeSesion > (estado.records[juegoClave] || 0)) {
        estado.records[juegoClave] = puntajeSesion;
      }
    }
    guardarEstado();
    if (window.SisteNume && window.SisteNume.actualizarBarraSuperior) {
      window.SisteNume.actualizarBarraSuperior();
    }
  }

  function aleatorioEntre(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function barajar(arr) {
    const copia = arr.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copia[i];
      copia[i] = copia[j];
      copia[j] = tmp;
    }
    return copia;
  }

  window.SisteNume = {
    estado,
    CONFIG_NIVEL,
    guardarEstado,
    aBinario,
    aOctal,
    aHex,
    aBCD,
    agruparBits,
    complementoA1,
    complementoA2,
    calcularAcarreosSumaBin,
    restarPorComplemento,
    ieee754DesdeFloat,
    ieee754AFloat,
    ieee754ExactoDecimal,
    ieee754ErrorConversion,
    ieee754Descomponer,
    ieee754ParsearDecimal,
    ieee754ParsearBinario,
    ieee754ParsearHex,
    ieee754PasoExponente,
    ieee754PasoMantisa,
    validarYConvertir,
    explicarPesosBinarios,
    explicarAgrupacionOctal,
    explicarAgrupacionHex,
    explicarBCD,
    render7Segmentos,
    sumarPuntos,
    aleatorioEntre,
    barajar
  };
})();
