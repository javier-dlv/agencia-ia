"use client";

import { useActionState } from "react";
import type { Project } from "@/generated/prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORIES, STATUSES } from "@/lib/constants";
import { createProject, updateProject, type FormState } from "@/lib/actions";
import { AreaField, SelectField, SubmitButton, SwitchField, TextField, useFormToast } from "@/components/shared/fields";

export function ProjectForm({ project }: { project?: Project }) {
  const action = project ? updateProject.bind(null, project.id) : createProject;
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  useFormToast(state);
  const p = project;

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Lo básico</CardTitle>
            <CardDescription>Cómo se ve el proyecto en tu portfolio.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <TextField label="Título" name="title" defaultValue={p?.title} required className="sm:col-span-2" />
            <AreaField
              label="Resumen (1-2 líneas)"
              name="summary"
              defaultValue={p?.summary}
              rows={2}
              className="sm:col-span-2"
              hint="Lo que lee un cliente en 5 segundos. Ej.: agente de WhatsApp que agenda turnos 24/7 para una clínica dental."
            />
            <SelectField label="Categoría" name="category" defaultValue={p?.category ?? "agente"} options={CATEGORIES} />
            <SelectField label="Estado" name="status" defaultValue={p?.status ?? "idea"} options={STATUSES} />
            <TextField label="Cliente / negocio" name="client" defaultValue={p?.client} placeholder="Ej.: Noepaz.vegan o Proyecto propio" />
            <TextField label="Rubro" name="industry" defaultValue={p?.industry} placeholder="Ej.: Salud, Inmobiliaria, Infoproductos" />
            <TextField
              label="Stack / herramientas"
              name="stack"
              defaultValue={p?.stack.join(", ")}
              className="sm:col-span-2"
              hint="Separadas por coma. Ej.: n8n, WhatsApp Cloud API, Gemini, Google Calendar"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Caso de estudio</CardTitle>
            <CardDescription>
              Problema, solución y resultado. Es lo que convence a un cliente: hablá en su idioma, no en el técnico.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <AreaField label="El problema" name="problem" defaultValue={p?.problem} rows={3} placeholder="¿Qué le dolía al negocio? ¿Cuánto le costaba (tiempo, ventas perdidas)?" />
            <AreaField label="La solución" name="solution" defaultValue={p?.solution} rows={4} placeholder="Qué construiste y cómo funciona, en simple." />
            <AreaField
              label="Resultados"
              name="results"
              defaultValue={p?.results}
              rows={3}
              placeholder="Números si los tenés: responde en 10 s en vez de 3 h, +12 turnos por semana, ahorra 5 h semanales."
              hint="Si está vacío no se muestra en el CV público."
            />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Visibilidad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <SwitchField name="isPublic" label="Mostrar en el CV público" defaultChecked={p?.isPublic ?? false} />
            <SwitchField name="featured" label="Destacado" hint="Aparece primero y más grande." defaultChecked={p?.featured ?? false} />
            <SwitchField
              name="isPractice"
              label="Proyecto de práctica"
              hint="Lo armaste para aprender o como demo."
              defaultChecked={p?.isPractice ?? false}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TextField label="Demo (video o app)" name="demoUrl" defaultValue={p?.demoUrl} placeholder="loom.com/share/..." />
            <TextField label="Repositorio" name="repoUrl" defaultValue={p?.repoUrl} placeholder="github.com/..." />
            <TextField label="Imagen / captura (URL)" name="imageUrl" defaultValue={p?.imageUrl} placeholder="https://..." />
          </CardContent>
        </Card>
        <SubmitButton className="w-full">{p ? "Guardar cambios" : "Crear proyecto"}</SubmitButton>
      </div>
    </form>
  );
}
