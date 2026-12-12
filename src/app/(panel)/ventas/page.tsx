import Link from "next/link";
import { FileText, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FOUNDER, MY_COSTS, PRICE_TIPS, TERMS } from "@/lib/sales";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { PriceBoard } from "@/components/sales/price-board";
import { ReplyList } from "@/components/sales/reply-list";

export const metadata = { title: "Ventas" };

export default function VentasPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Ventas"
        description="Qué contestar cuando te responden y cuánto cobrar. Todo listo para copiar y pegar en WhatsApp."
      >
        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
          <Link href="/ventas/propuestas">
            <FileText /> Armar propuesta
          </Link>
        </Button>
      </PageHeader>

      <section id="respuestas" className="space-y-3">
        <h2 className="text-lg font-semibold">Cuando te responden</h2>
        <ReplyList />
      </section>

      <h2 id="precios" className="pt-2 text-lg font-semibold">Precios</h2>

      <PriceBoard />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold">
            <Lightbulb className="size-4 text-amber-500" /> Cómo dar el precio
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {PRICE_TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </section>

        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <div>
            <h2 className="mb-2 font-semibold">Condiciones</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {TERMS.map((t) => (
                <li key={t}>{t}</li>
              ))}
              <li>{FOUNDER.text}</li>
            </ul>
          </div>
          <div>
            <h2 className="mb-2 font-semibold">Tu costo por cliente (para no regalar)</h2>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {MY_COSTS.map((c) => (
                <li key={c.item} className="flex justify-between gap-4">
                  <span>{c.item}</span>
                  <span className="whitespace-nowrap tabular-nums">USD {c.usd}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">
              Con el mensual más bajo (USD 30) igual te quedan más de USD 10 limpios por cliente, más la instalación.
            </p>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
