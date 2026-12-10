import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { ProjectForm } from "@/components/projects/project-form";
import { ProjectSteps } from "@/components/projects/project-steps";
import { DeleteProjectButton } from "@/components/projects/delete-project";
import { StatusBadge } from "@/components/projects/badges";
import { ProjectStatusButton } from "@/components/projects/status-button";

export default async function ProjectPage({ params }: PageProps<"/proyectos/[id]">) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { steps: { orderBy: { order: "asc" } } },
  });
  if (!project) notFound();

  return (
    <PageContainer className="max-w-6xl">
      <Link href="/proyectos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Proyectos
      </Link>
      <PageHeader title={project.title} description={project.summary || undefined}>
        <StatusBadge status={project.status} />
        <ProjectStatusButton
          id={project.id}
          status={project.status}
          allStepsDone={project.steps.length > 0 && project.steps.every((s) => s.done)}
        />
        {project.isPublic && (
          <Button variant="outline" size="sm" asChild>
            <a href={`/cv/${project.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink /> Ver público
            </a>
          </Button>
        )}
        <DeleteProjectButton id={project.id} title={project.title} />
      </PageHeader>

      <ProjectSteps projectId={project.id} steps={project.steps} />
      <ProjectForm key={project.updatedAt.toISOString()} project={project} />
    </PageContainer>
  );
}
