import { prisma } from "@/lib/prisma";
import { PageContainer, PageHeader } from "@/components/shared/page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactRow } from "@/components/market/contact-row";
import { AddContactForm } from "@/components/market/add-forms";
import { CONTACT_STATUSES } from "@/lib/market";

export const metadata = { title: "Mi red" };

const ORDER = Object.keys(CONTACT_STATUSES);
// Primero lo que está caliente, al final lo que ya cerró o no va
const PRIORITY = ["interesado", "reunion", "respondio", "por_contactar", "contactado", "cliente", "no"];

export default async function RedPage() {
  const contacts = await prisma.contact.findMany({ orderBy: { createdAt: "desc" } });
  const sorted = [...contacts].sort((a, b) => PRIORITY.indexOf(a.status) - PRIORITY.indexOf(b.status));
  const count = (s: string) => contacts.filter((c) => c.status === s).length;
  const reached = contacts.filter((c) => c.status !== "por_contactar").length;

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Mi red"
        description="Tu primer cliente casi siempre sale de alguien que ya te conoce o de alguien que te recomienda."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Meta de esta semana: 20 personas contactadas</CardTitle>
          <CardDescription>
            Anotá a todos los que tengan un negocio o conozcan a alguien que tenga uno: familia, amigos, ex compañeros, el
            dentista, la de la peluquería, clientes de tu trabajo de setter. Mandales el video y pediles un contacto.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {reached} de 20 contactados
            </span>
            <span>
              {count("interesado") + count("reunion")} interesados · {count("cliente")} clientes
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (reached / 20) * 100)}%` }} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
            {ORDER.map((s) => (
              <span key={s}>
                {CONTACT_STATUSES[s as keyof typeof CONTACT_STATUSES]}: <b className="text-foreground">{count(s)}</b>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <AddContactForm />

      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Todavía no agregaste a nadie. Empezá por 5 personas que tengan un negocio, aunque sea chico.
        </p>
      ) : (
        <ul className="space-y-3">
          {sorted.map((c) => (
            <ContactRow key={c.id} contact={c} />
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
