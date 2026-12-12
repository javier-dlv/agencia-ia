import Link from "next/link";
import { Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { closeExpired, pipelineSummary, todayAR } from "@/lib/pipeline";
import { LEAD_STATUSES } from "@/lib/market";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { PipelineCard } from "@/components/pipeline/pipeline-card";

export const metadata = { title: "Pipeline" };
export const dynamic = "force-dynamic";

const COLUMNS = [
  { status: "contactado", title: "En seguimiento", hint: "Le escribiste y todavía no respondió" },
  { status: "respondio", title: "Respondió", hint: "Contestale vos, a mano" },
  { status: "interesado", title: "Interesado", hint: "Proponé una demo de 15 min" },
  { status: "demo", title: "Demo agendada", hint: "Mostrales a Vale funcionando" },
  { status: "cliente", title: "Cliente 🎉", hint: "" },
] as const;

const CLOSED = ["no", "sin_respuesta", "descartado"] as const;

export default async function PipelinePage() {
  await closeExpired();
  const { end } = todayAR();
  const [leads, closed, summary] = await Promise.all([
    prisma.lead.findMany({
      where: { status: { in: COLUMNS.map((c) => c.status) } },
      orderBy: [{ nextActionAt: "asc" }, { lastContactAt: "desc" }],
    }),
    prisma.lead.groupBy({ by: ["status"], where: { status: { in: [...CLOSED] } }, _count: true }),
    pipelineSummary(),
  ]);

  return (
    <PageContainer>
      <PageHeader
        title="Pipeline"
        description="Dónde está cada negocio que contactaste. Los seguimientos se agendan solos: día 3, día 7 y al día 10 se cierra."
      >
        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
          <Link href="/enviar">
            <Send /> Modo envío ({summary.due + summary.fresh})
          </Link>
        </Button>
      </PageHeader>

      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div className="grid min-w-[1100px] grid-cols-5 gap-3">
          {COLUMNS.map((col) => {
            const items = leads.filter((l) => l.status === col.status);
            return (
              <section key={col.status} className="flex flex-col rounded-xl bg-muted/50 p-2.5">
                <header className="mb-2 px-1">
                  <p className="flex items-center justify-between text-sm font-semibold">
                    {col.title}
                    <span className="rounded-full bg-background px-2 text-xs font-medium tabular-nums">{items.length}</span>
                  </p>
                  {col.hint && <p className="text-[11px] text-muted-foreground">{col.hint}</p>}
                </header>
                <ul className="space-y-2">
                  {items.map((l) => (
                    <PipelineCard key={l.id} lead={l} due={l.status === "contactado" && !!l.nextActionAt && l.nextActionAt < end} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Cerrados:</span>
        {CLOSED.map((s) => (
          <span key={s}>
            {LEAD_STATUSES[s]}: <b className="text-foreground">{closed.find((c) => c.status === s)?._count ?? 0}</b>
          </span>
        ))}
        <Link href="/prospeccion?ver=cerrados" className="underline">
          Ver
        </Link>
      </p>
    </PageContainer>
  );
}
