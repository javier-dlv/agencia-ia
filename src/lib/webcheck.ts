// Lee la web de un negocio y busca el email que publican.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { findInstagram } from "./instagram";

export type WebStatus = "none" | "social" | "ok" | "broken" | "unreadable";
export type WebResult = { webStatus: WebStatus; email: string; instagram?: string };

const TIMEOUT = 10_000;
const MAX_BYTES = 1_500_000;
const MAX_PAGES = 4;
const UA = "Mozilla/5.0 (compatible; SiteCheck/1.0)";

// Links que no son una web propia: redes, mensajería, agregadores y plataformas de turnos
const NOT_OWN_SITE =
  /(^|\.)(facebook\.com|fb\.com|fb\.me|instagram\.com|tiktok\.com|x\.com|twitter\.com|youtube\.com|linkedin\.com|wa\.me|wa\.link|whatsapp\.com|linktr\.ee|linktree\.com|beacons\.ai|bio\.link|bio\.site|taplink\.cc|agendapro\.com|fresha\.com|booksy\.com|calendly\.com|doctoralia\.com\.ar|mercadolibre\.com\.ar|google\.com|goo\.gl)$/i;

const LINK_PAGES = /\/\/([\w-]+\.)*(linktr\.ee|linktree\.com|beacons\.ai|bio\.link|bio\.site|taplink\.cc)\//i;

export function isOwnSite(website: string): boolean {
  try {
    return !NOT_OWN_SITE.test(new URL(website).hostname);
  } catch {
    return false;
  }
}

function isPrivateIp(ip: string): boolean {
  const v4 = ip.replace(/^::ffff:/i, "");
  if (isIP(v4) === 4) {
    const [a, b] = v4.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  return !/^[23]/.test(ip); // IPv6: solo direcciones públicas (2000::/3)
}

/** Las URLs vienen de afuera: no dejamos que apunten a la red interna del servidor. */
async function assertPublic(url: URL) {
  if (!/^https?:$/.test(url.protocol)) throw new Error("protocolo no permitido");
  const addrs = await lookup(url.hostname.replace(/^\[|\]$/g, ""), { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("dirección no permitida");
}

async function readCapped(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  await reader.cancel().catch(() => {});
  return Buffer.concat(chunks).toString("utf8");
}

async function getPage(start: string): Promise<{ status: number; html: string; url: URL }> {
  let url = new URL(start);
  const signal = AbortSignal.timeout(TIMEOUT);
  for (let hop = 0; hop < 6; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: "manual", signal, cache: "no-store", headers: { "User-Agent": UA, Accept: "text/html,*/*;q=0.5", "Accept-Language": "es" } });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      await res.body?.cancel().catch(() => {});
      url = new URL(next, url);
      continue;
    }
    const isText = /text|html|xml/i.test(res.headers.get("content-type") ?? "text");
    if (!isText) await res.body?.cancel().catch(() => {});
    return { status: res.status, html: isText ? await readCapped(res) : "", url };
  }
  throw new Error("demasiadas redirecciones");
}

const JUNK_DOMAIN = /(^|\.)(example\.(com|org)|ejemplo\.com|dominio\.com|domain\.com|tudominio\.com|email\.com|mail\.com|correo\.com|sentry\.io|wixpress\.com|wix\.com|sentry-next\.wixpress\.com|godaddy\.com|wordpress\.(com|org)|schema\.org|w3\.org|mysite\.com|yoursite\.com|tusitio\.com)$/i;
const JUNK_LOCAL = /^(no-?reply|mailer-daemon|postmaster|abuse|usuario|user|nombre|name|tuemail|tucorreo|your-?email|email|ejemplo|example)$/i;
const FILE_TLD = /\.(png|jpe?g|gif|webp|svg|css|js|mjs|json|ico|woff2?|ttf|mp4|pdf)$/i;

