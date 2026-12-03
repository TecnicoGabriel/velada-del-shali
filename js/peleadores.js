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
// PATROCINADORES CON IMAGEN REAL (Guarda tus logos en img/logos/)
// =========================================================
const PATROCINADORES_DATA = [
    { nombre: "ALFIL", logo: "img/logos/alfil.png", rubro: "Consultoría & TI", tag: "MAIN SPONSOR" },
    { nombre: "SONDA", logo: "img/logos/sonda.png", rubro: "Transformación Digital", tag: "TECH PARTNER" },
    { nombre: "CANVIA", logo: "img/logos/canvia.png", rubro: "Soluciones Cloud & TI", tag: "CLOUD SPONSOR" },
    { nombre: "FRITZ SPORT", logo: "img/logos/fritz-sport.png", rubro: "Guantes & Indumentaria", tag: "EQUIPO OFICIAL" },
    { nombre: "YOLU ORIGINAL", logo: "img/logos/yolu-original.png", rubro: "Calzado & Streetwear", tag: "ESTILO OFICIAL" },
    { nombre: "BANCO PICHINCHA", logo: "img/logos/banco-pichincha.png", rubro: "Auspiciador Financiero", tag: "AUSPICIADOR ORO" },
    { nombre: "RADIO RPP", logo: "img/logos/radio-rpp.png", rubro: "Cobertura & Prensa", tag: "MEDIA PARTNER" },
    { nombre: "FIBERPRO", logo: "img/logos/fiberpro.png", rubro: "Fibra Óptica Ultra Rápida", tag: "STREAMING OFICIAL" }
];

