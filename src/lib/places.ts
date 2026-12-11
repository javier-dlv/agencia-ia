import { isOutOfProvince } from "./market";
// Fase 3 · Prospección: busca negocios en Google Maps con Places API (New) → Text Search.
// Cada página de resultados (hasta 20 negocios) = 1 llamada. Google regala 1.000 llamadas
// por mes de este tipo (SKU "Text Search Enterprise + Atmosphere"); acá cortamos antes.

export const MONTHLY_CAP = 900; // margen bajo las 1.000 gratis
export const MAX_CALLS_PER_SEARCH = 60;

type Rect = { low: { latitude: number; longitude: number }; high: { latitude: number; longitude: number } };
const rect = (south: number, west: number, north: number, east: number): Rect => ({
  low: { latitude: south, longitude: west },
  high: { latitude: north, longitude: east },
});

/** Zonas de Tucumán (rectángulos aproximados). */
export const ZONES: Record<string, { label: string; rects: Rect[] }> = {
  gran_tucuman: {
    label: "Gran Tucumán (Capital, Yerba Buena, Tafí Viejo, Banda)",
    rects: [rect(-26.87, -65.27, -26.78, -65.17), rect(-26.84, -65.35, -26.77, -65.27), rect(-26.77, -65.30, -26.70, -65.22), rect(-26.87, -65.17, -26.81, -65.12)],
  },
  capital: { label: "San Miguel de Tucumán", rects: [rect(-26.87, -65.27, -26.78, -65.17)] },
  yerba_buena: { label: "Yerba Buena", rects: [rect(-26.84, -65.35, -26.77, -65.27)] },
  tafi_viejo: { label: "Tafí Viejo", rects: [rect(-26.77, -65.30, -26.70, -65.22)] },
  banda: { label: "Banda del Río Salí / Alderetes", rects: [rect(-26.87, -65.17, -26.81, -65.12)] },
  concepcion: { label: "Concepción", rects: [rect(-27.37, -65.62, -27.31, -65.56)] },
  monteros: { label: "Monteros", rects: [rect(-27.19, -65.52, -27.14, -65.47)] },
  tafi_del_valle: { label: "Tafí del Valle", rects: [rect(-26.90, -65.75, -26.82, -65.67)] },
};

const FIELDS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.rating",
  "places.userRatingCount",
  "places.businessStatus",
  "places.reviews",
  "nextPageToken",
].join(",");

type Place = {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  reviews?: { text?: { text: string }; originalText?: { text: string } }[];
};

export type FoundLead = {
  placeId: string;
  name: string;
  address: string;
  phone: string;
  phoneIntl: string;
  isMobile: boolean;
  website: string;
  instagram: string;
  mapsUrl: string;
  rating: number | null;
  reviewsCount: number;
  reviewSignal: string;
  score: number;
};

// Quejas típicas de "no responden" en reseñas → el negocio necesita el asistente
const COMPLAINT =
  /(no|nunca|jam[aá]s)\s+(me\s+|nos\s+)?(responden|respondieron|contestan|contestaron|atienden|atendieron)|imposible (comunicar|contactar)|no hay forma de (comunicar|contactar)|tardan (mucho )?en (responder|contestar)|sin respuesta|dejan? en visto|no (responden|contestan) (el|los) (whats|mensaje|tel)/i;

function complaintSnippet(p: Place): string {
  for (const r of p.reviews ?? []) {
    const t = r.originalText?.text || r.text?.text || "";
    const m = t.match(COMPLAINT);
    if (m && m.index !== undefined) {
      const start = Math.max(0, m.index - 60);
      return (start > 0 ? "…" : "") + t.slice(start, m.index + 100).trim() + (m.index + 100 < t.length ? "…" : "");
    }
  }
  return "";
}

/**
 * ¿Es celular? (casi siempre tiene WhatsApp)
 * - Google lo marca: internacional "+54 9 …" o nacional con "15".
 * - Muchos cargan el celular sin el 15 ("0381 555-1234") y Google lo toma como fijo.
 *   En Tucumán (381) los fijos empiezan con 4 → si empieza con otro dígito, es celular.
 */
