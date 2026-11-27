"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { deleteProject } from "@/lib/actions";

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Trash2 /> Borrar
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`¿Borrar “${title}”?`}
        description="Se borra el proyecto con su plan de pasos. No se puede deshacer."
        confirmLabel="Borrar"
        onConfirm={() => deleteProject(id)}
      />
    </>
  );
}
