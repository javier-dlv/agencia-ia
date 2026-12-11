"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormToast } from "@/components/shared/fields";
import { runSearch, type FormState } from "@/lib/actions";

const selectCls =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="bg-emerald-600 text-white hover:bg-emerald-700">
      {pending ? <Loader2 className="animate-spin" /> : <Search />}
      {pending ? "Buscando… (hasta 1 minuto)" : "Buscar negocios"}
    </Button>
  );
}

export function SearchForm({ niches, zones }: { niches: { name: string; chosen: boolean }[]; zones: Record<string, string> }) {
  const [state, action] = useActionState<FormState, FormData>(runSearch, {});
  useFormToast(state);
  const chosen = niches.filter((n) => n.chosen);
  const rest = niches.filter((n) => !n.chosen);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <label className="space-y-1.5 text-sm font-medium">
        Rubro
        <select name="category" defaultValue={chosen[0]?.name ?? ""} className={selectCls}>
          {chosen.length > 0 && (
            <optgroup label="Tus elegidos">
              {chosen.map((n) => (
                <option key={n.name}>{n.name}</option>
              ))}
            </optgroup>
          )}
          <optgroup label="Otros">
            {rest.map((n) => (
              <option key={n.name}>{n.name}</option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="space-y-1.5 text-sm font-medium">
        O buscá otra cosa
        <Input name="custom" placeholder="Ej.: depilación láser" />
      </label>
      <label className="space-y-1.5 text-sm font-medium">
        Zona
        <select name="zone" defaultValue="gran_tucuman" className={selectCls}>
          {Object.entries(zones).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <Submit />
    </form>
  );
}
