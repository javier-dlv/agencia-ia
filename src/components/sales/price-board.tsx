"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Star } from "lucide-react";
import { toast } from "sonner";
import { FOUNDER, PLANS, fmtARS, fmtUSD, priceMessage } from "@/lib/sales";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const KEY = "agencia-ia:dolar";

export function PriceBoard() {
  const [rateText, setRateText] = useState("");
  const [founder, setFounder] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage solo en el cliente
    if (saved) setRateText(saved);
  }, []);

  const rate = Number(rateText.replace(/\./g, "").replace(",", ".")) || null;
  const saveRate = (v: string) => {
    setRateText(v);
    localStorage.setItem(KEY, v);
  };

  const copy = async (id: string) => {
    const plan = PLANS.find((p) => p.id === id)!;
    await navigator.clipboard.writeText(priceMessage(plan, rate, founder));
    toast.success("Mensaje copiado: pegalo en WhatsApp");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:gap-6">
        <label className="flex items-center gap-2 text-sm">
          <span className="whitespace-nowrap">Dólar oficial hoy ($)</span>
          <Input
            inputMode="decimal"
            placeholder="ej. 1480"
            value={rateText}
            onChange={(e) => saveRate(e.target.value)}
            className="h-8 w-28"
          />
          <a href="https://www.bna.com.ar/Personas" target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline">
            ver en BNA
          </a>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={founder} onCheckedChange={setFounder} />
          Precio de lanzamiento (primeros {FOUNDER.slots} clientes)
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {PLANS.map((p) => {
          const setup = founder ? p.setup * (1 - FOUNDER.setupDiscount) : p.setup;
          return (
            <section
              key={p.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-5",
                p.recommended && "border-emerald-500 shadow-sm ring-1 ring-emerald-500/30",
                p.soon && "opacity-80",
              )}
            >
              {p.recommended && (
                <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-medium text-white">
                  <Star className="size-3" /> Recomendá este
                </span>
              )}
              {p.soon && (
                <span className="absolute -top-2.5 left-5 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
                  Cuando termines el proyecto 2
                </span>
              )}
              <h3 className="text-base font-semibold">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.tagline}</p>

              <div className="my-4 space-y-1">
                <p className="text-sm">
                  Instalación{" "}
                  {founder && <span className="mr-1 text-muted-foreground line-through">{fmtUSD(p.setup)}</span>}
                  <b className="text-lg">{fmtUSD(setup)}</b>
                  {rate && <span className="block text-muted-foreground">≈ {fmtARS(setup * rate)} en pesos</span>}
                </p>
                <p className="text-sm">
                  Mensual <b className="text-lg">{fmtUSD(p.monthly)}</b>
                  {rate && <span className="block text-muted-foreground">≈ {fmtARS(p.monthly * rate)} por mes</span>}
                </p>
                <p className="text-xs text-muted-foreground">Listo en {p.days}</p>
              </div>

              <ul className="mb-4 flex-1 space-y-1.5 text-sm">
                {p.includes.map((i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="mb-3 text-xs text-muted-foreground">Para: {p.forWho}</p>
              <Button variant={p.recommended ? "default" : "outline"} onClick={() => copy(p.id)} disabled={p.soon}>
                <Copy /> Copiar mensaje con precio
              </Button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
