"use client";

import { useTransition } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setProjectStatus } from "@/lib/actions";

/** Botón rápido para cerrar un proyecto (o reabrirlo) sin entrar al formulario. */
export function ProjectStatusButton({ id, status, allStepsDone }: { id: string; status: string; allStepsDone: boolean }) {
  const [pending, start] = useTransition();
  if (status === "terminado") {
    return (
      <Button variant="ghost" size="sm" disabled={pending} onClick={() => start(() => setProjectStatus(id, "en_progreso"))}>
        <RotateCcw /> Reabrir
      </Button>
    );
  }
  return (
    <Button
      size="sm"
      variant={allStepsDone ? "default" : "outline"}
      disabled={pending}
      onClick={() => start(() => setProjectStatus(id, "terminado"))}
      className={allStepsDone ? "bg-emerald-600 text-white hover:bg-emerald-700" : undefined}
    >
      <CheckCircle2 /> {pending ? "Guardando…" : "Marcar como terminado"}
    </Button>
  );
}
