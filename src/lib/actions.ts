"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, STATUSES, type Service } from "@/lib/constants";
import { CADENCE_DAYS, CONTACT_STATUSES, LEAD_STATUSES, MAX_STEPS, NICHE_STATUSES, REGIONS, RELATIONS, type Channel } from "@/lib/market";
import { igProfile, igUser } from "@/lib/instagram";
import { ZONES } from "@/lib/places";
import { searchAndSave } from "@/lib/search";
import { executeRun, startRun } from "@/lib/autopilot";
import { normalizeUrl, slugify, splitList, str } from "@/lib/text";
import { SESSION_COOKIE, sessionToken } from "@/lib/auth";
import { PLANS } from "@/lib/sales";

export type FormState = { ok?: boolean; error?: string; message?: string };

function refreshAll() {
  revalidatePath("/", "layout");
}

/* ------------------------------- Proyectos ------------------------------- */

const projectSchema = z.object({
  title: z.string().min(2, "Poné un título"),
  summary: z.string(),
  category: z.enum(Object.keys(CATEGORIES) as [string, ...string[]]),
  status: z.enum(Object.keys(STATUSES) as [string, ...string[]]),
  isPractice: z.boolean(),
  client: z.string(),
  industry: z.string(),
  problem: z.string(),
  solution: z.string(),
  results: z.string(),
  stack: z.array(z.string()),
  demoUrl: z.string(),
  repoUrl: z.string(),
  imageUrl: z.string(),
  featured: z.boolean(),
  isPublic: z.boolean(),
});

function readProject(fd: FormData) {
  return projectSchema.safeParse({
    title: str(fd.get("title")),
    summary: str(fd.get("summary")),
    category: str(fd.get("category")),
    status: str(fd.get("status")),
    isPractice: fd.get("isPractice") === "on",
    client: str(fd.get("client")),
    industry: str(fd.get("industry")),
    problem: str(fd.get("problem")),
    solution: str(fd.get("solution")),
    results: str(fd.get("results")),
    stack: splitList(fd.get("stack")),
    demoUrl: normalizeUrl(str(fd.get("demoUrl"))),
    repoUrl: normalizeUrl(str(fd.get("repoUrl"))),
    imageUrl: normalizeUrl(str(fd.get("imageUrl"))),
    featured: fd.get("featured") === "on",
    isPublic: fd.get("isPublic") === "on",
  });
}

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "proyecto";
  let slug = root;
  for (let i = 2; ; i++) {
    const hit = await prisma.project.findUnique({ where: { slug } });
    if (!hit || hit.id === excludeId) return slug;
    slug = `${root}-${i}`;
  }
}

export async function createProject(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = readProject(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  const max = await prisma.project.aggregate({ _max: { order: true } });
  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      slug: await uniqueSlug(parsed.data.title),
      order: (max._max.order ?? 0) + 1,
    },
  });
  refreshAll();
  redirect(`/proyectos/${project.id}`);
}

export async function updateProject(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const parsed = readProject(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  const current = await prisma.project.findUnique({ where: { id } });
  if (!current) return { error: "El proyecto ya no existe" };
  await prisma.project.update({
    where: { id },
    data: {
      ...parsed.data,
      slug: current.title === parsed.data.title ? current.slug : await uniqueSlug(parsed.data.title, id),
    },
  });
  refreshAll();
  return { ok: true, message: "Proyecto guardado" };
}

export async function deleteProject(id: string) {
  await prisma.project.delete({ where: { id } });
  refreshAll();
  redirect("/proyectos");
}

export async function setProjectStatus(id: string, status: string) {
  if (!(status in STATUSES)) return;
  await prisma.project.update({ where: { id }, data: { status } });
  refreshAll();
}

export async function addStep(projectId: string, _: FormState, fd: FormData): Promise<FormState> {
  const title = str(fd.get("title"));
  if (!title) return { error: "Escribí el paso" };
  const max = await prisma.projectStep.aggregate({ where: { projectId }, _max: { order: true } });
  await prisma.projectStep.create({
    data: { projectId, title, detail: str(fd.get("detail")), order: (max._max.order ?? 0) + 1 },
  });
  refreshAll();
  return { ok: true };
}

export async function toggleStep(stepId: string, done: boolean) {
  await prisma.projectStep.update({ where: { id: stepId }, data: { done } });
  refreshAll();
}

export async function deleteStep(stepId: string) {
  await prisma.projectStep.delete({ where: { id: stepId } });
  refreshAll();
}

/* --------------------------------- Perfil -------------------------------- */

/** Una línea por servicio: "Título | descripción | para quién" */
function parseServices(text: string): Service[] {
  return text
    .split("\n")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter(([title]) => Boolean(title))
    .map(([title, description = "", forWho = ""]) => ({ title, description, forWho }));
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd.get("name"));
  const headline = str(fd.get("headline"));
  if (!name || !headline) return { error: "Nombre y titular son obligatorios" };
  const slug = slugify(str(fd.get("slug")) || name);
  const data = {
    slug,
    name,
    headline,
    location: str(fd.get("location")),
    bio: str(fd.get("bio")),
    story: str(fd.get("story")),
    photoUrl: normalizeUrl(str(fd.get("photoUrl"))),
    email: str(fd.get("email")),
    whatsapp: str(fd.get("whatsapp")),
    linkedin: str(fd.get("linkedin")),
    instagram: str(fd.get("instagram")),
    github: str(fd.get("github")),
    skills: splitList(fd.get("skills")),
    tools: splitList(fd.get("tools")),
    services: parseServices(str(fd.get("services"))),
    available: fd.get("available") === "on",
  };
  await prisma.profile.upsert({ where: { id: "main" }, create: { id: "main", ...data }, update: data });
  refreshAll();
  return { ok: true, message: "Perfil guardado" };
}

