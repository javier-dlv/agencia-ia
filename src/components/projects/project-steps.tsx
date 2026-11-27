"use client";

import { useActionState, useOptimistic, useRef, useTransition } from "react";
import { Trash2 } from "lucide-react";
import type { ProjectStep } from "@/generated/prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addStep, deleteStep, toggleStep, type FormState } from "@/lib/actions";
import { SubmitButton, useFormToast } from "@/components/shared/fields";
import { cn } from "@/lib/utils";

export function ProjectSteps({ projectId, steps }: { projectId: string; steps: ProjectStep[] }) {
  const [optimistic, setOptimistic] = useOptimistic(steps, (list, change: { id: string; done: boolean }) =>
    list.map((s) => (s.id === change.id ? { ...s, done: change.done } : s)),
  );
  const [, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState<FormState, FormData>(async (prev, fd) => {
    const res = await addStep(projectId, prev, fd);
    if (res.ok) formRef.current?.reset();
    return res;
  }, {});
  useFormToast(state);

  const done = optimistic.filter((s) => s.done).length;
  const pct = optimistic.length ? Math.round((done / optimistic.length) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Plan de construcción</CardTitle>
        <CardDescription>
          {optimistic.length ? `${done} de ${optimistic.length} pasos · ${pct}%` : "Dividí el proyecto en pasos chicos."}
        </CardDescription>
        {optimistic.length > 0 && (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {optimistic.map((step, i) => (
            <li key={step.id} className="group flex items-start gap-3 rounded-lg border p-3">
              <input
                type="checkbox"
                checked={step.done}
                aria-label={`Marcar paso ${i + 1}`}
                onChange={(e) => {
                  const next = e.target.checked;
                  startTransition(async () => {
                    setOptimistic({ id: step.id, done: next });
                    await toggleStep(step.id, next);
                  });
                }}
                className="mt-0.5 size-4 shrink-0 accent-emerald-600"
              />
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm font-medium", step.done && "text-muted-foreground line-through")}>
                  {i + 1}. {step.title}
                </p>
                {step.detail && <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Borrar paso"
                className="size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => startTransition(() => deleteStep(step.id))}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
        <form ref={formRef} action={formAction} className="flex flex-col gap-2 sm:flex-row">
          <Input name="title" placeholder="Nuevo paso…" className="flex-1" />
          <Input name="detail" placeholder="Detalle (opcional)" className="flex-1" />
          <SubmitButton variant="secondary">Agregar</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
