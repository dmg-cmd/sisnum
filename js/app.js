/* ==========================================================================
   js/app.js — Controlador de navegación, temas, ayudas visuales y arranque
   ========================================================================== */
(function () {
  "use strict";

  const SN = window.SisteNume;
  const CICLO_AYUDAS = ["completo", "parcial", "experto"];
  const LABELS_AYUDAS = {
    completo: "Completo",
    parcial: "Parcial",
    experto: "Experto"
  };

  function aplicarTema() {
    document.documentElement.setAttribute("data-theme", SN.estado.tema || "dark");
  }

  function aplicarModoPizarron(activo, intentarFullscreen) {
    const html = document.documentElement;
    const btn = document.getElementById("btn-pizarron");
    if (activo) {
      html.setAttribute("data-pizarron", "true");
      if (btn) {
        btn.classList.add("activo");
        btn.textContent = "✕ Salir Pizarrón";
      }
      if (intentarFullscreen && html.requestFullscreen && !document.fullscreenElement) {
        html.requestFullscreen().catch(() => {});
      }
    } else {
      html.removeAttribute("data-pizarron");
      if (btn) {
        btn.classList.remove("activo");
        btn.textContent = "🖥 Pizarrón";
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  function actualizarBarraSuperior() {
    const badgeNivel = document.getElementById("badge-nivel");
    const badgePuntos = document.getElementById("badge-puntos");
    const lblAyudas = document.getElementById("lbl-ayudas");

    if (badgeNivel) {
      if (SN.estado.diagnosticoCompleto) {
        const cfg = SN.CONFIG_NIVEL[SN.estado.nivelAsignado] || SN.CONFIG_NIVEL.inicial;
        badgeNivel.textContent = `Nivel: ${cfg.etiqueta}`;
      } else {
        badgeNivel.textContent = "Nivel: Sin evaluar";
      }
    }
    if (badgePuntos) badgePuntos.textContent = `★ ${SN.estado.puntos || 0}`;
    if (lblAyudas) lblAyudas.textContent = LABELS_AYUDAS[SN.estado.ayudas] || "Completo";
  }

  function navegar(vista) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));

    const sec = document.getElementById(`view-${vista}`);
    const nav = document.getElementById(`nav-${vista}`);
    if (sec) sec.classList.add("active");
    if (nav) nav.classList.add("active");

    if (vista !== "aula" && SN.Aula) {
      SN.Aula.detenerPolling();
    }
    if (vista !== "ieee754" && SN.IEEE754 && SN.IEEE754.salirProyeccion) {
      SN.IEEE754.salirProyeccion();
    }

    if (vista === "inicio") {
      SN.Diagnostico.renderInicio();
    } else if (vista === "laboratorio") {
      SN.Laboratorio.sincronizarBitsConNivel();
      SN.Laboratorio.renderLaboratorio();
    } else if (vista === "ieee754" && SN.IEEE754) {
      SN.IEEE754.renderIEEE754();
    } else if (vista === "juegos") {
      SN.Juegos.volverAlMenuJuegos();
    } else if (vista === "aula" && SN.Aula) {
      SN.Aula.abrirVistaAula();
    } else if (vista === "teoria") {
      SN.Teoria.renderGuiaCompleta();
    }
  }

  function init() {
    aplicarTema();
    actualizarBarraSuperior();

    // Navegación principal
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => navegar(btn.dataset.view));
    });

    // Cambio de tema
    document.getElementById("btn-tema").addEventListener("click", () => {
      SN.estado.tema = SN.estado.tema === "dark" ? "light" : "dark";
      SN.guardarEstado();
      aplicarTema();
    });

    // Modo Pizarrón / Proyector para el aula
    const btnPizarron = document.getElementById("btn-pizarron");
    if (btnPizarron) {
      btnPizarron.addEventListener("click", () => {
        const actualmenteActivo = document.documentElement.getAttribute("data-pizarron") === "true";
        aplicarModoPizarron(!actualmenteActivo, true);
      });
    }

    // Permitir activar Modo Pizarrón automáticamente vía parámetro URL (?pizarron=1)
    if (window.location.search.indexOf("pizarron=1") !== -1) {
      aplicarModoPizarron(true, false);
    }

    // Selector global de ayudas visuales (andamiaje)
    document.getElementById("btn-ayudas-global").addEventListener("click", () => {
      const actual = CICLO_AYUDAS.indexOf(SN.estado.ayudas);
      SN.estado.ayudas = CICLO_AYUDAS[(actual + 1) % CICLO_AYUDAS.length];
      SN.guardarEstado();
      actualizarBarraSuperior();
      // Refrescar vista activa para aplicar cambio de pesos en tiempo real
      if (document.getElementById("view-laboratorio").classList.contains("active")) {
        SN.Laboratorio.renderLaboratorio();
      }
      if (document.getElementById("view-ieee754").classList.contains("active") && SN.IEEE754) {
        SN.IEEE754.renderIEEE754();
      }
      SN.Juegos.rerenderSiActivo();
    });

    // Modal de micro-teoría
    document.getElementById("modal-cerrar").addEventListener("click", SN.Teoria.cerrarModal);
    document.getElementById("modal-aceptar").addEventListener("click", SN.Teoria.cerrarModal);
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") SN.Teoria.cerrarModal();
    });

    // Botón del pie para rehacer diagnóstico
    document.getElementById("btn-rehacer-diagnostico").addEventListener("click", () => {
      SN.estado.diagnosticoCompleto = false;
      SN.guardarEstado();
      actualizarBarraSuperior();
      navegar("inicio");
    });

    SN.Laboratorio.inicializarEventosLab();
    SN.Juegos.inicializarEventosJuegos();

    // Si es un alumno conectándose desde otro dispositivo en la Wi-Fi (QR), modo alumno puro directo
    if (SN.Aula && SN.Aula.esClienteRemotoLan()) {
      document.documentElement.setAttribute("data-cliente-alumno", "true");
      navegar("aula");
    } else {
      navegar("inicio");
    }
  }

  SN.navegar = navegar;
  SN.actualizarBarraSuperior = actualizarBarraSuperior;

  document.addEventListener("DOMContentLoaded", init);
})();
