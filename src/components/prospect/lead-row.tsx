"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, ExternalLink, AtSign, Mail, MapPin, MessageCircle, Star } from "lucide-react";
import type { Lead, LeadEvent } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { recordSend, setLeadStatus, updateLeadNotes } from "@/lib/actions";
import { COLD_TEMPLATES, LEAD_STATUSES, STEP_LABELS, WEB_STATUS, fillCold, isOutOfProvince, templateForStep, waUrl, type Channel } from "@/lib/market";
import { cn } from "@/lib/utils";

const STATUS_COLOR: Record<string, string> = {
  nuevo: "bg-muted text-muted-foreground",
  contactado: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  respondio: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  interesado: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  demo: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  cliente: "bg-emerald-600 text-white",
  no: "bg-muted text-muted-foreground",
  sin_respuesta: "bg-muted text-muted-foreground",
  descartado: "bg-muted text-muted-foreground line-through",
};

function scoreColor(s: number) {
  if (s >= 70) return "bg-emerald-600 text-white";
  if (s >= 50) return "bg-amber-500 text-white";
  return "bg-muted text-muted-foreground";
}

export type LeadWithEvents = Lead & { events: LeadEvent[] };

const fmtDay = (d: Date) => d.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short", timeZone: "America/Argentina/Tucuman" });
const TPL_LABEL = Object.fromEntries(COLD_TEMPLATES.map((t) => [t.id, t.label]));

