"use client";

import { useTransition } from "react";
import { Copy, ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteProposal } from "@/lib/actions";
import { Button } from "@/components/ui/button";

export function ProposalActions({ id, business }: { id: string; business: string }) {
  const [pending, start] = useTransition();
  const url = () => `${window.location.origin}/propuesta/${id}`;
  return (
    <div className="flex gap-1">
      <Button size="icon" variant="ghost" asChild aria-label="Ver propuesta">
        <a href={`/propuesta/${id}`} target="_blank" rel="noreferrer">
          <ExternalLink />
        </a>
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Copiar link"
        onClick={async () => {
          await navigator.clipboard.writeText(url());
          toast.success("Link copiado");
        }}
      >
        <Copy />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Borrar propuesta"
        disabled={pending}
        onClick={() => {
          if (confirm(`¿Borrar la propuesta para ${business}? El link deja de funcionar.`)) start(() => deleteProposal(id));
        }}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
