import { DEMO_LINK, WEB_DEMO_LINK } from "./market";

// Precios y paquetes. Se cobran en pesos al dólar oficial (venta Banco Nación) del día.

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  setup: number; // USD, pago único
  monthly: number; // USD por mes
  recommended?: boolean;
  soon?: boolean;
  days: string;
  includes: string[];
  forWho: string;
};

export const PLANS: Plan[] = [
  {
    id: "asistente",
    name: "Asistente de WhatsApp",
    tagline: "Responde solo, las 24 h",
    setup: 150,
    monthly: 30,
    days: "5 a 7 días",
    forWho: "Negocios que pierden consultas por no contestar a tiempo.",
    includes: [
      "Responde precios, servicios, horarios y ubicación con el tono del negocio",
      "Pide nombre y qué busca, y te deja la consulta lista",
      "Te avisa al instante cuando alguien quiere hablar con una persona",
      "Pide que escriban si mandan audios o fotos",
      "Ajustes ilimitados de respuestas el primer mes",
    ],
  },
  {
    id: "agenda",
    name: "Asistente + Agenda",
    tagline: "Responde y da turnos solo",
    setup: 250,
    monthly: 50,
    recommended: true,
    days: "7 a 10 días",
    forWho: "Estéticas, consultorios y todo negocio que trabaja con turnos.",
    includes: [
      "Todo lo del Asistente de WhatsApp",
      "Mira la agenda real y ofrece solo horarios libres",
      "Reserva el turno en Google Calendar y te avisa por WhatsApp",
      "Recordatorio automático 24 h antes (menos clientas que faltan)",
      "Seguimiento a quien consultó y no reservó",
    ],
  },
  {
    id: "web-sola",
    name: "Web con turnos online",
    tagline: "Tu propia web, con reservas",
    setup: 300,
    monthly: 25,
    days: "2 a 3 semanas",
    forWho: "Negocios sin web, o con la web caída, que hoy muestran todo por Instagram.",
    includes: [
      "Web propia con tus servicios, precios, fotos y colores",
      "Reservas online: la clienta elige un horario libre y listo",
      "Seña por Mercado Pago al reservar",
      "Panel para ver la agenda del día y los turnos que entran",
      "Botón directo a tu WhatsApp y mapa para llegar",
    ],
  },
  {
    id: "web",
    name: "Web a medida + Asistente",
    tagline: "Su propia web que vende y agenda",
    setup: 600,
    monthly: 70,
    days: "3 a 4 semanas",
    forWho: "Negocios que quieren dejar de depender de apps de turnos genéricas.",
    includes: [
      "Todo lo de Asistente + Agenda",
      "Web propia con tratamientos, precios, fotos y reseñas",
      "Reservas online con seña por Mercado Pago",
      "Panel de la dueña: agenda, clientas, packs de sesiones",
      "Pedido de reseña en Google y reactivación de clientas",
    ],
  },
];

/** Oferta para los primeros clientes, a cambio de testimonio y permiso para mostrar el caso. */
export const FOUNDER = {
  slots: 3,
  setupDiscount: 0.5,
  text: "Primeros 3 clientes: 50% off en la instalación, a cambio de un testimonio y permiso para mostrar el caso.",
};

export const TERMS = [
  "Instalación: 50% para arrancar y 50% cuando lo ves funcionando en tu WhatsApp.",
  "Mensual: por mes adelantado, sin permanencia. Se puede dar de baja cuando quieran.",
  "Incluye servidor, mantenimiento, cambios de precios o servicios y soporte por WhatsApp.",
  "Precios en dólares, se pagan en pesos al dólar oficial (venta Banco Nación) del día, por transferencia o Mercado Pago.",
  "Los mensajes que inicia el negocio fuera de las 24 h (recordatorios, seguimientos) tienen un costo de Meta de centavos de dólar: incluido hasta 300 por mes.",
];

/** Costos propios estimados por cliente (USD/mes), para no vender por debajo del costo. */
export const MY_COSTS = [
  { item: "Servidor (n8n en Railway, compartido entre clientes)", usd: "3 a 8" },
  { item: "IA (Gemini Flash-Lite)", usd: "0 a 3" },
  { item: "Mensajes de Meta (recordatorios / seguimientos)", usd: "0 a 8" },
];

