"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { login, type FormState } from "@/lib/actions";
import { SubmitButton } from "@/components/shared/fields";

function LoginForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      <Input name="password" type="password" placeholder="Contraseña" autoFocus required />
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <SubmitButton className="w-full">Entrar</SubmitButton>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <Sparkles className="size-5" />
          </span>
          <CardTitle>Agencia IA OS</CardTitle>
          <CardDescription>Panel privado</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
