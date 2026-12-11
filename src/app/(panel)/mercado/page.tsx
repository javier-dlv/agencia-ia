import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NicheCard } from "@/components/market/niche-card";
import { AddNicheForm } from "@/components/market/add-forms";
import { CRITERIA, nicheScore } from "@/lib/market";

export const metadata = { title: "Mercado" };

const ORDER = { elegido: 0, quizas: 1, descartado: 2 } as Record<string, number>;

export default async function MercadoPage() {
  const niches = await prisma.niche.findMany();
  const sorted = niches
    .map((n) => ({ n, s: nicheScore(n) }))
    .sort((a, b) => (ORDER[a.n.status] ?? 1) - (ORDER[b.n.status] ?? 1) || b.s - a.s);
  const chosen = sorted.filter((x) => x.n.status === "elegido");

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Mercado"
        description="A qué rubros venderle primero. Elegí 2 o 3 y concentrate ahí: es más fácil vender cuando hablás el idioma de un rubro."
      >
        <Button asChild variant="outline" size="sm">
          <Link href="/red">
            Mi red <ArrowRight />
          </Link>
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="size-4" /> Cómo se puntúa (0 a 100)
          </CardTitle>
          <CardDescription>
            Cada criterio va de 1 a 5 y pesa distinto. Los puntajes de arranque son una estimación: corregilos con lo que veas
            hablando con dueños de negocios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            {CRITERIA.map((c) => (
              <li key={c.key}>
                <span className="font-medium">
                  {c.label} ({Math.round(c.weight * 100)}%):
                </span>{" "}
                <span className="text-muted-foreground">{c.hint}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {chosen.length > 0 && (
        <p className="text-sm">
          <span className="font-medium">Tus rubros elegidos:</span>{" "}
          {chosen.map((x) => x.n.name).join(" · ")}
        </p>
      )}

      <ol className="space-y-3">
        {sorted.map((x, i) => (
          <NicheCard key={x.n.id} niche={x.n} rank={i + 1} />
        ))}
      </ol>
      <AddNicheForm />
    </PageContainer>
  );
}
