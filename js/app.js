let seleccionesApuesta = {};
let votosCartelera = JSON.parse(localStorage.getItem("velada_shali_votos_v2")) || {};
let entradaActual = { tipo: "ENTRADA GENERAL", precio: 10 };
let audioCtx = null;
let musicaActiva = false;
let loopMusicaTimer = null;

document.addEventListener("DOMContentLoaded", () => {
    iniciarChispasCanvas();
    configurarMenuMovil();
    crearBotonMusicaArena();

    const pagina = document.body.dataset.page;

    if (pagina === "inicio") {
        gestionarIntroUnica();
        iniciarContador();
        renderizarVitrinaEstelar();
        renderizarPatrocinadores();
    } else if (pagina === "peleas") {
        renderizarPeleasConVotacion();
        inicializarComparadorPeleas();
    } else if (pagina === "previa") {
        renderizarPaginaPrevia();
    } else if (pagina === "apuestas") {
        renderizarTerminalApuestas();
    } else if (pagina === "ubicacion") {
        cargarPaginaUbicacion();
    }
});

function renderizarPaginaPrevia() {
    const estelarBox = document.getElementById("previa-estelar-destacada");
    const gridCont = document.getElementById("contenedor-previa");
    const estelarIdx = PELEAS_DATA.findIndex(p => p.esEstelar);
    const estelar = estelarIdx !== -1 ? PELEAS_DATA[estelarIdx] : PELEAS_DATA[0];

    if (estelarBox) {
        estelarBox.innerHTML = `
            <article class="fight-card estelar-card">
                <div class="estelar-ribbon">👑 CAREO ESTELAR DE LA NOCHE • TENSIÓN AL MÁXIMO</div>
                <div class="fighters-grid">
                    <div class="fighter-box">
                        ${renderizarAvatarHTML(estelar.peleador1)}
                        <h3>${estelar.peleador1.nombre}</h3>
                        <p class="apodo">"${estelar.peleador1.apodo}"</p>
                        <p style="font-style:italic; color:#e2e8f0; font-size:0.86rem; margin:0.7rem 0;">“${estelar.peleador1.previaQuote}”</p>
                        <button class="btn-ficha" onclick="abrirFichaTecnica(${estelarIdx === -1 ? 0 : estelarIdx}, 1)">📋 VER FICHA</button>
                    </div>
                    <div class="vs-emblem">VS</div>
                    <div class="fighter-box">
                        ${renderizarAvatarHTML(estelar.peleador2)}
                        <h3>${estelar.peleador2.nombre}</h3>
                        <p class="apodo">"${estelar.peleador2.apodo}"</p>
                        <p style="font-style:italic; color:#e2e8f0; font-size:0.86rem; margin:0.7rem 0;">“${estelar.peleador2.previaQuote}”</p>
                        <button class="btn-ficha" onclick="abrirFichaTecnica(${estelarIdx === -1 ? 0 : estelarIdx}, 2)">📋 VER FICHA</button>
                    </div>
                </div>
            </article>
        `;
    }

    if (gridCont) {
        gridCont.innerHTML = PELEAS_DATA.map((pelea, idx) => `
            <div class="previa-card ${pelea.esEstelar ? "estelar-previa" : ""}">
                <div class="previa-header">🎙️ ${pelea.orden}</div>
                <div class="previa-quote-item">
                    ${renderizarMiniAvatar(pelea.peleador1)}
                    <div style="flex:1;">
                        <strong>${pelea.peleador1.nombre}</strong>
                        <p>“${pelea.peleador1.previaQuote}”</p>
                        <button class="btn-ficha" style="margin-top:0.5rem; padding:0.3rem 0.7rem; font-size:0.7rem;" onclick="abrirFichaTecnica(${idx}, 1)">Ver Ficha</button>
                    </div>
                </div>
                <div class="previa-quote-item rival">
                    ${renderizarMiniAvatar(pelea.peleador2)}
                    <div style="flex:1;">
                        <strong>${pelea.peleador2.nombre}</strong>
                        <p>“${pelea.peleador2.previaQuote}”</p>
                        <button class="btn-ficha" style="margin-top:0.5rem; padding:0.3rem 0.7rem; font-size:0.7rem;" onclick="abrirFichaTecnica(${idx}, 2)">Ver Ficha</button>
                    </div>
                </div>
            </div>
        `).join("");
    }
}

