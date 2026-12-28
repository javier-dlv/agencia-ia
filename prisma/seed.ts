// Datos iniciales: perfil + proyectos existentes + 3 proyectos de práctica con su plan.
// Idempotente: si ya hay perfil, no toca nada (para no pisar lo que edites en la app).
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { SEED_NICHES } from "../src/lib/market";
import { isMobileAR, leadScore } from "../src/lib/places";
import { isOutOfProvince } from "../src/lib/market";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

type Step = [title: string, detail?: string];

const projects: Array<{
  slug: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  isPractice: boolean;
  client?: string;
  industry?: string;
  problem?: string;
  solution?: string;
  stack: string[];
  demoUrl?: string;
  featured?: boolean;
  isPublic?: boolean;
  steps?: Step[];
}> = [
  // ---------------------------- Práctica ----------------------------
  {
    slug: "agente-whatsapp-clinica",
    title: "Agente de WhatsApp para clínica odontológica",
    summary: "Asistente que responde consultas, califica pacientes y agenda turnos por WhatsApp las 24 horas.",
    category: "agente",
    status: "en_progreso",
    isPractice: true,
    client: "Demo: clínica dental de Tucumán",
    industry: "Salud",
    problem:
      "Las clínicas reciben decenas de consultas por WhatsApp (precios, obras sociales, horarios). La secretaria contesta tarde o fuera de horario y muchos pacientes terminan reservando en otro lado.",
    solution:
      "Un agente con IA conectado al WhatsApp de la clínica: responde las preguntas frecuentes con la información real del consultorio, pide los datos del paciente (nombre, motivo, obra social), ofrece turnos libres del calendario y los reserva. Si el caso es complejo, deriva a una persona con un resumen de la conversación.",
    stack: ["n8n", "WhatsApp Cloud API", "Gemini (gratis)", "Google Calendar", "Google Sheets"],
    featured: true,
    isPublic: true,
    steps: [
      ["Armar el negocio modelo", "Elegí una clínica real de Tucumán como referencia y escribí 15 preguntas frecuentes, horarios, obras sociales y precios aproximados."],
      ["Instalar n8n", "Gratis: correr npx n8n en tu PC para practicar. Más adelante, en Railway."],
      ["Crear la app en Meta for Developers", "Activá WhatsApp Cloud API con el número de prueba gratuito y anotá el token y el phone number ID."],
      ["Conseguir la API key gratis de Gemini", "En Google AI Studio. Plan gratis, alcanza de sobra para demos."],
      ["Flujo básico: mensaje → IA → respuesta", "Webhook de WhatsApp en n8n, nodo AI Agent con el prompt de la clínica y respuesta por la API."],
      ["Memoria y calificación", "Que recuerde la conversación y junte nombre, motivo de consulta, obra social y urgencia."],
      ["Agendar en Google Calendar", "Consultar horarios libres, ofrecer 2 o 3 opciones y crear el turno."],
      ["Derivación a humano + aviso al dueño", "Si pide hablar con alguien o hay una urgencia: aviso con resumen y se pausa el bot."],
      ["Probarlo con 10 conversaciones reales", "Pedile a amigos que se hagan pasar por pacientes. Corregí el prompt con lo que falle."],
      ["Grabar el video demo (60-90 s)", "Pantalla del celular + explicación simple. Subilo a Loom o YouTube (oculto) y pegá el link en Demo."],
    ],
  },
  {
    slug: "automatizacion-leads-pyme",
    title: "Automatización de leads para pymes",
    summary: "Cada consulta nueva se guarda sola, se clasifica con IA, avisa al dueño al instante y genera un reporte semanal.",
    category: "automatizacion",
    status: "idea",
    isPractice: true,
    client: "Demo: inmobiliaria",
    industry: "Inmobiliaria / servicios",
    problem:
      "Las consultas llegan por formulario, Instagram y WhatsApp y quedan desparramadas. Nadie sabe cuántas entraron ni cuáles se respondieron, y los leads calientes se enfrían.",
    solution:
      "Un flujo que centraliza cada consulta en una planilla o CRM, la clasifica con IA (caliente, tibia o fría) con un resumen, avisa al dueño en el momento, hace un seguimiento automático si nadie respondió y manda un reporte semanal con números.",
    stack: ["n8n", "Google Sheets", "Gemini (gratis)", "Telegram / Email", "Tally Forms"],
    steps: [
      ["Formulario de consulta", "Tally o Google Forms con nombre, teléfono, qué busca y presupuesto."],
      ["Guardar cada lead en Google Sheets", "Con fecha, origen y estado."],
      ["Clasificar con IA", "Caliente, tibio o frío más un resumen de una línea."],
      ["Aviso instantáneo al dueño", "Por Telegram o email, con el resumen y el link directo de WhatsApp al lead."],
      ["Seguimiento automático a las 24 h", "Si el estado sigue en “nuevo”, recordatorio al dueño o email al lead."],
      ["Reporte semanal automático", "Leads por origen, cuántos calientes y tasa de respuesta."],
      ["Grabar el video demo y cargar el caso", "Mostrá el antes y el después: de un caos de mensajes a un panel ordenado."],
    ],
  },
  {
    slug: "agencia-ia-os",
    title: "Agencia IA OS: sistema de prospección",
    summary: "Mi propio sistema: portfolio, CV público, análisis de mercado y prospección de clientes con IA.",
    category: "sistema",
    status: "en_progreso",
    isPractice: true,
    client: "Proyecto propio",
    industry: "Ventas / prospección",
    problem: "Conseguir clientes de forma constante sin depender de la suerte ni pasar horas buscando negocios a mano.",
    solution:
      "Una aplicación web que junta el portfolio y el CV público con un módulo que detecta oportunidades de mercado, busca negocios en Google Maps, los puntúa según su probabilidad de compra y prepara mensajes personalizados con seguimiento.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Railway", "Apify"],
    steps: [
      ["Fase 0: portfolio y perfil público", "Esta app."],
      ["Publicarla en Railway con contraseña", "Panel privado y CV público para compartir."],
      ["Fase 2: módulo de Mercado", "Nichos de Tucumán puntuados por oportunidad."],
      ["Fase 3: Prospección", "Importar negocios de Google Maps y ponerles puntaje."],
      ["Fase 3: Outreach", "Mensajes personalizados, links de WhatsApp y recordatorios de seguimiento."],
      ["Pipeline de ventas", "Contactado → respondió → reunión → propuesta → cliente."],
    ],
  },
  // ---------------------------- Reales ----------------------------
  {
    slug: "copiloto-de-setteo",
    title: "Copiloto de setteo con IA",
    summary: "App que lee el chat de Instagram de cada lead, detecta en qué etapa está y propone el próximo mensaje para la setter.",
    category: "sistema",
    status: "terminado",
    isPractice: false,
    client: "Noepaz.vegan",
    industry: "Infoproductos / nutrición",
    problem:
      "La setter manejaba decenas de conversaciones de Instagram a la vez. Armar cada respuesta llevaba tiempo, el criterio cambiaba de un chat a otro y era fácil romper las reglas del negocio (hablar de precio, presionar).",
    solution:
      "Una app web donde se pega el chat y la IA detecta la etapa, arma el perfil de la lead y sugiere 2 o 3 mensajes listos para copiar, siempre respetando las reglas del negocio. Incluye biblioteca de mensajes, casos de éxito, embudo y reporte semanal.",
    stack: ["Node.js", "Express", "PostgreSQL", "Claude", "Railway"],
    featured: true,
    isPublic: true,
  },
  {
    slug: "setter-crm",
    title: "CRM para setters de ventas",
    summary: "CRM a medida con pipeline, agenda, tareas y contadores diarios de conversaciones y agendas, en la nube.",
    category: "sistema",
    status: "terminado",
    isPractice: false,
    client: "Uso propio",
    industry: "Ventas high-ticket",
    problem:
      "Las métricas de setteo (conversaciones, high tickets, agendas, seguimientos) se llevaban a mano y no había una forma simple de ver la conversión ni de compartirla con la supervisora.",
    solution:
      "Un CRM web con leads, pipeline kanban, agenda, tareas y contadores por día con historial editable y tasas de conversión automáticas. Publicado en la nube para usarlo desde el celular y compartir el panel de métricas.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Railway"],
    isPublic: true,
  },
  {
    slug: "subwipe",
    title: "SubWipe: borrado de subtítulos con IA",
    summary: "App de escritorio que detecta y borra los subtítulos incrustados en un video usando visión artificial.",
    category: "otro",
    status: "terminado",
    isPractice: false,
    client: "Proyecto propio",
    industry: "Contenido / video",
    problem:
      "Para volver a subtitular videos (por ejemplo, traducirlos) hay que borrar primero los subtítulos originales, y hacerlo a mano cuadro por cuadro es imposible.",
    solution:
      "Una app que localiza el texto con un modelo de detección, lo sigue en el tiempo y reconstruye el fondo con inpainting. Exporta un MP4 listo para publicar y valida la calidad automáticamente.",
    stack: ["Python", "ONNX", "Electron", "React", "FFmpeg"],
    isPublic: true,
  },
  {
    slug: "velora-advertorial",
    title: "Advertorial de alta conversión para e-commerce",
    summary: "Página de venta estilo artículo para un producto de alivio de dolor de pies, integrada en una tienda Shopify.",
    category: "web",
    status: "terminado",
    isPractice: false,
    client: "VELORA (tienda propia)",
    industry: "E-commerce",
    problem: "El producto necesitaba una página que explique el beneficio y genere confianza antes de llevar al checkout.",
    solution:
      "Un advertorial de “5 razones” con layout limpio, sin distracciones, armado y desplegado en el tema de Shopify por la API.",
    stack: ["Shopify", "Liquid", "HTML/CSS", "Admin API"],
    demoUrl: "https://veloraoficial-2.myshopify.com/pages/velora-pies",
    isPublic: true,
  },
];

