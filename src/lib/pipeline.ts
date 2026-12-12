// Pipeline de prospección: cola del día, seguimientos que vencen y cierre automático.
import { prisma } from "@/lib/prisma";
import { DAILY_GOAL, MAX_STEPS, isOutOfProvince } from "@/lib/market";

const AR_OFFSET = 3 * 3600_000; // Argentina = UTC-3

/** Inicio y fin del día de hoy en hora argentina. */
export function todayAR() {
  const d = new Date(Date.now() - AR_OFFSET);
  d.setUTCHours(0, 0, 0, 0);
  const start = new Date(d.getTime() + AR_OFFSET);
  return { start, end: new Date(start.getTime() + 24 * 3600_000) };
}

/** Los que ya recibieron el último seguimiento y no respondieron en 3 días → "Sin respuesta". */
export async function closeExpired() {
  const res = await prisma.lead.updateMany({
    where: { status: "contactado", step: { gte: MAX_STEPS }, nextActionAt: { lte: new Date() } },
    data: { status: "sin_respuesta", nextActionAt: null },
  });
  return res.count;
}

/** Cuántos mensajes mandaste hoy. */
export async function sentToday() {
  const { start } = todayAR();
  return prisma.leadEvent.count({ where: { kind: "mensaje", createdAt: { gte: start } } });
}

/**
 * Cola del día: primero los seguimientos que vencen hoy (o atrasados),
 * después los nuevos con celular y mejor puntaje, hasta completar la meta diaria.
 */
export async function getQueue() {
  await closeExpired();
  const { end } = todayAR();
  const sent = await sentToday();
  const followups = await prisma.lead.findMany({
    where: { status: "contactado", step: { gte: 1, lt: MAX_STEPS }, nextActionAt: { lt: end } },
    orderBy: { nextActionAt: "asc" },
  });
  const room = Math.max(0, DAILY_GOAL - sent - followups.length);
  const fresh = room
    ? (
        await prisma.lead.findMany({
          where: { status: "nuevo", isMobile: true },
          orderBy: [{ score: "desc" }, { reviewsCount: "desc" }],
          take: room + 20,
        })
      )
        .filter((l) => !isOutOfProvince(l.phoneIntl, l.phone))
        .slice(0, room)
    : [];
  return { followups, fresh, sent };
}

/** Resumen para Inicio. */
export async function pipelineSummary() {
  await closeExpired();
  const { end } = todayAR();
  const [due, hot, sent, newMobiles] = await Promise.all([
    prisma.lead.count({ where: { status: "contactado", step: { gte: 1, lt: MAX_STEPS }, nextActionAt: { lt: end } } }),
    prisma.lead.count({ where: { status: { in: ["respondio", "interesado", "demo"] } } }),
    sentToday(),
    prisma.lead.count({ where: { status: "nuevo", isMobile: true } }),
  ]);
  return { due, hot, sent, newMobiles, fresh: Math.min(newMobiles, Math.max(0, DAILY_GOAL - sent - due)) };
}
