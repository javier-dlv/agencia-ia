import { waNumber } from "@/lib/market";
/** "a, b,  c" -> ["a","b","c"] */
export function splitList(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function str(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim();
}

/** Acepta URLs sin protocolo ("midominio.com") y les agrega https://. */
export function normalizeUrl(value: string): string {
  if (!value) return "";
  if (/^(https?:|mailto:|\/)/i.test(value)) return value;
  return `https://${value}`;
}

/** Número de WhatsApp -> link wa.me */
export function waLink(phone: string): string {
  // Normaliza números argentinos (agrega el 9 de celular, saca el 0 y el 15)
  const n = waNumber(phone);
  return n ? `https://wa.me/${n}` : "";
}

export function socialUrl(kind: "linkedin" | "instagram" | "github", value: string): string {
  if (!value) return "";
  if (/^https?:/i.test(value)) return value;
  const handle = value.replace(/^@/, "");
  const base = {
    linkedin: "https://www.linkedin.com/in/",
    instagram: "https://www.instagram.com/",
    github: "https://github.com/",
  }[kind];
  return base + handle;
}
