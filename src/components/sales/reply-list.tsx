"use client";

import { useState } from "react";
import { Copy, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { REPLIES, type Reply } from "@/lib/sales";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STAGES: { id: Reply["stage"] | "todas"; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "respondio", label: "Primera respuesta" },
  { id: "interesado", label: "Está interesado" },
  { id: "demo", label: "Agendar demo" },
];

export function ReplyList() {
  const [stage, setStage] = useState<(typeof STAGES)[number]["id"]>("todas");
  const [open, setOpen] = useState<string | null>(REPLIES[0].id);
  const items = REPLIES.filter((r) => stage === "todas" || r.stage === stage);

  const copy = async (r: Reply) => {
    await navigator.clipboard.writeText(r.text);
    toast.success("Respuesta copiada: pegala en WhatsApp");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {STAGES.map((s) => (
          <button
            key={s.id}
            onClick={() => setStage(s.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs",
              stage === s.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <ul className="grid items-start gap-2 lg:grid-cols-2">
        {items.map((r) => {
          const isOpen = open === r.id;
          return (
            <li key={r.id} className="rounded-xl border bg-card">
              <button
                onClick={() => setOpen(isOpen ? null : r.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium"
                aria-expanded={isOpen}
              >
                <span>“{r.they}”</span>
                <span className="text-muted-foreground">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <div className="space-y-3 border-t px-4 py-3">
                  <p className="whitespace-pre-line rounded-lg bg-emerald-500/10 p-3 text-sm">{r.text}</p>
                  <p className="flex gap-2 text-xs text-muted-foreground">
                    <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                    {r.tip}
                  </p>
                  <Button size="sm" onClick={() => copy(r)}>
                    <Copy /> Copiar respuesta
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
