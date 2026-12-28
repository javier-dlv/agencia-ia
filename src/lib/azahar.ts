// Azahar Estética: negocio FICTICIO para mostrar la web a medida. Precios, clientas y agenda son inventados.
// No usa la base de datos: la agenda sale de una fórmula por fecha y las reservas quedan en el navegador de quien prueba.

export type Service = { id: string; area: Area; name: string; detail: string; min: number; price: number };
export const AREAS = ["Rostro", "Cuerpo", "Láser", "Cejas y pestañas"] as const;
export type Area = (typeof AREAS)[number];

export const SERVICES: Service[] = [
  { id: "limpieza", area: "Rostro", name: "Limpieza facial profunda", detail: "Vapor, extracción, máscara y protector solar.", min: 60, price: 38000 },
  { id: "dermaplaning", area: "Rostro", name: "Dermaplaning", detail: "Saca el vello fino y las células muertas. Piel lisa en el momento.", min: 30, price: 32000 },
  { id: "hidratacion", area: "Rostro", name: "Hidratación con ácido hialurónico", detail: "Para piel tirante o apagada. Sin agujas.", min: 60, price: 42000 },
  { id: "descontracturante", area: "Cuerpo", name: "Masaje descontracturante", detail: "Espalda, cuello y hombros.", min: 60, price: 35000 },
  { id: "drenaje", area: "Cuerpo", name: "Drenaje linfático manual", detail: "Suave, para piernas cansadas o retención de líquidos.", min: 60, price: 38000 },
  { id: "laser-axilas", area: "Láser", name: "Axilas", detail: "Depilación definitiva, por sesión.", min: 30, price: 18000 },
  { id: "laser-cavado", area: "Láser", name: "Cavado completo", detail: "Depilación definitiva, por sesión.", min: 30, price: 24000 },
  { id: "laser-piernas", area: "Láser", name: "Piernas completas", detail: "Depilación definitiva, por sesión.", min: 60, price: 48000 },
  { id: "cejas", area: "Cejas y pestañas", name: "Diseño y perfilado de cejas", detail: "Medimos y perfilamos según tu cara.", min: 30, price: 14000 },
  { id: "lifting", area: "Cejas y pestañas", name: "Lifting de pestañas", detail: "Curva tus pestañas naturales, con tinte incluido.", min: 60, price: 28000 },
];
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id) ?? SERVICES[0];

export type Appointment = { start: number; service: string; client: string; mine?: boolean };
export type Booking = { date: string; start: number; service: string; name: string };

const CLIENTS = ["Carolina M.", "Florencia R.", "Luciana P.", "Agustina S.", "Marta G.", "Valentina O.", "Sofía L.", "Daniela T.", "Paula V.", "Gabriela N.", "Micaela F.", "Rocío A.", "Belén C.", "Silvia D."];
// Feriados de fecha fija
const HOLIDAYS = ["01-01", "03-24", "04-02", "05-01", "05-25", "07-09", "12-08", "12-25"];
export const STEP = 30;
const LEAD_TIME = 120; // no ofrece turnos con menos de 2 h de aviso

export const money = (n: number) => "$" + n.toLocaleString("es-AR");
export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const deposit = (price: number) => Math.round((price * 0.3) / 1000) * 1000;

const utc = (date: string) => new Date(date + "T00:00:00Z");
export const addDays = (date: string, n: number) => new Date(utc(date).getTime() + n * 86400_000).toISOString().slice(0, 10);
export const fmtDate = (date: string, o: Intl.DateTimeFormatOptions) => utc(date).toLocaleDateString("es-AR", { ...o, timeZone: "UTC" });
export const longDate = (date: string) => fmtDate(date, { weekday: "long", day: "numeric", month: "long" });

/** Fecha y minuto actual en Argentina (UTC-3). */
export function nowAR(d = new Date()) {
  const ar = new Date(d.getTime() - 3 * 3600_000).toISOString();
  return { date: ar.slice(0, 10), min: Number(ar.slice(11, 13)) * 60 + Number(ar.slice(14, 16)) };
}
export type Now = ReturnType<typeof nowAR>;

/** Horario de atención, con siesta. */
export function openBlocks(date: string): [number, number][] {
  const day = utc(date).getUTCDay();
  if (day === 0 || HOLIDAYS.includes(date.slice(5))) return [];
  return day === 6 ? [[540, 780]] : [[540, 780], [960, 1200]];
}

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turnos de un día: los inventados (siempre los mismos para esa fecha) más los que reservó quien está probando. */
export function agenda(date: string, bookings: Booking[] = []): Appointment[] {
  const rand = rng("azahar" + date);
  // Mezcla fija: sort() con azar da distinto en el servidor y en el navegador
  const names = [...CLIENTS];
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  const out: Appointment[] = [];
  for (const [open, close] of openBlocks(date)) {
    for (let t = open; t < close; ) {
      const s = SERVICES[Math.floor(rand() * SERVICES.length)];
      if (rand() < 0.52 && t + s.min <= close) {
        out.push({ start: t, service: s.id, client: names[out.length % names.length] });
        t += s.min;
      } else t += STEP;
    }
  }
  const mine = bookings.filter((b) => b.date === date).map((b) => ({ start: b.start, service: b.service, client: b.name, mine: true }));
  return [...out, ...mine].sort((a, b) => a.start - b.start);
}

/** Horarios en los que entra el servicio completo. */
export function freeSlots(date: string, min: number, now: Now, bookings: Booking[] = []): number[] {
  if (date < now.date) return [];
  const busy = agenda(date, bookings).map((a) => [a.start, a.start + serviceById(a.service).min]);
  const from = date === now.date ? now.min + LEAD_TIME : 0;
  const out: number[] = [];
  for (const [open, close] of openBlocks(date))
    for (let t = open; t + min <= close; t += STEP) if (t >= from && busy.every(([s, e]) => t + min <= s || t >= e)) out.push(t);
  return out;
}

export function nextFree(min: number, now: Now, bookings: Booking[] = []) {
  for (let i = 0; i < 21; i++) {
    const date = addDays(now.date, i);
    const [start] = freeSlots(date, min, now, bookings);
    if (start !== undefined) return { date, start };
  }
  return null;
}

export const PACKS = [
  { client: "Florencia R.", service: "laser-piernas", done: 4, total: 6 },
  { client: "Agustina S.", service: "laser-axilas", done: 5, total: 6 },
  { client: "Marta G.", service: "drenaje", done: 2, total: 8 },
  { client: "Sofía L.", service: "laser-cavado", done: 1, total: 6 },
];
export const SLEEPING = [
  { client: "Gabriela N.", service: "limpieza", days: 74 },
  { client: "Paula V.", service: "lifting", days: 68 },
  { client: "Silvia D.", service: "descontracturante", days: 91 },
];
