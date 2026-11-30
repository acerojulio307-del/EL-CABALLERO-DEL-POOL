/* ============================================================================
   EL CABALLERO DEL POOL (Gentleman Pool Bar) · @gentlmanpool.pzo
   LÓGICA PRINCIPAL DE CATÁLOGO, CARRITO WHATSAPP Y MAPA SVG EN VIVO (app.js)
   ============================================================================ */

(function () {
  "use strict";

  const State = {
    config: null,
    productos: [],
    mesas: [],
    reservas: [],
    categoriaActiva: "todos",
    modoFiltroMenu: "all", // 'all' | 'delivery' | 'local'
    busquedaMenu: "",
    zonaActiva: "pool", // 'pool' | 'comida'
    paginaActiva: "inicio", // 'inicio' | 'pool' | 'comida' | 'menu'
    fechaReserva: Utils.getHoyISO(),
    horaLlegada: Utils.getHoraActualBloque(15, 23), // Bloque actual en tiempo real
    duracionPoolHoras: 2,
    mesaSeleccionadaCodigo: null,
    carrito: [],
    modalidadEntrega: "delivery", // 'delivery' | 'retiro'
    miReservaActivaId: localStorage.getItem("caballero_mi_reserva_activa_id") || null,
    miReservaUltimoEstado: localStorage.getItem("caballero_mi_reserva_ultimo_estado") || null
  };

  // ==========================================================================
  // 1. INICIALIZACIÓN Y SUSCRIPCIÓN EN TIEMPO REAL
  // ==========================================================================
  document.addEventListener("DOMContentLoaded", async () => {
    cargarCarritoLocal();
    inicializarControlesFechaHora();
    bindEventosUI();

    const conexion = await window.CaballeroDB.init();
    actualizarEtiquetaConexion(conexion);

    await recargarTodoElSistema();
    irAPagina("inicio", false);
    actualizarUINotificacionesCliente();
    await verificarEstadoMiReserva(false);
    actualizarPillReservaPendiente();

    // Suscripción a cambios en tiempo real (Supabase Realtime + Multi-Tab Broadcast)
    window.CaballeroDB.onRealtimeChange(async (evento) => {
      await manejarActualizacionTiempoReal(evento);
    });

    // Sincronización periódica cada 6 segundos para reflejar mesas ocupadas/aceptadas al instante en cualquier dispositivo
    setInterval(async () => {
      await window.CaballeroDB.limpiarReservasVencidas();
      State.reservas = await window.CaballeroDB.obtenerReservas({
        fecha: State.fechaReserva,
        soloActivas: true
      });
      verificarSiMesaSeleccionadaFueOcupada(false);
      renderMapaSVG();
      actualizarPanelReservaLateral();
      await verificarEstadoMiReserva(true);
    }, 6000);
  });

  function actualizarEtiquetaConexion(conexion) {
    const label = document.getElementById("ui-realtime-status-label");
    if (!label) return;
    if (conexion.modo === "supabase") {
      label.textContent = "Supabase Realtime Conectado";
    } else {
      label.textContent = "Tiempo Real Sincronizado";
    }
  }

  async function recargarTodoElSistema() {
    const [config, productos, mesas, reservas] = await Promise.all([
      window.CaballeroDB.obtenerConfiguracion(),
      window.CaballeroDB.obtenerProductos(),
      window.CaballeroDB.obtenerMesas(),
      window.CaballeroDB.obtenerReservas({ fecha: State.fechaReserva, soloActivas: true })
    ]);

    State.config = config;
    State.productos = productos;
    State.mesas = mesas;
    State.reservas = reservas;

    renderConfiguracionLocal();
    renderCategoriasChips();
    renderCatalogoProductos();
    renderMapaSVG();
    actualizarPanelReservaLateral();
    renderCarritoUI();
  }

  async function manejarActualizacionTiempoReal(info) {
    const tabla = info?.tabla || "all";

    if (tabla === "configuracion_local" || tabla === "all") {
      State.config = await window.CaballeroDB.obtenerConfiguracion();
      renderConfiguracionLocal();
    }

    if (tabla === "productos_menu" || tabla === "all") {
      State.productos = await window.CaballeroDB.obtenerProductos();
      renderCatalogoProductos();
    }

    if (tabla === "mesas" || tabla === "reservas" || tabla === "all") {
      State.mesas = await window.CaballeroDB.obtenerMesas();
      State.reservas = await window.CaballeroDB.obtenerReservas({
        fecha: State.fechaReserva,
        soloActivas: true
      });
      verificarSiMesaSeleccionadaFueOcupada(true);
      renderMapaSVG();
      actualizarPanelReservaLateral();
      await verificarEstadoMiReserva(true);
    }
  }

  // Si un segundo cliente tenía seleccionada una mesa y otro usuario la reservó primero:
  function verificarSiMesaSeleccionadaFueOcupada(mostrarAlerta) {
    if (!State.mesaSeleccionadaCodigo) return;
    const mesa = State.mesas.find((m) => m.codigo === State.mesaSeleccionadaCodigo);
    if (!mesa) return;

    const estadoMesa = evaluarDisponibilidadMesa(mesa);
    if (!estadoMesa.disponible) {
      State.mesaSeleccionadaCodigo = null;
      if (mostrarAlerta) {
        mostrarToast("¡Lo sentimos! Esta mesa acaba de ser reservada para ese horario", "error");
      }
    }
  }

  // ==========================================================================
  // 2. RENDERIZADO DE INFORMACIÓN DEL LOCAL Y CONFIGURACIÓN
  // ==========================================================================
  function renderConfiguracionLocal() {
    const c = State.config || window.CONFIG;
    const tarifaPool = Number(c.tarifa_pool_usd || 6.99);
    const tarifaRef = Number(c.tarifa_pool_referencia_usd || 7.00);
    const duracionComida = Number(c.duracion_comida_horas || 2);

    setText("ui-aviso-lunes", `★ ${c.aviso_lunes_texto || CONFIG.AVISO_LUNES_TEXTO}`);
    setText("ui-ubicacion-top", c.ubicacion || CONFIG.UBICACION);
    setText("ui-instagram-top", c.instagram || CONFIG.INSTAGRAM);
    setText("ui-horario-top", c.horario_texto || CONFIG.HORARIO_TEXTO);
    setText("ui-nav-pool-rate", Utils.formatUSD(tarifaPool));

    setText("ui-hero-ubicacion", c.ubicacion || CONFIG.UBICACION);
    setText("ui-hero-horario", c.horario_texto || CONFIG.HORARIO_TEXTO);
    setText("ui-hero-pool-price", Utils.formatUSD(tarifaPool));
    setText("ui-hero-pool-ref", `(Ref. ${Utils.formatUSD(tarifaRef)})`);
    setText("ui-hero-monday-box", c.aviso_lunes_texto || CONFIG.AVISO_LUNES_TEXTO);
    setText("ui-hero-tax-notice", c.aviso_iva_texto || CONFIG.AVISO_IVA_TEXTO);

    setText("ui-comida-horas-fijas", String(duracionComida));
    setText("ui-menu-iva-notice", c.aviso_iva_texto || CONFIG.AVISO_IVA_TEXTO);

    setText("ui-footer-welcome", c.slogan || CONFIG.BIENVENIDA_TEXTO);
    setText("ui-footer-iva", `✔ ${c.aviso_iva_texto || CONFIG.AVISO_IVA_TEXTO}`);
    setText("ui-footer-ubicacion", c.ubicacion || CONFIG.UBICACION);
    setText("ui-footer-instagram", c.instagram || CONFIG.INSTAGRAM);
    setText("ui-footer-whatsapp", `+${c.whatsapp || CONFIG.WHATSAPP}`);
    setText("ui-footer-horario", c.horario_texto || CONFIG.HORARIO_TEXTO);
    setText("ui-footer-lunes", `★ ${c.aviso_lunes_texto || CONFIG.AVISO_LUNES_TEXTO}`);
    setText("ui-footer-pool-rate", Utils.formatUSD(tarifaPool));
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // ==========================================================================
  // 3. CONTROLES DE FECHA, HORA EXACTA DE LLEGADA Y DURACIÓN AUTOMÁTICA
  // ==========================================================================
  function inicializarControlesFechaHora() {
    const inputFecha = document.getElementById("reserva-fecha");
    const selectHora = document.getElementById("reserva-hora-llegada");
    const hoy = Utils.getHoyISO();

    if (inputFecha) {
      inputFecha.min = hoy;
      inputFecha.value = State.fechaReserva;
    }

    if (selectHora) {
      const bloques = Utils.getBloquesHoraLlegada(15, 23); // 3:00 PM a 11:00 PM
      selectHora.innerHTML = bloques
        .map(
          (b) =>
            `<option value="${b.valor}" ${b.valor === State.horaLlegada ? "selected" : ""}>Llegada exacta: ${b.etiqueta}</option>`
        )
        .join("");
    }
  }

  function obtenerDuracionActivaParaTipo(tipoMesa) {
    const c = State.config || window.CONFIG;
    if (tipoMesa === "comida") {
      return Number(c.duracion_comida_horas || 2); // 2 horas fijas automáticas
    }
    return Number(State.duracionPoolHoras || 2);
  }

  function evaluarDisponibilidadMesa(mesa) {
    const duracion = obtenerDuracionActivaParaTipo(mesa.tipo);
    const rangoConsulta = Utils.calcularRangoReserva(
      State.fechaReserva,
      State.horaLlegada,
      duracion
    );
    const ahora = new Date();

    const reservaConflicto = State.reservas.find(
      (r) =>
        r.mesa_codigo === mesa.codigo &&
        Utils.reservaSolapaConRango(r, rangoConsulta.inicioDate, rangoConsulta.finDate, ahora)
    );

    if (reservaConflicto) {
      const finDate = new Date(reservaConflicto.fin_ts);
      const finH = String(finDate.getHours()).padStart(2, "0");
      const finM = String(finDate.getMinutes()).padStart(2, "0");
      return {
        disponible: false,
        reserva: reservaConflicto,
        horaLiberacion12: Utils.formatHora12(`${finH}:${finM}`)
      };
    }

    return {
      disponible: true,
      reserva: null,
      horaLiberacion12: rangoConsulta.horaFin12
    };
  }

  // ==========================================================================
  // 4. PLANO VISUAL INTERACTIVO EN SVG (MESAS DE POOL Y MESAS DE COMIDA)
  // ==========================================================================
  function renderMapaSVG() {
    const wrapper = document.getElementById("svg-floor-wrapper");
    const stageTitle = document.getElementById("ui-stage-title");
    const previewRango = document.getElementById("ui-rango-calculado-preview");
    if (!wrapper) return;

    const duracionActual = obtenerDuracionActivaParaTipo(State.zonaActiva);
    const rango = Utils.calcularRangoReserva(State.fechaReserva, State.horaLlegada, duracionActual);

    if (previewRango) {
      previewRango.textContent = `Bloqueo en rojo: ${rango.horaInicio12} hasta ${rango.horaFin12} (${duracionActual}h) · Vuelve a verde a las ${rango.horaFin12}`;
    }

    if (State.zonaActiva === "pool") {
      if (stageTitle) stageTitle.textContent = "🎱 Arena de Billar · Mesas de Pool Profesionales (P1 - P6)";
      wrapper.innerHTML = construirSVGZonaPool();
    } else {
      if (stageTitle) stageTitle.textContent = "🍽️ Salón Gastronómico & Lounge · Mesas de Comida (M1 - M8)";
      wrapper.innerHTML = construirSVGZonaComida();
    }

    // Vincular clic a cada mesa del SVG
    wrapper.querySelectorAll(".svg-table-group").forEach((grupo) => {
      grupo.addEventListener("click", () => {
        const codigo = grupo.getAttribute("data-codigo");
        const disponible = grupo.getAttribute("data-disponible") === "true";
        const liberarA = grupo.getAttribute("data-liberacion") || "";

        if (!disponible) {
          mostrarToast(
            `La mesa ${codigo} está reservada/ocupada en ese horario (Se libera a las ${liberarA}).`,
            "error"
          );
          return;
        }

        State.mesaSeleccionadaCodigo = codigo;
        renderMapaSVG();
        actualizarPanelReservaLateral();
      });
    });

    // Renderizar también la grilla táctil más grande exclusivamente para celulares
    renderMesasMovilGrande();
  }

  function renderMesasMovilGrande() {
    const mobileGrid = document.getElementById("mobile-tables-grid");
    if (!mobileGrid) return;

    const lista = State.mesas.filter((m) => m.tipo === State.zonaActiva);
    mobileGrid.innerHTML = lista
      .map((mesa) => {
        const info = evaluarDisponibilidadMesa(mesa);
        const esSeleccionada = State.mesaSeleccionadaCodigo === mesa.codigo;
        const icono = mesa.tipo === "pool" ? "🎱" : "🍽️";
        const statusTxt = esSeleccionada
          ? "✓ SELECCIONADA"
          : info.disponible
            ? "DISPONIBLE"
            : `OCUPADA · ${info.horaLiberacion12}`;

        return `
          <button type="button"
                  class="mobile-table-card ${info.disponible ? "disponible" : "ocupada"} ${esSeleccionada ? "seleccionada" : ""}"
                  data-mobile-codigo="${mesa.codigo}"
                  data-mobile-disponible="${info.disponible}"
                  data-mobile-liberacion="${info.horaLiberacion12}">
            <span class="mobile-table-icon">${icono}</span>
            <span class="mobile-table-code">${escapeHTML(mesa.codigo)}</span>
            <span class="mobile-table-cap">👥 ${mesa.capacidad} ${mesa.tipo === "pool" ? "JUG." : "PERS."}</span>
            <span class="mobile-table-status">${statusTxt}</span>
          </button>
        `;
      })
      .join("");

    mobileGrid.querySelectorAll("[data-mobile-codigo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codigo = btn.getAttribute("data-mobile-codigo");
        const disponible = btn.getAttribute("data-mobile-disponible") === "true";
        const liberarA = btn.getAttribute("data-mobile-liberacion") || "";

        if (!disponible) {
          mostrarToast(
            `La mesa ${codigo} está reservada/ocupada en ese horario (Se libera a las ${liberarA}).`,
            "error"
          );
          return;
        }

        State.mesaSeleccionadaCodigo = codigo;
        renderMapaSVG();
        actualizarPanelReservaLateral();
        document.getElementById("booking-active-details")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  }

  // Navegación por páginas independientes: Inicio | Mesas de Pool | Mesas de Comida | Menú & Delivery
  function irAPagina(pagina, hacerScroll = true) {
    State.paginaActiva = pagina;

    const secInicio = document.getElementById("inicio");
    const secReservas = document.getElementById("reservas");
    const secMenu = document.getElementById("menu");

    if (secInicio) secInicio.style.display = pagina === "inicio" ? "block" : "none";
    if (secReservas) secReservas.style.display = pagina === "pool" || pagina === "comida" ? "block" : "none";
    if (secMenu) secMenu.style.display = pagina === "menu" ? "block" : "none";

    document.querySelectorAll("[data-go-page]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-go-page") === pagina);
    });

    if (pagina === "pool" || pagina === "comida") {
      State.zonaActiva = pagina;
      State.mesaSeleccionadaCodigo = null;

      document.querySelectorAll(".zone-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-zona") === pagina);
      });

      const fieldPool = document.getElementById("field-duracion-pool");
      const fieldComida = document.getElementById("field-duracion-comida");
      if (pagina === "pool") {
        if (fieldPool) fieldPool.style.display = "flex";
        if (fieldComida) fieldComida.style.display = "none";
        setText("ui-reservas-page-tag", "RESERVAS EN VIVO · ARENA DE POOL");
        setText("ui-reservas-page-title", "🎱 Reserva tu Mesa de Pool");
        setText("ui-reservas-page-desc", "Selecciona tu mesa de billar (P1 - P6) en tiempo real. Para reservar mesas de Pool se requiere abonar el 50%.");
      } else {
        if (fieldPool) fieldPool.style.display = "none";
        if (fieldComida) fieldComida.style.display = "flex";
        setText("ui-reservas-page-tag", "RESERVAS EN VIVO · SALÓN GASTRONÓMICO");
        setText("ui-reservas-page-title", "🍽️ Reserva tu Mesa de Comida");
        setText("ui-reservas-page-desc", "Selecciona tu mesa del salón (M1 - M8) para comer y disfrutar. Duración fija de 2 horas sin abono previo.");
      }

      renderMapaSVG();
      actualizarPanelReservaLateral();
    }

    if (hacerScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // --------------------------------------------------------------------------
  // 4.1 Generador SVG: Zona de Mesas de Pool (P1 a P6) con 6 troneras y paño
  // --------------------------------------------------------------------------
  function construirSVGZonaPool() {
    const mesasPool = State.mesas.filter((m) => m.tipo === "pool");
    const posicionesDefault = [
      { x: 175, y: 165 },
      { x: 460, y: 165 },
      { x: 745, y: 165 },
      { x: 175, y: 385 },
      { x: 460, y: 385 },
      { x: 745, y: 385 }
    ];

    const mesasSVG = mesasPool
      .map((mesa, idx) => {
        const pos = posicionesDefault[idx] || { x: mesa.pos_x || 200, y: mesa.pos_y || 200 };
        const info = evaluarDisponibilidadMesa(mesa);
        const esSeleccionada = State.mesaSeleccionadaCodigo === mesa.codigo;
        return dibujarMesaPoolSVG(mesa, pos.x, pos.y, info, esSeleccionada);
      })
      .join("");

    return `
      <svg class="floor-svg" viewBox="0 0 920 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano interactivo de Mesas de Pool">
        <defs>
          <radialGradient id="clothGreen" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#22C55E" />
            <stop offset="100%" stop-color="#15803D" />
          </radialGradient>
          <radialGradient id="clothRed" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#EF4444" />
            <stop offset="100%" stop-color="#991B1B" />
          </radialGradient>
          <pattern id="gridPool" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212,175,55,0.06)" stroke-width="1"/>
          </pattern>
        </defs>

        <!-- Fondo arquitectónico de la Arena de Pool -->
        <rect width="920" height="520" fill="#080808" />
        <rect width="920" height="520" fill="url(#gridPool)" />
        <rect x="16" y="16" width="888" height="488" rx="18" fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1.5" />

        <!-- Barra de Coctelería y Rack de Tacos (Referencia Superior) -->
        <g transform="translate(230, 26)">
          <rect x="0" y="0" width="460" height="36" rx="10" fill="#141414" stroke="#D4AF37" stroke-width="1.2" />
          <text x="230" y="23" text-anchor="middle" fill="#F5C542" font-size="11.5" font-weight="700" font-family="Cinzel, serif" letter-spacing="2">
            ★ BARRA DE COCTELERÍA &amp; RACK DE TACOS ★
          </text>
        </g>

        <!-- Pasillo Central Decorativo -->
        <line x1="60" y1="275" x2="860" y2="275" stroke="rgba(212,175,55,0.16)" stroke-dasharray="6 6" stroke-width="1.2" />
        <text x="460" y="270" text-anchor="middle" fill="rgba(212,175,55,0.45)" font-size="10" font-weight="700" letter-spacing="2">
          PASILLO CENTRAL · ARENA EL CABALLERO
        </text>

        <!-- Mesas de Pool P1..P6 -->
        ${mesasSVG}
      </svg>
    `;
  }

  function dibujarMesaPoolSVG(mesa, cx, cy, info, esSeleccionada) {
    const w = 216;
    const h = 124;
    const x = cx - w / 2;
    const y = cy - h / 2;

    const clothFill = info.disponible ? "url(#clothGreen)" : "url(#clothRed)";
    const statusColor = info.disponible ? "#22C55E" : "#EF4444";
    const borderStroke = esSeleccionada ? "#F5C542" : info.disponible ? "#D4AF37" : "#EF4444";
    const borderWidth = esSeleccionada ? "3.5" : "1.8";
    const statusLabel = info.disponible
      ? "DISPONIBLE"
      : `OCUPADA · LIBRE ${info.horaLiberacion12}`;

    const claseGrupo = [
      "svg-table-group",
      info.disponible ? "disponible" : "ocupada",
      esSeleccionada ? "seleccionada" : ""
    ].join(" ");

    return `
      <g class="${claseGrupo}"
         data-codigo="${mesa.codigo}"
         data-disponible="${info.disponible}"
         data-liberacion="${info.horaLiberacion12}"
         transform="translate(${x}, ${y})">

        <!-- Sombra exterior -->
        <rect x="-4" y="-4" width="${w + 8}" height="${h + 8}" rx="18" fill="rgba(0,0,0,0.65)" />

        <!-- Marco exterior de madera noble y esquineros dorados -->
        <rect x="0" y="0" width="${w}" height="${h}" rx="15" fill="#1C1613" stroke="${borderStroke}" stroke-width="${borderWidth}" />

        <!-- Paño de billar iluminado (Verde = Disponible, Rojo = Ocupada) -->
        <rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="7" fill="${clothFill}" stroke="rgba(0,0,0,0.45)" stroke-width="2" />

        <!-- Línea de salida (Head String) y punto de rack -->
        <line x1="62" y1="16" x2="62" y2="${h - 16}" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="62" cy="${h / 2}" r="4.2" fill="#FFFFFF" opacity="0.88" />

        <!-- Triángulo de bolas estilizado en el lado derecho -->
        <circle cx="${w - 64}" cy="${h / 2}" r="4.2" fill="#0A0A0A" stroke="#F5C542" stroke-width="1.2" />
        <circle cx="${w - 55}" cy="${h / 2 - 5}" r="3.8" fill="#F5C542" opacity="0.85" />
        <circle cx="${w - 55}" cy="${h / 2 + 5}" r="3.8" fill="#FFFFFF" opacity="0.85" />

        <!-- 6 Troneras reglamentarias (4 esquinas + 2 laterales) -->
        <circle cx="16" cy="16" r="7.5" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />
        <circle cx="${w / 2}" cy="13" r="7" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />
        <circle cx="${w - 16}" cy="16" r="7.5" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />
        <circle cx="16" cy="${h - 16}" r="7.5" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />
        <circle cx="${w / 2}" cy="${h - 13}" r="7" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />
        <circle cx="${w - 16}" cy="${h - 16}" r="7.5" fill="#070707" stroke="#D4AF37" stroke-width="1.3" />

        <!-- Diamantes dorados en las bandas -->
        <circle cx="${w * 0.28}" cy="7" r="1.6" fill="#F5C542" />
        <circle cx="${w * 0.72}" cy="7" r="1.6" fill="#F5C542" />
        <circle cx="${w * 0.28}" cy="${h - 7}" r="1.6" fill="#F5C542" />
        <circle cx="${w * 0.72}" cy="${h - 7}" r="1.6" fill="#F5C542" />

        <!-- Placa central con código de mesa (P1..P6) -->
        <rect x="${w / 2 - 36}" y="${h / 2 - 19}" width="72" height="38" rx="9" fill="rgba(10,10,10,0.82)" stroke="${esSeleccionada ? "#F5C542" : "rgba(255,255,255,0.35)"}" stroke-width="1.4" />
        <text x="${w / 2}" y="${h / 2 + 1}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="Cinzel, serif">
          ${mesa.codigo}
        </text>
        <text x="${w / 2}" y="${h / 2 + 13}" text-anchor="middle" fill="#F5C542" font-size="8.5" font-weight="700">
          ${mesa.capacidad} JUG.
        </text>

        <!-- Etiqueta inferior de estado (Verde / Rojo) -->
        <rect x="${w / 2 - 74}" y="${h + 8}" width="148" height="22" rx="11" fill="#121212" stroke="${statusColor}" stroke-width="1.3" />
        <circle cx="${w / 2 - 60}" cy="${h + 19}" r="4" fill="${statusColor}" />
        <text x="${w / 2 + 5}" y="${h + 22.5}" text-anchor="middle" fill="#FFFFFF" font-size="9.2" font-weight="800">
          ${statusLabel}
        </text>
      </g>
    `;
  }

  // --------------------------------------------------------------------------
  // 4.2 Generador SVG: Zona de Mesas de Comida (M1 a M8) con sillas alrededor
  // --------------------------------------------------------------------------
  function construirSVGZonaComida() {
    const mesasComida = State.mesas.filter((m) => m.tipo === "comida");
    const posicionesDefault = [
      { x: 135, y: 140 }, // M1 Redonda
      { x: 350, y: 140 }, // M2 Redonda
      { x: 570, y: 140 }, // M3 Redonda
      { x: 785, y: 140 }, // M4 Redonda
      { x: 185, y: 315 }, // M5 Rectangular 6p
      { x: 460, y: 315 }, // M6 Rectangular 6p
      { x: 735, y: 315 }, // M7 Rectangular 6p
      { x: 460, y: 455 }  // M8 Imperial 8p
    ];

    const mesasSVG = mesasComida
      .map((mesa, idx) => {
        const pos = posicionesDefault[idx] || { x: mesa.pos_x || 200, y: mesa.pos_y || 200 };
        const info = evaluarDisponibilidadMesa(mesa);
        const esSeleccionada = State.mesaSeleccionadaCodigo === mesa.codigo;
        if (mesa.forma === "redonda") {
          return dibujarMesaComidaRedondaSVG(mesa, pos.x, pos.y, info, esSeleccionada);
        }
        return dibujarMesaComidaRectangularSVG(mesa, pos.x, pos.y, info, esSeleccionada);
      })
      .join("");

    return `
      <svg class="floor-svg" viewBox="0 0 920 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano interactivo de Mesas de Comida">
        <defs>
          <pattern id="gridFood" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212,175,55,0.06)" stroke-width="1"/>
          </pattern>
        </defs>

        <rect width="920" height="540" fill="#080808" />
        <rect width="920" height="540" fill="url(#gridFood)" />
        <rect x="16" y="16" width="888" height="508" rx="18" fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1.5" />

        <!-- Barra Gastronómica & Cocina (Referencia Superior) -->
        <g transform="translate(210, 24)">
          <rect x="0" y="0" width="500" height="34" rx="10" fill="#141414" stroke="#D4AF37" stroke-width="1.2" />
          <text x="250" y="21" text-anchor="middle" fill="#F5C542" font-size="11" font-weight="700" font-family="Cinzel, serif" letter-spacing="2">
            ★ BARRA PRINCIPAL &amp; SALÓN GASTRONÓMICO (2 HORAS FIJAS) ★
          </text>
        </g>

        <!-- Mesas de Comida M1..M8 -->
        ${mesasSVG}
      </svg>
    `;
  }

  function dibujarMesaComidaRedondaSVG(mesa, cx, cy, info, esSeleccionada) {
    const colorPrincipal = info.disponible ? "#22C55E" : "#EF4444";
    const fillMesa = info.disponible ? "#11301C" : "#3B1212";
    const strokeMesa = esSeleccionada ? "#F5C542" : colorPrincipal;
    const chairColor = info.disponible ? "#1F2937" : "#2D1616";
    const statusText = info.disponible ? "DISPONIBLE (2H)" : `OCUPADA · ${info.horaLiberacion12}`;

    const claseGrupo = [
      "svg-table-group",
      info.disponible ? "disponible" : "ocupada",
      esSeleccionada ? "seleccionada" : ""
    ].join(" ");

    return `
      <g class="${claseGrupo}"
         data-codigo="${mesa.codigo}"
         data-disponible="${info.disponible}"
         data-liberacion="${info.horaLiberacion12}"
         transform="translate(${cx}, ${cy})">

        <!-- 4 Sillas alrededor de la mesa redonda -->
        <!-- Silla Superior -->
        <rect x="-18" y="-62" width="36" height="14" rx="6" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.4" />
        <!-- Silla Inferior -->
        <rect x="-18" y="48" width="36" height="14" rx="6" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.4" />
        <!-- Silla Izquierda -->
        <rect x="-62" y="-18" width="14" height="36" rx="6" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.4" />
        <!-- Silla Derecha -->
        <rect x="48" y="-18" width="14" height="36" rx="6" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.4" />

        <!-- Superficie circular de la mesa -->
        <circle cx="0" cy="0" r="44" fill="${fillMesa}" stroke="${strokeMesa}" stroke-width="${esSeleccionada ? 3.5 : 2.2}" />
        <circle cx="0" cy="0" r="36" fill="none" stroke="rgba(212,175,55,0.3)" stroke-width="1" stroke-dasharray="4 3" />

        <!-- Código M1..M4 y Capacidad -->
        <text x="0" y="-2" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="Cinzel, serif">
          ${mesa.codigo}
        </text>
        <text x="0" y="14" text-anchor="middle" fill="#F5C542" font-size="9.5" font-weight="700">
          👥 ${mesa.capacidad} PERS.
        </text>

        <!-- Badge de Estado -->
        <rect x="-64" y="68" width="128" height="20" rx="10" fill="#121212" stroke="${colorPrincipal}" stroke-width="1.2" />
        <circle cx="-51" cy="78" r="3.6" fill="${colorPrincipal}" />
        <text x="5" y="81.5" text-anchor="middle" fill="#FFFFFF" font-size="8.6" font-weight="800">
          ${statusText}
        </text>
      </g>
    `;
  }

  function dibujarMesaComidaRectangularSVG(mesa, cx, cy, info, esSeleccionada) {
    const esImperial = mesa.capacidad >= 8;
    const w = esImperial ? 230 : 176;
    const h = 76;
    const colorPrincipal = info.disponible ? "#22C55E" : "#EF4444";
    const fillMesa = info.disponible ? "#11301C" : "#3B1212";
    const strokeMesa = esSeleccionada ? "#F5C542" : colorPrincipal;
    const chairColor = info.disponible ? "#1F2937" : "#2D1616";
    const statusText = info.disponible ? "DISPONIBLE (2H)" : `OCUPADA · ${info.horaLiberacion12}`;

    const claseGrupo = [
      "svg-table-group",
      info.disponible ? "disponible" : "ocupada",
      esSeleccionada ? "seleccionada" : ""
    ].join(" ");

    // Posiciones de sillas superiores e inferiores
    const chairOffsetsX = esImperial ? [-72, -24, 24, 72] : [-52, 0, 52];
    const sillasTopBottom = chairOffsetsX
      .map(
        (ox) => `
          <rect x="${ox - 16}" y="${-h / 2 - 16}" width="32" height="11" rx="5" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.3" />
          <rect x="${ox - 16}" y="${h / 2 + 5}" width="32" height="11" rx="5" fill="${chairColor}" stroke="${strokeMesa}" stroke-width="1.3" />
        `
      )
      .join("");

    return `
      <g class="${claseGrupo}"
         data-codigo="${mesa.codigo}"
         data-disponible="${info.disponible}"
         data-liberacion="${info.horaLiberacion12}"
         transform="translate(${cx}, ${cy})">

        <!-- Sillas alrededor de la mesa rectangular -->
        ${sillasTopBottom}

        <!-- Superficie rectangular de la mesa -->
        <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${fillMesa}" stroke="${strokeMesa}" stroke-width="${esSeleccionada ? 3.5 : 2.2}" />
        <rect x="${-w / 2 + 8}" y="${-h / 2 + 8}" width="${w - 16}" height="${h - 16}" rx="9" fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1" />

        <!-- Código M5..M8 y Capacidad -->
        <text x="0" y="-3" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="Cinzel, serif">
          ${mesa.codigo} · ${mesa.nombre.replace(/Mesa |Booth /g, "")}
        </text>
        <text x="0" y="14" text-anchor="middle" fill="#F5C542" font-size="9.5" font-weight="700">
          👥 CAPACIDAD: ${mesa.capacidad} PERSONAS
        </text>

        <!-- Badge de Estado -->
        <rect x="-70" y="${h / 2 + 21}" width="140" height="20" rx="10" fill="#121212" stroke="${colorPrincipal}" stroke-width="1.2" />
        <circle cx="-56" cy="${h / 2 + 31}" r="3.6" fill="${colorPrincipal}" />
        <text x="5" y="${h / 2 + 34.5}" text-anchor="middle" fill="#FFFFFF" font-size="8.6" font-weight="800">
          ${statusText}
        </text>
      </g>
    `;
  }

  // ==========================================================================
  // 5. PANEL LATERAL DE RESERVA Y ENVÍO ATÓMICO
  // ==========================================================================
  function actualizarPanelReservaLateral() {
    const emptyPrompt = document.getElementById("booking-empty-prompt");
    const activeDetails = document.getElementById("booking-active-details");
    const poolPriceBox = document.getElementById("ui-pool-price-box");
    const btnWhatsAppPool = document.getElementById("btn-whatsapp-reserva-pool");

    const mesa = State.mesas.find((m) => m.codigo === State.mesaSeleccionadaCodigo);
    if (!mesa) {
      if (emptyPrompt) emptyPrompt.style.display = "block";
      if (activeDetails) activeDetails.style.display = "none";
      return;
    }

    if (emptyPrompt) emptyPrompt.style.display = "none";
    if (activeDetails) activeDetails.style.display = "block";

    const config = State.config || window.CONFIG;
    const duracion = obtenerDuracionActivaParaTipo(mesa.tipo);
    const rango = Utils.calcularRangoReserva(State.fechaReserva, State.horaLlegada, duracion);

    setText("ui-sel-table-zone", mesa.ubicacion_zona || (mesa.tipo === "pool" ? "Arena de Billar" : "Salón Gastronómico"));
    setText("ui-sel-table-name", mesa.nombre);
    setText("ui-sel-table-cap", `Capacidad recomendada: hasta ${mesa.capacidad} personas`);
    setText("ui-sel-table-code", mesa.codigo);

    setText("ui-resumen-fecha", State.fechaReserva);
    setText("ui-resumen-llegada", `${rango.horaInicio12} (Puntual)`);
    setText(
      "ui-resumen-duracion",
      mesa.tipo === "comida"
        ? `${duracion} Horas Fijas (${rango.horaInicio12} - ${rango.horaFin12})`
        : `${duracion} ${duracion === 1 ? "Hora" : "Horas"} de Pool (${rango.horaInicio12} - ${rango.horaFin12})`
    );
    setText("ui-resumen-salida", `${rango.horaFin12} (Pasa a verde automáticamente)`);

    if (mesa.tipo === "pool") {
      const tarifa = Number(config.tarifa_pool_usd || 6.99);
      const totalEstimado = duracion * tarifa;
      const abono50 = totalEstimado * 0.5;
      if (poolPriceBox) poolPriceBox.style.display = "block";
      setText("ui-resumen-monto-pool", `${Utils.formatUSD(totalEstimado)} (${duracion}h × ${Utils.formatUSD(tarifa)})`);
      setText("ui-resumen-abono-pool", `${Utils.formatUSD(abono50)} (50% requerido)`);
      if (btnWhatsAppPool) {
        btnWhatsAppPool.textContent = "💬 Confirmar / Consultar Reserva de Pool por WhatsApp";
      }
    } else {
      if (poolPriceBox) poolPriceBox.style.display = "none";
      if (btnWhatsAppPool) {
        btnWhatsAppPool.textContent = "💬 Consultar Reserva de Mesa por WhatsApp";
      }
    }
  }

  function registrarSeguimientoMiReserva(reserva) {
    if (!reserva || !reserva.id) return;
    State.miReservaActivaId = reserva.id;
    State.miReservaUltimoEstado = reserva.estado || "pendiente";
    State.miReservaData = reserva;
    localStorage.setItem("caballero_mi_reserva_activa_id", reserva.id);
    localStorage.setItem("caballero_mi_reserva_ultimo_estado", State.miReservaUltimoEstado);
    localStorage.setItem("caballero_mi_reserva_data", JSON.stringify(reserva));
    actualizarPillReservaPendiente();
  }

  function limpiarSeguimientoMiReserva() {
    State.miReservaActivaId = null;
    State.miReservaUltimoEstado = null;
    State.miReservaData = null;
    localStorage.removeItem("caballero_mi_reserva_activa_id");
    localStorage.removeItem("caballero_mi_reserva_ultimo_estado");
    localStorage.removeItem("caballero_mi_reserva_data");
    actualizarPillReservaPendiente();
  }

  function actualizarPillReservaPendiente() {
    const pill = document.getElementById("pill-reserva-pendiente");
    const txt = document.getElementById("pill-reserva-pendiente-texto");
    if (!pill) return;

    if (State.miReservaActivaId && State.miReservaUltimoEstado === "pendiente") {
      let data = State.miReservaData;
      if (!data) {
        try {
          data = JSON.parse(localStorage.getItem("caballero_mi_reserva_data") || "null");
        } catch (_) {}
      }
      const mesaCod = data?.mesa_codigo ? `Mesa ${data.mesa_codigo}` : "tu mesa";
      if (txt) txt.textContent = `Esperando confirmación (${mesaCod})...`;
      pill.style.display = "inline-flex";
    } else {
      pill.style.display = "none";
    }
  }

  function actualizarUINotificacionesCliente() {
    const btnBanner = document.getElementById("btn-activar-notif-cliente");
    const txtBanner = document.getElementById("texto-notif-cliente");
    const btnModal = document.getElementById("btn-activar-notif-modal");
    const notifBoxModal = document.getElementById("estado-reserva-notif-box");

    if (typeof Notification === "undefined") {
      if (btnBanner) btnBanner.style.display = "none";
      if (btnModal) btnModal.style.display = "none";
      return;
    }

    if (Notification.permission === "granted") {
      if (btnBanner) {
        btnBanner.textContent = "✅ Notificaciones Activas";
        btnBanner.style.borderColor = "#22C55E";
        btnBanner.style.color = "#86EFAC";
      }
      if (txtBanner) {
        txtBanner.innerHTML = "✅ <strong>Notificaciones activadas:</strong> te avisaremos en tu teléfono apenas el administrador acepte o rechace tu mesa.";
      }
      if (btnModal) {
        btnModal.textContent = "✅ Notificaciones activadas en este dispositivo";
        btnModal.disabled = true;
      }
    } else if (Notification.permission === "denied") {
      if (btnBanner) {
        btnBanner.textContent = "🔕 Bloqueadas en Navegador";
      }
      if (btnModal) {
        btnModal.textContent = "🔕 Habilítalas en Ajustes del navegador";
      }
    } else {
      if (btnBanner) btnBanner.textContent = "🔔 Activar Notificaciones";
      if (btnModal) {
        btnModal.textContent = "🔔 Activar Notificaciones en mi Teléfono";
        btnModal.disabled = false;
      }
    }

    if (notifBoxModal && State.miReservaUltimoEstado && State.miReservaUltimoEstado !== "pendiente") {
      notifBoxModal.style.display = "none";
    }
  }

  async function solicitarNotificacionesCliente(mostrarFeedback = true) {
    if (typeof Notification === "undefined") {
      if (mostrarFeedback) {
        mostrarToast("Tu navegador no soporta notificaciones nativas, pero verás la alerta en pantalla aquí.", "info");
      }
      return;
    }
    try {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
      actualizarUINotificacionesCliente();
      if (mostrarFeedback) {
        if (Notification.permission === "granted") {
          mostrarToast("✅ ¡Listo! Te notificaremos en tu teléfono cuando el administrador responda.", "success");
          enviarNotificacionTelefonoCliente(
            "🔔 Notificaciones Activas · El Caballero del Pool",
            "Te avisaremos por aquí apenas el administrador acepte o rechace tu mesa."
          );
        } else {
          mostrarToast("Puedes activar las notificaciones en cualquier momento desde la configuración de tu navegador.", "info");
        }
      }
    } catch (_) {}
  }

  function enviarNotificacionTelefonoCliente(titulo, cuerpo) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      const n = new Notification(titulo, {
        body: cuerpo,
        tag: "caballero-cliente-reserva-" + Date.now()
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch (_) {}
  }

  function mostrarModalEstadoReserva(reserva) {
    const modal = document.getElementById("modal-estado-reserva");
    const iconoEl = document.getElementById("estado-reserva-icono");
    const tagEl = document.getElementById("estado-reserva-tag");
    const tituloEl = document.getElementById("estado-reserva-titulo");
    const msgEl = document.getElementById("estado-reserva-mensaje");
    const detalleEl = document.getElementById("estado-reserva-detalle");
    const telLocalEl = document.getElementById("estado-reserva-telefono-local");
    const btnWa = document.getElementById("btn-estado-reserva-wa");
    if (!modal || !reserva) return;

    const config = State.config || window.CONFIG;
    const whatsappLocal = config.whatsapp || CONFIG.WHATSAPP || "584248901496";
    const telefonoFormateado = `+${whatsappLocal}`;
    if (telLocalEl) telLocalEl.textContent = telefonoFormateado;

    const finDate = new Date(reserva.fin_ts);
    const finH = String(finDate.getHours()).padStart(2, "0");
    const finM = String(finDate.getMinutes()).padStart(2, "0");
    const horaSalida12 = Utils.formatHora12(`${finH}:${finM}`);
    const horaLlegada12 = Utils.formatHora12(reserva.hora_llegada);
    const esPool = reserva.tipo_mesa === "pool";
    const montoTotal = Number(reserva.monto_estimado_usd || 0);
    const abono50 = montoTotal * 0.5;

    if (reserva.estado === "confirmada" || reserva.estado === "en_curso") {
      if (iconoEl) {
        iconoEl.textContent = "✅";
        iconoEl.style.background = "rgba(34, 197, 94, 0.2)";
        iconoEl.style.borderColor = "#22C55E";
      }
      if (tagEl) tagEl.textContent = "RESERVA VERIFICADA";
      if (tituloEl) {
        tituloEl.textContent = "¡Tu reserva ha sido ACEPTADA!";
        tituloEl.style.color = "#22C55E";
      }
      if (msgEl) {
        msgEl.textContent = esPool
          ? `¡Excelente! El administrador aceptó tu reserva de la mesa ${reserva.mesa_codigo}. Recuerda que para confirmar tu mesa de Pool debes abonar el 50% (${Utils.formatUSD(abono50)}).`
          : `¡Excelente! El administrador aceptó tu reserva de la mesa ${reserva.mesa_codigo}. Te esperamos puntual a tu hora de llegada.`;
      }
    } else if (reserva.estado === "rechazada" || reserva.estado === "cancelada") {
      if (iconoEl) {
        iconoEl.textContent = "❌";
        iconoEl.style.background = "rgba(239, 68, 68, 0.18)";
        iconoEl.style.borderColor = "#EF4444";
      }
      if (tagEl) tagEl.textContent = "RESERVA NO DISPONIBLE";
      if (tituloEl) {
        tituloEl.textContent = "Tu solicitud no pudo ser aceptada";
        tituloEl.style.color = "#EF4444";
      }
      if (msgEl) {
        msgEl.textContent = `La mesa ${reserva.mesa_codigo} no está disponible en ese horario. Puedes elegir otra mesa en verde o comunicarte con nosotros para más información.`;
      }
    } else {
      if (iconoEl) {
        iconoEl.textContent = "⏳";
        iconoEl.style.background = "rgba(245, 197, 66, 0.14)";
        iconoEl.style.borderColor = "var(--gold-bright)";
      }
      if (tagEl) tagEl.textContent = "SOLICITUD ENVIADA AL ADMINISTRADOR";
      if (tituloEl) {
        tituloEl.textContent = "Esperando confirmación...";
        tituloEl.style.color = "var(--gold-bright)";
      }
      if (msgEl) {
        msgEl.textContent = esPool
          ? "El administrador ya recibió tu solicitud. En cuanto la acepte verás la verificación aquí automáticamente. Recuerda que las mesas de Pool requieren el 50% de abono para reservar."
          : "El administrador ya recibió tu solicitud. En cuanto la acepte verás la verificación aquí automáticamente.";
      }
    }

    if (detalleEl) {
      detalleEl.innerHTML = `
        <div>🪑 <strong>Mesa:</strong> ${escapeHTML(reserva.mesa_codigo)} (${esPool ? "Mesa de Pool" : "Mesa de Comida"})</div>
        <div>📅 <strong>Fecha:</strong> ${escapeHTML(reserva.fecha)}</div>
        <div>🕒 <strong>Horario:</strong> ${horaLlegada12} hasta ${horaSalida12} (${reserva.duracion_horas}h)</div>
        ${
          esPool
            ? `<div>💰 <strong>Total Pool:</strong> ${Utils.formatUSD(montoTotal)} · <strong style="color: #22C55E;">Abono 50%: ${Utils.formatUSD(abono50)}</strong></div>`
            : ""
        }
      `;
    }

    if (btnWa) {
      const textoWa = [
        `Hola *El Caballero del Pool* 🎱`,
        `Mi nombre es *${reserva.cliente_nombre}*.`,
        `Consulto sobre mi reserva de la mesa *${reserva.mesa_codigo}* para el *${reserva.fecha}* a las *${horaLlegada12}* (${reserva.duracion_horas}h).`,
        esPool ? `💳 Monto total: ${Utils.formatUSD(montoTotal)} | Abono 50%: ${Utils.formatUSD(abono50)}.` : null,
        `¿Me pueden confirmar los datos para continuar?`
      ]
        .filter(Boolean)
        .join("\n");
      btnWa.href = Utils.buildWhatsAppURL(whatsappLocal, textoWa);
    }

    const notifBoxModal = document.getElementById("estado-reserva-notif-box");
    if (notifBoxModal) {
      notifBoxModal.style.display = reserva.estado === "pendiente" ? "block" : "none";
    }
    actualizarUINotificacionesCliente();

    modal.classList.add("open");
  }

  async function verificarEstadoMiReserva(permitirAlerta = true) {
    if (!State.miReservaActivaId) return;
    try {
      const todas = await window.CaballeroDB.obtenerReservas({ fecha: null, soloActivas: false });
      const miRes = todas.find((r) => r.id === State.miReservaActivaId);
      if (!miRes) return;

      State.miReservaData = miRes;
      const estadoAnterior = State.miReservaUltimoEstado;
      if (miRes.estado !== estadoAnterior) {
        State.miReservaUltimoEstado = miRes.estado;
        localStorage.setItem("caballero_mi_reserva_ultimo_estado", miRes.estado);

        const config = State.config || window.CONFIG;
        const telLocal = `+${config.whatsapp || CONFIG.WHATSAPP || "584248901496"}`;

        if (permitirAlerta && (miRes.estado === "confirmada" || miRes.estado === "en_curso")) {
          reproducirSonidoConfirmacionCliente();
          mostrarModalEstadoReserva(miRes);
          mostrarToast(`✅ ¡Tu reserva de la mesa ${miRes.mesa_codigo} ha sido ACEPTADA!`, "success");
          enviarNotificacionTelefonoCliente(
            "✅ ¡Tu reserva ha sido ACEPTADA! · El Caballero del Pool",
            `Mesa ${miRes.mesa_codigo} confirmada (${Utils.formatHora12(miRes.hora_llegada)}). Más info: ${telLocal}`
          );
          limpiarSeguimientoMiReserva();
        } else if (permitirAlerta && (miRes.estado === "rechazada" || miRes.estado === "cancelada")) {
          mostrarModalEstadoReserva(miRes);
          mostrarToast(`Tu solicitud de mesa ${miRes.mesa_codigo} no pudo ser aceptada.`, "error");
          enviarNotificacionTelefonoCliente(
            "❌ Reserva no disponible · El Caballero del Pool",
            `Tu solicitud para la mesa ${miRes.mesa_codigo} no pudo ser aceptada. Contáctanos al ${telLocal}.`
          );
          limpiarSeguimientoMiReserva();
        }
      }
      actualizarPillReservaPendiente();
    } catch (_) {}
  }

  function reproducirSonidoConfirmacionCliente() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [659.25, 880, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.14, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.42);
      });
    } catch (_) {}
  }

  async function procesarEnvioReserva(ev) {
    ev.preventDefault();

    if (!State.mesaSeleccionadaCodigo) {
      mostrarToast("Por favor selecciona primero una mesa disponible (en verde) en el plano.", "error");
      return;
    }

    const mesa = State.mesas.find((m) => m.codigo === State.mesaSeleccionadaCodigo);
    if (!mesa) return;

    const nombre = document.getElementById("cliente-nombre")?.value.trim();
    const telefono = document.getElementById("cliente-telefono")?.value.trim();
    const personas = Number(document.getElementById("cliente-personas")?.value || 4);
    const notas = document.getElementById("cliente-notas")?.value.trim();

    if (!nombre || !telefono) {
      mostrarToast("Ingresa tu nombre y teléfono para confirmar la reserva.", "error");
      return;
    }

    const config = State.config || window.CONFIG;
    const validacionDia = Utils.validarDiaApertura(State.fechaReserva, config.fecha_apertura_lunes);
    if (!validacionDia.valido) {
      mostrarToast(validacionDia.mensaje, "error");
      return;
    }

    const btnSubmit = document.getElementById("btn-submit-reserva");
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = "Verificando disponibilidad en vivo...";
    }

    try {
      const duracion = obtenerDuracionActivaParaTipo(mesa.tipo);
      const respuesta = await window.CaballeroDB.crearReservaSegura({
        mesa_codigo: mesa.codigo,
        cliente_nombre: nombre,
        cliente_telefono: telefono,
        fecha: State.fechaReserva,
        hora_llegada: State.horaLlegada,
        duracion_horas: duracion,
        personas,
        notas
      });

      if (!respuesta || !respuesta.ok) {
        // Caso concurrencia: otro cliente la tomó milisegundos antes
        const msg =
          respuesta?.mensaje || "¡Lo sentimos! Esta mesa acaba de ser reservada para ese horario";
        mostrarToast(msg, "error");

        State.mesaSeleccionadaCodigo = null;
        State.reservas = await window.CaballeroDB.obtenerReservas({
          fecha: State.fechaReserva,
          soloActivas: true
        });
        renderMapaSVG();
        actualizarPanelReservaLateral();
        return;
      }

      // Reserva exitosa -> guardar seguimiento para avisar al cliente cuando el Admin la acepte
      if (respuesta.reserva) {
        registrarSeguimientoMiReserva(respuesta.reserva);
        mostrarModalEstadoReserva(respuesta.reserva);
      }

      State.reservas = await window.CaballeroDB.obtenerReservas({
        fecha: State.fechaReserva,
        soloActivas: true
      });
      const codigoReservado = mesa.codigo;
      State.mesaSeleccionadaCodigo = null;
      renderMapaSVG();
      actualizarPanelReservaLateral();

      mostrarToast(
        `⏳ Solicitud enviada al administrador para la mesa ${codigoReservado}. Te avisaremos aquí al ser aceptada.`,
        "success"
      );

      document.getElementById("cliente-notas").value = "";
    } catch (err) {
      mostrarToast("Error al procesar la reserva: " + err.message, "error");
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.textContent = "🔒 Confirmar y Bloquear Mesa Ahora";
      }
    }
  }

  async function abrirWhatsAppReservaMesa() {
    const mesa = State.mesas.find((m) => m.codigo === State.mesaSeleccionadaCodigo);
    const config = State.config || window.CONFIG;
    const nombre = document.getElementById("cliente-nombre")?.value.trim() || "Cliente";
    const telefono = document.getElementById("cliente-telefono")?.value.trim() || "";
    const personas = document.getElementById("cliente-personas")?.value || "4";
    const notas = document.getElementById("cliente-notas")?.value.trim() || "";

    const codigoMesa = mesa ? `${mesa.codigo} (${mesa.nombre})` : `Zona de ${State.zonaActiva === "pool" ? "Pool" : "Comida"}`;
    const tipoMesa = mesa ? mesa.tipo : State.zonaActiva;
    const duracion = obtenerDuracionActivaParaTipo(tipoMesa);
    const rango = Utils.calcularRangoReserva(State.fechaReserva, State.horaLlegada, duracion);
    const tarifaPool = Number(config.tarifa_pool_usd || 6.99);

    // Si hay mesa seleccionada, registramos la solicitud en la base de datos para que le llegue la notificación en tiempo real al Admin
    if (mesa) {
      try {
        const resp = await window.CaballeroDB.crearReservaSegura({
          mesa_codigo: mesa.codigo,
          cliente_nombre: nombre,
          cliente_telefono: telefono || "Por WhatsApp",
          fecha: State.fechaReserva,
          hora_llegada: State.horaLlegada,
          duracion_horas: duracion,
          personas: Number(personas) || 4,
          notas: notas || "Solicitud enviada también por WhatsApp"
        });
        if (resp && resp.ok) {
          if (resp.reserva) {
            registrarSeguimientoMiReserva(resp.reserva);
            mostrarModalEstadoReserva(resp.reserva);
          }
          State.reservas = await window.CaballeroDB.obtenerReservas({
            fecha: State.fechaReserva,
            soloActivas: true
          });
          State.mesaSeleccionadaCodigo = null;
          renderMapaSVG();
          actualizarPanelReservaLateral();
        }
      } catch (_) {}
    }

    let lineas = [
      `🎱 *SOLICITUD DE RESERVA — EL CABALLERO DEL POOL*`,
      `📍 Alta Vista, Puerto Ordaz`,
      `────────────────────`,
      `👤 *Cliente:* ${nombre}`,
      telefono ? `📱 *Teléfono:* ${telefono}` : null,
      `🪑 *Mesa:* ${codigoMesa}`,
      `📅 *Fecha:* ${State.fechaReserva}`,
      `🕒 *Hora exacta de llegada:* ${rango.horaInicio12}`,
      `⏱️ *Duración:* ${duracion} ${duracion === 1 ? "hora" : "horas"} (Hasta las ${rango.horaFin12})`,
      `👥 *Personas:* ${personas}`
    ].filter(Boolean);

    if (tipoMesa === "pool") {
      const totalPool = duracion * tarifaPool;
      const abono50 = totalPool * 0.5;
      lineas.push(`💰 *Monto Estimado Pool:* ${Utils.formatUSD(totalPool)} (${duracion}h × ${Utils.formatUSD(tarifaPool)})`);
      lineas.push(`💳 *Abono requerido para reservar (50%):* *${Utils.formatUSD(abono50)}*`);
    }

    lineas.push(`────────────────────`);
    lineas.push(`Por favor confirmar mi reserva de mesa. ¡Gracias!`);

    const url = Utils.buildWhatsAppURL(config.whatsapp || CONFIG.WHATSAPP, lineas.join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ==========================================================================
  // 6. CATÁLOGO DIGITAL DEL MENÚ (CON RESTRICCIÓN ESTRICTA DE DELIVERY)
  // ==========================================================================
  function renderCategoriasChips() {
    const container = document.getElementById("category-chips-container");
    if (!container) return;

    container.innerHTML = window.CATEGORIAS_MENU.map((cat) => {
      const active = State.categoriaActiva === cat.id ? "active" : "";
      return `
        <button type="button" class="category-chip ${active}" data-cat="${cat.id}">
          <span>${cat.icono}</span>
          <span>${cat.nombre}</span>
        </button>
      `;
    }).join("");

    container.querySelectorAll(".category-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        State.categoriaActiva = btn.getAttribute("data-cat");
        renderCategoriasChips();
        renderCatalogoProductos();
      });
    });
  }

  function renderCatalogoProductos() {
    const grid = document.getElementById("menu-products-grid");
    if (!grid) return;

    const query = State.busquedaMenu.toLowerCase().trim();

    // Solo mostrar productos marcados como disponibles (sin control de stock)
    const filtrados = State.productos.filter((p) => {
      if (!p.disponible) return false;

      if (State.categoriaActiva !== "todos" && p.categoria !== State.categoriaActiva) {
        return false;
      }

      if (State.modoFiltroMenu === "delivery" && !p.permite_delivery) {
        return false;
      }
      if (State.modoFiltroMenu === "local" && p.permite_delivery) {
        return false;
      }

      if (query) {
        const texto = `${p.nombre} ${p.descripcion} ${p.categoria}`.toLowerCase();
        if (!texto.includes(query)) return false;
      }

      return true;
    });

    if (filtrados.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 42px 18px; background: var(--bg-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="font-size: 2rem; margin-bottom: 8px;">🍽️</div>
          <strong style="color: var(--gold-bright); display: block; margin-bottom: 4px;">No encontramos productos con ese filtro</strong>
          <span style="font-size: 0.85rem; color: var(--text-muted);">Prueba seleccionando otra categoría o limpiando el buscador.</span>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtrados
      .map((prod) => {
        const catObj = window.CATEGORIAS_MENU.find((c) => c.id === prod.categoria);
        const catNombre = catObj ? catObj.nombre : prod.categoria;
        const imgUrl =
          prod.imagen_url ||
          "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80";

        // REGLA ESTRICTA DE DELIVERY:
        // Solo ítems con permite_delivery = true muestran el botón "Agregar al pedido"
        // Ítems con permite_delivery = false muestran etiqueta "Solo consumo en local"
        const accionHTML = prod.permite_delivery
          ? `<button type="button" class="btn-add-order" data-add-id="${prod.id}">
               <span>🛵 Agregar al pedido</span>
               <span>· ${Utils.formatUSD(prod.precio_usd)}</span>
             </button>`
          : `<div class="only-local-tag" title="Este producto se sirve exclusivamente en nuestras mesas del local">
               🍸 Solo consumo en local
             </div>`;

        const badgeSuperiorDerecho = prod.permite_delivery
          ? `<span class="badge-delivery-status can-deliver">🛵 Apto Delivery</span>`
          : `<span class="badge-delivery-status dine-in-only">🏛️ Solo en Local</span>`;

        return `
          <article class="product-card">
            <div class="product-img-wrap">
              <img src="${imgUrl}" alt="${escapeHTML(prod.nombre)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'" />
              <div class="product-badges-top">
                ${prod.destacado ? `<span class="badge-featured">★ Destacado</span>` : `<span></span>`}
                ${badgeSuperiorDerecho}
              </div>
            </div>

            <div class="product-body">
              <span class="product-cat-label">${escapeHTML(catNombre)}</span>
              <div class="product-title-row">
                <h3 class="product-title">${escapeHTML(prod.nombre)}</h3>
                <span class="product-price">${Utils.formatUSD(prod.precio_usd)}</span>
              </div>
              <p class="product-desc">${escapeHTML(prod.descripcion)}</p>
              <div class="product-footer">
                ${accionHTML}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Eventos para botones "Agregar al pedido"
    grid.querySelectorAll("[data-add-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-add-id");
        agregarProductoAlCarrito(id);
      });
    });
  }

  // ==========================================================================
  // 7. CARRITO DE PEDIDO Y ENVÍO A WHATSAPP (+58 424 890 1496)
  // ==========================================================================
  function cargarCarritoLocal() {
    try {
      const guardado = localStorage.getItem("caballero_pool_cart_v1");
      if (guardado) State.carrito = JSON.parse(guardado);
    } catch (_) {
      State.carrito = [];
    }
  }

  function guardarCarritoLocal() {
    localStorage.setItem("caballero_pool_cart_v1", JSON.stringify(State.carrito));
  }

  function agregarProductoAlCarrito(productoId) {
    const prod = State.productos.find((p) => p.id === productoId);
    if (!prod) return;

    // Doble validación de seguridad: jamás permitir agregar ítems con permite_delivery = false
    if (!prod.permite_delivery) {
      mostrarToast("Este producto es exclusivo para consumo dentro del local.", "error");
      return;
    }

    const existente = State.carrito.find((item) => item.id === prod.id);
    if (existente) {
      existente.cantidad += 1;
    } else {
      State.carrito.push({
        id: prod.id,
        nombre: prod.nombre,
        precio_usd: Number(prod.precio_usd),
        cantidad: 1
      });
    }

    guardarCarritoLocal();
    renderCarritoUI();
    mostrarToast(`"${prod.nombre}" agregado a tu pedido.`, "success");
  }

  function cambiarCantidadCarrito(productoId, delta) {
    const idx = State.carrito.findIndex((item) => item.id === productoId);
    if (idx < 0) return;

    State.carrito[idx].cantidad += delta;
    if (State.carrito[idx].cantidad <= 0) {
      State.carrito.splice(idx, 1);
    }

    guardarCarritoLocal();
    renderCarritoUI();
  }

  function renderCarritoUI() {
    const totalItems = State.carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const subtotal = State.carrito.reduce((acc, item) => acc + item.cantidad * item.precio_usd, 0);

    setText("ui-cart-count", String(totalItems));
    setText("ui-fab-count", String(totalItems));
    setText("ui-fab-total", Utils.formatUSD(subtotal));
    setText("ui-cart-subtotal", Utils.formatUSD(subtotal));

    const fab = document.getElementById("btn-fab-cart");
    if (fab) {
      fab.style.display = totalItems > 0 ? "inline-flex" : "none";
    }

    const container = document.getElementById("cart-items-container");
    if (!container) return;

    if (State.carrito.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 28px 12px; background: var(--bg-card); border-radius: var(--radius-sm); border: 1px dashed var(--border-subtle);">
          <p style="color: var(--text-muted); font-size: 0.86rem;">
            Tu carrito está vacío. Agrega hamburguesas, platos fuertes, perros calientes, tequeños o bebidas selladas (refresco, agua, Yukery, malta).
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = State.carrito
      .map(
        (item) => `
        <div class="cart-item-row">
          <div class="cart-item-info">
            <h4>${escapeHTML(item.nombre)}</h4>
            <span>${Utils.formatUSD(item.precio_usd)} c/u · Subtotal: ${Utils.formatUSD(item.precio_usd * item.cantidad)}</span>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="-1">−</button>
            <strong style="font-size: 0.88rem; min-width: 18px; text-align: center;">${item.cantidad}</strong>
            <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="1">+</button>
          </div>
        </div>
      `
      )
      .join("");

    container.querySelectorAll("[data-qty-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-qty-id");
        const delta = Number(btn.getAttribute("data-delta"));
        cambiarCantidadCarrito(id, delta);
      });
    });
  }

  async function enviarPedidoPorWhatsApp() {
    if (State.carrito.length === 0) {
      mostrarToast("Agrega al menos un producto apto para delivery antes de confirmar.", "error");
      return;
    }

    const nombre = document.getElementById("cart-cliente-nombre")?.value.trim();
    const telefono = document.getElementById("cart-cliente-telefono")?.value.trim() || "";
    const direccion = document.getElementById("cart-cliente-direccion")?.value.trim();
    const notas = document.getElementById("cart-cliente-notas")?.value.trim();

    if (!nombre) {
      mostrarToast("Por favor ingresa tu nombre para el pedido.", "error");
      return;
    }

    if (State.modalidadEntrega === "delivery" && !direccion) {
      mostrarToast("Por favor ingresa tu dirección o zona en Puerto Ordaz para el delivery.", "error");
      return;
    }

    const config = State.config || window.CONFIG;
    const subtotal = State.carrito.reduce((acc, item) => acc + item.cantidad * item.precio_usd, 0);

    // Registrar el pedido en Supabase en tiempo real para que le llegue la notificación al Administrador
    try {
      await window.CaballeroDB.crearPedidoDelivery({
        cliente_nombre: nombre,
        cliente_telefono: telefono,
        modalidad: State.modalidadEntrega,
        direccion: State.modalidadEntrega === "delivery" ? direccion : "Retiro en Local (Alta Vista)",
        notas: notas || "",
        items: State.carrito.map((it) => ({
          id: it.id,
          nombre: it.nombre,
          precio_usd: it.precio_usd,
          cantidad: it.cantidad
        })),
        subtotal_usd: subtotal
      });
      mostrarToast("¡Pedido registrado! Enviando detalle por WhatsApp...", "success");
    } catch (_) {}

    const detalleProductos = State.carrito
      .map(
        (item) =>
          `• ${item.cantidad}x *${item.nombre}* — ${Utils.formatUSD(item.cantidad * item.precio_usd)}`
      )
      .join("\n");

    const LineasMensaje = [
      `🍔 *NUEVO PEDIDO — EL CABALLERO DEL POOL*`,
      `📍 Alta Vista, Puerto Ordaz`,
      `────────────────────`,
      `👤 *Cliente:* ${nombre}`,
      telefono ? `📱 *Teléfono:* ${telefono}` : null,
      `🛵 *Modalidad:* ${
        State.modalidadEntrega === "delivery"
          ? "Delivery (Consultar disponibilidad)"
          : "Retiro en Local (Alta Vista)"
      }`,
      State.modalidadEntrega === "delivery" ? `🏠 *Dirección / Zona:* ${direccion}` : null,
      notas ? `📝 *Notas:* ${notas}` : null,
      `────────────────────`,
      `*DETALLE DEL PEDIDO:*`,
      detalleProductos,
      `────────────────────`,
      `💰 *SUBTOTAL ESTIMADO:* *${Utils.formatUSD(subtotal)}*`,
      `_(Todos los precios incluyen IVA y no cobramos el 10% de servicio)_`,
      `────────────────────`,
      `📌 *Por favor confirmar disponibilidad de delivery para mi zona*`
    ].filter(Boolean);

    const url = Utils.buildWhatsAppURL(config.whatsapp || CONFIG.WHATSAPP, LineasMensaje.join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ==========================================================================
  // 8. EVENTOS DE INTERFAZ Y NAVEGACIÓN
  // ==========================================================================
  function bindEventosUI() {
    // Navegación entre páginas independientes (Inicio / Pool / Comida / Menú)
    document.querySelectorAll("[data-go-page]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const pag = btn.getAttribute("data-go-page");
        if (pag) irAPagina(pag, true);
      });
    });

    // Pestañas de Zona en el Mapa de Reservas (Pool vs Comida)
    document.querySelectorAll(".zone-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const zona = btn.getAttribute("data-zona");
        if (zona === "pool" || zona === "comida") {
          irAPagina(zona, false);
        }
      });
    });

    // Cambio de Fecha de Reserva
    const inputFecha = document.getElementById("reserva-fecha");
    if (inputFecha) {
      inputFecha.addEventListener("change", async () => {
        const nuevaFecha = inputFecha.value;
        const config = State.config || window.CONFIG;
        const val = Utils.validarDiaApertura(nuevaFecha, config.fecha_apertura_lunes);
        if (!val.valido) {
          mostrarToast(val.mensaje, "error");
        }
        State.fechaReserva = nuevaFecha;
        State.mesaSeleccionadaCodigo = null;
        State.reservas = await window.CaballeroDB.obtenerReservas({
          fecha: State.fechaReserva,
          soloActivas: true
        });
        renderMapaSVG();
        actualizarPanelReservaLateral();
      });
    }

    // Cambio de Hora Exacta de Llegada
    const selectHora = document.getElementById("reserva-hora-llegada");
    if (selectHora) {
      selectHora.addEventListener("change", () => {
        State.horaLlegada = selectHora.value;
        verificarSiMesaSeleccionadaFueOcupada(false);
        renderMapaSVG();
        actualizarPanelReservaLateral();
      });
    }

    // Cambio de Horas de Pool
    const selectDuracionPool = document.getElementById("reserva-duracion-pool");
    if (selectDuracionPool) {
      selectDuracionPool.addEventListener("change", () => {
        State.duracionPoolHoras = Number(selectDuracionPool.value) || 2;
        verificarSiMesaSeleccionadaFueOcupada(false);
        renderMapaSVG();
        actualizarPanelReservaLateral();
      });
    }

    // Envío de Formulario de Reserva
    const formReserva = document.getElementById("form-reserva-mesa");
    if (formReserva) {
      formReserva.addEventListener("submit", procesarEnvioReserva);
    }

    // Botón WhatsApp para Reserva de Pool/Mesa
    const btnWaReserva = document.getElementById("btn-whatsapp-reserva-pool");
    if (btnWaReserva) {
      btnWaReserva.addEventListener("click", abrirWhatsAppReservaMesa);
    }

    // Buscador del Menú
    const searchInput = document.getElementById("menu-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        State.busquedaMenu = searchInput.value;
        renderCatalogoProductos();
      });
    }

    // Filtros de modalidad en el Menú (Todos / Delivery / Solo Local)
    document.querySelectorAll(".filter-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-mode-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        State.modoFiltroMenu = btn.getAttribute("data-mode");
        renderCatalogoProductos();
      });
    });

    // Abrir / Cerrar Carrito
    const drawerBackdrop = document.getElementById("cart-drawer-backdrop");
    const abrirCarrito = () => drawerBackdrop?.classList.add("open");
    const cerrarCarrito = () => drawerBackdrop?.classList.remove("open");

    document.getElementById("btn-open-cart")?.addEventListener("click", abrirCarrito);
    document.getElementById("btn-fab-cart")?.addEventListener("click", abrirCarrito);
    document.getElementById("btn-close-cart")?.addEventListener("click", cerrarCarrito);
    drawerBackdrop?.addEventListener("click", (e) => {
      if (e.target === drawerBackdrop) cerrarCarrito();
    });

    // Selector Delivery vs Retiro en Local dentro del carrito
    const cardDelivery = document.getElementById("mode-card-delivery");
    const cardRetiro = document.getElementById("mode-card-retiro");
    const dirGroup = document.getElementById("cart-direccion-group");

    cardDelivery?.addEventListener("click", () => {
      State.modalidadEntrega = "delivery";
      cardDelivery.classList.add("active");
      cardRetiro?.classList.remove("active");
      if (dirGroup) dirGroup.style.display = "flex";
    });

    cardRetiro?.addEventListener("click", () => {
      State.modalidadEntrega = "retiro";
      cardRetiro.classList.add("active");
      cardDelivery?.classList.remove("active");
      if (dirGroup) dirGroup.style.display = "none";
    });

    // Botón Confirmar Pedido por WhatsApp
    document.getElementById("btn-send-whatsapp-order")?.addEventListener("click", enviarPedidoPorWhatsApp);

    // Cerrar Modal de Estado / Verificación de Reserva
    const cerrarModalEstado = async () => {
      document.getElementById("modal-estado-reserva")?.classList.remove("open");
      if (State.miReservaActivaId && State.miReservaUltimoEstado === "pendiente") {
        if (typeof Notification !== "undefined" && Notification.permission === "default") {
          await solicitarNotificacionesCliente(false);
        }
        actualizarPillReservaPendiente();
      }
    };
    document.getElementById("btn-close-estado-reserva")?.addEventListener("click", cerrarModalEstado);
    document.getElementById("btn-ok-estado-reserva")?.addEventListener("click", cerrarModalEstado);

    // Botones para activar notificaciones del teléfono/navegador en el catálogo
    document.getElementById("btn-activar-notif-cliente")?.addEventListener("click", () => {
      solicitarNotificacionesCliente(true);
    });
    document.getElementById("btn-activar-notif-modal")?.addEventListener("click", () => {
      solicitarNotificacionesCliente(true);
    });

    // Pill flotante de reserva en espera (al tocarlo vuelve a abrir el estado)
    document.getElementById("pill-reserva-pendiente")?.addEventListener("click", () => {
      let data = State.miReservaData;
      if (!data) {
        try {
          data = JSON.parse(localStorage.getItem("caballero_mi_reserva_data") || "null");
        } catch (_) {}
      }
      if (data) mostrarModalEstadoReserva(data);
    });

    // Modal de Políticas de Privacidad (Solo en el Catálogo)
    const modalPriv = document.getElementById("modal-privacidad");
    const abrirPriv = () => modalPriv?.classList.add("open");
    const cerrarPriv = () => modalPriv?.classList.remove("open");
    document.getElementById("btn-open-privacidad")?.addEventListener("click", abrirPriv);
    document.getElementById("btn-close-privacidad")?.addEventListener("click", cerrarPriv);
    document.getElementById("btn-ok-privacidad")?.addEventListener("click", cerrarPriv);
    modalPriv?.addEventListener("click", (e) => {
      if (e.target === modalPriv) cerrarPriv();
    });
  }

  // ==========================================================================
  // 9. UTILIDADES DE NOTIFICACIÓN TOAST Y ESCAPE HTML
  // ==========================================================================
  function mostrarToast(mensaje, tipo = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast-msg ${tipo}`;
    const icono = tipo === "error" ? "⚠️" : tipo === "success" ? "✅" : "🔔";
    toast.innerHTML = `<span>${icono}</span><span>${escapeHTML(mensaje)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 4500);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
