import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acceso al panel | Lumen Lab" },
      { name: "description", content: "Acceso privado al panel de administración de Lumen Lab." },
      { property: "og:title", content: "Acceso al panel | Lumen Lab" },
      { property: "og:description", content: "Acceso privado al panel de Lumen Lab." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMsg(error.message.includes("confirm") ? "Confirma tu correo antes de entrar." : "Correo o contraseña incorrectos.");
        else navigate({ to: "/panel" });
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/panel` } });
        if (error) setMsg(error.message);
        else if (data.session) navigate({ to: "/panel" });
        else setMsg("Revisa tu correo para confirmar la cuenta y luego inicia sesión.");
      }
    } catch {
      setMsg("No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border border-brand-green/30 bg-surface p-6">
        <h1 className="text-2xl font-extrabold">Panel <span className="text-brand-green">Lumen Lab</span></h1>
        <div className="space-y-2"><Label htmlFor="email">Correo</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="pw">Contraseña</Label><Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {msg && <p className="text-sm text-brand-coral">{msg}</p>}
        <Button type="submit" disabled={busy} className="w-full bg-brand-coral text-primary-foreground hover:bg-brand-coral/90">{mode === "in" ? "Entrar" : "Crear cuenta"}</Button>
        <Button type="button" variant="link" className="w-full" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Crear cuenta de administrador" : "Ya tengo cuenta"}
        </Button>
      </form>
    </main>
  );
}