export const PRICE_TIPS = [
  "No tires el precio en el primer mensaje. Antes preguntá cuántas consultas les entran por día y cuántas quedan sin contestar.",
  "Anclá en lo que pierden: si una sesión sale $40.000 y el asistente recupera 2 clientas por mes, ya se pagó solo.",
  "Ofrecé siempre la demo de 15 min antes de mandar la propuesta: el que la ve, compra mucho más.",
  "Si no tienen web, empezá por la Web con turnos online. Cuando la estén usando, ofreceles sumar el asistente.",
  "Recomendá Asistente + Agenda. El plan chico está para que no se vayan si les parece caro.",
  "Comparalo con contratar a alguien: una recepcionista part-time cuesta 10 veces más y no atiende a la noche.",
];

export const fmtUSD = (n: number) => `USD ${n.toLocaleString("es-AR")}`;
export const fmtARS = (n: number) =>
  "$" + (Math.round(n / 1000) * 1000).toLocaleString("es-AR", { maximumFractionDigits: 0 });

export function expand(line: string): string {
  if (!line.startsWith("Todo lo de")) return line;
  return line.includes("Agenda")
    ? "Responde solo las 24 h y da turnos mirando tu agenda real, con recordatorio 24 h antes"
    : "Responde solo las 24 h precios, servicios y horarios, y te avisa cuando alguien quiere hablar con vos";
}

/** Paquetes que incluyen una web (llevan a la web de muestra en vez del video). */
export const hasWeb = (planId: string) => planId.startsWith("web");
export const demoFor = (planId: string) => (hasWeb(planId) ? WEB_DEMO_LINK : DEMO_LINK);

export function priceMessage(plan: Plan, rate: number | null, founder: boolean): string {
  const setup = founder ? plan.setup * (1 - FOUNDER.setupDiscount) : plan.setup;
  const money = (usd: number) => (rate ? `${fmtARS(usd * rate)} (${fmtUSD(usd)})` : fmtUSD(usd));
  return [
    `*${plan.name}*`,
    ...plan.includes.map((i) => `• ${expand(i)}`),
    "",
    `Instalación: ${money(setup)}${founder ? ` (precio de lanzamiento, 50% off)` : ""}`,
    `Mensual: ${money(plan.monthly)}, sin permanencia`,
    `Listo en ${plan.days}.`,
    ...(hasWeb(plan.id) ? ["", `Acá podés probar una de muestra: ${WEB_DEMO_LINK}`] : []),
    "",
    "Si querés te lo muestro funcionando en una llamada de 15 minutos, sin compromiso. ¿Te queda bien mañana o pasado?",
  ].join("\n");
}

// Respuestas rápidas para cuando te contestan. Estructura de setter:
// validar → reencuadrar → una pregunta → llevar a la demo.
export type Reply = {
  id: string;
  they: string; // lo que te dicen
  text: string; // lo que respondés (copiable)
  tip: string; // por qué funciona / qué no hacer
  stage: "respondio" | "interesado" | "demo";
};

