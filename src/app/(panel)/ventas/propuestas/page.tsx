import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fmtUSD, planById } from "@/lib/sales";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { ProposalForm } from "@/components/sales/proposal-form";
import { ProposalActions } from "@/components/sales/proposal-row";

export const metadata = { title: "Propuestas" };
export const dynamic = "force-dynamic";

const fmt = (d: Date) =>
  d.toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Tucuman" });

export default async function ProposalsPage({ searchParams }: PageProps<"/ventas/propuestas">) {
  const { lead } = await searchParams;
  const [leads, proposals] = await Promise.all([
    prisma.lead.findMany({
      where: { status: { in: ["respondio", "interesado", "demo", "cliente"] } },
      select: { id: true, name: true, phone: true, phoneIntl: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.proposal.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <PageContainer>
      <Link href="/ventas" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Ventas
      </Link>
      <PageHeader
        title="Propuestas"
        description="Después de la demo, armá la propuesta en 1 minuto y mandale el link. Podés ver si la abrió."
      />

      <ProposalForm
        leads={leads.map((l) => ({ id: l.id, name: l.name, phone: l.phoneIntl || l.phone }))}
        initialLeadId={typeof lead === "string" ? lead : undefined}
      />

      {proposals.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Enviadas</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {proposals.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.business}</p>
                  <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                    {planById(p.planId)?.name} · {fmtUSD(p.setupUsd)} + {fmtUSD(p.monthlyUsd)}/mes · {fmt(p.createdAt)}
                  </p>
                </div>
                <span
                  className={p.views ? "inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400" : "text-xs text-muted-foreground"}
                  suppressHydrationWarning
                >
                  <Eye className="size-3.5" />
                  {p.views ? `La abrió ${p.views} ${p.views === 1 ? "vez" : "veces"} · última ${fmt(p.viewedAt!)}` : "Todavía no la abrió"}
                </span>
                <ProposalActions id={p.id} business={p.business} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageContainer>
  );
}
