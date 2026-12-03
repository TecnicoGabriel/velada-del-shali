const EVENTO_CONFIG = {
    titulo: "LA VELADA DEL SHALI",
    fechaISO: "2027-01-15T20:00:00",
    fechaTexto: "Viernes 15 de Enero 2027",
    horaApertura: "7:00 PM",
    horaInicio: "8:00 PM",
    recinto: "Arena Técnica Shali - Lima Norte",
    direccion: "Av. Túpac Amaru / Independencia, Lima - Perú",
    referencia: "A 2 cuadras de la estación Naranjal / Plaza Norte",
    mapaEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31221.36537835592!2d-77.0715229!3d-11.9972916!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105ce568c042771%3A0x6072f46c2b26e80!2sIndependencia!5e0!3m2!1ses!2spe!4v1700000000000"
};

// =========================================================
// PATROCINADORES OFICIALES (Aparecen en Inicio y Footer)
// =========================================================
const PATROCINADORES_DATA = [
    { nombre: "ALFIL", rubro: "Consultoría & TI", tag: "MAIN SPONSOR" },
    { nombre: "SONDA", rubro: "Transformación Digital", tag: "TECH PARTNER" },
    { nombre: "CANVIA", rubro: "Soluciones Cloud", tag: "CLOUD SPONSOR" },
    { nombre: "FRITZ SPORT", rubro: "Indumentaria & Guantes", tag: "EQUIPAMIENTO OFICIAL" },
    { nombre: "YOLU ORIGINAL", rubro: "Calzado Urbano", tag: "ESTILO OFICIAL" },
    { nombre: "BANCO PICHINCHA", rubro: "Banca & Auspicio", tag: "AUSPICIADOR ORO" },
    { nombre: "RADIO RPP", rubro: "Cobertura & Prensa", tag: "MEDIA PARTNER" },
    { nombre: "FIBERPRO", rubro: "Internet Ultra Rápido", tag: "STREAMING OFICIAL" }
];

