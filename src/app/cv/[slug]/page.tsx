import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, type Category } from "@/lib/constants";
import { Avatar, ContactButtons } from "@/components/profile/cv-parts";
import { Button } from "@/components/ui/button";

async function load(slug: string) {
  return prisma.project.findFirst({ where: { slug, isPublic: true } });
}

export async function generateMetadata({ params }: PageProps<"/cv/[slug]">): Promise<Metadata> {
  const project = await load((await params).slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function CasePage({ params }: PageProps<"/cv/[slug]">) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([load(slug), prisma.profile.findUnique({ where: { id: "main" } })]);
  if (!project || !profile) notFound();

  // Un demo que es un archivo de video propio (ej. /demos/x.mp4) se reproduce acá mismo
  const isVideo = /\.(mp4|webm)$/i.test(project.demoUrl);
  const blocks = [
    { title: "El problema", body: project.problem },
    { title: "La solución", body: project.solution },
    { title: "Resultados", body: project.results },
  ].filter((b) => b.body);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
      <div className="py-8">
        <Link href="/cv" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Volver al portfolio
        </Link>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
            {CATEGORIES[project.category as Category] ?? project.category}
          </span>
          {project.industry && <span>{project.industry}</span>}
          {project.client && <span>· {project.client}</span>}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h1>
        {project.summary && <p className="text-lg text-muted-foreground">{project.summary}</p>}
        {project.isPractice && (
          <p className="text-sm text-muted-foreground">Proyecto demo, construido para mostrar cómo funcionaría en un negocio real.</p>
        )}
        <div className="flex flex-wrap gap-2">
          {project.demoUrl && !isVideo && (
            <Button asChild>
              <a href={project.demoUrl} target="_blank" rel="noreferrer">
                Ver demo <ArrowUpRight />
              </a>
            </Button>
          )}
          {project.repoUrl && (
            <Button asChild variant="outline">
              <a href={project.repoUrl} target="_blank" rel="noreferrer">
                Código <ArrowUpRight />
              </a>
            </Button>
          )}
        </div>
      </header>

      {isVideo && (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold">Mirá la demo</h2>
          <video
            src={project.demoUrl}
            poster={project.demoUrl.replace(/\.(mp4|webm)$/i, ".jpg")}
            controls
            playsInline
            preload="metadata"
            className="mx-auto aspect-[9/16] w-full max-w-sm rounded-2xl border bg-black shadow-sm"
          />
        </section>
      )}

      {!isVideo && project.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.imageUrl} alt="" className="mt-8 w-full rounded-2xl border object-cover" />
      )}

      <div className="mt-10 space-y-8">
        {blocks.map((b) => (
          <section key={b.title} className="space-y-2">
            <h2 className="text-lg font-semibold">{b.title}</h2>
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{b.body}</p>
          </section>
        ))}
        {project.stack.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Herramientas</h2>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span key={s} className="rounded-full border bg-card px-3 py-1 text-sm">
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      <section className="mt-14 flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center">
        <Avatar profile={profile} size={56} />
        <div className="flex-1 space-y-1">
          <p className="font-semibold">¿Querés algo así para tu negocio?</p>
          <p className="text-sm text-muted-foreground">{profile.name} · {profile.headline}</p>
        </div>
        <ContactButtons
          profile={profile}
          message={`Hola ${profile.name.split(" ")[0]}, vi el caso "${project.title}" y quiero algo parecido para mi negocio.`}
        />
      </section>
    </main>
  );
}
