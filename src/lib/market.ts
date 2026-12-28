// Fase 2 · Mercado: criterios para puntuar rubros, estados y mensajes para tu red.

export const CRITERIA = [
  { key: "pain", label: "Dolor", weight: 0.35, hint: "¿Cuánta plata pierde por no responder rápido el WhatsApp?" },
  { key: "budget", label: "Puede pagar", weight: 0.25, hint: "¿Le sobra para pagar setup + mensual sin pensarlo mucho?" },
  { key: "reach", label: "Llegada", weight: 0.2, hint: "¿Hay muchos en Tucumán y es fácil hablar con el dueño?" },
  { key: "fit", label: "Encaje con tu demo", weight: 0.2, hint: "¿Lo que ya hiciste (Vale) le sirve casi tal cual?" },
] as const;

export type CriterionKey = (typeof CRITERIA)[number]["key"];

/** Puntaje 0-100 ponderado. */
export function nicheScore(n: Record<CriterionKey, number>): number {
  return Math.round(CRITERIA.reduce((acc, c) => acc + n[c.key] * c.weight, 0) * 20);
}

export const NICHE_STATUSES = {
  elegido: "Elegido",
  quizas: "Quizás",
  descartado: "Descartado",
} as const;

export const REGIONS = {
  tucuman: "Tucumán",
  noa: "NOA",
  argentina: "Argentina",
  latam: "LATAM",
} as const;

export const CONTACT_STATUSES = {
  por_contactar: "Por contactar",
  contactado: "Contactado",
  respondio: "Respondió",
  interesado: "Interesado",
  reunion: "Reunión / demo",
  cliente: "Cliente 🎉",
  no: "No por ahora",
} as const;

export const RELATIONS = {
  familia: "Familia",
  amigo: "Amigo/a",
  conocido: "Conocido/a",
  trabajo: "Trabajo / ex compañero",
  cliente: "Cliente anterior",
} as const;

export const DEMO_LINK = "https://javier-automatizacion-ia.up.railway.app/cv/agente-whatsapp-clinica";

/** Mensajes para tu red. {nombre} y {negocio} se reemplazan solos. */
export const MESSAGE_TEMPLATES = [
  {
    id: "negocio",
    label: "Tiene negocio",
    text:
      "¡Hola {nombre}! ¿Cómo andás? Te cuento en qué ando: armo asistentes con IA que atienden el WhatsApp de un negocio. Responden al toque, a cualquier hora, agendan turnos y le avisan al dueño cuando hay algo importante.\n\nHice uno para una clínica dental, mirá cómo funciona (1 minuto):\n{link}\n\n¿Te serviría algo así para {negocio}? Si querés te lo muestro andando, sin compromiso.",
  },
  {
    id: "referido",
    label: "Pedir un contacto",
    text:
      "¡Hola {nombre}! ¿Todo bien? Te escribo por algo puntual: estoy arrancando con asistentes de IA que atienden el WhatsApp de negocios (responden al instante, agendan turnos y avisan al dueño).\n\nAcá hay un video de 1 minuto:\n{link}\n\n¿Conocés a alguien con un consultorio, centro de estética u otro negocio que reciba muchas consultas por WhatsApp? Me ayudarías un montón pasándome el contacto o reenviándole el video. ¡Gracias!",
  },
  {
    id: "seguimiento",
    label: "Seguimiento",
    text:
      "¡Hola {nombre}! ¿Pudiste ver el video que te pasé? Cualquier duda te la respondo. Y si te pinta, te lo muestro funcionando en 15 minutos con un caso de {negocio}.",
  },
] as const;

export function fillTemplate(text: string, c: { name: string; business: string }): string {
  return text
    .replaceAll("{nombre}", c.name.split(" ")[0] || "")
    .replaceAll("{negocio}", c.business || "tu negocio")
    .replaceAll("{link}", DEMO_LINK);
}

