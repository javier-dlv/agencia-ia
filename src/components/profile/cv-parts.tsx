import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import type { Profile, Project } from "@/generated/prisma/client";
import { CATEGORIES, type Category } from "@/lib/constants";
import { socialUrl, waLink } from "@/lib/text";
import { Button } from "@/components/ui/button";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({ profile, size = 96 }: { profile: Profile; size?: number }) {
  if (profile.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.photoUrl}
        alt={profile.name}
        width={size}
        height={size}
        className="rounded-2xl object-cover shadow-sm"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 font-semibold text-white shadow-sm"
      style={{ width: size, height: size, fontSize: size / 2.8 }}
    >
      {initials(profile.name)}
    </span>
  );
}

export function ContactButtons({ profile, message }: { profile: Profile; message?: string }) {
  const wa = waLink(profile.whatsapp);
  const text = message ?? `Hola ${profile.name.split(" ")[0]}, vi tu portfolio y quiero consultarte por un proyecto.`;
  return (
    <div className="flex flex-wrap gap-2">
      {wa && (
        <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
          <a href={`${wa}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            <MessageCircle /> Escribime por WhatsApp
          </a>
        </Button>
      )}
      {profile.email && (
        <Button asChild variant="outline">
          <a href={`mailto:${profile.email}`}>
            <Mail /> Email
          </a>
        </Button>
      )}
    </div>
  );
}

export function SocialLinks({ profile }: { profile: Profile }) {
  const links = [
    { label: "LinkedIn", href: socialUrl("linkedin", profile.linkedin) },
    { label: "Instagram", href: socialUrl("instagram", profile.instagram) },
    { label: "GitHub", href: socialUrl("github", profile.github) },
  ].filter((l) => l.href);
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
          {l.label} <ArrowUpRight className="size-3.5" />
        </a>
      ))}
    </div>
  );
}

export function ProjectCard({ project, large }: { project: Project; large?: boolean }) {
  return (
    <Link
      href={`/cv/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      {project.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.imageUrl} alt="" className={large ? "aspect-[16/9] w-full object-cover" : "aspect-[2/1] w-full object-cover"} />
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
            {CATEGORIES[project.category as Category] ?? project.category}
          </span>
          {project.industry && <span>{project.industry}</span>}
          {project.isPractice && <span>· Demo</span>}
          {/\.(mp4|webm)$/i.test(project.demoUrl) && <span>· ▶ Con video</span>}
        </div>
        <div className="space-y-1.5">
          <h3 className={large ? "text-lg font-semibold leading-snug" : "font-semibold leading-snug"}>{project.title}</h3>
          <p className="text-sm text-muted-foreground">{project.summary}</p>
        </div>
        {project.results && (
          <p className="rounded-lg bg-muted/60 p-3 text-sm">
            <span className="font-medium">Resultado: </span>
            {project.results.split("\n")[0]}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-emerald-700 group-hover:underline dark:text-emerald-400">
          Ver caso <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
