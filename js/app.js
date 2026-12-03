let seleccionesApuesta = {};
let entradaActual = { tipo: "ENTRADA GENERAL", precio: 10 };

document.addEventListener("DOMContentLoaded", () => {
    iniciarChispasCanvas();
    configurarMenuMovil();

    const pagina = document.body.dataset.page;

    if (pagina === "inicio") {
        iniciarIntroAnimacion();
        iniciarContador();
        renderizarPatrocinadores();
    } else if (pagina === "peleas") {
        renderizarPeleasConFichas();
        inicializarComparadorPeleas();
    } else if (pagina === "apuestas") {
        renderizarTerminalApuestas();
    } else if (pagina === "ubicacion") {
        cargarPaginaUbicacion();
    }
});

function configurarMenuMovil() {
    const btn = document.getElementById("menu-toggle");
    if (btn) {
        btn.addEventListener("click", () => {
            document.getElementById("nav-links").classList.toggle("active");
        });
    }
}

/* =========================================
   1. INTRO ANIMADA (PC & CELULAR)
   ========================================= */
function iniciarIntroAnimacion() {
    const barra = document.getElementById("intro-progress");
    if (!barra) return;
    let pct = 0;
    const timer = setInterval(() => {
        pct += 5;
        barra.style.width = `${pct}%`;
        if (pct >= 100) {
            clearInterval(timer);
            setTimeout(cerrarIntro, 200);
        }
    }, 80);
}

function cerrarIntro() {
    const overlay = document.getElementById("intro-overlay");
    if (overlay) {
        overlay.classList.add("fade-out");
        setTimeout(() => overlay.remove(), 650);
    }
}

/* =========================================
   2. CHISPAS DE FUEGO EN CANVAS
   ========================================= */