/** Rubros iniciales, puntuados 1-5 (estimación propia: ajustalos con lo que veas en la calle). */
export const SEED_NICHES: Array<{
  name: string;
  examples: string;
  pain: number;
  budget: number;
  reach: number;
  fit: number;
  pitch: string;
  offer: string;
  notes: string;
  status: keyof typeof NICHE_STATUSES;
  region: keyof typeof REGIONS;
}> = [
  {
    name: "Centros de estética",
    examples: "Depilación láser, medicina estética, cosmetología, uñas premium",
    pain: 5, budget: 4, reach: 5, fit: 4,
    pitch: "¿Cuántas consultas de precio te llegan por Instagram y WhatsApp un sábado a la noche, y cuántas quedan sin respuesta?",
    offer: "Agente que responde precios y promos, califica y agenda la sesión o la evaluación. Recordatorios para que no falten.",
    notes: "Muchísimas consultas por IG/WA, ventas por impulso: si no respondés en minutos, reservan en otro lado. Viven de promos y turnos.",
    status: "elegido", region: "tucuman",
  },
  {
    name: "Consultorios odontológicos",
    examples: "Clínicas dentales, ortodoncia, implantes",
    pain: 4, budget: 4, reach: 5, fit: 5,
    pitch: "Te muestro un asistente que atiende el WhatsApp de una clínica dental: responde, pide los datos y agenda el turno solo.",
    offer: "Exactamente Vale: consultas, obra social, turnos en el calendario y aviso a recepción de urgencias.",
    notes: "Tu demo ya es para este rubro: arrancás con ventaja. Hay muchos en Barrio Norte y el centro. Ojo: algunos ya usan sistemas de turnos.",
    status: "elegido", region: "tucuman",
  },
  {
    name: "Concesionarias y agencias de usados",
    examples: "Autos usados, motos, agencias multimarca",
    pain: 5, budget: 5, reach: 3, fit: 3,
    pitch: "Cada consulta de Marketplace que no respondés en 5 minutos es un auto que vende otro. ¿Cuántas les quedan colgadas?",
    offer: "Agente que responde por cada unidad (precio, km, financiación, permuta), califica al comprador y agenda la visita.",
    notes: "Ticket altísimo: un auto vendido paga el sistema. Necesita una demo distinta (catálogo de unidades) → candidato para el Proyecto 2.",
    status: "elegido", region: "tucuman",
  },
  {
    name: "Centros médicos y policonsultorios",
    examples: "Clínicas privadas, centros de diagnóstico, policonsultorios",
    pain: 5, budget: 5, reach: 2, fit: 4,
    pitch: "¿Cuántas llamadas y WhatsApps por turnos atiende la recepción por día? Te muestro cómo bajar eso a la mitad.",
    offer: "Agente de turnos por especialidad, preparación para estudios, derivación a recepción.",
    notes: "Pagan bien pero deciden despacio y suelen tener sistemas propios. Mejor entrar por un conocido adentro.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Infoproductores y coaches",
    examples: "Cursos online, mentorías, coaches que venden con setters",
    pain: 5, budget: 5, reach: 3, fit: 3,
    pitch: "Tu experiencia de setter: un agente que califica leads de IG y agenda llamadas mientras el equipo duerme.",
    offer: "Agente de calificación + agenda de llamadas + seguimiento. Cobra en USD.",
    notes: "No es de Tucumán pero es tu mejor ventaja (los conocés por dentro). Fase 4 según el plan.",
    status: "quizas", region: "latam",
  },
  {
    name: "Inmobiliarias",
    examples: "Venta y alquiler, desarrollos, loteos",
    pain: 4, budget: 4, reach: 4, fit: 3,
    pitch: "¿Cuántas consultas de '¿sigue disponible?' contestan por día? El asistente las responde y te pasa solo a los que de verdad buscan.",
    offer: "Agente que responde por propiedad, califica (presupuesto, zona, crédito) y agenda visitas.",
    notes: "Mucho volumen de consultas repetidas. Requiere cargar las propiedades: demo nueva.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Salones y quintas para eventos",
    examples: "Salones de fiesta, quintas en Yerba Buena y San Javier, catering",
    pain: 4, budget: 4, reach: 3, fit: 4,
    pitch: "¿Cuántas veces por semana te preguntan '¿tenés libre tal fecha y cuánto sale?' El asistente lo responde mirando tu calendario.",
    offer: "Agente que consulta fechas libres en el calendario, cotiza y reserva la visita.",
    notes: "La lógica de calendario de Vale sirve casi igual (fechas en vez de horarios).",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Turismo: cabañas y hoteles",
    examples: "Tafí del Valle, San Javier, El Cadillal, hoteles del centro",
    pain: 4, budget: 4, reach: 3, fit: 4,
    pitch: "En temporada, ¿cuántas consultas de disponibilidad responden tarde? Un asistente las contesta al instante y reserva.",
    offer: "Agente de disponibilidad, tarifas y reservas con seña, en español (y portugués/inglés si hace falta).",
    notes: "Muy estacional (verano, invierno, fines de semana largos). Buen momento para entrar: antes de la temporada.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Academias e institutos",
    examples: "Inglés, preuniversitarios, cursos de oficios",
    pain: 4, budget: 3, reach: 4, fit: 3,
    pitch: "En época de inscripción, ¿llegan a responder todas las consultas de horarios y precios?",
    offer: "Agente de información de cursos, precios, horarios e inscripción.",
    notes: "Picos en febrero-marzo y julio-agosto.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Veterinarias",
    examples: "Clínicas veterinarias, peluquería canina",
    pain: 3, budget: 3, reach: 4, fit: 4,
    pitch: "Un asistente que da turnos, recuerda vacunas y te avisa al instante si es una urgencia.",
    offer: "Turnos + recordatorios de vacunas + detección de urgencias (igual que Vale).",
    notes: "Encaje bueno con la demo; tickets más bajos.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Kinesiología, psicología y consultorios chicos",
    examples: "Profesionales independientes de salud",
    pain: 3, budget: 2, reach: 4, fit: 5,
    pitch: "Dejá de contestar WhatsApp entre paciente y paciente: el asistente agenda por vos.",
    offer: "Versión simple de Vale (un solo profesional).",
    notes: "Encaje perfecto pero presupuesto chico: buen plan 'básico' más adelante.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Gimnasios y estudios",
    examples: "Gimnasios, crossfit, pilates, yoga",
    pain: 3, budget: 2, reach: 5, fit: 3,
    pitch: "¿Cuántos preguntan precios por WhatsApp y nunca vienen a la clase de prueba?",
    offer: "Agente que informa planes y agenda la clase de prueba.",
    notes: "Muchos y fáciles de contactar, pero márgenes ajustados.",
    status: "quizas", region: "tucuman",
  },
  {
    name: "Peluquerías y barberías",
    examples: "Barberías, peluquerías",
    pain: 3, budget: 1, reach: 5, fit: 4,
    pitch: "Turnos por WhatsApp sin que tengas que soltar la tijera.",
    offer: "Agenda de turnos simple.",
    notes: "Ya existen apps baratas de turnos. Poco presupuesto.",
    status: "descartado", region: "tucuman",
  },
  {
    name: "Ópticas",
    examples: "Ópticas y contactología",
    pain: 2, budget: 3, reach: 4, fit: 2,
    pitch: "Consultas de precio de lentes y estado del pedido, respondidas solas.",
    offer: "Agente de consultas y estado de pedidos.",
    notes: "Poco volumen de WhatsApp en comparación.",
    status: "descartado", region: "tucuman",
  },
];

