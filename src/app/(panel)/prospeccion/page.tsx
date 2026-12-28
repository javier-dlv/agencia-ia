import Link from "next/link";
import { KeyRound } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { callsThisMonth } from "@/lib/search";
import { sentToday } from "@/lib/pipeline";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MONTHLY_CAP, ZONES } from "@/lib/places";
import { DAILY_GOAL, LEAD_STATUSES } from "@/lib/market";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchForm } from "@/components/prospect/search-form";
import { LeadRow } from "@/components/prospect/lead-row";
import { cn } from "@/lib/utils";

export const metadata = { title: "Prospección" };

const PAGE = 50;
const VIEWS = {
  pendientes: { label: "Para escribir", where: { status: "nuevo" } },
  seguimiento: { label: "En seguimiento", where: { status: { in: ["contactado", "respondio", "interesado", "demo"] } } },
  cerrados: { label: "Cerrados", where: { status: { in: ["cliente", "no", "sin_respuesta", "descartado"] } } },
  todos: { label: "Todos", where: {} },
} satisfies Record<string, { label: string; where: Prisma.LeadWhereInput }>;

const WEB_FILTERS = {
  sin: { label: "🌐 Sin web", where: { webStatus: { in: ["none", "social"] } } },
  rota: { label: "🌐 Web que no anda", where: { webStatus: "broken" } },
  ig: { label: "📷 Con Instagram", where: { instagram: { not: "" } } },
  email: { label: "✉ Con email", where: { email: { not: "" } } },
} satisfies Record<string, { label: string; where: Prisma.LeadWhereInput }>;

