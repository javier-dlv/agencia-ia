"use client";

import { useActionState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { SubmitButton, useFormToast } from "@/components/shared/fields";
import { addContact, addNiche, type FormState } from "@/lib/actions";
import { RELATIONS } from "@/lib/market";

function useResetAction(fn: (prev: FormState, fd: FormData) => Promise<FormState>) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState<FormState, FormData>(async (prev, fd) => {
    const res = await fn(prev, fd);
    if (res.ok) ref.current?.reset();
    return res;
  }, {});
  useFormToast(state);
  return { ref, action };
}

export function AddNicheForm() {
  const { ref, action } = useResetAction(addNiche);
  return (
    <form ref={ref} action={action} className="flex gap-2">
      <Input name="name" placeholder="Otro rubro (ej.: lavaderos de autos)" className="flex-1" />
      <SubmitButton variant="secondary">Agregar</SubmitButton>
    </form>
  );
}

const selectCls =
  "h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function AddContactForm() {
  const { ref, action } = useResetAction(addContact);
  return (
    <form ref={ref} action={action} className="grid gap-2 sm:grid-cols-[1.2fr_1fr_1.2fr_1fr_auto]">
      <Input name="name" placeholder="Nombre *" required />
      <select name="relation" defaultValue="conocido" className={selectCls} aria-label="Relación">
        {Object.entries(RELATIONS).map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <Input name="business" placeholder="Su negocio o rubro (si tiene)" />
      <Input name="phone" placeholder="WhatsApp (ej.: 381 555-1234)" inputMode="tel" />
      <SubmitButton>Agregar</SubmitButton>
    </form>
  );
}
