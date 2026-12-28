// Búsqueda en Google Maps + guardado. La usan el botón de Prospección y el piloto automático.
import { prisma } from "@/lib/prisma";
import { MAX_CALLS_PER_SEARCH, MONTHLY_CAP, searchZone } from "@/lib/places";

export async function callsThisMonth(): Promise<number> {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(3, 0, 0, 0); // 00:00 en Argentina
  if (start > new Date()) start.setUTCMonth(start.getUTCMonth() - 1);
  const agg = await prisma.searchRun.aggregate({ where: { createdAt: { gte: start } }, _sum: { calls: true } });
  return agg._sum.calls ?? 0;
}

/** Busca un rubro en una zona y guarda los negocios que no estaban. Lanza error si Google falla. */
export async function searchAndSave(apiKey: string, category: string, zone: string) {
  const left = MONTHLY_CAP - (await callsThisMonth());
  if (left <= 0) throw new Error(`Llegaste al tope gratis del mes (${MONTHLY_CAP} búsquedas). Se renueva el 1°.`);
  const result = await searchZone(apiKey, category, zone, Math.min(left, MAX_CALLS_PER_SEARCH));
  const existing = new Set(
    (await prisma.lead.findMany({ where: { placeId: { in: result.leads.map((l) => l.placeId) } }, select: { placeId: true } })).map((l) => l.placeId),
  );
  const fresh = result.leads.filter((l) => !existing.has(l.placeId));
  if (fresh.length) {
    await prisma.lead.createMany({ data: fresh.map((l) => ({ ...l, category, zone })), skipDuplicates: true });
  }
  await prisma.searchRun.create({ data: { query: category, zone, calls: result.calls, found: result.leads.length, added: fresh.length } });
  const mobiles = fresh.filter((l) => l.isMobile).length;
  console.log(`[prospeccion] "${category}" (${zone}): ${result.calls} llamadas, ${result.leads.length} encontrados, ${fresh.length} nuevos, ${mobiles} con celular`);
  return { calls: result.calls, found: result.leads.length, fresh, mobiles };
}
