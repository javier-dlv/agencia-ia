"use client";

import { useActionState, useState, useTransition } from "react";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { Niche } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { AreaField, SelectField, SubmitButton, TextField, useFormToast } from "@/components/shared/fields";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { deleteNiche, setNicheStatus, updateNiche, type FormState } from "@/lib/actions";
import { CRITERIA, NICHE_STATUSES, REGIONS, nicheScore } from "@/lib/market";
import { cn } from "@/lib/utils";

const SCORE_OPTIONS = { "1": "1 · Muy bajo", "2": "2 · Bajo", "3": "3 · Medio", "4": "4 · Alto", "5": "5 · Muy alto" };

function scoreColor(s: number) {
  if (s >= 80) return "bg-emerald-600 text-white";
  if (s >= 65) return "bg-amber-500 text-white";
  return "bg-muted text-muted-foreground";
}

export function NicheCard({ niche, rank }: { niche: Niche; rank: number }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const [state, action] = useActionState<FormState, FormData>(async (prev, fd) => {
    const res = await updateNiche(niche.id, prev, fd);
    if (res.ok) setEditing(false);
    return res;
  }, {});
  useFormToast(state);
  const s = nicheScore(niche);

  return (
    <li className={cn("rounded-xl border bg-card", niche.status === "descartado" && "opacity-60")}>
      <div className="flex items-start gap-3 p-4">
        <span className={cn("flex size-11 shrink-0 flex-col items-center justify-center rounded-lg text-sm font-semibold tabular-nums", scoreColor(s))}>
          {s}
        </span>
        <button type="button" onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left">
          <p className="flex flex-wrap items-center gap-2 font-medium">
            <span className="text-muted-foreground">#{rank}</span> {niche.name}
            {niche.region !== "tucuman" && (
              <span className="rounded-full border px-2 py-0.5 text-xs font-normal text-muted-foreground">
                {REGIONS[niche.region as keyof typeof REGIONS] ?? niche.region}
              </span>
            )}
          </p>
          {niche.examples && <p className="text-xs text-muted-foreground">{niche.examples}</p>}
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
            {CRITERIA.map((c) => (
              <div key={c.key} className="space-y-0.5" title={c.hint}>
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{c.label}</span>
                  <span>{niche[c.key]}/5</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${niche[c.key] * 20}%` }} />
                </div>
              </div>
            ))}
          </div>
        </button>
        <ChevronDown
          className={cn("mt-1 size-4 shrink-0 cursor-pointer text-muted-foreground transition-transform", open && "rotate-180")}
          onClick={() => setOpen(!open)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t px-4 py-2">
        {Object.entries(NICHE_STATUSES).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={niche.status === value ? "default" : "ghost"}
            disabled={pending}
            className={cn("h-7 px-2.5 text-xs", niche.status === value && value === "elegido" && "bg-emerald-600 hover:bg-emerald-700")}
            onClick={() => start(() => setNicheStatus(niche.id, value))}
          >
            {label}
          </Button>
        ))}
        <span className="flex-1" />
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => { setOpen(true); setEditing(!editing); }}>
          <Pencil className="size-3.5" /> Editar
        </Button>
      </div>

      {open && !editing && (
        <div className="space-y-3 border-t p-4 text-sm">
          {niche.pitch && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Gancho para el primer mensaje</p>
              <p className="mt-1 rounded-lg bg-emerald-500/10 p-3">“{niche.pitch}”</p>
            </div>
          )}
          {niche.offer && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Qué ofrecerle</p>
              <p className="mt-1">{niche.offer}</p>
            </div>
          )}
          {niche.notes && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Por qué este puntaje</p>
              <p className="mt-1 text-muted-foreground">{niche.notes}</p>
            </div>
          )}
        </div>
      )}

      {editing && (
        <form action={action} className="space-y-4 border-t p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Rubro" name="name" defaultValue={niche.name} />
            <TextField label="Ejemplos" name="examples" defaultValue={niche.examples} />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            {CRITERIA.map((c) => (
              <div key={c.key} className="space-y-1">
                <SelectField label={c.label} name={c.key} defaultValue={String(niche[c.key])} options={SCORE_OPTIONS} />
                <p className="text-[11px] text-muted-foreground">{c.hint}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Estado" name="status" defaultValue={niche.status} options={NICHE_STATUSES} />
            <SelectField label="Zona" name="region" defaultValue={niche.region} options={REGIONS} />
          </div>
          <AreaField label="Gancho para el primer mensaje" name="pitch" defaultValue={niche.pitch} rows={2} />
          <AreaField label="Qué ofrecerle" name="offer" defaultValue={niche.offer} rows={2} />
          <AreaField label="Notas" name="notes" defaultValue={niche.notes} rows={2} />
          <div className="flex flex-wrap gap-2">
            <SubmitButton>Guardar</SubmitButton>
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
            <span className="flex-1" />
            <Button type="button" variant="ghost" className="text-destructive" onClick={() => setConfirm(true)}>
              <Trash2 /> Borrar
            </Button>
          </div>
        </form>
      )}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`¿Borrar “${niche.name}”?`}
        description="Se borra el rubro con sus puntajes y notas."
        confirmLabel="Borrar"
        onConfirm={() => deleteNiche(niche.id)}
      />
    </li>
  );
}