function configurarMenuMovil() {
    const btn = document.getElementById("menu-toggle");
    const nav = document.getElementById("nav-links");
    if (!btn || !nav) return;

    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    document.body.appendChild(backdrop);

    const toggleMenu = (abrir) => {
        const estado = typeof abrir === "boolean" ? abrir : !nav.classList.contains("active");
        nav.classList.toggle("active", estado);
        backdrop.classList.toggle("active", estado);
    };

    btn.addEventListener("click", () => toggleMenu());
    backdrop.addEventListener("click", () => toggleMenu(false));
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => toggleMenu(false)));
}

/* =========================================================
   1. INTRO ÚNICA POR SESIÓN
   ========================================================= */
function gestionarIntroUnica() {
    const overlay = document.getElementById("intro-overlay");
    if (!overlay) return;

    if (sessionStorage.getItem("velada_shali_intro_vista") === "1") {
        overlay.remove();
        return;
    }

    sessionStorage.setItem("velada_shali_intro_vista", "1");
    const barra = document.getElementById("intro-progress");
    let pct = 0;
    const timer = setInterval(() => {
        pct += 5;
        if (barra) barra.style.width = `${pct}%`;
        if (pct >= 100) {
            clearInterval(timer);
            setTimeout(cerrarIntro, 200);
        }
    }, 75);
}

function cerrarIntro() {
    const overlay = document.getElementById("intro-overlay");
    if (overlay) {
        overlay.classList.add("fade-out");
        setTimeout(() => overlay.remove(), 600);
    }
    tocarCampanaRing();
}

/* =========================================================
   2. AUDIO DE ARENA Y CAMPANA
   ========================================================= */
function crearBotonMusicaArena() {
    const btn = document.createElement("button");
    btn.id = "btn-musica-arena";
    btn.className = "music-fab";
    btn.innerHTML = "🎵 Música Arena: OFF";
    btn.onclick = toggleMusicaArena;
    document.body.appendChild(btn);
}

function iniciarAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
}

function tocarCampanaRing() {
    try {
        iniciarAudioCtx();
        const now = audioCtx.currentTime;
        [880, 1320, 1760].forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.08 / (idx + 1), now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 1.4);
        });
    } catch (e) {}
}