/**
 * Número argentino como lo escribe la gente ("381 15 555-1234", "0381 5551234", "+54 9 381…")
 * → formato de wa.me (549 + código de área + número). Tucumán (381) si falta el área.
 */
export function waNumber(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("54")) {
    d = d.slice(2);
    if (d.startsWith("9")) d = d.slice(1);
  }
  d = d.replace(/^0/, "");
  if (d.length === 7) d = "381" + d; // número local sin área
  if (d.length === 12 && /^\d{2,4}15/.test(d)) {
    // saca el "15" después del código de área (área de 2, 3 o 4 dígitos)
    for (const len of [3, 4, 2]) if (d.slice(len, len + 2) === "15" && d.length - 2 === 10) { d = d.slice(0, len) + d.slice(len + 2); break; }
  }
  if (d.length === 9 && d.startsWith("15")) d = "381" + d.slice(2);
  return d.length === 10 ? "549" + d : phone.replace(/\D/g, "");
}

export function waUrl(phone: string, text: string): string {
  const n = waNumber(phone);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

/* ------------------------- Fase 3 · Prospección ------------------------- */

export const LEAD_STATUSES = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  respondio: "Respondió",
  interesado: "Interesado",
  demo: "Demo agendada",
  cliente: "Cliente 🎉",
  no: "No le interesa",
  sin_respuesta: "Sin respuesta",
  descartado: "Descartado",
} as const;

/**
 * Cadencia de seguimiento (días desde el mensaje anterior):
 * día 0 primer mensaje → día 3 seguimiento 1 → día 7 seguimiento 2 → día 10 pasa a "Sin respuesta".
 */
export const CADENCE_DAYS = [3, 4, 3] as const;
export const MAX_STEPS = 3;
export const STEP_LABELS = ["Primer mensaje", "Seguimiento 1", "Seguimiento 2"] as const;

/** Estados en los que el sistema sigue mandando seguimientos. */
export const ACTIVE_FOLLOWUP = "contactado";