function iniciarChispasCanvas() {
    const canvas = document.getElementById("sparks-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    });

    const total = w < 768 ? 28 : 55;
    const chispas = Array.from({ length: total }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.8,
        vy: -(Math.random() * 1.1 + 0.4),
        vx: (Math.random() - 0.5) * 0.5,
        a: Math.random() * 0.7 + 0.2
    }));

    function loop() {
        ctx.clearRect(0, 0, w, h);
        chispas.forEach(c => {
            c.x += c.vx;
            c.y += c.vy;
            if (c.y < 0) { c.y = h; c.x = Math.random() * w; }
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 176, 20, ${c.a})`;
            ctx.fill();
        });
        requestAnimationFrame(loop);
    }
    loop();
}

/* =========================================
   3. INICIO: CONTADOR & PATROCINADORES
   ========================================= */
function iniciarContador() {
    const meta = new Date(EVENTO_CONFIG.fechaISO).getTime();
    setInterval(() => {
        const diff = meta - Date.now();
        if (diff <= 0) return;
        document.getElementById("dias").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
        document.getElementById("horas").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
        document.getElementById("minutos").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
        document.getElementById("segundos").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
    }, 1000);
}

function renderizarPatrocinadores() {
    const grid = document.getElementById("sponsors-grid");
    if (!grid) return;
    grid.innerHTML = PATROCINADORES_DATA.map(sp => `
        <div class="sponsor-card">
            <span class="sponsor-tag">${sp.tag}</span>
            <div class="sponsor-name">${sp.nombre}</div>
            <p class="sponsor-rubro">${sp.rubro}</p>
        </div>
    `).join("");
}

/* =========================================
   4. PELEAS, FOTOS, FICHA TÉCNICA Y COMPARADOR
   ========================================= */
function renderizarAvatarHTML(peleador, claseExtra = "avatar-inner") {
    const ini = peleador.nombre.split(" ").map(p => p[0]).slice(0, 2).join("");
    if (peleador.foto) {
        return `
            <div class="avatar-ring">
                <img src="${peleador.foto}" alt="${peleador.nombre}" class="${claseExtra}"
                     onerror="this.outerHTML='<div class=\\'${claseExtra}\\'>${ini}</div>'">
            </div>
        `;
    }
    return `<div class="avatar-ring"><div class="${claseExtra}">${ini}</div></div>`;
}

function renderizarMiniAvatar(peleador) {
    const ini = peleador.nombre.split(" ").map(p => p[0]).slice(0, 2).join("");
    if (peleador.foto) {
        return `<img src="${peleador.foto}" alt="${peleador.nombre}" class="bet-mini-avatar"
                     onerror="this.outerHTML='<div class=\\'bet-mini-avatar\\'>${ini}</div>'">`;
    }
    return `<div class="bet-mini-avatar">${ini}</div>`;
}

function renderizarPeleasConFichas() {
    const cont = document.getElementById("lista-peleas");
    cont.innerHTML = PELEAS_DATA.map((pelea, idx) => `
        <article class="fight-card">
            <div class="fight-top">
                <span>${pelea.orden}</span>
                <span>${pelea.categoria}</span>
            </div>
            <div class="fighters-grid">
                <div class="fighter-box">
                    ${renderizarAvatarHTML(pelea.peleador1)}
                    <h3>${pelea.peleador1.nombre}</h3>
                    <p class="apodo">"${pelea.peleador1.apodo}"</p>
                    <p class="meta-info">${pelea.peleador1.sede} • Récord: ${pelea.peleador1.ficha.record}</p>
                    <button class="btn-ficha" onclick="abrirFichaTecnica(${idx}, 1)">📋 VER FICHA TÉCNICA</button>
                </div>
                <div class="vs-emblem">VS</div>
                <div class="fighter-box">
                    ${renderizarAvatarHTML(pelea.peleador2)}
                    <h3>${pelea.peleador2.nombre}</h3>
                    <p class="apodo">"${pelea.peleador2.apodo}"</p>
                    <p class="meta-info">${pelea.peleador2.sede} • Récord: ${pelea.peleador2.ficha.record}</p>
                    <button class="btn-ficha" onclick="abrirFichaTecnica(${idx}, 2)">📋 VER FICHA TÉCNICA</button>
                </div>
            </div>
        </article>
    `).join("");
}

function abrirFichaTecnica(peleaIdx, numPeleador) {
    const p = numPeleador === 1 ? PELEAS_DATA[peleaIdx].peleador1 : PELEAS_DATA[peleaIdx].peleador2;
    const f = p.ficha;
    const statsHTML = Object.entries(f.stats).map(([key, val]) => `
        <div class="ficha-stat-line">
            <div style="display:flex; justify-content:space-between; text-transform:uppercase; font-weight:700;">
                <span>${key}</span><span class="gold-text">${val}/100</span>
            </div>
            <div class="ficha-bar-bg"><div class="ficha-bar-fill" style="width:${val}%"></div></div>
        </div>
    `).join("");

    document.getElementById("ficha-contenido").innerHTML = `
        <div style="text-align:center; margin-bottom:1rem;">
            ${renderizarAvatarHTML(p)}
            <h2 style="font-size:2.3rem; line-height:1;">${p.nombre}</h2>
            <p class="gold-text" style="font-weight:800;">"${p.apodo}" • ${p.sede}</p>
            <p style="font-style:italic; color:var(--muted); font-size:0.85rem; margin-top:0.4rem;">“${f.frase}”</p>
        </div>
        <div class="ficha-specs-grid">
            <div><strong>Edad:</strong> ${f.edad}</div>
            <div><strong>Peso:</strong> ${f.peso}</div>
            <div><strong>Altura:</strong> ${f.altura}</div>
            <div><strong>Alcance:</strong> ${f.alcance}</div>
            <div><strong>Guardia:</strong> ${f.guardia}</div>
            <div><strong>Récord:</strong> ${f.record}</div>
            <div style="grid-column: span 2;"><strong>Especialidad:</strong> ${f.especialidad}</div>
        </div>
        <p style="font-size:0.85rem; color:var(--muted); margin-bottom:1rem;">${f.biografia}</p>
        <h4 style="color:var(--gold); margin-bottom:0.6rem; font-size:0.9rem;">ATRIBUTOS DE COMBATE</h4>
        ${statsHTML}
    `;
    document.getElementById("modal-ficha").classList.remove("hidden");
}

function cerrarFichaTecnica() {
    document.getElementById("modal-ficha").classList.add("hidden");
}

function inicializarComparadorPeleas() {
    const sel = document.getElementById("selector-pelea");
    if (!sel) return;
    PELEAS_DATA.forEach((p, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = `${p.peleador1.nombre} VS ${p.peleador2.nombre}`;
        sel.appendChild(opt);
    });
    sel.addEventListener("change", e => renderizarStatsComparador(e.target.value));
    renderizarStatsComparador(0);
}

function renderizarStatsComparador(idx) {
    const p = PELEAS_DATA[idx];
    const attrs = ["fuerza", "resistencia", "tecnica", "aguante", "velocidad"];
    document.getElementById("contenedor-stats").innerHTML = attrs.map(a => {
        const v1 = p.peleador1.ficha.stats[a];
        const v2 = p.peleador2.ficha.stats[a];
        return `
            <div class="stat-row">
                <div class="stat-header">
                    <span>${v1}</span>
                    <span class="gold-text" style="text-transform:uppercase">${a}</span>
                    <span>${v2}</span>
                </div>
                <div class="stat-tracks">
                    <div class="track-left"><div style="width:${v1}%"></div></div>
                    <div class="track-right"><div style="width:${v2}%"></div></div>
                </div>
            </div>
        `;
    }).join("");
}

/* =========================================
   5. APUESTAS CON FOTOS & GENERADOR QR CAJA
   ========================================= */
function renderizarTerminalApuestas() {
    const cont = document.getElementById("apuestas-enfrentamientos");
    cont.innerHTML = PELEAS_DATA.map(pelea => `
        <div class="bet-match-card">
            <div class="bet-match-title">${pelea.orden} • ${pelea.categoria}</div>
            <div class="bet-options-row">
                <button class="bet-pick-btn" id="btn-${pelea.id}-1" onclick="seleccionarGanador('${pelea.id}', 1, '${pelea.peleador1.nombre}', ${pelea.cuota1})">
                    ${renderizarMiniAvatar(pelea.peleador1)}
                    <div>
                        <strong>${pelea.peleador1.nombre}</strong>
                        <span>Cuota: ${pelea.cuota1.toFixed(2)}</span>
                    </div>
                </button>
                <button class="bet-pick-btn" id="btn-${pelea.id}-2" onclick="seleccionarGanador('${pelea.id}', 2, '${pelea.peleador2.nombre}', ${pelea.cuota2})">
                    ${renderizarMiniAvatar(pelea.peleador2)}
                    <div>
                        <strong>${pelea.peleador2.nombre}</strong>
                        <span>Cuota: ${pelea.cuota2.toFixed(2)}</span>
                    </div>
                </button>
            </div>
        </div>
    `).join("");
}

function seleccionarGanador(peleaId, lado, nombreGanador, cuota) {
    document.getElementById(`btn-${peleaId}-1`).classList.remove("selected");
    document.getElementById(`btn-${peleaId}-2`).classList.remove("selected");

    if (seleccionesApuesta[peleaId] && seleccionesApuesta[peleaId].nombre === nombreGanador) {
        delete seleccionesApuesta[peleaId];
    } else {
        document.getElementById(`btn-${peleaId}-${lado}`).classList.add("selected");
        seleccionesApuesta[peleaId] = { nombre: nombreGanador, cuota };
    }
    actualizarCalculoApuesta();
}

function actualizarCalculoApuesta() {
    const box = document.getElementById("selecciones-activas");
    const keys = Object.keys(seleccionesApuesta);

    if (keys.length === 0) {
        box.innerHTML = `<p class="muted-text">Toca la foto o nombre de un peleador para elegirlo.</p>`;
        document.getElementById("bet-cuota-total").textContent = "1.00x";
        document.getElementById("bet-premio-total").textContent = "S/ 0.00";
        return;
    }

    let cuotaTotal = 1;
    box.innerHTML = keys.map(k => {
        const item = seleccionesApuesta[k];
        cuotaTotal *= item.cuota;
        return `<div class="pick-tag"><span>✔ ${item.nombre}</span><strong class="gold-text">x${item.cuota.toFixed(2)}</strong></div>`;
    }).join("");

    const monto = parseFloat(document.getElementById("bet-monto").value) || 0;
    const premio = (monto * cuotaTotal).toFixed(2);

    document.getElementById("bet-cuota-total").textContent = `${cuotaTotal.toFixed(2)}x`;
    document.getElementById("bet-premio-total").textContent = `S/ ${premio}`;
}

function generarCodigoApuestaQR() {
    const keys = Object.keys(seleccionesApuesta);
    const apostador = document.getElementById("bet-apostador").value.trim();
    const monto = parseFloat(document.getElementById("bet-monto").value);

    if (keys.length === 0) return alert("Selecciona al menos un ganador.");
    if (!apostador) return alert("Escribe tu nombre o apodo para registrar la apuesta.");
    if (!monto || monto < 2) return alert("El monto mínimo de apuesta es S/ 2.00.");

    let cuotaTotal = 1;
    const listaPicks = keys.map(k => {
        cuotaTotal *= seleccionesApuesta[k].cuota;
        return seleccionesApuesta[k].nombre;
    });

    const premio = (monto * cuotaTotal).toFixed(2);
    const codigo = "SHALI-BET-" + Math.floor(100000 + Math.random() * 900000);
    const datosQR = `CAJA SHALIBET | COD:${codigo} | CLIENTE:${apostador.toUpperCase()} | MONTO:S/${monto.toFixed(2)} | PREMIO:S/${premio} | PICKS:${listaPicks.join(",")}`;

    const qrHolder = document.getElementById("qrcode-apuesta");
    qrHolder.innerHTML = "";
    new QRCode(qrHolder, { text: datosQR, width: 170, height: 170 });

    document.getElementById("texto-codigo-apuesta").textContent = codigo;
    document.getElementById("detalle-ticket-caja").innerHTML = `
        <p><strong>Apostador:</strong> ${apostador.toUpperCase()}</p>
        <p><strong>Jugada:</strong> ${listaPicks.join(" + ")}</p>
        <p><strong>A Pagar en Caja:</strong> S/ ${monto.toFixed(2)}</p>
        <p><strong>Premio Potencial:</strong> S/ ${premio}</p>
    `;
    document.getElementById("resultado-qr-apuesta").classList.remove("hidden");
}

/* =========================================
   6. TELETICKET & UBICACIÓN
   ========================================= */
function abrirModalEntrada(tipo, precio) {
    entradaActual = { tipo, precio };
    document.getElementById("entrada-tipo-titulo").textContent = tipo;
    document.getElementById("entrada-precio-texto").textContent = `S/ ${precio.toFixed(2)} c/u`;
    document.getElementById("entrada-resultado-box").classList.add("hidden");
    document.getElementById("modal-entrada").classList.remove("hidden");
}

function cerrarModalEntrada() {
    document.getElementById("modal-entrada").classList.add("hidden");
}

function generarTicketEntradaQR() {
    const nombre = document.getElementById("entrada-nombre").value.trim();
    const ref = document.getElementById("entrada-referencia").value.trim() || "Público";
    const cant = parseInt(document.getElementById("entrada-cantidad").value) || 1;

    if (!nombre) return alert("Ingresa tu nombre para generar la entrada.");
    if (entradaActual.precio === 5 && ref === "Público") {
        return alert("Para la tarifa de S/ 5.00 indica de qué técnico o sede eres familiar/conocido.");
    }

    const total = (entradaActual.precio * cant).toFixed(2);
    const codigo = "TLK-" + Math.floor(100000 + Math.random() * 900000);
    const qrPayload = `TELETICKET SHALI | ${codigo} | ${entradaActual.tipo} x${cant} | TOTAL:S/${total} | TITULAR:${nombre.toUpperCase()} | REF:${ref}`;

    const qrBox = document.getElementById("qrcode-entrada");
    qrBox.innerHTML = "";
    new QRCode(qrBox, { text: qrPayload, width: 150, height: 150 });

    document.getElementById("etk-total").textContent = `TOTAL: S/ ${total}`;
    document.getElementById("etk-datos").innerHTML = `
        <p><strong>CÓDIGO:</strong> ${codigo}</p>
        <p><strong>TITULAR:</strong> ${nombre.toUpperCase()}</p>
        <p><strong>TARIFA:</strong> ${entradaActual.tipo} (x${cant})</p>
        <p><strong>INVITADO DE:</strong> ${ref}</p>
    `;
    document.getElementById("entrada-resultado-box").classList.remove("hidden");
}

function cargarPaginaUbicacion() {
    document.getElementById("loc-recinto").textContent = EVENTO_CONFIG.recinto;
    document.getElementById("loc-direccion").textContent = EVENTO_CONFIG.direccion;
    document.getElementById("loc-referencia").textContent = EVENTO_CONFIG.referencia;
    document.getElementById("loc-fecha").textContent = EVENTO_CONFIG.fechaTexto;
    document.getElementById("loc-apertura").textContent = EVENTO_CONFIG.horaApertura;
    document.getElementById("loc-inicio").textContent = EVENTO_CONFIG.horaInicio;
    document.getElementById("mapa-iframe").src = EVENTO_CONFIG.mapaEmbedUrl;
}