export function LeadRow({ lead, gancho }: { lead: LeadWithEvents; gancho: string }) {
  const [, start] = useTransition();
  const [tpl, setTpl] = useState<string>(templateForStep(lead.step, lead.isMobile));
  const [notes, setNotes] = useState(lead.notes);
  const template = COLD_TEMPLATES.find((t) => t.id === tpl) ?? COLD_TEMPLATES[0];
  const text = fillCold(template.text, lead, gancho);
  const markSent = (channel: Channel) => start(() => recordSend(lead.id, tpl, text, channel));

  return (
    <li className={cn("space-y-3 rounded-xl border bg-card p-4", ["descartado", "no", "sin_respuesta"].includes(lead.status) && "opacity-60")}>
      <div className="flex flex-wrap items-start gap-3">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold tabular-nums", scoreColor(lead.score))} title="Puntaje del prospecto">
          {lead.score}
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-medium">{lead.name}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            {lead.rating != null && (
              <span className="inline-flex items-center gap-0.5">
                <Star className="size-3 fill-amber-400 text-amber-400" /> {lead.rating.toFixed(1)} ({lead.reviewsCount} reseñas)
              </span>
            )}
            <span>{lead.category}</span>
            {lead.address && <span className="truncate">{lead.address}</span>}
          </p>
          <p className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            {lead.phone ? (
              <span className={cn("rounded-full px-2 py-0.5 font-medium", lead.isMobile ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground")}>
                {lead.isMobile ? "📱 WhatsApp" : "☎ Fijo"} · {lead.phone}
              </span>
            ) : (
              <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">Sin teléfono</span>
            )}
            {isOutOfProvince(lead.phoneIntl, lead.phone) && (
              <span className="rounded-full bg-red-500/10 px-2 py-0.5 font-medium text-red-700 dark:text-red-300" title="El número es de otra provincia: puede ser la central de una cadena">
                📍 Número de otra provincia (posible cadena)
              </span>
            )}
            {WEB_STATUS[lead.webStatus] && (
              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 font-medium text-violet-700 dark:text-violet-300" title="Oportunidad para ofrecerle una página web">
                {WEB_STATUS[lead.webStatus].label}
              </span>
            )}
            {lead.email && (
              <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:underline">
                <Mail className="size-3" /> {lead.email}
              </a>
            )}
            {lead.instagram && (
              <a href={lead.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <AtSign className="size-3" /> Instagram
              </a>
            )}
            {lead.website && (
              <a href={lead.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <ExternalLink className="size-3" /> Web
              </a>
            )}
            {lead.mapsUrl && (
              <a href={lead.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <MapPin className="size-3" /> Maps
              </a>
            )}
          </p>
        </div>
        <select
          value={lead.status}
          onChange={(e) => start(() => setLeadStatus(lead.id, e.target.value))}
          aria-label="Estado"
          className={cn("order-last h-8 w-full rounded-full border-0 px-3 text-xs font-medium outline-none sm:order-none sm:w-auto", STATUS_COLOR[lead.status])}
        >
          {Object.entries(LEAD_STATUSES).map(([v, t]) => (
            <option key={v} value={v} className="bg-background text-foreground">
              {t}
            </option>
          ))}
        </select>
      </div>

      {lead.reviewSignal && (
        <p className="rounded-lg border-l-4 border-amber-500 bg-amber-500/10 px-3 py-2 text-xs">
          <span className="font-medium">Reseña que se queja de la atención:</span> “{lead.reviewSignal}”
        </p>
      )}

      {lead.status !== "descartado" && (
        <details className="rounded-lg border bg-muted/30">
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium">Mensaje para mandarle</summary>
          <div className="space-y-2 px-3 pb-3">
            <div className="flex flex-wrap gap-1.5">
              {COLD_TEMPLATES.filter((t) => (t.id !== "sinweb" && t.id !== "igweb") || WEB_STATUS[lead.webStatus]).map((t) => (
                <Button key={t.id} size="sm" variant={t.id === tpl ? "default" : "outline"} className="h-7 px-2.5 text-xs" onClick={() => setTpl(t.id)}>
                  {t.label}
                </Button>
              ))}
            </div>
            <p className="whitespace-pre-line rounded-lg bg-background p-3 text-sm">{text}</p>
            <div className="flex flex-wrap gap-2">
              {lead.isMobile && (
                <Button asChild size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700">
                  <a href={waUrl(lead.phoneIntl || lead.phone, text)} target="_blank" rel="noreferrer" onClick={() => markSent("whatsapp")}>
                    <MessageCircle /> Abrir en WhatsApp
                  </a>
                </Button>
              )}
              {!lead.isMobile && lead.phone && (
                <Button asChild size="sm" variant="outline" title="Algunos negocios usan WhatsApp Business en el fijo">
                  <a href={waUrl(lead.phoneIntl || lead.phone, text)} target="_blank" rel="noreferrer" onClick={() => markSent("whatsapp")}>
                    <MessageCircle /> Probar WhatsApp
                  </a>
                </Button>
              )}
              {lead.instagram && (
                <Button asChild size="sm" variant="outline">
                  <a
                    href={lead.instagram}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      navigator.clipboard.writeText(text);
                      toast.success("Mensaje copiado: pegalo en el DM");
                      markSent("instagram");
                    }}
                  >
                    <AtSign /> Copiar y abrir Instagram
                  </a>
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(text);
                  toast.success("Mensaje copiado");
                  markSent(tpl === "instagram" || tpl === "igweb" ? "instagram" : "whatsapp");
                }}
              >
                <Copy /> Copiar
              </Button>
            </div>
          </div>
        </details>
      )}

      {(lead.step > 0 || lead.events.length > 0) && (
        <div className="space-y-1 text-xs text-muted-foreground" suppressHydrationWarning>
          {lead.status === "contactado" && lead.nextActionAt && (
            <p className="font-medium text-foreground">
              {lead.step < STEP_LABELS.length
                ? `Próximo: ${STEP_LABELS[lead.step]} · ${fmtDay(lead.nextActionAt)}`
                : `Si no responde, pasa a "Sin respuesta" el ${fmtDay(lead.nextActionAt)}`}
            </p>
          )}
          {lead.events.length > 0 && (
            <details>
              <summary className="cursor-pointer select-none">Historial ({lead.events.length})</summary>
              <ul className="mt-1 space-y-0.5 pl-3">
                {lead.events.map((e) => (
                  <li key={e.id}>
                    {fmtDay(e.createdAt)} ·{" "}
                    {e.kind === "toque" ? "Reaccioné o comenté en Instagram" : e.kind === "mensaje" ? `Mensaje: ${TPL_LABEL[e.label] ?? e.label}` : `Estado: ${LEAD_STATUSES[e.label as keyof typeof LEAD_STATUSES] ?? e.label}`}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <Textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => notes !== lead.notes && start(() => updateLeadNotes(lead.id, notes))}
        placeholder="Notas: con quién hablaste, qué te dijo, próximo paso…"
        rows={1}
        className="min-h-9 text-sm"
      />
    </li>
  );
}