// =========================================================
// CARTELERA DE PELEAS (esEstelar: true marca la Función Estelar)
// =========================================================
const PELEAS_DATA = [
    {
        id: "pelea-6",
        esEstelar: true, // <-- FUNCIÓN ESTELAR DE LA NOCHE
        orden: "⭐ FUNCIÓN ESTELAR • CINTURÓN DORADO SHALI",
        categoria: "CHOQUE DE SEDES • PESO GUSANO",
        cuota1: 1.60,
        cuota2: 1.90,
        peleador1: {
            nombre: "SHALI INDEPENDENCIA",
            apodo: "Berpicito",
            sede: "Sede Independencia",
            foto: "img/shali-independencia.jpg",
            encuadre: "center 18%",
            previaQuote: "Habla como pendejo ese bocon,si se realiza o no la velada, cuando llegue a Independencia le voy a romper el ziki y voy a grabarlo a ese perro.",
            ficha: {
                edad: "20 años", peso: "60 kg", altura: "1.70 m", alcance: "200 cm",
                guardia: "Diestra", record: "7-0-0 (6 KO)",
                armaSecreta: "Golpe al higado",
                especialidad: "7 pajas seguidas",
                frase: "En el rack y en el ring mando yo.",
                biografia: "Doxxeador nato, participo en el hackeo a Magaly Tv en 2021, su cabeza tiene precio.",
                stats: { fuerza: 95, resistencia: 95, tecnica: 95, aguante: 95, velocidad: 100 }
            }
        },
        peleador2: {
            nombre: "SHALI CAYLLOMA",
            apodo: "Marido de Omar",
            sede: "Sede Caylloma",
            foto: "img/shali-caylloma.jpg",
            encuadre: "center 18%",
            previaQuote: "Hago esto para que las siguientes elecciones yo me quede en Independencia ctmr.",
            ficha: {
                edad: "21 años", peso: "65 kg", altura: "1.71 m", alcance: "177 cm",
                guardia: "Zurda", record: "2-0-0 (1 KO)",
                armaSecreta: "Contragolpe Zurdo en Retroceso",
                especialidad: "Soporte Presencial & Jab Rápido",
                frase: "Del centro de Lima salimos con el cinturón.",
                biografia: "Criado en el caos del centro histórico, destaca por su resistencia cardiovascular y contragolpes precisos.",
                stats: { fuerza: 89, resistencia: 91, tecnica: 87, aguante: 88, velocidad: 89 }
            }
        }
    },
    {
        id: "pelea-5",
        esEstelar: false,
        orden: "PELEA #5 • CO-ESTELAR",
        categoria: "DUELO CLÁSICO • PESO MEDIO",
        cuota1: 1.90,
        cuota2: 1.90,
        peleador1: {
            nombre: "SHALI CAMANÁ",
            apodo: "El Martillo de Camaná",
            sede: "Sede Camaná",
            foto: "img/shali-camana.jpg",
            encuadre: "center 18%",
            previaQuote: "San Isidro viene de terno y corbata, pero acá no hay aire acondicionado. Le voy a cerrar todos los tickets a punta de golpes.",
            ficha: {
                edad: "27 años", peso: "76 kg", altura: "1.74 m", alcance: "175 cm",
                guardia: "Diestra", record: "2-1-0",
                armaSecreta: "Uppercut Corto en Corta Distancia",
                especialidad: "Hardware & Presión Constante",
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
            encuadre: "center 18%",
            previaQuote: "Camaná tira golpes al aire; yo trabajo con precisión quirúrgica. Va a ser una clase magistral de boxeo técnico.",
            ficha: {
                edad: "24 años", peso: "75 kg", altura: "1.77 m", alcance: "179 cm",
                guardia: "Diestra", record: "2-1-0",
                armaSecreta: "Esquiva Lateral + Recto 1-2",
                especialidad: "Servidores Corporativos & Técnica Pura",
                frase: "Elegancia financiera y precisión quirúrgica.",
                biografia: "Acostumbrado a tratar con gerentes, entra al ring con la mente fría y una técnica depurada.",
                stats: { fuerza: 83, resistencia: 89, tecnica: 94, aguante: 82, velocidad: 91 }
            }
        }
    },
    {
        id: "pelea-4",
        esEstelar: false,
        orden: "PELEA #4 • RETO DE HONOR",
        categoria: "VIEJA ESCUELA VS NUEVA SANGRE",
        cuota1: 2.10,
        cuota2: 1.75,
        peleador1: {
            nombre: "EX SHALI RÍMAC",
            apodo: "El Renegado del Rímac",
            sede: "Ex-Técnico Rímac",
            foto: "img/ex-shali-rimac.jpg",
            encuadre: "center 18%",
            previaQuote: "Me fui de la empresa pero dejé escuela. A los chibolos de Villa El Salvador todavía les falta calle para ganarme.",
            ficha: {
                edad: "29 años", peso: "79 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Diestra", record: "4-1-0",
                armaSecreta: "Volado Derecho Pesado",
                especialidad: "Veterano de Mil Guardias",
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
            encuadre: "center 18%",
            previaQuote: "Respeto su historia, pero el viernes lo jubilo definitivamente. Tengo aire para correr tres maratones seguidas.",
            ficha: {
                edad: "23 años", peso: "78 kg", altura: "1.76 m", alcance: "178 cm",
                guardia: "Zurda", record: "1-0-0",
                armaSecreta: "Ráfaga de 5 Golpes sin Parar",
                especialidad: "Despliegue Rápido & Cardio Infinito",
                frase: "Desde el sur venimos a jubilar veteranos.",
                biografia: "El más joven y explosivo de la cartelera. Tiene cardio para 12 rounds sin bajar los brazos.",
                stats: { fuerza: 85, resistencia: 94, tecnica: 84, aguante: 87, velocidad: 92 }
            }
        }
    },
    {
        id: "pelea-3",
        esEstelar: false,
        orden: "PELEA #3 • COMBATE ESPECIAL",
        categoria: "PESO LIBRE • SIN TREGUA",
        cuota1: 1.95,
        cuota2: 1.85,
        peleador1: {
            nombre: "SHALI HUAROCHIRÍ",
            apodo: "La Fuerza de la Sierra",
            sede: "Sede Huarochirí",
            foto: "img/shali-huarochiri.jpg",
            encuadre: "center 18%",
            previaQuote: "Diego Monitor cree que con moverse rápido se gana. Cuando lo atrape contra las cuerdas no le va a servir ningún reinicio.",
            ficha: {
                edad: "26 años", peso: "74 kg", altura: "1.71 m", alcance: "172 cm",
                guardia: "Diestra", record: "1-0-0",
                armaSecreta: "Mandíbula de Acero & Presión",
                especialidad: "Antenas en Altura & Resistencia Extrema",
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
            encuadre: "center 18%",
            previaQuote: "Soy el más rápido de toda La Velada. Huarochirí va a ver pantalla azul antes de que termine el primer minuto.",
            ficha: {
                edad: "25 años", peso: "73 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Ambidiestra", record: "1-1-0",
                armaSecreta: "Velocidad de Manos + Cambio de Guardia",
                especialidad: "Diagnóstico Letal & Juego de Piernas",
                frase: "Un golpe mío y te reinicio el sistema.",
                biografia: "Rápido, impredecible y con reflejos felinos. Promete apagarle la pantalla a su rival en el primer asalto.",
                stats: { fuerza: 84, resistencia: 86, tecnica: 91, aguante: 84, velocidad: 94 }
            }
        }
    },
    {
        id: "pelea-2",
        esEstelar: false,
        orden: "PELEA #2 • RETO SORPRESA",
        categoria: "SOPORTE CAMPO VS MESA DE AYUDA",
        cuota1: 1.80,
        cuota2: 2.00,
        peleador1: {
            nombre: "SHALI MIRAFLORES",
            apodo: "El Fibra Óptica",
            sede: "Sede Miraflores",
            foto: "img/shali-miraflores.jpg",
            encuadre: "center 18%",
            previaQuote: "Los Olivos pega fuerte pero es muy lento. Voy a entrar y salir antes de que pueda levantar la guardia.",
            ficha: {
                edad: "25 años", peso: "77 kg", altura: "1.77 m", alcance: "178 cm",
                guardia: "Diestra", record: "1-0-0",
                armaSecreta: "Recto de Derecha Relámpago",
                especialidad: "Velocidad de Luz & Distancia",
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
            encuadre: "center 18%",
            previaQuote: "No necesito correr por todo el ring; con una mano limpia que le conecte a Miraflores se acaba la pelea.",
            ficha: {
                edad: "27 años", peso: "79 kg", altura: "1.75 m", alcance: "176 cm",
                guardia: "Zurda", record: "2-1-0",
                armaSecreta: "Cruzado al Mentón",
                especialidad: "Fuerza Bruta & Corte de Ring",
                frase: "De Los Olivos no sales sin pasar por la lona.",
                biografia: "Potente en el cuerpo a cuerpo, busca acorralar a sus rivales contra las esquinas.",
                stats: { fuerza: 90, resistencia: 85, tecnica: 82, aguante: 90, velocidad: 80 }
            }
        }
    },
    {
        id: "pelea-1",
        esEstelar: false,
        orden: "PELEA #1 • COMBATE INAUGURAL",
        categoria: "APERTURA DE LA VELADA",
        cuota1: 1.90,
        cuota2: 1.90,
        peleador1: {
            nombre: "SHALI CALLAO",
            apodo: "El Puerto Bravo",
            sede: "Sede Callao",
            foto: "img/shali-callao.jpg",
            encuadre: "center 18%",
            previaQuote: "Nos toca abrir la noche y vamos a dejar la valla bien alta. Ate se va a llevar una sorpresa desde el primer campanazo.",
            ficha: {
                edad: "24 años", peso: "72 kg", altura: "1.73 m", alcance: "174 cm",
                guardia: "Diestra", record: "1-0-0",
                armaSecreta: "Juego de Cintura & Combinación 1-2-3",
                especialidad: "Agilidad & Picardía Porteña",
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
            encuadre: "center 18%",
            previaQuote: "Cruzar toda Lima tiene un solo propósito: ganar la primera pelea de La Velada y celebrar con toda la gente del Este.",
            ficha: {
                edad: "26 años", peso: "74 kg", altura: "1.74 m", alcance: "175 cm",
                guardia: "Diestra", record: "1-0-0",
                armaSecreta: "Guardia Alta + Contragolpe Pesado",
                especialidad: "Defensa Sólida & Paciencia",
                frase: "Cruzar Lima entera solo para ganar.",
                biografia: "Difícil de conectar limpio, absorbe la presión y responde con manos pesadas.",
                stats: { fuerza: 86, resistencia: 87, tecnica: 84, aguante: 91, velocidad: 83 }
            }
        }
    }
];