/* ---------------------------------- Auth --------------------------------- */

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV !== "production") redirect("/");
    return { error: "Falta configurar APP_PASSWORD en Railway." };
  }
  if (str(fd.get("password")) !== password) return { error: "Contraseña incorrecta" };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await sessionToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  const next = str(fd.get("next"));
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/login");
}

/* ------------------------------- Mercado ------------------------------- */

const score = (v: FormDataEntryValue | null) => Math.min(5, Math.max(1, Math.round(Number(v) || 3)));

export async function updateNiche(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd.get("name"));
  if (!name) return { error: "Poné el nombre del rubro" };
  const status = str(fd.get("status"));
  const region = str(fd.get("region"));
  await prisma.niche.update({
    where: { id },
    data: {
      name,
      examples: str(fd.get("examples")),
      pain: score(fd.get("pain")),
      budget: score(fd.get("budget")),
      reach: score(fd.get("reach")),
      fit: score(fd.get("fit")),
      pitch: str(fd.get("pitch")),
      offer: str(fd.get("offer")),
      notes: str(fd.get("notes")),
      ...(status in NICHE_STATUSES ? { status } : {}),
      ...(region in REGIONS ? { region } : {}),
    },
  });
  refreshAll();
  return { ok: true, message: "Rubro guardado" };
}

export async function addNiche(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd.get("name"));
  if (!name) return { error: "Poné el nombre del rubro" };
  await prisma.niche.create({ data: { name } });
  refreshAll();
  return { ok: true, message: "Rubro agregado: puntualo abajo" };
}

export async function setNicheStatus(id: string, status: string) {
  if (!(status in NICHE_STATUSES)) return;
  await prisma.niche.update({ where: { id }, data: { status } });
  refreshAll();
}

export async function deleteNiche(id: string) {
  await prisma.niche.delete({ where: { id } });
  refreshAll();
}

export async function addContact(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd.get("name"));
  if (!name) return { error: "Poné el nombre" };
  const relation = str(fd.get("relation"));
  await prisma.contact.create({
    data: {
      name,
      relation: relation in RELATIONS ? relation : "conocido",
      business: str(fd.get("business")),
      phone: str(fd.get("phone")),
      notes: str(fd.get("notes")),
    },
  });
  refreshAll();
  return { ok: true, message: `${name} agregado/a` };
}

export async function setContactStatus(id: string, status: string) {
  if (!(status in CONTACT_STATUSES)) return;
  await prisma.contact.update({
    where: { id },
    data: { status, ...(status !== "por_contactar" ? { lastContactAt: new Date() } : {}) },
  });
  refreshAll();
}

export async function updateContactNotes(id: string, notes: string) {
  await prisma.contact.update({ where: { id }, data: { notes: notes.trim() } });
  refreshAll();
}

export async function deleteContact(id: string) {
  await prisma.contact.delete({ where: { id } });
  refreshAll();
}

/* ------------------------------ Prospección ------------------------------ */

export async function runSearch(_: FormState, fd: FormData): Promise<FormState> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return { error: "Falta la clave de Google (GOOGLE_PLACES_API_KEY)." };
  const custom = str(fd.get("custom"));
  const category = custom || str(fd.get("category"));
  const zone = str(fd.get("zone"));
  if (!category) return { error: "Elegí un rubro o escribí qué buscar" };
  if (!(zone in ZONES)) return { error: "Elegí una zona" };

  let r;
  try {
    r = await searchAndSave(apiKey, category, zone);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error al buscar en Google";
    console.error(`[prospeccion] ERROR "${category}" (${zone}): ${msg}`);
    return { error: msg };
  }
  refreshAll();
  const { fresh } = r;
  return {
    ok: true,
    message: `Encontré ${r.found} negocios: ${fresh.length} nuevos (${fresh.filter((l) => l.phone).length} con teléfono, ${r.mobiles} celulares, ${fresh.filter((l) => l.instagram).length} con Instagram). Usé ${r.calls} búsquedas.`,
  };
}

/* --------------------------- Piloto automático --------------------------- */

export async function setAutopilotEnabled(enabled: boolean) {
  await prisma.autopilot.upsert({ where: { id: "main" }, create: { enabled }, update: { enabled } });
  refreshAll();
}

