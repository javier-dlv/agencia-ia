import { prisma } from "@/lib/prisma";
import { nowAR } from "@/lib/azahar";
import { waUrl } from "@/lib/market";
import { Site } from "@/components/azahar/site";

export const dynamic = "force-dynamic";

export default async function AzaharPage() {
  const profile = await prisma.profile.findUnique({ where: { id: "main" }, select: { whatsapp: true } });
  const contact = profile?.whatsapp ? waUrl(profile.whatsapp, "¡Hola Javier! Vi la web de muestra de Azahar y quiero saber cómo sería una para mi negocio.") : "/cv";
  return <Site now={nowAR()} contact={contact} />;
}
