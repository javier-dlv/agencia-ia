import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { CalendarClock, Check, MessageCircle, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE } from "@/lib/auth";
import { DEMO_LINK, WEB_DEMO_LINK } from "@/lib/market";
import { FOUNDER, NEXT_STEPS, TERMS, expand, fmtARS, fmtUSD, planById } from "@/lib/sales";
import { waLink } from "@/lib/text";
import { Avatar } from "@/components/profile/cv-parts";
import { PrintButton } from "@/components/sales/print-button";

export const dynamic = "force-dynamic";

const fmtDate = (d: Date) =>
  d.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Argentina/Tucuman" });
const lines = (s: string) => s.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

export async function generateMetadata({ params }: PageProps<"/propuesta/[id]">): Promise<Metadata> {
  const p = await prisma.proposal.findUnique({ where: { id: (await params).id }, select: { business: true } });
  return { title: p ? `Propuesta para ${p.business}` : "Propuesta", robots: { index: false, follow: false } };
}

export default async function ProposalPage({ params }: PageProps<"/propuesta/[id]">) {
  const { id } = await params;
  const [proposal, profile] = await Promise.all([
    prisma.proposal.findUnique({ where: { id } }),
    prisma.profile.findUnique({ where: { id: "main" } }),
  ]);
  const plan = proposal && planById(proposal.planId);
  if (!proposal || !profile || !plan) notFound();

  // Contar la visita solo si no sos vos (el panel deja la cookie de sesión)
  const isOwner = (await cookies()).has(SESSION_COOKIE) || process.env.NODE_ENV !== "production";
  if (!isOwner) {
    await prisma.proposal.update({ where: { id }, data: { views: { increment: 1 }, viewedAt: new Date() } });
  }

  const validUntil = new Date(proposal.createdAt.getTime() + proposal.validDays * 86400_000);
  const expired = validUntil < new Date();
  const money = (usd: number) => (proposal.rate ? fmtARS(usd * proposal.rate) : fmtUSD(usd));
  const fullSetup = Math.round(proposal.setupUsd / (proposal.founder ? 1 - FOUNDER.setupDiscount : 1));
  const pains = lines(proposal.pains);
  const extras = lines(proposal.extras);
  const greeting = proposal.contactName ? `${proposal.contactName}, ` : "";
  const wa = waLink(profile.whatsapp);
  const waStart = wa && `${wa}?text=${encodeURIComponent(`¡Hola ${profile.name.split(" ")[0]}! Vi la propuesta para ${proposal.business} y quiero arrancar.`)}`;
  const waAsk = wa && `${wa}?text=${encodeURIComponent(`¡Hola! Tengo una consulta sobre la propuesta para ${proposal.business}.`)}`;

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6 print:max-w-none print:space-y-6 print:py-0">
      <header className="flex items-center gap-4">
        <Avatar profile={profile} size={64} />
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Propuesta preparada por</p>
          <p className="font-semibold">{profile.name}</p>
          <p className="text-sm text-muted-foreground">{profile.headline}</p>
        </div>
        <PrintButton />
      </header>

      <section className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
          Propuesta para {proposal.business}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {plan.name}: {plan.tagline.toLowerCase()}
        </h1>
        <p className="text-muted-foreground">
          {greeting}gracias por tu tiempo en la llamada. Te dejo por escrito lo que hablamos, cuánto sale y cómo seguimos.
        </p>
      </section>

      {pains.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Lo que me contaste</h2>
          <ul className="space-y-2">
            {pains.map((p) => (
              <li key={p} className="rounded-lg border-l-4 border-amber-500 bg-amber-500/5 px-4 py-2 text-sm">
                {p}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Qué vas a tener</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {[...plan.includes.map(expand), ...extras].map((i) => (
            <li key={i} className="flex gap-2 rounded-lg border bg-card p-3 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              {i}
            </li>
          ))}
        </ul>
        <a href={plan.id === "web" ? WEB_DEMO_LINK : DEMO_LINK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 underline dark:text-emerald-400 print:hidden">
          <PlayCircle className="size-4" /> Volver a ver la demo
        </a>
      </section>

      <section className="space-y-4 rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/5 p-6 print:break-inside-avoid">
        <h2 className="text-lg font-semibold">Inversión</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Instalación (pago único)</p>
            {proposal.founder && <p className="text-sm text-muted-foreground line-through">{money(fullSetup)}</p>}
            <p className="text-3xl font-semibold">{money(proposal.setupUsd)}</p>
            {proposal.founder && (
              <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">Precio de lanzamiento: 50% off</p>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mensual</p>
            <p className="text-3xl font-semibold">{money(proposal.monthlyUsd)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Sin permanencia</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {proposal.rate
            ? `Equivale a ${fmtUSD(proposal.setupUsd)} + ${fmtUSD(proposal.monthlyUsd)}/mes, calculado al dólar oficial del ${fmtDate(proposal.createdAt)}.`
            : "Se abona en pesos al dólar oficial (venta Banco Nación) del día de pago."}{" "}
          Listo en {plan.days}.
        </p>
        {proposal.founder && (
          <p className="text-sm">
            🎁 Este precio es para los primeros {FOUNDER.slots} negocios, a cambio de un breve testimonio cuando esté funcionando.
          </p>
        )}
      </section>

      <section className="space-y-3 print:break-inside-avoid">
        <h2 className="text-lg font-semibold">Cómo seguimos</h2>
        <ol className="space-y-2">
          {NEXT_STEPS.map((s, i) => (
            <li key={s} className="flex gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
                {i + 1}
              </span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-2 print:break-inside-avoid">
        <h2 className="text-lg font-semibold">Condiciones</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {TERMS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-4 border-t pt-8 text-center">
        <p className={expired ? "font-medium text-amber-700 dark:text-amber-400" : "text-sm text-muted-foreground"}>
          <CalendarClock className="mr-1 inline size-4" />
          {expired
            ? "Esta propuesta venció: escribime y te confirmo si los valores siguen igual."
            : `Propuesta válida hasta el ${fmtDate(validUntil)}.`}
        </p>
        {wa && (
          <div className="flex flex-col justify-center gap-2 sm:flex-row print:hidden">
            <a href={waStart} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700">
              <MessageCircle className="size-5" /> Quiero arrancar
            </a>
            <a href={waAsk} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3 font-medium hover:bg-muted">
              Tengo una consulta
            </a>
          </div>
        )}
        <p className="hidden text-sm print:block">
          {profile.name} · WhatsApp {profile.whatsapp} {profile.email && `· ${profile.email}`}
        </p>
      </section>
    </main>
  );
}
