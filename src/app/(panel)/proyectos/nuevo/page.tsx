import { PageContainer, PageHeader } from "@/components/shared/page";
import { ProjectForm } from "@/components/projects/project-form";

export default function NewProjectPage() {
  return (
    <PageContainer className="max-w-6xl">
      <PageHeader title="Nuevo proyecto" description="Después de crearlo vas a poder armarle un plan de pasos." />
      <ProjectForm />
    </PageContainer>
  );
}
