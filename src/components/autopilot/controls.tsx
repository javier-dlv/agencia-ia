"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { runAutopilotNow, setAutopilotEnabled } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function AutopilotControls({ enabled, running }: { enabled: boolean; running: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  // Mientras corre, refresca la página para mostrar el resultado apenas termina
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(t);
  }, [running, router]);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm font-medium">
        <Switch checked={enabled} disabled={pending} onCheckedChange={(v) => start(() => setAutopilotEnabled(v))} />
        {enabled ? "Encendido" : "En pausa"}
      </label>
      <Button
        disabled={pending || running}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
        onClick={() =>
          start(async () => {
            const r = await runAutopilotNow();
            if (r.error) toast.error(r.error);
            else toast.success("Arrancó. Podés cerrar la página: sigue solo.");
          })
        }
      >
        {running ? <Loader2 className="animate-spin" /> : <Play />}
        {running ? "Trabajando…" : "Correr ahora"}
      </Button>
    </div>
  );
}
