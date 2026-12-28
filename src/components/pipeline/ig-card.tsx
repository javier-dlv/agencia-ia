"use client";

import { useState, useTransition } from "react";
import { ArrowRight, AtSign, Ban, CheckCircle2, Copy, ExternalLink, Heart, MapPin, MessageCircle, Search, SkipForward, Star } from "lucide-react";
import { toast } from "sonner";
import type { Item } from "@/components/pipeline/send-mode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { markNoInstagram, recordSend, recordTouch, saveInstagram, setLeadStatus } from "@/lib/actions";
import { igChat, igProfile, igUser } from "@/lib/instagram";
import { COLD_TEMPLATES, WEB_STATUS, fillCold, isFirstIg, shortName, waUrl } from "@/lib/market";

type Outcome = "enviado" | "salteado" | "respondio" | "descartado";

export function IgCard({ item, onSent, onNext }: { item: Item; onSent: () => void; onNext: (o?: Outcome) => void }) {
  const { lead, gancho } = item;
  const [user, setUser] = useState(igUser(lead.instagram));
  const [typed, setTyped] = useState("");
  const [tpl, setTpl] = useState("instagram");
  const [detail, setDetail] = useState("");
  const fill = (id: string, d: string) => fillCold(COLD_TEMPLATES.find((t) => t.id === id)?.text ?? "", lead, gancho, d);
  const [text, setText] = useState(fill("instagram", ""));
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const isNew = lead.step === 0;
  const waText = fill("igwa", "");

  const save = () =>
    start(async () => {
      const r = await saveInstagram(lead.id, typed);
      if (r.user) setUser(r.user);
      else toast.error(r.error);
    });

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => toast.success("Mensaje copiado: pegalo en el chat"),
      () => toast.error("No se pudo copiar solo: mantené apretado el texto y copialo"),
    );

  const sendDm = () => {
    copy(); // el link abre el chat en otra pestaña: se copia antes de salir
    start(() => recordSend(lead.id, tpl, text, "instagram"));
    setSent(true);
    onSent();
  };

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="space-y-1">
        <p className="text-lg font-semibold">{lead.name}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          {lead.rating != null && (
            <span className="inline-flex items-center gap-0.5">
              <Star className="size-3 fill-amber-400 text-amber-400" /> {lead.rating.toFixed(1)} ({lead.reviewsCount})
            </span>
          )}
          <span>{lead.category}</span>
          {WEB_STATUS[lead.webStatus] && <span className="font-medium text-violet-700 dark:text-violet-300">{WEB_STATUS[lead.webStatus].label}</span>}
          {lead.mapsUrl && (
            <a href={lead.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
              <MapPin className="size-3" /> Maps
            </a>
          )}
        </p>
      </div>

      {!user ? (
        <div className="space-y-3">
          <p className="text-sm">Todavía no tengo su Instagram. Buscalo, copiá el link del perfil y pegalo acá.</p>
          <Button asChild variant="outline" className="w-full">
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(`${shortName(lead.name)} Tucumán instagram`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Search /> Buscar su Instagram
            </a>
          </Button>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Link del perfil o @usuario" aria-label="Instagram del negocio" autoCapitalize="none" />
            <Button type="submit" disabled={pending || !typed.trim()}>
              Guardar
            </Button>
          </form>
          <div className="flex flex-wrap gap-2 border-t pt-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                start(() => markNoInstagram(lead.id));
                onNext("salteado");
              }}
            >
              No tiene Instagram
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onNext("salteado")}>
              <SkipForward /> Saltar
            </Button>
          </div>
        </div>
      ) : sent ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Pegalo en el chat, mandalo y volvé. Ya quedó anotado. Dejá pasar unos minutos entre uno y otro para cuidar tu cuenta.
          </p>
          <p className="select-text whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{text}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={copy}>
              <Copy /> Copiar
            </Button>
            <Button asChild variant="outline">
              <a href={igChat(user)} target="_blank" rel="noreferrer">
                <ExternalLink /> Abrir el chat
              </a>
            </Button>
          </div>
          <Button size="lg" className="w-full" onClick={() => onNext()} disabled={pending}>
            Siguiente <ArrowRight />
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <p className="text-sm font-medium">{isNew ? "1. Mirá el perfil, seguilo y dale like a algo que te guste" : "Fijate si te contestó o aceptó el mensaje"}</p>
            <Button asChild variant="outline" className="w-full">
              <a href={igProfile(user)} target="_blank" rel="noreferrer">
                <AtSign /> Ver el perfil de @{user}
              </a>
            </Button>
          </div>

          {isNew ? (
            <>
              <div className="space-y-2">
                <label htmlFor="detalle" className="text-sm font-medium">
                  2. Escribí algo que viste ahí
                </label>
                <Input
                  id="detalle"
                  value={detail}
                  maxLength={160}
                  onChange={(e) => {
                    setDetail(e.target.value);
                    setText(fill(tpl, e.target.value));
                  }}
                  placeholder="Ej. Muy bueno el antes y después que subieron ayer."
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">3. Mandale el mensaje</p>
                <div className="flex flex-wrap gap-1.5">
                  {COLD_TEMPLATES.filter((t) => isFirstIg(t.id, lead.webStatus)).map((t) => (
                    <Button
                      key={t.id}
                      size="sm"
                      variant={t.id === tpl ? "default" : "outline"}
                      className="h-7 px-2.5 text-xs"
                      onClick={() => {
                        setTpl(t.id);
                        setText(fill(t.id, detail));
                      }}
                    >
                      {t.id === "igweb" ? "Ofrecer web" : "Pregunta"}
                    </Button>
                  ))}
                </div>
                <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className="text-sm" aria-label="Mensaje" />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button asChild size="lg" className="sm:flex-1">
                    <a href={igChat(user)} target="_blank" rel="noreferrer" onClick={sendDm}>
                      <Copy /> Copiar y abrir el chat
                    </a>
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => onNext("salteado")}>
                    <SkipForward /> Saltar
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Si no aceptó tu mensaje, Instagram no te deja mandar otro. {lead.isMobile ? "Probá por WhatsApp, o reaccioná" : "Reaccioná"} a una historia o
                dejale un comentario para que te vea.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                {lead.isMobile && (
                  <Button asChild size="lg" className="bg-emerald-600 text-white hover:bg-emerald-700 sm:flex-1">
                    <a
                      href={waUrl(lead.phoneIntl || lead.phone, waText)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        start(() => recordSend(lead.id, "igwa", waText, "whatsapp"));
                        onNext();
                      }}
                    >
                      <MessageCircle /> Seguir por WhatsApp
                    </a>
                  </Button>
                )}
                <Button
                  size="lg"
                  variant="outline"
                  className="sm:flex-1"
                  onClick={() => {
                    start(() => recordTouch(lead.id));
                    onNext();
                  }}
                >
                  <Heart /> Ya reaccioné o comenté
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t pt-3 text-xs">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => {
                start(() => setLeadStatus(lead.id, "respondio"));
                onNext("respondio");
              }}
            >
              <CheckCircle2 className="size-3.5" /> Ya respondió
            </Button>
            {isNew && (
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setUser("")}>
                <AtSign className="size-3.5" /> No es esta cuenta
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs text-destructive"
              onClick={() => {
                start(() => setLeadStatus(lead.id, "descartado"));
                onNext("descartado");
              }}
            >
              <Ban className="size-3.5" /> Descartar
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
