import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de privacidad · Agente Clínica Demo",
  description: "Política de privacidad y eliminación de datos del asistente de WhatsApp de demostración.",
};

const CONTACT = "javierwork058@gmail.com";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Responsable",
    body: (
      <>
        Javier de la Vega. Contacto: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
      </>
    ),
  },
  {
    title: "Qué es",
    body: "Esta es una demostración de un asistente automático por WhatsApp.",
  },
  {
    title: "Datos que tratamos",
    body: "Número de teléfono, nombre de perfil y contenido de los mensajes que nos envíes.",
  },
  {
    title: "Para qué",
    body: "Únicamente para generar y enviar respuestas, y para revisar el funcionamiento del asistente.",
  },
  {
    title: "Terceros que intervienen",
    body: "Meta (WhatsApp), Cloudflare (conexión), n8n (automatización), Google Gemini (generación de respuestas) y Google Calendar (agenda de turnos). Cada uno trata los datos según sus propias condiciones. No vendemos tus datos.",
  },
  {
    title: "Datos de Google (Google Calendar)",
    body: "El asistente usa Google Calendar únicamente para consultar horarios libres y registrar los turnos que pedís (nombre, motivo y horario) en el calendario de la clínica de demostración. No usamos datos de Google para publicidad ni los compartimos con terceros. El uso de la información recibida de las APIs de Google cumple con la Política de datos de usuario de los servicios de API de Google, incluidos los requisitos de uso limitado.",
  },
  {
    title: "Conservación",
    body: "Los datos se guardan solo mientras sean necesarios para la demostración.",
  },
  {
    title: "Eliminación de datos",
    body: (
      <>
        Escribí a <a href={`mailto:${CONTACT}`}>{CONTACT}</a> indicando tu número de teléfono y pedí que se
        eliminen. También podés pedir acceso o corrección.
      </>
    ),
  },
  {
    title: "Importante",
    body: "No envíes datos médicos ni información sensible: es una demo.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link href="/cv" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Volver
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Política de privacidad</h1>
      <p className="mt-1 text-muted-foreground">Agente Clínica Demo · Última actualización: 3 de diciembre de 2026</p>
      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <section key={s.title} className="space-y-1.5" id={s.title === "Eliminación de datos" ? "eliminacion" : undefined}>
            <h2 className="font-semibold">{s.title}</h2>
            <p className="leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
