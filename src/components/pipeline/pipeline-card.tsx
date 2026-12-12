"use client";

import { useTransition } from "react";
import Link from "next/link";
import { FileText, MessageCircle } from "lucide-react";
import type { Lead } from "@/generated/prisma/client";
import { setLeadStatus } from "@/lib/actions";
import { LEAD_STATUSES, STEP_LABELS, waNumber } from "@/lib/market";
import { cn } from "@/lib/utils";

const fmt = (d: Date) => d.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short", timeZone: "America/Argentina/Tucuman" });

export function PipelineCard({ lead, due }: { lead: Lead; due: boolean }) {
  const [pending, start] = useTransition();
  const phone = lead.phoneIntl || lead.phone;
  return (
    <li className={cn("space-y-2 rounded-lg border bg-card p-3 text-sm shadow-xs", due && "border-amber-500", pending && "opacity-50")}>
      <div>
        <p className="font-medium leading-snug">{lead.name}</p>
        <p className="text-xs text-muted-foreground">{lead.category}</p>
      </div>
      {lead.status === "contactado" && lead.nextActionAt && (
        <p className={cn("text-xs", due ? "font-medium text-amber-700 dark:text-amber-400" : "text-muted-foreground")} suppressHydrationWarning>
          {lead.step < STEP_LABELS.length ? `${STEP_LABELS[lead.step]}: ${fmt(lead.nextActionAt)}` : `Cierra el ${fmt(lead.nextActionAt)}`}
          {due && " · ¡hoy!"}
        </p>
      )}
      {lead.status !== "contactado" && lead.lastContactAt && (
        <p className="text-xs text-muted-foreground" suppressHydrationWarning>
          Último contacto: {fmt(lead.lastContactAt)}
        </p>
      )}
      {lead.notes && <p className="line-clamp-2 text-xs italic text-muted-foreground">{lead.notes}</p>}
      <div className="flex items-center gap-2">
        <select
          value={lead.status}
          onChange={(e) => start(() => setLeadStatus(lead.id, e.target.value))}
          aria-label="Mover a"
          className="h-7 min-w-0 flex-1 rounded-md border bg-transparent px-2 text-xs"
        >
          {Object.entries(LEAD_STATUSES).map(([v, t]) => (
            <option key={v} value={v} className="bg-background text-foreground">
              {t}
            </option>
          ))}
        </select>
        {["interesado", "demo"].includes(lead.status) && (
          <Link
            href={`/ventas/propuestas?lead=${lead.id}`}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border hover:bg-muted"
            aria-label="Armar propuesta"
            title="Armar propuesta"
          >
            <FileText className="size-3.5" />
          </Link>
        )}
        {phone && (
          <a
            href={`https://wa.me/${waNumber(phone)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
            aria-label="Abrir chat de WhatsApp"
          >
            <MessageCircle className="size-3.5" />
          </a>
        )}
      </div>
    </li>
  );
}