/** Plantilla que corresponde a la próxima etapa. */
export function templateForStep(step: number, hasMobile: boolean): string {
  if (step <= 0) return hasMobile ? "primer" : "instagram";
  return step === 1 ? "seguimiento" : "seguimiento2";
}

export const DAILY_GOAL = 25;
/** Instagram no publica un tope; 15 mensajes en frío por día es un ritmo prudente para cuidar la cuenta. */
export const IG_DAILY = 15;
export type Channel = "instagram" | "whatsapp";

/** Mensajes para negocios que no te conocen. {negocio}, {gancho}, {link}. */
export const COLD_TEMPLATES = [
  {
    id: "primer",
    label: "Pregunta (sin link)",
    text:
      "¡Hola! Soy Javier 👋 Ayudo a {rubro} a no perder {clientes} por contestar tarde el WhatsApp.\n\nLes hago una consulta: si un sábado a las 22 alguien les {consulta}, ¿le contestan en el momento o queda para el lunes?",
  },
  {
    id: "gancho",
    label: "Con video",
    text:
      "¡Hola! Soy Javier 👋 {gancho}\n\nAyudo a {rubro} a responder al instante, a cualquier hora. Un ejemplo de 1 minuto:\n{link}\n\n¿Les muestro cómo quedaría para {negocio}?",
  },
  {
    id: "sinweb",
    label: "Ofrecer web",
    text:
      "¡Hola! Soy Javier 👋 Busqué {negocio} en Google y {web}.\n\nAyudo a {rubro} a tener una donde se vean los precios y se pueda reservar sin esperar respuesta. Armé una de muestra, pruébenla:\n{muestra}\n\n¿Les cuento cómo quedaría la de ustedes?",
  },
  {
    id: "seguimiento",
    label: "Seguimiento 1 (día 3)",
    text:
      "¡Hola de nuevo! Les dejo un ejemplo de 1 minuto: así contesta el WhatsApp un asistente en una clínica, a cualquier hora 👇\n{link}\n\n¿Les serviría para {negocio}?",
  },
  {
    id: "seguimiento2",
    label: "Último seguimiento (día 7)",
    text:
      "¡Hola! Les escribo por última vez para no molestar 🙂 Si en algún momento quieren dejar de perder consultas por WhatsApp fuera de horario, me escriben y se los muestro funcionando en 15 minutos. ¡Éxitos con {negocio}!",
  },
  {
    id: "instagram",
    label: "Instagram (sin link)",
    text:
      "¡Hola! Soy Javier 👋 {detalle}\n\nAyudo a {rubro} a no perder {clientes} por contestar tarde los mensajes. Les hago una consulta: si un sábado a las 22 alguien les {consulta}, ¿le contestan en el momento o queda para el lunes?",
  },
  {
    id: "igweb",
    label: "Instagram: ofrecer web",
    text:
      "¡Hola! Soy Javier 👋 {detalle}\n\nBusqué {negocio} en Google y {web}. Ayudo a {rubro} a tener una donde se vean los precios y se pueda reservar sin esperar respuesta. ¿Les paso una de ejemplo que armé?",
  },
  {
    id: "igwa",
    label: "WhatsApp después de Instagram",
    text:
      "¡Hola! Soy Javier 👋 Hace unos días les escribí por Instagram, capaz quedó en solicitudes.\n\nAyudo a {rubro} a no perder {clientes} por contestar tarde los mensajes. ¿Les paso un video de 1 minuto de cómo funciona?",
  },
] as const;

/** Web de muestra (estética ficticia). */
export const WEB_DEMO_LINK = "https://javier-automatizacion-ia.up.railway.app/demos/azahar";

/** Estado de la web de un prospecto (lo completa el piloto automático). */
export const WEB_STATUS: Record<string, { label: string; phrase: string }> = {
  none: { label: "🌐 Sin web en Google", phrase: "vi que no les figura una página web" },
  social: { label: "🌐 Sin web propia", phrase: "vi que no les figura una página web propia" },
  broken: { label: "🌐 Web que no anda", phrase: "quise entrar a la página web y no me abrió" },
};

/** Plantillas de primer contacto que aplican a este prospecto. */
export const isFirstTemplate = (id: string, webStatus: string) => id === "primer" || id === "gancho" || (id === "sinweb" && webStatus in WEB_STATUS);
export const isFirstIg = (id: string, webStatus: string) => id === "instagram" || (id === "igweb" && webStatus in WEB_STATUS);

