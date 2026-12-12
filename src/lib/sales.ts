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
    id: "web",
    name: "Web a medida + Asistente",
    tagline: "Su propia web que vende y agenda",
    setup: 600,
    monthly: 70,
    soon: true,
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
  "Recomendá Asistente + Agenda. El plan chico está para que no se vayan si les parece caro.",
  "Comparalo con contratar a alguien: una recepcionista part-time cuesta 10 veces más y no atiende a la noche.",
];

export const fmtUSD = (n: number) => `USD ${n.toLocaleString("es-AR")}`;
export const fmtARS = (n: number) =>
  "$" + (Math.round(n / 1000) * 1000).toLocaleString("es-AR", { maximumFractionDigits: 0 });

function expand(line: string): string {
  return line.includes("Agenda")
    ? "Responde solo las 24 h y da turnos mirando tu agenda real, con recordatorio 24 h antes"
    : "Responde solo las 24 h precios, servicios y horarios, y te avisa cuando alguien quiere hablar con vos";
}

export function priceMessage(plan: Plan, rate: number | null, founder: boolean): string {
  const setup = founder ? plan.setup * (1 - FOUNDER.setupDiscount) : plan.setup;
  const money = (usd: number) => (rate ? `${fmtARS(usd * rate)} (${fmtUSD(usd)})` : fmtUSD(usd));
  return [
    `*${plan.name}*`,
    ...plan.includes.map((i) => `• ${i.startsWith("Todo lo de") ? expand(i) : i}`),
    "",
    `Instalación: ${money(setup)}${founder ? ` (precio de lanzamiento, 50% off)` : ""}`,
    `Mensual: ${money(plan.monthly)}, sin permanencia`,
    `Listo en ${plan.days}.`,
    "",
    "Si querés te lo muestro funcionando en una llamada de 15 minutos, sin compromiso. ¿Te queda bien mañana o pasado?",
  ].join("\n");
}