export function isMobileAR(intl: string, national: string): boolean {
  if (/^\+54\s*9/.test(intl) || /\b15[\s-]?\d/.test(national)) return true;
  const d = (national || intl).replace(/\D/g, "").replace(/^54/, "").replace(/^0/, "");
  if (d.startsWith("381") && d.length === 10) return d[3] !== "4";
  return false;
}

export function leadScore(l: Pick<FoundLead, "reviewsCount" | "isMobile" | "instagram" | "website" | "rating" | "reviewSignal" | "phone" | "phoneIntl">): number {
  let s = Math.min(35, Math.round(12 * Math.log10(l.reviewsCount + 1))); // muchas reseñas = muchos clientes
  if (l.isMobile) s += 25; // se le puede escribir por WhatsApp
  if (l.instagram) s += 10;
  else if (l.website) s += 5;
  if ((l.rating ?? 0) >= 4) s += 10;
  else if ((l.rating ?? 0) >= 3.5) s += 5;
  if (l.reviewSignal) s += 20; // se quejan de que no responden
  if (isOutOfProvince(l.phoneIntl, l.phone)) s -= 30; // central de una cadena: el mensaje no llega al local
  return Math.max(0, Math.min(100, s));
}

function toLead(p: Place): FoundLead {
  const website = p.websiteUri ?? "";
  const phone = p.nationalPhoneNumber ?? "";
  const phoneIntl = p.internationalPhoneNumber ?? "";
  const base = {
    placeId: p.id,
    name: p.displayName?.text ?? "(sin nombre)",
    address: (p.formattedAddress ?? "").replace(/, Argentina$/, ""),
    phone,
    phoneIntl,
    isMobile: isMobileAR(phoneIntl, phone),
    website: /instagram\.com/i.test(website) ? "" : website,
    instagram: /instagram\.com/i.test(website) ? website : "",
    mapsUrl: p.googleMapsUri ?? "",
    rating: p.rating ?? null,
    reviewsCount: p.userRatingCount ?? 0,
    reviewSignal: complaintSnippet(p),
  };
  return { ...base, score: leadScore(base) };
}

async function searchPage(apiKey: string, textQuery: string, area: Rect, pageToken?: string) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": FIELDS },
    body: JSON.stringify({ textQuery, languageCode: "es", regionCode: "AR", pageSize: 20, locationRestriction: { rectangle: area }, ...(pageToken ? { pageToken } : {}) }),
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google Places respondió ${res.status}: ${body.slice(0, 300)}`);
  }
  return (await res.json()) as { places?: Place[]; nextPageToken?: string };
}

function split(r: Rect): Rect[] {
  const midLat = (r.low.latitude + r.high.latitude) / 2;
  const midLng = (r.low.longitude + r.high.longitude) / 2;
  return [
    rect(r.low.latitude, r.low.longitude, midLat, midLng),
    rect(r.low.latitude, midLng, midLat, r.high.longitude),
    rect(midLat, r.low.longitude, r.high.latitude, midLng),
    rect(midLat, midLng, r.high.latitude, r.high.longitude),
  ];
}

/**
 * Busca en toda la zona. Google devuelve como mucho 60 resultados por búsqueda,
 * así que si una zona se llena la divide en 4 y busca en cada parte.
 */
export async function searchZone(apiKey: string, textQuery: string, zoneKey: string, callBudget: number) {
  const zone = ZONES[zoneKey] ?? ZONES.gran_tucuman;
  const found = new Map<string, FoundLead>();
  let calls = 0;
  const queue: { area: Rect; depth: number }[] = zone.rects.map((area) => ({ area, depth: 0 }));

  while (queue.length && calls < callBudget) {
    const { area, depth } = queue.shift()!;
    let token: string | undefined;
    let pages = 0;
    let full = false;
    do {
      if (calls >= callBudget) break;
      const data = await searchPage(apiKey, textQuery, area, token);
      calls++;
      pages++;
      for (const p of data.places ?? []) {
        if (p.businessStatus && p.businessStatus !== "OPERATIONAL") continue;
        if (!found.has(p.id)) found.set(p.id, toLead(p));
      }
      token = data.nextPageToken;
      full = pages === 3 && (data.places?.length ?? 0) === 20;
    } while (token && pages < 3);
    if (full && depth < 2) queue.push(...split(area).map((a) => ({ area: a, depth: depth + 1 })));
  }
  return { leads: [...found.values()], calls };
}