export const REPLIES: Reply[] = [
  {
    id: "contesta-pregunta",
    they: "Queda para el lunes / Contestamos cuando podemos",
    stage: "respondio",
    text: `Claro, les pasa a casi todos. El tema es que muchas veces, mientras esperan, le escriben a otro. Yo armo un asistente que contesta al instante, pasa precios y agenda el turno. Acá se ve en 1 minuto: ${DEMO_LINK} ¿Se los muestro con sus servicios?`,
    tip: "Es la respuesta a tu primer mensaje. Recién acá va el video: ya te contestaron y lo van a mirar con ganas.",
  },
  {
    id: "precio",
    they: "¿Cuánto sale?",
    stage: "respondio",
    text: "¡Buena pregunta! Depende de qué necesites: hay una versión que solo responde y otra que además da los turnos sola. Para decirte bien, ¿más o menos cuántas consultas les entran por día por WhatsApp e Instagram?",
    tip: "No tires el número todavía: primero que te cuenten el problema. Cuando te respondan, mandá el mensaje de Precios del paquete que corresponda.",
  },
  {
    id: "precio-web",
    they: "¿Cuánto sale la web?",
    text: "¡Buena pregunta! Depende de si quieren solo la web con turnos online, o también que el WhatsApp conteste solo. Para decirte bien: hoy, cuando alguien quiere un turno, ¿cómo lo coordinan?",
    tip: "Para los que contestan al mensaje de Ofrecer web. Cuando te respondan, mandá el mensaje de Precios de Web con turnos online.",
    stage: "interesado",
  },
  {
    id: "info",
    they: "Mandame info",
    stage: "respondio",
    text: "¡Dale! Para no mandarte algo genérico: ¿lo que más les cuesta hoy es responder rápido, organizar los turnos o que las clientas no falten? Así te paso solo lo que te sirve.",
    tip: "\"Mandame info\" casi siempre es una forma amable de cortar. Una pregunta concreta reabre la charla.",
  },
  {
    id: "caro",
    they: "Es caro / no tengo presupuesto ahora",
    stage: "interesado",
    text: "Te entiendo, nadie quiere sumar gastos. Pensalo así: si una sesión sale alrededor de $40.000 y el asistente te recupera 2 clientas por mes que hoy se pierden por no contestar a tiempo, ya se pagó solo. Además hay una versión más simple que arranca más barata. ¿Querés que te la muestre?",
    tip: "Nunca bajes el precio del recomendado de entrada: ofrecé el plan chico. El descuento de lanzamiento ya está aplicado.",
  },
  {
    id: "secretaria",
    they: "Ya tengo a alguien que contesta",
    stage: "respondio",
    text: "¡Buenísimo! El asistente no la reemplaza, la ayuda: contesta lo repetitivo (precios, horarios, dónde quedan) y a la noche y los fines de semana, que es cuando más consultas se pierden. Ella queda libre para atender a las que ya están en el local. ¿Hoy quién contesta un domingo a las 22 h?",
    tip: "Nunca digas que reemplaza a una persona: la dueña la quiere y se pone a la defensiva.",
  },
  {
    id: "robot",
    they: "A mis clientas no les gusta hablar con un robot",
    stage: "respondio",
    text: `Totalmente, por eso no suena a robot: habla como ustedes, con su tono, y si alguien quiere hablar con una persona te avisa al instante y se corre. En el video lo podés ver: ${DEMO_LINK} ¿Te parece natural?`,
    tip: "El video es tu mejor prueba. Si dudan, ofrecé que le escriban ellos mismos a la demo en la llamada.",
  },
  {
    id: "pensar",
    they: "Lo voy a pensar / lo hablo con mi socia",
    stage: "interesado",
    text: "¡Obvio, tomate tu tiempo! Para que lo puedan decidir bien juntas, ¿te parece si hacemos una llamada corta de 15 minutos con las dos y se lo muestro funcionando? Así no tenés que explicárselo vos.",
    tip: "Si igual quieren pensarlo, preguntá: \"¿Qué es lo que te haría dudar?\". Y agendá un seguimiento en 2 días (movelo a Interesado en el Pipeline).",
  },
  {
    id: "error",
    they: "¿Y si responde algo mal?",
    stage: "interesado",
    text: "Es la pregunta correcta. Responde solo con la información que ustedes le cargan (precios, servicios, horarios), y lo que no sabe no lo inventa: le pasa la consulta a ustedes. Además el primer mes ajustamos todo lo que haga falta sin costo.",
    tip: "Es miedo a quedar mal con clientas. Transmití control: ellos deciden qué dice.",
  },
  {
    id: "agendapro",
    they: "Ya uso AgendaPro / otro sistema de turnos",
    stage: "respondio",
    text: "¡Genial que ya tengan agenda online! El tema es que la mayoría de las clientas igual escribe por WhatsApp a preguntar antes de reservar. El asistente responde esas consultas al instante y las manda a reservar. ¿Cuántas de tus clientas reservan solas por el link y cuántas te escriben primero?",
    tip: "No ataques su sistema: sumate encima. Si la mayoría escribe primero, el dolor sigue ahí.",
  },
  {
    id: "tiempo",
    they: "No tengo tiempo para configurar nada",
    stage: "interesado",
    text: "No tenés que configurar nada: me pasás tu lista de precios y servicios (aunque sea una foto) y yo lo armo todo. En una semana lo tenés andando y vos solo lo probás.",
    tip: "Hecho para vos = argumento fuerte frente a apps que tenés que configurar.",
  },
  {
    id: "numero",
    they: "¿Funciona con mi número?",
    stage: "interesado",
    text: "Sí, la idea es que funcione en el WhatsApp del negocio, así las clientas escriben al mismo número de siempre. En la llamada vemos cómo lo tienen hoy y te digo cuál es la mejor forma en tu caso.",
    tip: "Antes de prometer el mismo número, verificá si es WhatsApp Business y si se puede usar en modo coexistencia (app + API). Si no, va con un número nuevo.",
  },
  {
    id: "quien",
    they: "¿Quién sos? / ¿De dónde sacaste mi número?",
    stage: "respondio",
    text: "¡Perdón si te sorprendió! Soy Javier, de Tucumán. Armo asistentes de WhatsApp para negocios de acá y encontré el tuyo en Google Maps. Si no te interesa, no te escribo más, sin problema.",
    tip: "Transparencia total y salida fácil: baja la guardia y protege tu número de reportes.",
  },
  {
    id: "no",
    they: "No me interesa",
    stage: "respondio",
    text: "¡Dale, gracias por responder! Si en algún momento se llenan de consultas y quieren una mano, me escribís. ¡Éxitos!",
    tip: "Cerrá con buena onda y marcalo \"No le interesa\" en el Pipeline. No insistas: cuida tu número.",
  },
  {
    id: "demo",
    they: "Sí, mostrame / ¿cómo sería?",
    stage: "demo",
    text: "¡Genial! Es una videollamada de 15 minutos: te lo muestro funcionando y vos misma le podés escribir para probarlo. ¿Te queda mejor mañana a la mañana o a la tarde?",
    tip: "Dale dos opciones, no \"¿cuándo podés?\". Cuando confirme, movelo a \"Demo agendada\" en el Pipeline.",
  },
];

