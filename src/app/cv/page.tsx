import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { Service } from "@/lib/constants";
import { Avatar, ContactButtons, ProjectCard, SocialLinks } from "@/components/profile/cv-parts";

export default async function CvPage() {
  const [profile, projects] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "main" } }),
    prisma.project.findMany({ where: { isPublic: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] }),
  ]);
  if (!profile) notFound();

  const services = (profile.services ?? []) as Service[];
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
      {/* Hero */}
      <section className="flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:py-16">
        <Avatar profile={profile} size={112} />
        <div className="space-y-3">
          {profile.available && (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="size-2 rounded-full bg-emerald-500" /> Disponible para nuevos proyectos
            </span>
          )}
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{profile.name}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{profile.headline}</p>
          {profile.location && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4" /> {profile.location}
            </p>
          )}
        </div>
      </section>

      {profile.bio && <p className="max-w-3xl text-base leading-relaxed sm:text-lg">{profile.bio}</p>}
      <div className="mt-6 space-y-4">
        <ContactButtons profile={profile} />
        <SocialLinks profile={profile} />
      </div>

      {/* Servicios */}
      {services.length > 0 && (
        <section className="mt-16 space-y-6">
          <SectionTitle eyebrow="Servicios" title="Cómo puedo ayudar a tu negocio" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <div key={s.title} className="space-y-2 rounded-2xl border bg-card p-5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  {i + 1}
                </span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.description}</p>
                {s.forWho && <p className="text-xs text-muted-foreground">Ideal para: {s.forWho}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Proyectos */}
      {projects.length > 0 && (
        <section className="mt-16 space-y-6">
          <SectionTitle eyebrow="Portfolio" title="Proyectos y casos" />
          {featured.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} large />
              ))}
            </div>
          )}
          {rest.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Historia + skills */}
      <section className="mt-16 grid gap-10 md:grid-cols-[1.3fr_1fr]">
        {profile.story && (
          <div className="space-y-4">
            <SectionTitle eyebrow="Sobre mí" title="Por qué hago esto" />
            <div className="space-y-3 whitespace-pre-line leading-relaxed text-muted-foreground">{profile.story}</div>
          </div>
        )}
        <div className="space-y-6">
          {profile.skills.length > 0 && <Chips title="Habilidades" items={profile.skills} />}
          {profile.tools.length > 0 && <Chips title="Herramientas" items={profile.tools} />}
        </div>
      </section>

      {/* Cierre */}
      <section className="mt-16 space-y-4 rounded-3xl border bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-8 text-center sm:p-12">
        <h2 className="text-2xl font-semibold tracking-tight">¿Tu negocio pierde tiempo o clientes por no responder rápido?</h2>
        <p className="mx-auto max-w-xl text-muted-foreground">
          Contame cómo trabajás hoy y te digo, sin compromiso, qué se puede automatizar.
        </p>
        <div className="flex justify-center">
          <ContactButtons profile={profile} />
        </div>
      </section>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        <a href="/privacidad" className="hover:text-foreground hover:underline">
          Política de privacidad
        </a>
      </footer>
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    </div>
  );
}

function Chips({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((s) => (
          <span key={s} className="rounded-full border bg-card px-3 py-1 text-sm">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