async function main() {
  // Rubros de la Fase 2 (solo si la tabla está vacía)
  if ((await prisma.niche.count()) === 0) {
    await prisma.niche.createMany({ data: SEED_NICHES });
    console.log(`Rubros cargados: ${SEED_NICHES.length}.`);
  }

  // Reclasifica prospectos si cambió la regla de celular o el puntaje (no gasta búsquedas)
  const leads = await prisma.lead.findMany();
  let changed = 0;
  for (const l of leads) {
    const isMobile = isMobileAR(l.phoneIntl, l.phone);
    const score = leadScore({ ...l, isMobile });
    if (isMobile !== l.isMobile || score !== l.score) {
      await prisma.lead.update({ where: { id: l.id }, data: { isMobile, score } });
      changed++;
    }
  }
  if (changed) console.log(`Prospectos reclasificados: ${changed} de ${leads.length}.`);
  // Contactados antes de que existieran las etapas → etapa 1 con seguimiento a los 3 días
  for (const l of leads.filter((x) => x.status === "contactado" && x.step === 0)) {
    const base = l.lastContactAt ?? l.updatedAt;
    await prisma.lead.update({ where: { id: l.id }, data: { step: 1, lastContactAt: base, nextActionAt: new Date(base.getTime() + 3 * 86400_000) } });
  }
  if (leads.length) {
    const withPhone = leads.filter((l) => l.phone || l.phoneIntl).length;
    const mobiles = leads.filter((l) => isMobileAR(l.phoneIntl, l.phone)).length;
    const ig = leads.filter((l) => l.instagram).length;
    const out = leads.filter((l) => isOutOfProvince(l.phoneIntl, l.phone)).length;
    console.log(`Prospectos: ${leads.length} · con teléfono ${withPhone} · celular ${mobiles} · con Instagram ${ig} · otra provincia ${out}`);
  }

  // Proyecto 2: se agrega una sola vez; después se edita desde el panel
  if ((await prisma.profile.count()) > 0 && !(await prisma.project.findUnique({ where: { slug: "web-estetica-turnos" } }))) {
    await prisma.project.create({
      data: {
        slug: "web-estetica-turnos",
        title: "Web con turnos online para estéticas",
        summary: "Página a medida con servicios, precios, reserva de turnos con seña y un panel para que la dueña maneje el día.",
        category: "web",
        status: "terminado",
        isPractice: true,
        client: "Demo: Azahar Estética (negocio ficticio)",
        industry: "Estética y belleza",
        problem:
          "Muchas estéticas no tienen web propia: responden los mismos precios todo el día por WhatsApp, coordinan cada turno a mano y pierden plata cuando una clienta no viene.",
        solution:
          "Una web donde la clienta ve los precios, elige un horario libre y reserva. Del otro lado, la dueña ve su agenda, las señas, las sesiones que le quedan a cada pack y a quién conviene volver a escribirle. Es una muestra interactiva: los datos son inventados y el pago está simulado.",
        stack: ["Next.js", "TypeScript", "Railway"],
        demoUrl: "/demos/azahar",
        isPublic: true,
        order: 2,
      },
    });
    console.log("Proyecto agregado: web para estéticas.");
  }

  const existing = await prisma.profile.findUnique({ where: { id: "main" } });
  if (existing) {
    console.log("Ya hay perfil: no se modifica.");
    return;
  }

  await prisma.profile.create({
    data: {
      id: "main",
      slug: "javier",
      name: "Javier",
      headline: "Automatizo la atención y las ventas de negocios con IA: agentes de WhatsApp e Instagram y sistemas a medida",
      location: "San Miguel de Tucumán, Argentina",
      bio:
        "Ayudo a negocios a responder al instante, no perder consultas y ahorrar horas de trabajo repetitivo con agentes de IA y automatizaciones hechas a la medida de cómo trabajan.",
      story:
        "Vengo del mundo de las ventas: trabajo como setter, calificando y agendando clientes por WhatsApp e Instagram. Ahí vi de cerca cuántas ventas se pierden por responder tarde o por no hacer seguimiento.\n\nPor eso empecé a construir sistemas con IA: primero para mi propio trabajo (un CRM y un copiloto de setteo) y ahora para negocios que quieren atender mejor sin sumar personal. Entiendo la tecnología, pero sobre todo entiendo la venta.",
      skills: [
        "Agentes conversacionales",
        "Automatización de procesos",
        "Appointment setting",
        "Calificación de leads",
        "Prompt engineering",
        "Integración de APIs",
        "CRMs a medida",
      ],
      tools: ["Claude", "Gemini", "n8n", "WhatsApp Cloud API", "ManyChat", "Next.js", "Node.js", "PostgreSQL", "Railway", "Shopify", "Python"],
      services: [
        {
          title: "Agente de WhatsApp / Instagram",
          description: "Responde consultas al instante, califica a cada interesado y agenda turnos o llamadas, las 24 horas.",
          forWho: "clínicas, inmobiliarias, gimnasios, infoproductores",
        },
        {
          title: "Automatización de procesos",
          description: "Consultas que se cargan solas, avisos instantáneos, seguimientos automáticos y reportes semanales.",
          forWho: "pymes que pierden horas en tareas repetitivas",
        },
        {
          title: "Sistemas a medida con IA",
          description: "CRMs, paneles y herramientas internas pensadas para tu forma de trabajar.",
          forWho: "equipos de venta y negocios en crecimiento",
        },
      ],
    },
  });

  for (const [i, p] of projects.entries()) {
    const { steps = [], ...data } = p;
    await prisma.project.create({
      data: {
        ...data,
        order: i + 1,
        steps: { create: steps.map(([title, detail = ""], j) => ({ title, detail, order: j + 1, done: p.slug === "agencia-ia-os" && j === 0 })) },
      },
    });
  }
  console.log(`Listo: perfil + ${projects.length} proyectos.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