function toggleMusicaArena() {
    const btn = document.getElementById("btn-musica-arena");
    if (musicaActiva) {
        musicaActiva = false;
        clearInterval(loopMusicaTimer);
        btn.classList.remove("playing");
        btn.innerHTML = "🎵 Música Arena: OFF";
        return;
    }
    iniciarAudioCtx();
    musicaActiva = true;
    btn.classList.add("playing");
    btn.innerHTML = "🔊 Música Arena: ON";

    const notas = [65.41, 65.41, 77.78, 87.31, 65.41, 65.41, 98.00, 87.31];
    let i = 0;
    const pulso = () => {
        if (!musicaActiva) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filtro = audioCtx.createBiquadFilter();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(notas[i % notas.length], now);
        filtro.type = "lowpass";
        filtro.frequency.setValueAtTime(260, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(filtro);
        filtro.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
        i++;
    };
    pulso();
    loopMusicaTimer = setInterval(pulso, 420);
}

/* =========================================================
   3. CHISPAS DE FUEGO
   ========================================================= */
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

    const total = w < 768 ? 25 : 55;
    const chispas = Array.from({ length: total }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + 0.8,
        vy: -(Math.random() * 1.1 + 0.4), vx: (Math.random() - 0.5) * 0.5, a: Math.random() * 0.7 + 0.2
    }));

    function loop() {
        ctx.clearRect(0, 0, w, h);
        chispas.forEach(c => {
            c.x += c.vx; c.y += c.vy;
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

/* =========================================================
   4. INICIO: CONTADOR, VITRINA ESTELAR Y LOGOS DE PATROCINADORES
   ========================================================= */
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

function renderizarVitrinaEstelar() {
    const cont = document.getElementById("vitrina-estelar");
    if (!cont) return;
    const estelar = PELEAS_DATA.find(p => p.esEstelar) || PELEAS_DATA[0];
    cont.innerHTML = `
        <article class="fight-card estelar-card">
            <div class="estelar-ribbon">👑 COMBATE ESTELAR DE LA NOCHE • POR EL CINTURÓN DORADO SHALI</div>
            <div class="fighters-grid">
                <div class="fighter-box">
                    ${renderizarAvatarHTML(estelar.peleador1)}
                    <h3>${estelar.peleador1.nombre}</h3>
                    <p class="apodo">"${estelar.peleador1.apodo}"</p>
                    <p class="meta-info">Récord: ${estelar.peleador1.ficha.record} • Peso: ${estelar.peleador1.ficha.peso}</p>
                </div>
                <div class="vs-emblem">VS</div>
                <div class="fighter-box">
                    ${renderizarAvatarHTML(estelar.peleador2)}
                    <h3>${estelar.peleador2.nombre}</h3>
                    <p class="apodo">"${estelar.peleador2.apodo}"</p>
                    <p class="meta-info">Récord: ${estelar.peleador2.ficha.record} • Peso: ${estelar.peleador2.ficha.peso}</p>
                </div>
            </div>
            <div style="text-align:center; margin-top:1.2rem;">
                <a href="peleas.html" class="btn-primary">VER FICHAS TÉCNICAS Y VOTAR</a>
            </div>
        </article>
    `;
}

function renderizarPatrocinadores() {
    const grid = document.getElementById("sponsors-grid");
    if (!grid) return;
    grid.innerHTML = PATROCINADORES_DATA.map(sp => `
        <div class="sponsor-card">
            <span class="sponsor-tag">${sp.tag}</span>
            <div class="sponsor-logo-wrapper">
                <img src="${sp.logo}" alt="Logo ${sp.nombre}" class="sponsor-logo-img"
                     onerror="this.outerHTML='<span class=\\'sponsor-fallback-text\\'>${sp.nombre}</span>'">
            </div>
            <p class="sponsor-rubro">${sp.rubro}</p>
        </div>
    `).join("");
}

/* =========================================================
   5. PELEAS, FICHAS RESALTADAS, VOTACIÓN Y LA PREVIA
   ========================================================= */
function renderizarAvatarHTML(peleador) {
    const ini = peleador.nombre.split(" ").map(p => p[0]).slice(0, 2).join("");
    const pos = peleador.encuadre || "center 18%";
    if (peleador.foto) {
        return `
            <div class="avatar-ring">
                <img src="${peleador.foto}" alt="${peleador.nombre}" class="avatar-inner"
                     style="object-position: ${pos};"
                     onerror="this.outerHTML='<div class=\\'avatar-inner\\'>${ini}</div>'">
            </div>
        `;
    }
    return `<div class="avatar-ring"><div class="avatar-inner">${ini}</div></div>`;
}

function renderizarMiniAvatar(peleador) {
    const ini = peleador.nombre.split(" ").map(p => p[0]).slice(0, 2).join("");
    const pos = peleador.encuadre || "center 18%";
    if (peleador.foto) {
        return `<img src="${peleador.foto}" alt="${peleador.nombre}" class="bet-mini-avatar"
                     style="object-position: ${pos};"
                     onerror="this.outerHTML='<div class=\\'bet-mini-avatar\\'>${ini}</div>'">`;
    }
    return `<div class="bet-mini-avatar">${ini}</div>`;
}

function renderizarPeleasConVotacion() {
    const cont = document.getElementById("lista-peleas");
    if (!cont) return;

    cont.innerHTML = PELEAS_DATA.map((pelea, idx) => {
        const votoData = votosCartelera[pelea.id] || { p1: 1, p2: 1, miVoto: null };
        const total = votoData.p1 + votoData.p2;
        const pct1 = Math.round((votoData.p1 / total) * 100);
        const pct2 = 100 - pct1;

        return `
            <article class="fight-card ${pelea.esEstelar ? "estelar-card" : ""}">
                ${pelea.esEstelar ? `<div class="estelar-ribbon">👑 FUNCIÓN ESTELAR DE LA NOCHE • CINTURÓN DORADO SHALI</div>` : ""}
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

                <!-- VOTA POR EL TUYO -->
                <div class="vote-box-fight">
                    <div class="vote-box-title">🗳️ VOTA POR EL TUYO (${total} VOTOS)</div>
                    <div class="vote-btns-row">
                        <button class="btn-vota-tuyo ${votoData.miVoto === "p1" ? "voted" : ""}" onclick="votarPorPeleador('${pelea.id}', 'p1')">
                            🔥 ${pelea.peleador1.nombre} (${pct1}%)
                        </button>
                        <button class="btn-vota-tuyo ${votoData.miVoto === "p2" ? "voted" : ""}" onclick="votarPorPeleador('${pelea.id}', 'p2')">
                            ⚡ ${pelea.peleador2.nombre} (${pct2}%)
                        </button>
                    </div>
                    <div class="vote-progress-bar">
                        <div class="vote-fill-1" style="width:${pct1}%"></div>
                        <div class="vote-fill-2" style="width:${pct2}%"></div>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function votarPorPeleador(peleaId, lado) {
    if (!votosCartelera[peleaId]) {
        votosCartelera[peleaId] = { p1: 1, p2: 1, miVoto: null };
    }
    const registro = votosCartelera[peleaId];

    // Si ya votó por ese lado, no duplica infinito; si cambia de voto, actualiza
    if (registro.miVoto === lado) return;
    if (registro.miVoto && registro[registro.miVoto] > 1) {
        registro[registro.miVoto]--;
    }
    registro[lado]++;
    registro.miVoto = lado;

    localStorage.setItem("velada_shali_votos_v2", JSON.stringify(votosCartelera));
    renderizarPeleasConVotacion();
}

function renderizarSeccionPrevia() {
    const cont = document.getElementById("contenedor-previa");
    if (!cont) return;

    cont.innerHTML = PELEAS_DATA.map(pelea => `
        <div class="previa-card ${pelea.esEstelar ? "estelar-previa" : ""}">
            <div class="previa-header">🎙️ ${pelea.orden}</div>
            <div class="previa-quote-item">
                ${renderizarMiniAvatar(pelea.peleador1)}
                <div>
                    <strong>${pelea.peleador1.nombre}</strong>
                    <p>“${pelea.peleador1.previaQuote}”</p>
                </div>
            </div>
            <div class="previa-quote-item rival">
                ${renderizarMiniAvatar(pelea.peleador2)}
                <div>
                    <strong>${pelea.peleador2.nombre}</strong>
                    <p>“${pelea.peleador2.previaQuote}”</p>
                </div>
            </div>
        </div>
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
        <div style="text-align:center; margin-bottom:0.8rem;">
            ${renderizarAvatarHTML(p)}
            <h2 style="font-size:2.3rem; line-height:1;">${p.nombre}</h2>
            <p class="gold-text" style="font-weight:800;">"${p.apodo}" • ${p.sede}</p>
            <p style="font-style:italic; color:var(--muted); font-size:0.84rem; margin-top:0.35rem;">“${f.frase}”</p>
        </div>

        <!-- DATOS MÁS IMPORTANTES RESALTADOS -->
        <div class="ficha-highlights">
            <div class="highlight-pill"><small>RÉCORD</small><strong>${f.record.split(" ")[0]}</strong></div>
            <div class="highlight-pill"><small>PESO</small><strong>${f.peso}</strong></div>
            <div class="highlight-pill"><small>ESTATURA</small><strong>${f.altura}</strong></div>
            <div class="highlight-pill"><small>GUARDIA</small><strong>${f.guardia}</strong></div>
        </div>

        <div class="arma-secreta-box">
            <strong>💥 GOLPE LETAL / ESPECIALIDAD:</strong> ${f.armaSecreta}
        </div>

        <div class="ficha-specs-grid">
            <div><strong>Edad:</strong> ${f.edad}</div>
            <div><strong>Alcance:</strong> ${f.alcance}</div>
            <div style="grid-column: span 2;"><strong>Perfil Técnico:</strong> ${f.especialidad}</div>
        </div>

        <p style="font-size:0.83rem; color:var(--muted); margin-bottom:1rem;">${f.biografia}</p>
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

/* =========================================================
   6. APUESTAS CON QR PARA CAJA
   ========================================================= */
function renderizarTerminalApuestas() {
    const cont = document.getElementById("apuestas-enfrentamientos");
    if (!cont) return;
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

/* =========================================================
   7. TELETICKET & UBICACIÓN
   ========================================================= */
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