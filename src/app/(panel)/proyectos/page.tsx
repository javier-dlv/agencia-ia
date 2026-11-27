import Link from "next/link";
import { FolderKanban, Plus, Eye, EyeOff, Star, GraduationCap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge, StatusBadge } from "@/components/projects/badges";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ featured: "desc" }, { order: "asc" }],
    include: { steps: { select: { done: true } } },
  });
  const practice = projects.filter((p) => p.isPractice);
  const real = projects.filter((p) => !p.isPractice);

  return (
    <PageContainer>
      <PageHeader title="Proyectos" description="Tu portfolio: proyectos reales y de práctica. Los que marques como públicos salen en tu CV.">
        <Button asChild>
          <Link href="/proyectos/nuevo">
            <Plus /> Nuevo proyecto
          </Link>
        </Button>
      </PageHeader>

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="Todavía no hay proyectos" description="Cargá el primero para armar tu portfolio." />
      ) : (
        <>
          <Section title="Proyectos de práctica" icon={GraduationCap} items={practice} />
          <Section title="Proyectos reales y propios" icon={FolderKanban} items={real} />
        </>
      )}
    </PageContainer>
  );
}

type Item = Prisma.ProjectGetPayload<{ include: { steps: { select: { done: true } } } }>;

function Section({ title, icon: Icon, items }: { title: string; icon: typeof FolderKanban; items: Item[] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4" /> {title} <span className="font-normal">({items.length})</span>
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => {
          const done = p.steps.filter((s) => s.done).length;
          const pct = p.steps.length ? Math.round((done / p.steps.length) * 100) : null;
          return (
            <Link key={p.id} href={`/proyectos/${p.id}`} className="group">
              <Card className="h-full transition-colors group-hover:border-primary/40">
                <CardContent className="flex h-full flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={p.status} />
                    <CategoryBadge category={p.category} />
                    {p.featured && <Star className="size-3.5 fill-amber-400 text-amber-400" aria-label="Destacado" />}
                    <span className="ml-auto text-muted-foreground" title={p.isPublic ? "Visible en el CV" : "Oculto en el CV"}>
                      {p.isPublic ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold leading-snug">{p.title}</h3>
                    {p.client && <p className="text-xs text-muted-foreground">{p.client}</p>}
                    <p className="line-clamp-3 text-sm text-muted-foreground">{p.summary}</p>
                  </div>
                  {pct !== null && (
                    <div className="mt-auto space-y-1 pt-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Plan</span>
                        <span>
                          {done}/{p.steps.length} · {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
