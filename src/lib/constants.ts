export const CATEGORIES = {
  agente: "Agente WhatsApp / IG",
  automatizacion: "Automatización",
  sistema: "Sistema a medida",
  web: "Web / e-commerce",
  otro: "Otro",
} as const;

export const STATUSES = {
  idea: "Idea",
  en_progreso: "En progreso",
  terminado: "Terminado",
} as const;

export type Category = keyof typeof CATEGORIES;
export type Status = keyof typeof STATUSES;

export type Service = { title: string; description: string; forWho: string };

/** Hoja de ruta del plan (se muestra en Inicio). */
export const ROADMAP = [
  { id: 0, title: "Base del sistema", detail: "Portfolio + perfil público", weeks: "Semana 1", href: "/proyectos" },
  { id: 1, title: "Proyecto 1: Agente WhatsApp", detail: "Tu demo principal para vender", weeks: "Semanas 1-2", href: "/proyectos" },
  { id: 2, title: "Mercado", detail: "Nichos de Tucumán puntuados + contactar tu red", weeks: "Semana 2", href: "/mercado" },
  { id: 3, title: "Prospección + Outreach", detail: "Leads de Google Maps, scoring y mensajes", weeks: "Semanas 3-4", href: "/prospeccion" },
  { id: 4, title: "Proyecto 2 + redes", detail: "Automatización, LinkedIn, IG e infoproductores", weeks: "Semanas 4-6", href: null },
] as const;

export const CURRENT_PHASE = 3;
