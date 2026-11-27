import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile/profile-form";

export default async function ProfilePage() {
  const profile = await prisma.profile.findUnique({ where: { id: "main" } });
  return (
    <PageContainer className="max-w-6xl">
      <PageHeader title="Perfil / CV" description="Tu perfil de especialista en IA. Lo que guardes acá arma tu CV público.">
        <Button variant="outline" asChild>
          <a href="/cv" target="_blank" rel="noreferrer">
            <ExternalLink /> Ver CV público
          </a>
        </Button>
      </PageHeader>
      <ProfileForm key={profile?.updatedAt.toISOString() ?? "new"} profile={profile} />
    </PageContainer>
  );
}