// =========================================================
// CARTELERA DE PELEAS (4 PACTADAS + 2 POR CONFIRMAR)
// Para poner foto: cambia foto: "" por foto: "img/archivo.jpg"
// =========================================================
const PELEAS_DATA = [
    {
        id: "pelea-6",
        orden: "PELEA #6 • EVENTO ESTELAR (MAIN EVENT)",
        categoria: "CHOQUE DE SEDES • PESO PESADO",
        cuota1: 1.55,
        cuota2: 1.95,
        peleador1: {
            nombre: "SHALI INDEPENDENCIA",
            apodo: "Berpicito",
            sede: "Sede Independencia",
            foto: "img/shali-independencia.jpg",
            ficha: {
                edad: "26 años", peso: "82 kg", altura: "1.78 m", alcance: "180 cm",
                guardia: "Diestra", record: "3-0-0 (2 KO)",
                especialidad: "Jalarse la tripa",
                frase: "Pa webon diego monitor.",
                biografia: "Doxxeador profesional,dibujito especializado en sembrar terror y apoyar a ALCAEDA.",
                stats: { fuerza: 93, resistencia: 88, tecnica: 90, aguante: 91, velocidad: 85 }
            }
        },
        peleador2: {
            nombre: "SHALI CAYLLOMA",
            apodo: "La Furia del Centro",
            sede: "Sede Caylloma",
            foto: "img/shali-caylloma.jpg",
            ficha: {
                edad: "25 años", peso: "81 kg", altura: "1.76 m", alcance: "177 cm",
                guardia: "Zurda", record: "2-0-0 (1 KO)",
                especialidad: "Soporte Presencial & Jab Rápido",
                frase: "Del centro de Lima salimos con el cinturón.",
                biografia: "Criado en el caos del centro histórico, destaca por su resistencia cardiovascular y contragolpes precisos.",
                stats: { fuerza: 89, resistencia: 91, tecnica: 87, aguante: 88, velocidad: 89 }
            }
        }
    },
    {
        id: "pelea-5",
        orden: "PELEA #5 • CO-ESTELAR",
        categoria: "DUELO CLÁSICO • PESO MEDIO",
        cuota1: 1.90,
        cuota2: 1.90,
        peleador1: {
            nombre: "SHALI CAMANÁ",
            apodo: "El Martillo de Camaná",
            sede: "Sede Camaná",
            foto: "img/shali-camana.jpg",
            ficha: {
                edad: "27 años", peso: "76 kg", altura: "1.74 m", alcance: "175 cm",
                guardia: "Diestra", record: "2-1-0",
                especialidad: "Hardware & Uppercut Corto",
                frase: "Menos tickets, más nocauts.",
                biografia: "Especialista en reparaciones críticas bajo presión. Nunca retrocede cuando suena la campana.",
                stats: { fuerza: 87, resistencia: 84, tecnica: 89, aguante: 86, velocidad: 87 }
            }
        },
        peleador2: {
            nombre: "SHALI SAN ISIDRO",
            apodo: "El Ejecutivo del Ring",
            sede: "Sede San Isidro",
            foto: "img/shali-sanisidro.jpg",
            ficha: {
                edad: "24 años", peso: "75 kg", altura: "1.77 m", alcance: "179 cm",
                guardia: "Diestra", record: "2-1-0",
                especialidad: "Servidores Corporativos & Esquiva",
                frase: "Elegancia financiera y precisión quirúrgica.",
                biografia: "Acostumbrado a tratar con gerentes, entra al ring con la mente fría y una técnica depurada.",
                stats: { fuerza: 83, resistencia: 89, tecnica: 94, aguante: 82, velocidad: 91 }
            }
        }
    },
    {
        id: "pelea-4",
        orden: "PELEA #4 • RETO DE HONOR",
        categoria: "VIEJA ESCUELA VS NUEVA SANGRE",
        cuota1: 2.10,
        cuota2: 1.75,
        peleador1: {
            nombre: "EX SHALI RÍMAC",
            apodo: "El Renegado del Rímac",
            sede: "Ex-Técnico Rímac",
            foto: "img/ex-shali-rimac.jpg",
            ficha: {
                edad: "29 años", peso: "79 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Diestra", record: "4-1-0",
                especialidad: "Veterano de Mil Guardias & Volado Derecho",
                frase: "Me fui de la empresa, pero sigo siendo el jefe.",
                biografia: "El peleador con más experiencia del cartel. Regresa por una noche para demostrar que la vieja guardia aún manda.",
                stats: { fuerza: 91, resistencia: 80, tecnica: 88, aguante: 89, velocidad: 79 }
            }
        },
        peleador2: {
            nombre: "SHALI VILLA EL SALVADOR",
            apodo: "La Máquina del Sur",
            sede: "Sede Villa El Salvador",
            foto: "img/shali-ves.jpg",
            ficha: {
                edad: "23 años", peso: "78 kg", altura: "1.76 m", alcance: "178 cm",
                guardia: "Zurda", record: "1-0-0",
                especialidad: "Despliegue Rápido & Presión Constante",
                frase: "Desde el sur venimos a jubilar veteranos.",
                biografia: "El más joven y explosivo de la cartelera. Tiene cardio para 12 rounds sin bajar los brazos.",
                stats: { fuerza: 85, resistencia: 94, tecnica: 84, aguante: 87, velocidad: 92 }
            }
        }
    },
    {
        id: "pelea-3",
        orden: "PELEA #3 • COMBATE ESPECIAL",
        categoria: "PESO LIBRE • SIN TREGUA",
        cuota1: 1.95,
        cuota2: 1.85,
        peleador1: {
            nombre: "SHALI HUAROCHIRÍ",
            apodo: "La Fuerza de la Sierra",
            sede: "Sede Huarochirí",
            foto: "img/shali-huarochiri.jpg",
            ficha: {
                edad: "26 años", peso: "74 kg", altura: "1.71 m", alcance: "172 cm",
                guardia: "Diestra", record: "1-0-0",
                especialidad: "Antenas en Altura & Mandíbula de Acero",
                frase: "Acá arriba no nos falta el aire nunca.",
                biografia: "Acostumbrado a trabajar en altura y clima extremo, tiene un aguante sobrehumano al castigo.",
                stats: { fuerza: 88, resistencia: 95, tecnica: 81, aguante: 93, velocidad: 83 }
            }
        },
        peleador2: {
            nombre: "DIEGO MONITOR",
            apodo: "Pantalla Azul KO",
            sede: "Invitado Especial",
            foto: "img/diego-monitor.jpg",
            ficha: {
                edad: "25 años", peso: "73 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Ambidiestra", record: "1-1-0",
                especialidad: "Diagnóstico Letal & Juego de Piernas",
                frase: "Un golpe mío y te reinicio el sistema.",
                biografia: "Rápido, impredecible y con reflejos felinos. Promete apagarle la pantalla a su rival en el primer asalto.",
                stats: { fuerza: 84, resistencia: 86, tecnica: 91, aguante: 84, velocidad: 94 }
            }
        }
    },
    {
        id: "pelea-2",
        orden: "PELEA #2 • RETO SORPRESA",
        categoria: "SOPORTE CAMPO VS MESA DE AYUDA",
        cuota1: 1.80,
        cuota2: 2.00,
        peleador1: {
            nombre: "SHALI MIRAFLORES",
            apodo: "El Fibra Óptica",
            sede: "Sede Miraflores",
            foto: "img/shali-miraflores.jpg",
            ficha: {
                edad: "25 años", peso: "77 kg", altura: "1.77 m", alcance: "178 cm",
                guardia: "Diestra", record: "1-0-0",
                especialidad: "Velocidad de Luz & Recto de Derecha",
                frase: "Conecto el golpe más rápido que tu ping.",
                biografia: "Especialista en enlaces dedicados. Entra al ring con ritmo frenético desde el primer segundo.",
                stats: { fuerza: 84, resistencia: 88, tecnica: 89, aguante: 83, velocidad: 92 }
            }
        },
        peleador2: {
            nombre: "SHALI LOS OLIVOS",
            apodo: "El Rompe Racks",
            sede: "Sede Los Olivos",
            foto: "img/shali-losolivos.jpg",
            ficha: {
                edad: "27 años", peso: "79 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Zurda", record: "2-1-0",
                especialidad: "Fuerza Bruta & Presión en las Cuerdas",
                frase: "De Los Olivos no sales sin pasar por la lona.",
                biografia: "Potente en el cuerpo a cuerpo, busca acorralar a sus rivales contra las esquinas.",
                stats: { fuerza: 90, resistencia: 85, tecnica: 82, aguante: 90, velocidad: 80 }
            }
        }
    },
    {
        id: "pelea-1",
        orden: "PELEA #1 • COMBATE INAUGURAL",
        categoria: "APERTURA DE LA VELADA",
        cuota1: 1.90,
        cuota2: 1.90,
        peleador1: {
            nombre: "SHALI CALLAO",
            apodo: "El Puerto Bravo",
            sede: "Sede Callao",
            foto: "img/shali-callao.jpg",
            ficha: {
                edad: "24 años", peso: "72 kg", altura: "1.73 m", alcance: "174 cm",
                guardia: "Diestra", record: "1-0-0",
                especialidad: "Juego de Cintura & Combinaciones",
                frase: "En el Callao se respeta el cuadrilátero.",
                biografia: "Ágil, esquivo y con mucha picardía para encender al público desde la primera pelea.",
                stats: { fuerza: 82, resistencia: 89, tecnica: 88, aguante: 85, velocidad: 91 }
            }
        },
        peleador2: {
            nombre: "SHALI ATE",
            apodo: "La Muralla del Este",
            sede: "Sede Ate Vitarte",
            foto: "img/shali-ate.jpg",
            ficha: {
                edad: "26 años", peso: "74 kg", altura: "1.74 m", alcance: "175 cm",
                guardia: "Diestra", record: "1-0-0",
                especialidad: "Guardia Cerrada & Contragolpe",
                frase: "Cruzar Lima entera solo para ganar.",
                biografia: "Difícil de conectar limpio, absorbe la presión y responde con manos pesadas.",
                stats: { fuerza: 86, resistencia: 87, tecnica: 84, aguante: 91, velocidad: 83 }
            }
        }
    }
];