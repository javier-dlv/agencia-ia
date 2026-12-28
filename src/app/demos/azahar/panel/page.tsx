import { nowAR } from "@/lib/azahar";
import { OwnerPanel } from "@/components/azahar/owner-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel de Azahar · muestra" };

export default function AzaharPanelPage() {
  return <OwnerPanel now={nowAR()} />;
}