// Cómo nombrar a cada rubro y qué le suelen preguntar por WhatsApp
const NICHE_WORDS: Array<[RegExp, { rubro: string; clientes: string; consulta: string }]> = [
  [/est[ée]tic|cosmet|depila/i, { rubro: "centros de estética", clientes: "clientas", consulta: "pregunta el precio de un tratamiento" }],
  [/odont|dent/i, { rubro: "consultorios odontológicos", clientes: "pacientes", consulta: "pide un turno por dolor de muela" }],
  [/concesion|autos|usados/i, { rubro: "agencias de autos", clientes: "compradores", consulta: "pregunta si un auto sigue disponible" }],
  [/kinesio|psico|consultorios chicos/i, { rubro: "consultorios", clientes: "pacientes", consulta: "pide un turno" }],
  [/m[ée]dic|cl[ií]nic|policons/i, { rubro: "centros médicos", clientes: "pacientes", consulta: "pide un turno" }],
  [/veterin/i, { rubro: "veterinarias", clientes: "clientes", consulta: "pide un turno para su mascota" }],
  [/inmobil/i, { rubro: "inmobiliarias", clientes: "interesados", consulta: "pregunta si una propiedad sigue disponible" }],
  [/salon(es)? y|eventos|quintas/i, { rubro: "salones de eventos", clientes: "reservas", consulta: "pregunta si tienen libre una fecha" }],
  [/turismo|caba[ñn]a|hotel/i, { rubro: "alojamientos", clientes: "reservas", consulta: "pregunta si hay lugar para el finde" }],
  [/academ|institut/i, { rubro: "institutos", clientes: "alumnos", consulta: "pregunta horarios y precios de un curso" }],
  [/gimnas|pilates|yoga|estudios/i, { rubro: "gimnasios y estudios", clientes: "alumnos", consulta: "pregunta cuánto sale la cuota" }],
  [/peluq|barber/i, { rubro: "peluquerías y barberías", clientes: "clientes", consulta: "pide un turno" }],
  [/infoprod|coach/i, { rubro: "coaches y creadores de cursos", clientes: "ventas", consulta: "pregunta por el programa" }],
  [/[óo]ptic/i, { rubro: "ópticas", clientes: "clientes", consulta: "pregunta el precio de unos lentes" }],
];

function nicheWords(category: string, name: string) {
  const w = NICHE_WORDS.find(([re]) => re.test(category))?.[1] ?? { rubro: "negocios", clientes: "clientes", consulta: "pregunta un precio" };
  // Si el nombre dice que hacen láser, la pregunta va directo a eso
  return w.rubro === "centros de estética" && /l[áa]ser|soprano|depil/i.test(name) ? { ...w, consulta: "pregunta cuánto sale una sesión de láser" } : w;
}

/** "Mas Esthetic - Centro Oficial Soprano" → "Mas Esthetic": nadie nombra a un negocio con el título entero de Maps. */
export function shortName(name: string): string {
  const s = name.split(/\s+[-–—|•·]+\s+|\s*[|,]\s*/)[0].trim();
  return s.length >= 4 ? s : name.trim();
}

export function fillCold(text: string, l: { name: string; category?: string; webStatus?: string }, gancho: string, detalle = ""): string {
  const w = nicheWords(l.category ?? "", l.name);
  return text
    .replace(" {detalle}", detalle.trim() ? ` ${detalle.trim()}` : "")
    .replaceAll("{negocio}", shortName(l.name))
    .replaceAll("{rubro}", w.rubro)
    .replaceAll("{clientes}", w.clientes)
    .replaceAll("{consulta}", w.consulta)
    .replaceAll("{web}", (WEB_STATUS[l.webStatus ?? ""] ?? WEB_STATUS.none).phrase)
    .replaceAll("{gancho}", gancho || "¿Cuántas consultas por WhatsApp les quedan sin responder fuera de horario?")
    .replaceAll("{muestra}", WEB_DEMO_LINK)
    .replaceAll("{link}", DEMO_LINK);
}

// Códigos de área de la provincia de Tucumán
const TUCUMAN_AREAS = ["381", "3862", "3863", "3865", "3867", "3869", "3891", "3892", "3894"];

/** Número de otra provincia (ej.: la central de una cadena en Rosario). Vacío = no se sabe. */
export function isOutOfProvince(intl: string, national: string): boolean {
  let d = (intl || national).replace(/\D/g, "");
  if (!d) return false;
  if (d.startsWith("54")) d = d.slice(2).replace(/^9/, "");
  d = d.replace(/^0/, "");
  if (d.length < 10) return false;
  return !TUCUMAN_AREAS.some((a) => d.startsWith(a));
}

