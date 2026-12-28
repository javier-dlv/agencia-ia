// Pipeline de prospección: cola del día, seguimientos que vencen y cierre automático.
import { prisma } from "@/lib/prisma";
import { DAILY_GOAL, IG_DAILY, MAX_STEPS, isOutOfProvince, type Channel } from "@/lib/market";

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

// Los registros viejos (sin canal) son de WhatsApp
const inChannel = (c?: Channel) => (c === "instagram" ? { channel: "instagram" } : c ? { channel: { not: "instagram" } } : {});

/** Cuántos mensajes mandaste hoy (en total o por un canal). */
export async function sentToday(channel?: Channel) {
  const { start } = todayAR();
  return prisma.leadEvent.count({ where: { kind: "mensaje", createdAt: { gte: start }, ...inChannel(channel) } });
}

/**
 * Cola del día: primero los seguimientos que vencen hoy (o atrasados),
 * después los nuevos con mejor puntaje, hasta completar la meta diaria del canal.
 * En Instagram van primero los que ya tienen la cuenta cargada.
 */
export async function getQueue(channel: Channel) {
  await closeExpired();
  const { end } = todayAR();
  const sent = await sentToday(channel);
  const followups = await prisma.lead.findMany({
    where: { status: "contactado", step: { gte: 1, lt: MAX_STEPS }, nextActionAt: { lt: end }, ...inChannel(channel) },
    orderBy: { nextActionAt: "asc" },
  });
  const orderBy = [{ score: "desc" as const }, { reviewsCount: "desc" as const }];
  if (channel === "instagram") {
    const room = Math.max(0, IG_DAILY - sent);
    const where = { status: "nuevo", noInstagram: false };
    const take = room + 20;
    const [withIg, without] = room
      ? await Promise.all([
          prisma.lead.findMany({ where: { ...where, instagram: { not: "" } }, orderBy, take }),
          prisma.lead.findMany({ where: { ...where, instagram: "" }, orderBy, take }),
        ])
      : [[], []];
    const fresh = [...withIg, ...without].filter((l) => !isOutOfProvince(l.phoneIntl, l.phone)).slice(0, room);
    return { followups, fresh, sent };
  }
  const room = Math.max(0, DAILY_GOAL - sent - followups.length);
  const fresh = room
    ? (
        await prisma.lead.findMany({
          where: { status: "nuevo", isMobile: true },
          orderBy,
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
  const [due, hot, sent, igNew] = await Promise.all([
    prisma.lead.count({ where: { status: "contactado", step: { gte: 1, lt: MAX_STEPS }, nextActionAt: { lt: end } } }),
    prisma.lead.count({ where: { status: { in: ["respondio", "interesado", "demo"] } } }),
    sentToday("instagram"),
    prisma.lead.count({ where: { status: "nuevo", noInstagram: false } }),
  ]);
  return { due, hot, sent, igNew, fresh: Math.min(igNew, Math.max(0, IG_DAILY - sent)) };
}
