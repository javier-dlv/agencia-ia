"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, STATUSES, type Service } from "@/lib/constants";
import { normalizeUrl, slugify, splitList, str } from "@/lib/text";
import { SESSION_COOKIE, sessionToken } from "@/lib/auth";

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