export async function runAutopilotNow(): Promise<{ error?: string }> {
  const id = await startRun("manual");
  if (!id) return { error: "Ya está corriendo" };
  after(() => executeRun(id)); // tarda unos minutos: sigue después de responder
  refreshAll();
  return {};
}

export async function setLeadStatus(id: string, status: string) {
  if (!(status in LEAD_STATUSES)) return;
  const lead = await prisma.lead.findUnique({ where: { id }, select: { status: true, step: true, lastContactAt: true } });
  if (!lead || lead.status === status) return;
  // "Contactado" sigue la cadencia; cualquier otro estado frena los seguimientos
  let nextActionAt: Date | null = null;
  if (status === "contactado") {
    const step = Math.max(1, lead.step);
    const base = lead.lastContactAt ?? new Date();
    nextActionAt = new Date(base.getTime() + CADENCE_DAYS[Math.min(step, MAX_STEPS) - 1] * DAY);
    if (lead.step === 0) await prisma.lead.update({ where: { id }, data: { step: 1, lastContactAt: base } });
  }
  await prisma.lead.update({ where: { id }, data: { status, nextActionAt } });
  await prisma.leadEvent.create({ data: { leadId: id, kind: "estado", label: status } });
  refreshAll();
}

const DAY = 24 * 3600_000;

/**
 * Registra un mensaje enviado (primero o seguimiento): avanza la etapa y agenda el próximo paso.
 * Si el prospecto ya estaba en otra etapa (respondió, interesado…), solo lo anota.
 */
export async function recordSend(id: string, templateId: string, text: string, channel: Channel) {
  const lead = await prisma.lead.findUnique({ where: { id }, select: { status: true, step: true } });
  if (!lead) return;
  const now = new Date();
  const inCadence = lead.status === "nuevo" || lead.status === "contactado";
  const step = inCadence ? Math.min(lead.step + 1, MAX_STEPS) : lead.step;
  await prisma.lead.update({
    where: { id },
    data: inCadence
      ? { status: "contactado", channel, step, lastContactAt: now, nextActionAt: new Date(now.getTime() + CADENCE_DAYS[step - 1] * DAY) }
      : { lastContactAt: now },
  });
  await prisma.leadEvent.create({ data: { leadId: id, kind: "mensaje", label: templateId, text, channel } });
  refreshAll();
}

/** Reaccionaste o comentaste en Instagram (ahí no se puede mandar un segundo mensaje). Si no contesta en 3 días, se cierra. */
export async function recordTouch(id: string) {
  const now = new Date();
  await prisma.lead.update({
    where: { id },
    data: { step: MAX_STEPS, lastContactAt: now, nextActionAt: new Date(now.getTime() + CADENCE_DAYS[MAX_STEPS - 1] * DAY) },
  });
  await prisma.leadEvent.create({ data: { leadId: id, kind: "toque", label: "toque", channel: "instagram" } });
  refreshAll();
}

export async function saveInstagram(id: string, value: string): Promise<{ user?: string; error?: string }> {
  const user = igUser(value);
  if (!user) return { error: "No parece un usuario de Instagram. Pegá el link del perfil o el @usuario." };
  await prisma.lead.update({ where: { id }, data: { instagram: igProfile(user), noInstagram: false } });
  refreshAll();
  return { user };
}

/** No tiene Instagram: sale de esa cola, pero sigue disponible para WhatsApp. */
export async function markNoInstagram(id: string) {
  await prisma.lead.update({ where: { id }, data: { noInstagram: true } });
  refreshAll();
}

export async function updateLeadNotes(id: string, notes: string) {
  await prisma.lead.update({ where: { id }, data: { notes: notes.trim() } });
  refreshAll();
}

/* ------------------------------- Propuestas ------------------------------ */

const proposalSchema = z.object({
  leadId: z.string().optional(),
  business: z.string().trim().min(2, "Poné el nombre del negocio"),
  contactName: z.string().trim().default(""),
  planId: z.enum(PLANS.map((p) => p.id) as [string, ...string[]]),
  setupUsd: z.coerce.number().int().min(0).max(100000),
  monthlyUsd: z.coerce.number().int().min(0).max(10000),
  rate: z.coerce.number().int().min(0).max(1000000).default(0),
  founder: z.boolean().default(false),
  pains: z.string().default(""),
  extras: z.string().default(""),
  validDays: z.coerce.number().int().min(1).max(60).default(7),
});

export type ProposalInput = z.input<typeof proposalSchema>;

export async function createProposal(input: ProposalInput): Promise<{ id?: string; error?: string }> {
  const parsed = proposalSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  const { leadId, ...data } = parsed.data;
  const proposal = await prisma.proposal.create({
    data: { ...data, pains: data.pains.trim(), extras: data.extras.trim(), leadId: leadId || null },
  });
  if (leadId) {
    await prisma.leadEvent.create({
      data: { leadId, kind: "estado", label: "propuesta", text: `Propuesta ${data.planId} armada` },
    });
  }
  refreshAll();
  return { id: proposal.id };
}

export async function deleteProposal(id: string) {
  await prisma.proposal.delete({ where: { id } });
  refreshAll();
}