function decodeCf(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

/** Emails publicados en el HTML; primero los del dominio propio y los que están como link. */
export function extractEmails(html: string, host: string): string[] {
  const text = html
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(parseInt(n, 16), 0x10ffff)))
    .replace(/%40/g, "@")
    .replace(/\\u003[ce]/gi, " ");
  const scores = new Map<string, number>();
  const add = (raw: string, pts: number) => {
    const e = raw.trim().toLowerCase().replace(/^(%20|\.)+/, "").replace(/\.+$/, "");
    if (!/^[a-z0-9][a-z0-9._%+-]*@([a-z0-9-]+\.)+[a-z]{2,15}$/.test(e) || e.length > 80 || FILE_TLD.test(e)) return;
    const [local, domain] = e.split("@");
    if (JUNK_DOMAIN.test(domain) || JUNK_LOCAL.test(local) || /^[0-9a-f]{20,}$/.test(local)) return;
    scores.set(e, Math.max(scores.get(e) ?? 0, pts));
  };
  for (const m of text.matchAll(/data-cfemail="([0-9a-f]{6,})"/gi)) add(decodeCf(m[1]), 3);
  for (const m of text.matchAll(/mailto:([^"'?\s<>&]+)/gi)) add(m[1], 3);
  const visible = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
  for (const m of visible.matchAll(/[a-z0-9._%+-]{1,64}@[a-z0-9.-]{3,100}/gi)) add(m[0], 2);
  const root = host.replace(/^www\./, "");
  const rank = ([e, pts]: [string, number]) => pts + (e.split("@")[1] === root ? 5 : 0);
  return [...scores].sort((a, b) => rank(b) - rank(a)).map(([e]) => e);
}

function contactLinks(html: string, base: URL): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) {
    if (!/contact|nosotros|about|quienes|ubicaci/i.test(m[1] + " " + m[2])) continue;
    try {
      const u = new URL(m[1], base);
      if (u.hostname === base.hostname && /^https?:$/.test(u.protocol) && u.href !== base.href) out.add(u.href);
    } catch {
      // link mal escrito: se ignora
    }
  }
  return [...out].sort((a, b) => Number(/contact/i.test(b)) - Number(/contact/i.test(a))).slice(0, MAX_PAGES - 1);
}

function errorCode(e: unknown): string {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code ?? err?.cause?.code ?? "";
}

export async function checkWebsite(l: { website: string; instagram: string }): Promise<WebResult> {
  if (!l.website) return { webStatus: l.instagram ? "social" : "none", email: "" };
  if (!isOwnSite(l.website)) {
    // Páginas de links tipo Linktree: suelen tener el Instagram
    let instagram = "";
    if (LINK_PAGES.test(l.website)) instagram = await getPage(l.website).then((p) => findInstagram(p.html), () => "");
    return { webStatus: "social", email: "", instagram };
  }
  let home;
  try {
    home = await getPage(l.website);
  } catch (e) {
    // Solo "no anda" si el dominio ya no existe o rechaza la conexión; un corte o bloqueo no alcanza para afirmarlo
    return { webStatus: ["ENOTFOUND", "ECONNREFUSED"].includes(errorCode(e)) ? "broken" : "unreadable", email: "" };
  }
  if (!isOwnSite(home.url.href)) return { webStatus: "social", email: "" };
  if (home.status === 404 || home.status === 410) return { webStatus: "broken", email: "" };
  if (home.status >= 400) return { webStatus: "unreadable", email: "" };

  let instagram = findInstagram(home.html);
  let emails = extractEmails(home.html, home.url.hostname);
  if (!emails.length) {
    const links = contactLinks(home.html, home.url);
    const tries = links.length ? links : [new URL("/contacto", home.url).href];
    for (const link of tries) {
      try {
        const page = await getPage(link);
        if (page.status < 400) {
          emails = extractEmails(page.html, home.url.hostname);
          instagram ||= findInstagram(page.html);
        }
      } catch {
        // página de contacto caída: se prueba la siguiente
      }
      if (emails.length) break;
    }
  }
  return { webStatus: "ok", email: emails[0] ?? "", instagram };
}
