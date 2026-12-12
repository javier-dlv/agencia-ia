import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, CircleDot, Target } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { pipelineSummary } from "@/lib/pipeline";
import { DAILY_GOAL } from "@/lib/market";
import { CURRENT_PHASE, ROADMAP } from "@/lib/constants";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const [profile, projects, today] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "main" } }),
    prisma.project.findMany({ include: { steps: { select: { done: true } } }, orderBy: { order: "asc" } }),
    pipelineSummary(),
  ]);

  const publicCount = projects.filter((p) => p.isPublic).length;
  const practice = projects.filter((p) => p.isPractice);
  const activePractice = practice.find((p) => p.status === "en_progreso" && p.category !== "sistema") ?? practice[0];

  // Lo que le falta al perfil/portfolio para verse profesional.
  const todo = [
    { label: "Foto de perfil", done: Boolean(profile?.photoUrl), href: "/perfil" },
    { label: "WhatsApp de contacto", done: Boolean(profile?.whatsapp), href: "/perfil" },
    { label: "LinkedIn", done: Boolean(profile?.linkedin), href: "/perfil" },
    { label: "Tu historia escrita", done: Boolean(profile?.story && profile.story.length > 80), href: "/perfil" },
    ...projects
      .filter((p) => p.isPublic && !p.results)
      .map((p) => ({ label: `Resultados de “${p.title}”`, done: false, href: `/proyectos/${p.id}` })),
    ...projects
      .filter((p) => p.isPublic && p.status === "terminado" && !p.demoUrl)
      .map((p) => ({ label: `Video demo de “${p.title}”`, done: false, href: `/proyectos/${p.id}` })),
  ];
  const doneCount = todo.filter((t) => t.done).length;
  const pending = todo.filter((t) => !t.done);

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={profile ? `Hola, ${profile.name.split(" ")[0]}` : "Agencia IA OS"}
        description="Meta: tu primer cliente pago. Un paso chico por día."
      />

      <Card className="border-emerald-500/40 bg-emerald-500/5">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1 space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Hoy</p>
            <p className="text-lg font-semibold">
              {today.due} {today.due === 1 ? "seguimiento" : "seguimientos"} + {today.fresh} {today.fresh === 1 ? "nuevo" : "nuevos"} para escribir
            </p>
            <p className="text-sm text-muted-foreground">
              Llevás {today.sent} de {DAILY_GOAL} mensajes · {today.hot} {today.hot === 1 ? "conversación caliente" : "conversaciones calientes"} en el Pipeline
              {today.newMobiles === 0 && " · No quedan prospectos nuevos con WhatsApp: buscá más en Prospección"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/pipeline">Pipeline</Link>
            </Button>
            <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
              <Link href="/enviar">
                Empezar <ArrowRight />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Proyectos" value={projects.length} hint={`${practice.length} de práctica`} />
        <Stat label="En el CV público" value={publicCount} hint="Visibles para clientes" />
        <Stat label="Perfil completo" value={`${Math.round((doneCount / Math.max(todo.length, 1)) * 100)}%`} hint={`${pending.length} cosas pendientes`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="size-4" /> Hoja de ruta
            </CardTitle>
            <CardDescription>A 5-10 h por semana. No esperes a terminar todo para salir a vender.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-1">
              {ROADMAP.map((phase) => {
                const state = phase.id < CURRENT_PHASE ? "done" : phase.id === CURRENT_PHASE ? "now" : "next";
                const Icon = state === "done" ? CheckCircle2 : state === "now" ? CircleDot : Circle;
                return (
                  <li
                    key={phase.id}
                    className={cn("flex items-start gap-3 rounded-lg p-3", state === "now" && "bg-emerald-500/10")}
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 size-5 shrink-0",
                        state === "done" && "text-emerald-600",
                        state === "now" && "text-emerald-600",
                        state === "next" && "text-muted-foreground/50",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm font-medium", state === "next" && "text-muted-foreground")}>
                        Fase {phase.id} · {phase.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{phase.detail}</p>
                      {state === "now" && phase.href && (
                        <Link href={phase.href} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                          Ir ahora <ArrowRight className="size-3" />
                        </Link>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{phase.weeks}</span>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {activePractice && <PracticeCard project={activePractice} />}
          <Card>
            <CardHeader>
              <CardTitle>Para que tu perfil venda</CardTitle>
              <CardDescription>
                {pending.length ? `${doneCount} de ${todo.length} listos` : "¡Todo listo!"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {todo.slice(0, 8).map((t) => (
                  <li key={t.label}>
                    <Link href={t.href} className="flex items-center gap-2 text-sm hover:underline">
                      {t.done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className={cn(t.done && "text-muted-foreground line-through")}>{t.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

function Stat({ label, value, hint }: { label: string; value: string | number; hint: string }) {
  return (
    <Card>
      <CardContent className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function PracticeCard({ project }: { project: { id: string; title: string; steps: { done: boolean }[] } }) {
  const done = project.steps.filter((s) => s.done).length;
  const pct = project.steps.length ? Math.round((done / project.steps.length) * 100) : 0;
  return (
    <Card className="border-emerald-500/30">
      <CardHeader>
        <CardDescription>Proyecto de práctica en curso</CardDescription>
        <CardTitle>{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {done} de {project.steps.length} pasos
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Button asChild size="sm" className="w-full">
          <Link href={`/proyectos/${project.id}`}>
            Seguir con el próximo paso <ArrowRight />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
