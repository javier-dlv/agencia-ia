"use client";

import { useEffect, useState, useTransition } from "react";
import { Copy, ExternalLink, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { createProposal } from "@/lib/actions";
import { DEFAULT_PAINS, FOUNDER, PLANS, painsFor, planById } from "@/lib/sales";
import { waUrl } from "@/lib/market";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type LeadOption = { id: string; name: string; phone: string };
const RATE_KEY = "agencia-ia:dolar";

const priceFor = (planId: string, founder: boolean) => {
  const p = planById(planId)!;
  return { setup: Math.round(founder ? p.setup * (1 - FOUNDER.setupDiscount) : p.setup), monthly: p.monthly };
};

export function ProposalForm({ leads, initialLeadId }: { leads: LeadOption[]; initialLeadId?: string }) {
  const [pending, start] = useTransition();
  const initialLead = leads.find((l) => l.id === initialLeadId);
  const [leadId, setLeadId] = useState(initialLead?.id ?? "");
  const [business, setBusiness] = useState(initialLead?.name ?? "");
  const [contactName, setContactName] = useState("");
  const [planId, setPlanId] = useState("agenda");
  const [founder, setFounder] = useState(true);
  const [setup, setSetup] = useState(priceFor("agenda", true).setup);
  const [monthly, setMonthly] = useState(priceFor("agenda", true).monthly);
  const [rate, setRate] = useState("");
  const [pains, setPains] = useState(DEFAULT_PAINS.join("\n"));
  const [extras, setExtras] = useState("");
  const [validDays, setValidDays] = useState(7);
  const [created, setCreated] = useState<{ id: string; phone: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(RATE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage solo en el cliente
    if (saved) setRate(saved);
  }, []);

  const applyPrice = (pid: string, f: boolean) => {
    const p = priceFor(pid, f);
    setSetup(p.setup);
    setMonthly(p.monthly);
  };

  const pickLead = (id: string) => {
    setLeadId(id);
    const l = leads.find((x) => x.id === id);
    if (l) setBusiness(l.name);
  };

  const submit = () =>
    start(async () => {
      const rateNum = Number(rate.replace(/\./g, "").replace(",", ".")) || 0;
      if (rateNum) localStorage.setItem(RATE_KEY, rate);
      const res = await createProposal({
        leadId: leadId || undefined,
        business,
        contactName,
        planId,
        setupUsd: setup,
        monthlyUsd: monthly,
        rate: Math.round(rateNum),
        founder,
        pains,
        extras,
        validDays,
      });
      if (res.error || !res.id) {
        toast.error(res.error ?? "No se pudo crear");
        return;
      }
      setCreated({ id: res.id, phone: leads.find((l) => l.id === leadId)?.phone ?? "" });
      toast.success("Propuesta lista");
    });

  if (created) {
    const url = `${window.location.origin}/propuesta/${created.id}`;
    const msg = `${contactName ? `¡Hola ${contactName}! ` : "¡Hola! "}Como te comenté, te paso la propuesta por escrito con todo lo que hablamos: ${url}\nCualquier duda me escribís por acá.`;
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-5">
        <p className="font-semibold">✅ Propuesta para {business} lista</p>
        <p className="break-all rounded-lg bg-background p-3 font-mono text-sm">{url}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLink /> Verla
            </a>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(msg);
              toast.success("Mensaje con el link copiado");
            }}
          >
            <Copy /> Copiar mensaje
          </Button>
          {created.phone && (
            <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
              <a href={waUrl(created.phone, msg)} target="_blank" rel="noreferrer">
                <MessageCircle /> Mandar por WhatsApp
              </a>
            </Button>
          )}
          <Button variant="ghost" onClick={() => setCreated(null)}>
            Armar otra
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Prospecto del Pipeline</Label>
          <select value={leadId} onChange={(e) => pickLead(e.target.value)} className="h-9 w-full rounded-md border bg-transparent px-2 text-sm">
            <option value="" className="bg-background">Otro (escribo el nombre)</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id} className="bg-background">
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Nombre del negocio</Label>
          <Input value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Ej. Estética Lumière" />
        </div>
        <div className="space-y-1.5">
          <Label>Nombre de la persona (opcional)</Label>
          <Input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Ej. Carla" />
        </div>
        <div className="space-y-1.5">
          <Label>Paquete</Label>
          <select
            value={planId}
            onChange={(e) => {
              // Cambia los dolores sugeridos solo si no los editó
              if (pains === painsFor(planId).join("\n")) setPains(painsFor(e.target.value).join("\n"));
              setPlanId(e.target.value);
              applyPrice(e.target.value, founder);
            }}
            className="h-9 w-full rounded-md border bg-transparent px-2 text-sm"
          >
            {PLANS.map((p) => (
              <option key={p.id} value={p.id} className="bg-background">
                {p.name}
                {p.soon ? " (todavía no disponible)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={founder}
            onCheckedChange={(v) => {
              setFounder(v);
              applyPrice(planId, v);
            }}
          />
          Precio de lanzamiento (50% off instalación)
        </label>
        <div className="space-y-1.5">
          <Label>Instalación USD</Label>
          <Input type="number" value={setup} onChange={(e) => setSetup(Number(e.target.value))} className="w-28" />
        </div>
        <div className="space-y-1.5">
          <Label>Mensual USD</Label>
          <Input type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="w-28" />
        </div>
        <div className="space-y-1.5">
          <Label>Dólar oficial hoy ($)</Label>
          <Input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="vacío = en USD" className="w-32" />
        </div>
        <div className="space-y-1.5">
          <Label>Válida (días)</Label>
          <Input type="number" value={validDays} onChange={(e) => setValidDays(Number(e.target.value))} className="w-20" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Lo que te contaron en la demo (uno por renglón)</Label>
          <Textarea rows={5} value={pains} onChange={(e) => setPains(e.target.value)} />
          <p className="text-xs text-muted-foreground">Cambialo por lo que te dijeron de verdad: es lo que más convence.</p>
        </div>
        <div className="space-y-1.5">
          <Label>Agregados para este negocio (opcional, uno por renglón)</Label>
          <Textarea rows={5} value={extras} onChange={(e) => setExtras(e.target.value)} placeholder="Ej. Responde también los mensajes de Instagram" />
        </div>
      </div>

      <Button onClick={submit} disabled={pending || !business.trim()} className="bg-emerald-600 text-white hover:bg-emerald-700">
        {pending ? "Armando…" : "Crear propuesta"}
      </Button>
    </div>
  );
}
