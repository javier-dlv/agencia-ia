import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isEnabled, nextSearches, runningNow, webSummary } from "@/lib/autopilot";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { AutopilotControls } from "@/components/autopilot/controls";

export const metadata = { title: "Piloto automático" };
export const dynamic = "force-dynamic";

const fmt = (d: Date) =>
  d.toLocaleString("es-AR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Tucuman" });

export default async function PilotoPage() {
  const [enabled, running, next, sum, runs] = await Promise.all([
    isEnabled(),
    runningNow(),
    nextSearches(),
    webSummary(),
    prisma.autopilotRun.findMany({ where: { finishedAt: { not: null } }, orderBy: { startedAt: "desc" }, take: 14 }),
  ]);
  const stats = [
    { label: "Sin web en Google", value: sum.none + sum.social, hint: `${sum.social} usan solo redes o un link externo`, href: "/prospeccion?ver=todos&web=sin" },
    { label: "Web que no anda", value: sum.broken, hint: "La tienen, pero no abre", href: "/prospeccion?ver=todos&web=rota" },
    { label: "Con email", value: sum.emails, hint: `De ${sum.total} prospectos`, href: "/prospeccion?ver=todos&web=email" },
  ];

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader title="Piloto automático" description="Todas las mañanas a las 7 busca negocios nuevos, entra a sus webs y anota los emails.">
        <AutopilotControls enabled={enabled} running={Boolean(running)} />
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="space-y-1 rounded-xl border bg-card p-4 hover:bg-muted/50">
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.hint}</p>
          </Link>
        ))}
      </div>
      {(sum.pending > 0 || sum.unreadable > 0) && (
        <p className="text-sm text-muted-foreground">
          {sum.pending > 0 && `Faltan revisar ${sum.pending} negocios. `}
          {sum.unreadable > 0 && `${sum.unreadable} webs no se pudieron leer (bloquean lectores automáticos o tardan demasiado).`}
        </p>
      )}

      <section className="space-y-2">
        <h2 className="font-semibold">Lo próximo que va a buscar</h2>
        {next.length ? (
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {next.slice(0, 5).map((s) => (
              <li key={s.query + s.zone}>
                {s.query} · {s.zoneLabel}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">Ya buscó todos tus rubros. Marcá más rubros como “Elegido” o “Quizás” en Mercado.</p>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Qué hizo</h2>
        {runs.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Todavía no corrió. Tocá “Correr ahora” para probarlo.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {runs.map((r) => (
              <li key={r.id} className="space-y-1 px-4 py-3 text-sm">
                <p className="flex flex-wrap justify-between gap-x-4">
                  <span className="font-medium">
                    {fmt(r.startedAt)}
                    {r.trigger === "manual" && <span className="font-normal text-muted-foreground"> · a mano</span>}
                  </span>
                  <span className="text-muted-foreground">
                    {r.added} negocios nuevos · {r.websChecked} webs leídas · {r.emailsFound} emails
                  </span>
                </p>
                {r.detail && <p className="whitespace-pre-line text-xs text-muted-foreground">{r.detail}</p>}
                {r.error && <p className="whitespace-pre-line text-xs text-destructive">{r.error}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageContainer>
  );
}
