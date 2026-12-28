import { prisma } from "@/lib/prisma";
import { getQueue } from "@/lib/pipeline";
import Link from "next/link";
import { DAILY_GOAL, IG_DAILY, type Channel } from "@/lib/market";
import { cn } from "@/lib/utils";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { SendMode } from "@/components/pipeline/send-mode";

export const metadata = { title: "Modo envío" };
export const dynamic = "force-dynamic";

export default async function EnviarPage({ searchParams }: PageProps<"/enviar">) {
  const channel: Channel = (await searchParams).canal === "whatsapp" ? "whatsapp" : "instagram";
  const [{ followups, fresh, sent }, niches] = await Promise.all([getQueue(channel), prisma.niche.findMany({ select: { name: true, pitch: true } })]);
  const pitchOf = Object.fromEntries(niches.map((n) => [n.name, n.pitch]));
  const items = [...followups, ...fresh].map((lead) => ({ lead, gancho: pitchOf[lead.category] ?? "" }));

  return (
    <PageContainer className="max-w-2xl">
      <PageHeader
        title="Modo envío"
        description="Primero los seguimientos que vencen hoy, después los nuevos con mejor puntaje. Uno por uno: lo mandás, volvés y seguís."
      />
      <nav aria-label="Canal" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 text-sm font-medium">
        {(["instagram", "whatsapp"] as const).map((c) => (
          <Link
            key={c}
            href={`/enviar?canal=${c}`}
            aria-current={c === channel ? "page" : undefined}
            className={cn("rounded-lg py-2 text-center", c === channel ? "bg-background shadow-sm" : "text-muted-foreground")}
          >
            {c === "instagram" ? "Instagram" : "WhatsApp"}
          </Link>
        ))}
      </nav>
      <SendMode key={channel} channel={channel} items={items} alreadySent={sent} goal={channel === "instagram" ? IG_DAILY : DAILY_GOAL} />
    </PageContainer>
  );
}
