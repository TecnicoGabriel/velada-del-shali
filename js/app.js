const FIREBASE_DB_URL = "https://velada-del-shali-default-rtdb.firebaseio.com";

let seleccionesApuesta = {};
let preseleccionVoto = {};

function obtenerDeviceId() {
    let id = localStorage.getItem("velada_shali_device_id");
    if (!id) {
        id = "usr_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 8);
        localStorage.setItem("velada_shali_device_id", id);
    }
    return id;
}

// Carga y cuenta todos los votos reales desde Firebase sin caché
async function cargarVotosReales() {
    const deviceId = obtenerDeviceId();
    try {
        const res = await fetch(`${FIREBASE_DB_URL}/votos.json?t=${Date.now()}`, {
            cache: "no-store"
        });
        if (!res.ok) throw new Error("Error HTTP " + res.status);
        const dataNube = await res.json();

        PELEAS_DATA.forEach(pelea => {
            const registrosPelea = (dataNube && dataNube[pelea.id]) || {};
            let p1 = 0;
            let p2 = 0;
            let miVotoConfirmado = null;

            Object.entries(registrosPelea).forEach(([uid, eleccion]) => {
                if (eleccion === "p1") p1++;
                if (eleccion === "p2") p2++;
                if (uid === deviceId) miVotoConfirmado = eleccion;
            });

            votosCartelera[pelea.id] = { p1, p2, miVoto: miVotoConfirmado };
        });
        renderizarPeleasConVotacion();
    } catch (e) {
        console.warn("No se pudo conectar a Firebase (revisa las Reglas .read/.write):", e);
    }
}