/** Problemas típicos para precargar la propuesta (se editan antes de mandarla). */
export const DEFAULT_PAINS = [
  "Muchas consultas de precios por WhatsApp e Instagram, sobre todo de noche y los fines de semana",
  "Los turnos se coordinan a mano, con mucho ida y vuelta de mensajes",
  "Clientas que reservan y después no vienen",
];

export const NEXT_STEPS = [
  "Me confirmás y abonás el 50% de la instalación.",
  "Me pasás tu lista de servicios, precios y horarios (aunque sea una foto).",
  "Lo armo y lo probás vos primero, hasta que te guste cómo responde.",
  "Lo activamos en tu WhatsApp y abonás el 50% restante.",
];

// La web sola no toca el WhatsApp del negocio: cambian los dolores, los pasos y las condiciones.
const WEB_PAINS = [
  "No tienen web propia: el que los busca en Google no encuentra precios ni cómo reservar",
  "Los turnos se coordinan a mano, con mucho ida y vuelta de mensajes",
  "Clientas que reservan y después no vienen",
];
const WEB_STEPS = [
  "Me confirmás y abonás el 50% de la instalación.",
  "Me pasás tus servicios, precios, horarios, fotos y logo.",
  "La armo y la probás vos primero, hasta que te guste.",
  "La publicamos y abonás el 50% restante.",
];
export const painsFor = (planId: string) => (planId === "web-sola" ? WEB_PAINS : DEFAULT_PAINS);
export const stepsFor = (planId: string) => (planId === "web-sola" ? WEB_STEPS : NEXT_STEPS);
export const termsFor = (planId: string) =>
  planId === "web-sola"
    ? TERMS.filter((t) => !t.startsWith("Los mensajes")).map((t) => t.replace("lo ves funcionando en tu WhatsApp", "la web está publicada"))
    : TERMS;

export const planById = (id: string) => PLANS.find((p) => p.id === id);
