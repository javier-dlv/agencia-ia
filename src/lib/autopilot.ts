// Piloto automático: cada mañana busca negocios nuevos y revisa sus webs.
import { prisma } from "@/lib/prisma";
import { MONTHLY_CAP, ZONES } from "@/lib/places";
import { callsThisMonth, searchAndSave } from "@/lib/search";
import { checkWebsite } from "@/lib/webcheck";

const DAY = 86400_000;
const DAILY_CALLS = 30; // al llegar acá no arranca otra búsqueda ese día
const MAX_SEARCHES = 3;
const RESERVE = 100; // búsquedas del mes que quedan para las manuales
const REPEAT_DAYS = 60; // no repite el mismo rubro y zona antes de esto
const WEBS_PER_RUN = 200;
const WEBS_AT_ONCE = 8;
const STUCK_AFTER = 20 * 60_000;

// Gran Tucumán ya incluye Capital, Yerba Buena, Tafí Viejo y Banda
const AUTO_ZONES = ["gran_tucuman", "concepcion", "monteros", "tafi_del_valle"];
// Venden por internet: no aparecen en Google Maps por zona
const NOT_ON_MAPS = ["Infoproductores y coaches"];

/** Próximas búsquedas: primero tus rubros elegidos, después los "quizás"; saltea lo buscado hace poco. */
export async function nextSearches() {
  const [niches, recent] = await Promise.all([
    prisma.niche.findMany({ where: { status: { in: ["elegido", "quizas"] }, name: { notIn: NOT_ON_MAPS } }, orderBy: { name: "asc" } }),
    prisma.searchRun.findMany({ where: { createdAt: { gte: new Date(Date.now() - REPEAT_DAYS * DAY) } }, select: { query: true, zone: true } }),
  ]);
  const done = new Set(recent.map((r) => `${r.query}|${r.zone}`));
  return ["elegido", "quizas"].flatMap((status) =>
    AUTO_ZONES.flatMap((zone) =>
      niches.filter((n) => n.status === status && !done.has(`${n.name}|${zone}`)).map((n) => ({ query: n.name, zone, zoneLabel: ZONES[zone].label })),
    ),
  );
}

export async function isEnabled() {
  return (await prisma.autopilot.findUnique({ where: { id: "main" } }))?.enabled ?? true;
}

export async function runningNow() {
  return prisma.autopilotRun.findFirst({ where: { finishedAt: null, startedAt: { gte: new Date(Date.now() - STUCK_AFTER) } } });
}

async function checkWebs(runId: string) {
  const leads = await prisma.lead.findMany({
    where: { webCheckedAt: null, status: { not: "descartado" } },
    orderBy: { score: "desc" },
    take: WEBS_PER_RUN,
    select: { id: true, website: true, instagram: true },
  });
  let websChecked = 0;
  let emailsFound = 0;
  let igFound = 0;
  const queue = [...leads];
  await Promise.all(
    Array.from({ length: WEBS_AT_ONCE }, async () => {
      for (let l = queue.shift(); l; l = queue.shift()) {
        const { instagram, ...res } = await checkWebsite(l);
        const foundIg = !l.instagram && instagram ? { instagram, noInstagram: false } : {};
        await prisma.lead.update({ where: { id: l.id }, data: { ...res, ...foundIg, webCheckedAt: new Date() } });
        if (foundIg.instagram) igFound++;
        if (l.website) websChecked++;
        if (res.email) emailsFound++;
      }
    }),
  );
  await prisma.autopilotRun.update({ where: { id: runId }, data: { websChecked, emailsFound } });
  console.log(`[piloto] ${igFound} cuentas de Instagram encontradas en webs`);
  return { websChecked, emailsFound };
}

export async function startRun(trigger: "auto" | "manual") {
  if (await runningNow()) return null;
  return (await prisma.autopilotRun.create({ data: { trigger } })).id;
}

export async function executeRun(runId: string) {
  const lines: string[] = [];
  const errors: string[] = [];
  let calls = 0;
  let added = 0;
  try {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) errors.push("Falta la clave de Google (GOOGLE_PLACES_API_KEY): no se buscaron negocios nuevos.");
    else {
      for (const s of (await nextSearches()).slice(0, MAX_SEARCHES)) {
        if (calls >= DAILY_CALLS) break;
        if (MONTHLY_CAP - (await callsThisMonth()) <= RESERVE) {
          lines.push("Cupo gratis del mes casi agotado: sigue el 1°.");
          break;
        }
        const r = await searchAndSave(apiKey, s.query, s.zone);
        calls += r.calls;
        added += r.fresh.length;
        lines.push(`${s.query} · ${s.zoneLabel.split(" (")[0]}: ${r.fresh.length} nuevos`);
      }
      if (!lines.length) lines.push("Todos tus rubros ya están buscados en todas las zonas.");
    }
  } catch (e) {
    errors.push(e instanceof Error ? e.message : "Error al buscar en Google");
  }
  try {
    await checkWebs(runId);
  } catch (e) {
    errors.push(e instanceof Error ? e.message : "Error al revisar webs");
  }
  const run = await prisma.autopilotRun.update({
    where: { id: runId },
    data: { detail: lines.join("\n"), calls, added, error: errors.join("\n").slice(0, 1000), finishedAt: new Date() },
  });
  console.log(`[piloto] ${run.trigger}: ${added} nuevos, ${calls} llamadas, ${run.websChecked} webs, ${run.emailsFound} emails${run.error ? ` · ERROR ${run.error}` : ""}`);
  return run;
}

/** Totales de oportunidades (sin contar descartados). */
export async function webSummary() {
  const [groups, emails, total] = await Promise.all([
    prisma.lead.groupBy({ by: ["webStatus"], where: { status: { not: "descartado" } }, _count: true }),
    prisma.lead.count({ where: { status: { not: "descartado" }, email: { not: "" } } }),
    prisma.lead.count({ where: { status: { not: "descartado" } } }),
  ]);
  const n = (s: string) => groups.find((g) => g.webStatus === s)?._count ?? 0;
  return { total, emails, none: n("none"), social: n("social"), broken: n("broken"), ok: n("ok"), unreadable: n("unreadable"), pending: n("") };
}
