import { Badge } from "@/components/ui/badge";
import { CATEGORIES, STATUSES, type Category, type Status } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<Status, string> = {
  idea: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  en_progreso: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  terminado: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function StatusBadge({ status }: { status: string }) {
  const s = (status in STATUSES ? status : "idea") as Status;
  return <Badge className={cn("border-transparent", STATUS_STYLE[s])}>{STATUSES[s]}</Badge>;
}

export function CategoryBadge({ category }: { category: string }) {
  return <Badge variant="outline">{CATEGORIES[category as Category] ?? category}</Badge>;
}
