"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Ban, CheckCircle2, MapPin, MessageCircle, SkipForward, Star } from "lucide-react";
import type { Lead } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { recordSend, setLeadStatus } from "@/lib/actions";
import { IgCard } from "@/components/pipeline/ig-card";
import { COLD_TEMPLATES, STEP_LABELS, WEB_STATUS, fillCold, isFirstTemplate, templateForStep, waUrl, type Channel } from "@/lib/market";
import { cn } from "@/lib/utils";

export type Item = { lead: Lead; gancho: string };
type Outcome = "enviado" | "salteado" | "respondio" | "descartado";

export function SendMode({ items: initial, alreadySent: initialSent, goal, channel }: { items: Item[]; alreadySent: number; goal: number; channel: Channel }) {
  // La cola se congela al entrar: cada envío refresca la página y si no, la lista se correría
  const [items] = useState(initial);
  const [alreadySent] = useState(initialSent);
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState<Record<string, Outcome>>({});
  const [opened, setOpened] = useState(false);
  const [pending, start] = useTransition();

  const item = items[idx];
  const sentNow = Object.values(done).filter((o) => o === "enviado").length;

  if (items.length === 0) {
    return (
      <div className="space-y-3 rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        <p>
          {alreadySent >= goal
            ? `Ya mandaste ${alreadySent} mensajes hoy. ¡Meta cumplida! Mañana seguimos.`
            : "No quedan prospectos nuevos ni seguimientos para hoy por este canal. Buscá más negocios en Prospección."}
        </p>
        <Button asChild variant="outline">
          <Link href="/prospeccion">Ir a Prospección</Link>
        </Button>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        <p className="text-lg font-semibold">¡Listo por hoy! 🎉</p>
        <p className="text-sm text-muted-foreground">
          Mandaste {sentNow} mensajes en esta tanda ({alreadySent + sentNow} en total hoy). Cuando alguien te conteste, marcalo en el
          Pipeline para que no le lleguen más seguimientos.
        </p>
        <Button asChild>
          <Link href="/pipeline">
            Ver Pipeline <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const next = (outcome?: Outcome) => {
    if (outcome) setDone((d) => ({ ...d, [item.lead.id]: outcome }));
    setOpened(false);
    setIdx((i) => i + 1);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {idx + 1} de {items.length} · {item.lead.step > 0 ? STEP_LABELS[item.lead.step] : "Nuevo"}
          </span>
          <span>
            Hoy: {alreadySent + sentNow} / {goal}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(idx / items.length) * 100}%` }} />
        </div>
      </div>

      {channel === "instagram" ? (
        <IgCard key={item.lead.id} item={item} onSent={() => setDone((d) => ({ ...d, [item.lead.id]: "enviado" }))} onNext={next} />
      ) : (
      <Card
        key={item.lead.id}
        item={item}
        opened={opened}
        pending={pending}
        onOpen={(tpl, text) => {
          setOpened(true);
          start(() => recordSend(item.lead.id, tpl, text, "whatsapp"));
          setDone((d) => ({ ...d, [item.lead.id]: "enviado" }));
        }}
        onNext={() => next()}
        onSkip={() => next("salteado")}
        onStatus={(status: "respondio" | "descartado") => {
          start(() => setLeadStatus(item.lead.id, status));
          next(status);
        }}
      />
      )}
    </div>
  );
}

function Card({
  item,
  opened,
  pending,
  onOpen,
  onNext,
  onSkip,
  onStatus,
}: {
  item: Item;
  opened: boolean;
  pending: boolean;
  onOpen: (tpl: string, text: string) => void;
  onNext: () => void;
  onSkip: () => void;
  onStatus: (s: "respondio" | "descartado") => void;
}) {
  const { lead, gancho } = item;
  const [tpl, setTpl] = useState(templateForStep(lead.step, lead.isMobile));
  const tplText = (id: string) => fillCold(COLD_TEMPLATES.find((t) => t.id === id)?.text ?? "", lead, gancho);
  const [text, setText] = useState(tplText(tpl));
  // En el primer mensaje se puede elegir entre la pregunta, el que lleva video y el de la web
  const options = lead.step === 0 ? COLD_TEMPLATES.filter((t) => isFirstTemplate(t.id, lead.webStatus)) : [];

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="space-y-1">
        <p className="text-lg font-semibold">{lead.name}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          {lead.rating != null && (
            <span className="inline-flex items-center gap-0.5">
              <Star className="size-3 fill-amber-400 text-amber-400" /> {lead.rating.toFixed(1)} ({lead.reviewsCount})
            </span>
          )}
          <span>{lead.category}</span>
          <span>📱 {lead.phone}</span>
          {WEB_STATUS[lead.webStatus] && <span className="font-medium text-violet-700 dark:text-violet-300">{WEB_STATUS[lead.webStatus].label}</span>}
          {lead.mapsUrl && (
            <a href={lead.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
              <MapPin className="size-3" /> Maps
            </a>
          )}
        </p>
        {lead.reviewSignal && (
          <p className="mt-2 rounded-lg border-l-4 border-amber-500 bg-amber-500/10 px-3 py-2 text-xs">“{lead.reviewSignal}”</p>
        )}
      </div>

      {options.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {options.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={t.id === tpl ? "default" : "outline"}
              className="h-7 px-2.5 text-xs"
              disabled={opened}
              onClick={() => {
                setTpl(t.id);
                setText(tplText(t.id));
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>
      )}

      <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="text-sm" disabled={opened} />

      {!opened ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild size="lg" className="bg-emerald-600 text-white hover:bg-emerald-700 sm:flex-1">
            <a href={waUrl(lead.phoneIntl || lead.phone, text)} target="_blank" rel="noreferrer" onClick={() => onOpen(tpl, text)}>
              <MessageCircle /> Abrir en WhatsApp
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={onSkip}>
            <SkipForward /> Saltar
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Mandalo en WhatsApp y volvé acá. Quedó anotado y el próximo seguimiento se agenda solo.</p>
          <Button size="lg" className="w-full" onClick={onNext} disabled={pending}>
            Siguiente <ArrowRight />
          </Button>
        </div>
      )}

      <div className={cn("flex flex-wrap gap-2 border-t pt-3 text-xs", opened && "hidden")}>
        <span className="self-center text-muted-foreground">¿Ya te había respondido o no sirve?</span>
        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => onStatus("respondio")}>
          <CheckCircle2 className="size-3.5" /> Ya respondió
        </Button>
        <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" onClick={() => onStatus("descartado")}>
          <Ban className="size-3.5" /> Descartar
        </Button>
      </div>
    </div>
  );
}
