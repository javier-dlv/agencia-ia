"use client";

import { useActionState } from "react";
import type { Profile } from "@/generated/prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { updateProfile, type FormState } from "@/lib/actions";
import type { Service } from "@/lib/constants";
import { AreaField, SubmitButton, SwitchField, TextField, useFormToast } from "@/components/shared/fields";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, formAction] = useActionState<FormState, FormData>(updateProfile, {});
  useFormToast(state);
  const p = profile;
  const services = ((p?.services ?? []) as Service[])
    .map((s) => [s.title, s.description, s.forWho].join(" | "))
    .join("\n");

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Quién sos</CardTitle>
            <CardDescription>Lo primero que ve un cliente. Corto, claro y orientado a lo que le resolvés.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <TextField label="Nombre" name="name" defaultValue={p?.name} required />
            <TextField label="Ubicación" name="location" defaultValue={p?.location} placeholder="San Miguel de Tucumán, Argentina" />
            <TextField
              label="Titular"
              name="headline"
              defaultValue={p?.headline}
              required
              className="sm:col-span-2"
              hint="Qué hacés + para quién. Evitá “experto en IA” a secas: decí el resultado."
            />
            <AreaField
              label="Bio corta"
              name="bio"
              defaultValue={p?.bio}
              rows={3}
              className="sm:col-span-2"
              hint="2-3 líneas. Va arriba de todo en el CV."
            />
            <AreaField
              label="Tu historia"
              name="story"
              defaultValue={p?.story}
              rows={5}
              className="sm:col-span-2"
              hint="Por qué hacés esto y qué te diferencia (por ejemplo, tu experiencia como setter de ventas)."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Servicios</CardTitle>
            <CardDescription>Una línea por servicio con el formato: Título | qué incluye | para quién</CardDescription>
          </CardHeader>
          <CardContent>
            <AreaField label="Servicios" name="services" defaultValue={services} rows={6} className="[&_textarea]:font-mono [&_textarea]:text-xs" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Habilidades y herramientas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <AreaField label="Habilidades" name="skills" defaultValue={p?.skills.join(", ")} rows={3} hint="Separadas por coma." />
            <AreaField label="Herramientas" name="tools" defaultValue={p?.tools.join(", ")} rows={3} hint="Separadas por coma." />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TextField label="WhatsApp" name="whatsapp" defaultValue={p?.whatsapp} placeholder="+54 9 381 ..." hint="Se usa para el botón de contacto." />
            <TextField label="Email" name="email" type="email" defaultValue={p?.email} />
            <TextField label="LinkedIn" name="linkedin" defaultValue={p?.linkedin} placeholder="usuario o URL" />
            <TextField label="Instagram" name="instagram" defaultValue={p?.instagram} placeholder="@usuario" />
            <TextField label="GitHub" name="github" defaultValue={p?.github} placeholder="usuario" />
            <TextField label="Foto (URL)" name="photoUrl" defaultValue={p?.photoUrl} placeholder="https://..." />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>CV público</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SwitchField name="available" label="Disponible para proyectos" hint="Muestra el cartel verde en el CV." defaultChecked={p?.available ?? true} />
            <TextField label="Identificador" name="slug" defaultValue={p?.slug} hint="Uso interno; el CV vive en /cv." />
          </CardContent>
        </Card>
        <SubmitButton className="w-full">Guardar perfil</SubmitButton>
      </div>
    </form>
  );
}
