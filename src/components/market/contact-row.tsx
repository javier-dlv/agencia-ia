"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, MessageCircle, Trash2 } from "lucide-react";
import type { Contact } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { deleteContact, setContactStatus, updateContactNotes } from "@/lib/actions";
import { CONTACT_STATUSES, MESSAGE_TEMPLATES, RELATIONS, fillTemplate, waUrl } from "@/lib/market";
import { cn } from "@/lib/utils";

const STATUS_COLOR: Record<string, string> = {
  por_contactar: "bg-muted text-muted-foreground",
  contactado: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  respondio: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  interesado: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  reunion: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  cliente: "bg-emerald-600 text-white",
  no: "bg-muted text-muted-foreground line-through",
};

export function ContactRow({ contact }: { contact: Contact }) {
  const [, start] = useTransition();
  const [tpl, setTpl] = useState<string>(contact.business ? "negocio" : "referido");
  const [notes, setNotes] = useState(contact.notes);
  const [confirm, setConfirm] = useState(false);
  const template = MESSAGE_TEMPLATES.find((t) => t.id === tpl) ?? MESSAGE_TEMPLATES[0];
  const text = fillTemplate(template.text, contact);

  const markSent = () => {
    if (contact.status === "por_contactar") start(() => setContactStatus(contact.id, "contactado"));
  };

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{contact.name}</p>
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            {RELATIONS[contact.relation as keyof typeof RELATIONS] ?? contact.relation}
            {contact.business && ` · ${contact.business}`}
            {contact.phone && ` · ${contact.phone}`}
            {contact.lastContactAt && ` · último contacto ${contact.lastContactAt.toLocaleDateString("es-AR", { day: "numeric", month: "short" })}`}
          </p>
        </div>
        <select
          value={contact.status}
          onChange={(e) => start(() => setContactStatus(contact.id, e.target.value))}
          aria-label="Estado"
          className={cn("order-last h-8 w-full rounded-full border-0 px-3 text-xs font-medium outline-none sm:order-none sm:w-auto", STATUS_COLOR[contact.status])}
        >
          {Object.entries(CONTACT_STATUSES).map(([v, t]) => (
            <option key={v} value={v} className="bg-background text-foreground">
              {t}
            </option>
          ))}
        </select>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Borrar contacto" onClick={() => setConfirm(true)}>
          <Trash2 className="size-3.5" />
        </Button>
      </div>

      <details className="group rounded-lg border bg-muted/30">
        <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium">Mensaje para mandarle</summary>
        <div className="space-y-2 px-3 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {MESSAGE_TEMPLATES.map((t) => (
              <Button key={t.id} size="sm" variant={t.id === tpl ? "default" : "outline"} className="h-7 px-2.5 text-xs" onClick={() => setTpl(t.id)}>
                {t.label}
              </Button>
            ))}
          </div>
          <p className="whitespace-pre-line rounded-lg bg-background p-3 text-sm">{text}</p>
          <div className="flex flex-wrap gap-2">
            {contact.phone && (
              <Button asChild size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700">
                <a href={waUrl(contact.phone, text)} target="_blank" rel="noreferrer" onClick={markSent}>
                  <MessageCircle /> Abrir en WhatsApp
                </a>
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                toast.success("Mensaje copiado");
                markSent();
              }}
            >
              <Copy /> Copiar
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Leelo antes de mandarlo y cambiá lo que no suene a vos. Al abrirlo o copiarlo queda como “Contactado”.
          </p>
        </div>
      </details>

      <Textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={() => notes !== contact.notes && start(() => updateContactNotes(contact.id, notes))}
        placeholder="Notas: qué te respondió, próximo paso…"
        rows={1}
        className="min-h-9 text-sm"
      />
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`¿Borrar a ${contact.name}?`}
        description="Se borra de tu lista junto con sus notas."
        confirmLabel="Borrar"
        onConfirm={() => deleteContact(contact.id)}
      />
    </li>
  );
}