export default async function ProspeccionPage({ searchParams }: PageProps<"/prospeccion">) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const view = (get("ver") in VIEWS ? get("ver") : "pendientes") as keyof typeof VIEWS;
  const rubro = get("rubro");
  const soloWa = get("wa") === "1";
  const web = (get("web") in WEB_FILTERS ? get("web") : "") as keyof typeof WEB_FILTERS | "";
  const page = Math.max(1, Number(get("p")) || 1);

  const where: Prisma.LeadWhereInput = {
    ...VIEWS[view].where,
    ...(rubro ? { category: rubro } : {}),
    ...(soloWa ? { isMobile: true } : {}),
    ...(web ? WEB_FILTERS[web].where : {}),
  };

  const [leads, total, niches, categories, used, today, byStatus] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: [{ score: "desc" }, { reviewsCount: "desc" }], skip: (page - 1) * PAGE, take: PAGE, include: { events: { orderBy: { createdAt: "desc" }, take: 10 } } }),
    prisma.lead.count({ where }),
    prisma.niche.findMany({ select: { name: true, status: true, pitch: true } }),
    prisma.lead.groupBy({ by: ["category"], _count: true, orderBy: { category: "asc" } }),
    callsThisMonth(),
    sentToday(),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
  ]);
  const hasKey = Boolean(process.env.GOOGLE_PLACES_API_KEY);
  const pitchOf = Object.fromEntries(niches.map((n) => [n.name, n.pitch]));
  const totalLeads = byStatus.reduce((a, b) => a + b._count, 0);
  const countOf = (s: string) => byStatus.find((b) => b.status === s)?._count ?? 0;

  const href = (patch: Record<string, string>) => {
    const q = new URLSearchParams({ ...(rubro ? { rubro } : {}), ...(soloWa ? { wa: "1" } : {}), ...(web ? { web } : {}), ver: view, ...patch });
    for (const [k, v] of [...q.entries()]) if (!v) q.delete(k);
    return `/prospeccion?${q}`;
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Prospección"
        description="Negocios de Google Maps de tus rubros, ordenados por quién más te conviene escribir primero."
      >
        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
          <Link href="/enviar">
            <Send /> Modo envío
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Hoy contactaste</p>
            <p className="text-2xl font-semibold tabular-nums">
              {today} <span className="text-base font-normal text-muted-foreground">/ {DAILY_GOAL}</span>
            </p>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (today / DAILY_GOAL) * 100)}%` }} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Prospectos</p>
            <p className="text-2xl font-semibold tabular-nums">{totalLeads}</p>
            <p className="text-xs text-muted-foreground">
              {countOf("interesado") + countOf("demo")} interesados · {countOf("cliente")} clientes
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Búsquedas gratis este mes</p>
            <p className="text-2xl font-semibold tabular-nums">
              {MONTHLY_CAP - used} <span className="text-base font-normal text-muted-foreground">quedan</span>
            </p>
            <p className="text-xs text-muted-foreground">Cada búsqueda trae hasta 20 negocios. Se renueva el 1°.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buscar negocios en Google Maps</CardTitle>
          <CardDescription>
            Trae todos los de la zona (con teléfono, Instagram y reseñas) y no repite los que ya tenés.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasKey ? (
            <SearchForm
              niches={[...niches].sort((a, b) => a.name.localeCompare(b.name)).filter((n) => n.status !== "descartado").map((n) => ({ name: n.name, chosen: n.status === "elegido" }))}
              zones={Object.fromEntries(Object.entries(ZONES).map(([k, z]) => [k, z.label]))}
            />
          ) : (
            <p className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3 text-sm">
              <KeyRound className="mt-0.5 size-4 shrink-0" />
              Falta conectar Google: cargá la clave de Google Places en la variable <code>GOOGLE_PLACES_API_KEY</code> (en Railway y en el
              archivo .env de tu compu).
            </p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(VIEWS).map(([k, v]) => (
            <Link
              key={k}
              href={href({ ver: k, p: "" })}
              className={cn("rounded-full border px-3 py-1 text-sm", view === k ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}
            >
              {v.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <Link href={href({ rubro: "", p: "" })} className={cn("rounded-full px-2.5 py-0.5", !rubro ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted")}>
            Todos los rubros
          </Link>
          {categories.map((c) => (
            <Link
              key={c.category}
              href={href({ rubro: c.category, p: "" })}
              className={cn("rounded-full px-2.5 py-0.5", rubro === c.category ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted")}
            >
              {c.category} ({c._count})
            </Link>
          ))}
          <span className="flex-1" />
          <Link href={href({ wa: soloWa ? "" : "1", p: "" })} className={cn("rounded-full border px-2.5 py-0.5", soloWa && "border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300")}>
            📱 Solo con WhatsApp
          </Link>
          {Object.entries(WEB_FILTERS).map(([k, f]) => (
            <Link key={k} href={href({ web: web === k ? "" : k, p: "" })} className={cn("rounded-full border px-2.5 py-0.5", web === k && "border-violet-600 bg-violet-500/10 text-violet-700 dark:text-violet-300")}>
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {leads.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {totalLeads === 0 ? "Todavía no buscaste negocios. Elegí un rubro y una zona arriba." : "No hay prospectos con estos filtros."}
        </p>
      ) : (
        <ul className="space-y-3">
          {leads.map((l) => (
            <LeadRow key={l.id} lead={l} gancho={pitchOf[l.category] ?? ""} />
          ))}
        </ul>
      )}

      {total > PAGE && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, total)} de {total}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={href({ p: String(page - 1) })} className="rounded-md border px-3 py-1 hover:bg-muted">
                Anterior
              </Link>
            )}
            {page * PAGE < total && (
              <Link href={href({ p: String(page + 1) })} className="rounded-md border px-3 py-1 hover:bg-muted">
                Siguiente
              </Link>
            )}
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Estados: {Object.values(LEAD_STATUSES).join(" → ")}. Mandá {DAILY_GOAL} mensajes por día como mucho, uno por uno y con el
        nombre del negocio: si mandás muchos iguales de golpe, WhatsApp puede bloquear tu número.
      </p>
    </PageContainer>
  );
}