function renderizarPeleasConVotacion() {
    const cont = document.getElementById("lista-peleas");
    if (!cont) return;

    cont.innerHTML = PELEAS_DATA.map((pelea, idx) => {
        const votoData = votosCartelera[pelea.id] || { p1: 0, p2: 0, miVoto: null };
        const total = votoData.p1 + votoData.p2;
        const pct1 = total === 0 ? 50 : Math.round((votoData.p1 / total) * 100);
        const pct2 = total === 0 ? 50 : 100 - pct1;

        const elegidoTemp = preseleccionVoto[pelea.id] || null;
        const activoP1 = votoData.miVoto === "p1" || elegidoTemp === "p1";
        const activoP2 = votoData.miVoto === "p2" || elegidoTemp === "p2";

        let accionHtml = "";
        if (votoData.miVoto) {
            const nombreVotado = votoData.miVoto === "p1" ? pelea.peleador1.nombre : pelea.peleador2.nombre;
            accionHtml = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-top:0.65rem; flex-wrap:wrap;">
                    <span style="font-size:0.74rem; color:#4ade80; font-weight:800;">✔ Voto registrado por ${nombreVotado}</span>
                    <button type="button" onclick="quitarVotoReal('${pelea.id}')" style="background:rgba(225,29,72,0.18); border:1px solid var(--red); color:#fda4af; padding:0.35rem 0.7rem; border-radius:6px; font-size:0.72rem; font-weight:800; cursor:pointer;">
                        🗑️ Quitar / Cambiar voto
                    </button>
                </div>
            `;
        } else if (elegidoTemp) {
            const nombreTemp = elegidoTemp === "p1" ? pelea.peleador1.nombre : pelea.peleador2.nombre;
            accionHtml = `
                <div style="display:flex; gap:0.5rem; margin-top:0.65rem;">
                    <button type="button" onclick="enviarVotoReal('${pelea.id}')" class="btn-primary" style="flex:1; padding:0.55rem; font-size:0.76rem;">
                        📩 ENVIAR VOTO POR ${nombreTemp}
                    </button>
                    <button type="button" onclick="cancelarPreseleccion('${pelea.id}')" class="btn-secondary" style="padding:0.55rem 0.8rem; font-size:0.74rem;">
                        ✕
                    </button>
                </div>
            `;
        }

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

                <div class="vote-box-fight">
                    <div class="vote-box-title">🗳️ VOTA POR EL TUYO • ${total} VOTOS REALES</div>
                    <div class="vote-btns-row">
                        <button type="button" class="btn-vota-tuyo ${activoP1 ? "voted" : ""}" onclick="seleccionarOpcionVoto('${pelea.id}', 'p1')">
                            🔥 ${pelea.peleador1.nombre} • ${votoData.p1} (${pct1}%)
                        </button>
                        <button type="button" class="btn-vota-tuyo ${activoP2 ? "voted" : ""}" onclick="seleccionarOpcionVoto('${pelea.id}', 'p2')">
                            ⚡ ${pelea.peleador2.nombre} • ${votoData.p2} (${pct2}%)
                        </button>
                    </div>
                    <div class="vote-progress-bar">
                        <div class="vote-fill-1" style="width:${pct1}%"></div>
                        <div class="vote-fill-2" style="width:${pct2}%"></div>
                    </div>
                    ${accionHtml}
                </div>
            </article>
        `;
    }).join("");
}

function seleccionarOpcionVoto(peleaId, lado) {
    const votoData = votosCartelera[peleaId];
    // Si ya envió voto confirmado y toca el mismo botón, se lo quita
    if (votoData && votoData.miVoto === lado) {
        quitarVotoReal(peleaId);
        return;
    }
    // Si ya tenía voto confirmado en el otro peleador, primero lo limpia para cambiar
    if (votoData && votoData.miVoto && votoData.miVoto !== lado) {
        quitarVotoReal(peleaId, lado);
        return;
    }
    // Si aún no envía: alterna selección (tocar de nuevo desmarca)
    if (preseleccionVoto[peleaId] === lado) {
        delete preseleccionVoto[peleaId];
    } else {
        preseleccionVoto[peleaId] = lado;
    }
    renderizarPeleasConVotacion();
}

function cancelarPreseleccion(peleaId) {
    delete preseleccionVoto[peleaId];
    renderizarPeleasConVotacion();
}

async function enviarVotoReal(peleaId) {
    const lado = preseleccionVoto[peleaId];
    if (!lado) return;
    const deviceId = obtenerDeviceId();

    delete preseleccionVoto[peleaId];
    if (!votosCartelera[peleaId]) votosCartelera[peleaId] = { p1: 0, p2: 0, miVoto: null };
    votosCartelera[peleaId][lado]++;
    votosCartelera[peleaId].miVoto = lado;
    renderizarPeleasConVotacion();

    try {
        await fetch(`${FIREBASE_DB_URL}/votos/${peleaId}/${deviceId}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lado)
        });
        await cargarVotosReales();
    } catch (e) {
        alert("No se pudo enviar el voto. Verifica tu conexión o las reglas de Firebase.");
    }
}

async function quitarVotoReal(peleaId, nuevoLadoOpcional = null) {
    const deviceId = obtenerDeviceId();
    const votoData = votosCartelera[peleaId];

    if (votoData && votoData.miVoto) {
        const anterior = votoData.miVoto;
        if (votoData[anterior] > 0) votoData[anterior]--;
        votoData.miVoto = null;
    }
    if (nuevoLadoOpcional) {
        preseleccionVoto[peleaId] = nuevoLadoOpcional;
    }
    renderizarPeleasConVotacion();

    try {
        await fetch(`${FIREBASE_DB_URL}/votos/${peleaId}/${deviceId}.json`, {
            method: "DELETE"
        });
        await cargarVotosReales();
    } catch (e) {
        console.error("Error al eliminar voto:", e);
    }
}
let votosCartelera = {};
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
        cargarVotosReales();
        setInterval(cargarVotosReales, 8000);
        inicializarComparadorPeleas();
    } else if (pagina === "previa") {
        renderizarPaginaPrevia();
    } else if (pagina === "apuestas") {
        renderizarTerminalApuestas();
    } else if (pagina === "ubicacion") {
        cargarPaginaUbicacion();
    }
});

/* =========================================================
   1. MENÚ MÓVIL CON BACKDROP
   ========================================================= */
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
   2. INTRO ÚNICA POR SESIÓN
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
   3. MÚSICA ÉPICA DE ARENA Y CAMPANA DE BOXEO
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
   4. CHISPAS DE FUEGO EN CANVAS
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

/* =========================================================
   5. INICIO: CONTADOR, VITRINA ESTELAR Y PATROCINADORES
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
            <div style="text-align:center; margin-top:1.1rem;">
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
   6. PELEAS, VOTOS REALES EN FIREBASE Y FICHAS TÉCNICAS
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

async function cargarVotosReales() {
    try {
        const res = await fetch(`${FIREBASE_DB_URL}/votos.json`);
        const dataNube = await res.json();
        const misVotosLocales = JSON.parse(localStorage.getItem("velada_shali_mis_votos")) || {};

        PELEAS_DATA.forEach(pelea => {
            const remoto = (dataNube && dataNube[pelea.id]) || { p1: 0, p2: 0 };
            votosCartelera[pelea.id] = {
                p1: remoto.p1 || 0,
                p2: remoto.p2 || 0,
                miVoto: misVotosLocales[pelea.id] || null
            };
        });
        renderizarPeleasConVotacion();
    } catch (e) {
        console.warn("Sincronización pendiente con Firebase:", e);
    }
}

function renderizarPeleasConVotacion() {
    const cont = document.getElementById("lista-peleas");
    if (!cont) return;

    const misVotosLocales = JSON.parse(localStorage.getItem("velada_shali_mis_votos")) || {};

    cont.innerHTML = PELEAS_DATA.map((pelea, idx) => {
        const votoData = votosCartelera[pelea.id] || { p1: 0, p2: 0, miVoto: misVotosLocales[pelea.id] || null };
        const total = votoData.p1 + votoData.p2;
        const pct1 = total === 0 ? 50 : Math.round((votoData.p1 / total) * 100);
        const pct2 = total === 0 ? 50 : 100 - pct1;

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

                <!-- VOTA POR EL TUYO EN TIEMPO REAL -->
                <div class="vote-box-fight">
                    <div class="vote-box-title">🗳️ VOTA POR EL TUYO • ${total} VOTOS EN VIVO</div>
                    <div class="vote-btns-row">
                        <button class="btn-vota-tuyo ${votoData.miVoto === "p1" ? "voted" : ""}" onclick="votarPorPeleador('${pelea.id}', 'p1')">
                            🔥 ${pelea.peleador1.nombre} • ${votoData.p1} (${pct1}%)
                        </button>
                        <button class="btn-vota-tuyo ${votoData.miVoto === "p2" ? "voted" : ""}" onclick="votarPorPeleador('${pelea.id}', 'p2')">
                            ⚡ ${pelea.peleador2.nombre} • ${votoData.p2} (${pct2}%)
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

async function votarPorPeleador(peleaId, lado) {
    const misVotosLocales = JSON.parse(localStorage.getItem("velada_shali_mis_votos")) || {};
    const votoAnterior = misVotosLocales[peleaId];

    if (votoAnterior === lado) return;

    let actual = { p1: 0, p2: 0 };
    try {
        const res = await fetch(`${FIREBASE_DB_URL}/votos/${peleaId}.json`);
        const data = await res.json();
        if (data) actual = { p1: data.p1 || 0, p2: data.p2 || 0 };
    } catch (e) {}

    if (votoAnterior && actual[votoAnterior] > 0) {
        actual[votoAnterior]--;
    }
    actual[lado]++;

    misVotosLocales[peleaId] = lado;
    localStorage.setItem("velada_shali_mis_votos", JSON.stringify(misVotosLocales));

    votosCartelera[peleaId] = { ...actual, miVoto: lado };
    renderizarPeleasConVotacion();

    try {
        await fetch(`${FIREBASE_DB_URL}/votos/${peleaId}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(actual)
        });
    } catch (e) {
        console.error("Error al guardar voto en Firebase:", e);
    }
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
            <h2 style="font-size:2.2rem; line-height:1;">${p.nombre}</h2>
            <p class="gold-text" style="font-weight:800;">"${p.apodo}" • ${p.sede}</p>
            <p style="font-style:italic; color:var(--muted); font-size:0.82rem; margin-top:0.35rem;">“${f.frase}”</p>
        </div>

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

        <p style="font-size:0.82rem; color:var(--muted); margin-bottom:0.9rem;">${f.biografia}</p>
        <h4 style="color:var(--gold); margin-bottom:0.55rem; font-size:0.88rem;">ATRIBUTOS DE COMBATE</h4>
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
   7. PÁGINA LA PREVIA (FACE-OFF & DECLARACIONES)
   ========================================================= */
function renderizarPaginaPrevia() {
    const estelarBox = document.getElementById("previa-estelar-destacada");
    const gridCont = document.getElementById("contenedor-previa");
    const estelarIdx = PELEAS_DATA.findIndex(p => p.esEstelar);
    const estelar = estelarIdx !== -1 ? PELEAS_DATA[estelarIdx] : PELEAS_DATA[0];

    if (estelarBox) {
        estelarBox.innerHTML = `
            <article class="fight-card estelar-card" style="max-width:880px; margin:0 auto;">
                <div class="estelar-ribbon">👑 CAREO ESTELAR DE LA NOCHE • TENSIÓN AL MÁXIMO</div>
                <div class="fighters-grid">
                    <div class="fighter-box">
                        ${renderizarAvatarHTML(estelar.peleador1)}
                        <h3>${estelar.peleador1.nombre}</h3>
                        <p class="apodo">"${estelar.peleador1.apodo}"</p>
                        <p style="font-style:italic; color:#e2e8f0; font-size:0.82rem; margin:0.6rem 0;">“${estelar.peleador1.previaQuote}”</p>
                        <button class="btn-ficha" onclick="abrirFichaTecnica(${estelarIdx === -1 ? 0 : estelarIdx}, 1)">📋 VER FICHA</button>
                    </div>
                    <div class="vs-emblem">VS</div>
                    <div class="fighter-box">
                        ${renderizarAvatarHTML(estelar.peleador2)}
                        <h3>${estelar.peleador2.nombre}</h3>
                        <p class="apodo">"${estelar.peleador2.apodo}"</p>
                        <p style="font-style:italic; color:#e2e8f0; font-size:0.82rem; margin:0.6rem 0;">“${estelar.peleador2.previaQuote}”</p>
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
                        <button class="btn-ficha" style="margin-top:0.45rem; padding:0.28rem 0.65rem; font-size:0.68rem;" onclick="abrirFichaTecnica(${idx}, 1)">Ver Ficha</button>
                    </div>
                </div>
                <div class="previa-quote-item rival">
                    ${renderizarMiniAvatar(pelea.peleador2)}
                    <div style="flex:1;">
                        <strong>${pelea.peleador2.nombre}</strong>
                        <p>“${pelea.peleador2.previaQuote}”</p>
                        <button class="btn-ficha" style="margin-top:0.45rem; padding:0.28rem 0.65rem; font-size:0.68rem;" onclick="abrirFichaTecnica(${idx}, 2)">Ver Ficha</button>
                    </div>
                </div>
            </div>
        `).join("");
    }
}

/* =========================================================
   8. APUESTAS CON QR PARA CAJA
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
   9. TELETICKET & UBICACIÓN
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