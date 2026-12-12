import { prisma } from "@/lib/prisma";
import { getQueue } from "@/lib/pipeline";
import { DAILY_GOAL } from "@/lib/market";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { SendMode } from "@/components/pipeline/send-mode";

export const metadata = { title: "Modo envío" };
export const dynamic = "force-dynamic";

export default async function EnviarPage() {
  const [{ followups, fresh, sent }, niches] = await Promise.all([getQueue(), prisma.niche.findMany({ select: { name: true, pitch: true } })]);
  const pitchOf = Object.fromEntries(niches.map((n) => [n.name, n.pitch]));
  const items = [...followups, ...fresh].map((lead) => ({ lead, gancho: pitchOf[lead.category] ?? "" }));

  return (
    <PageContainer className="max-w-2xl">
      <PageHeader
        title="Modo envío"
        description="Primero los seguimientos que vencen hoy, después los nuevos con mejor puntaje. Uno por uno: abrís WhatsApp, lo mandás, volvés y seguís."
      />
      <SendMode items={items} alreadySent={sent} goal={DAILY_GOAL} />
    </PageContainer>
  );
}
