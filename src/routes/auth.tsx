import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Info, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaxPriceLogo } from "@/components/PaxPriceLogo";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => seo("Acesso da administração · PAXPrice", "Entrada reservada à administração do PAXPrice para ler as dúvidas enviadas na comparação."),
  component: AdminAuthPage,
});

function AdminAuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => { if (data.user) void navigate({ to: "/painel-duvidas", replace: true }); });
  }, [navigate]);

  async function signIn() {
    setBusy(true); setError("");
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) { setError("Não foi possível entrar com o Google. Tente novamente."); setBusy(false); return; }
    if (!result.redirected) await navigate({ to: "/painel-duvidas", replace: true });
  }

  return <div className="narrow-container"><section className="bevel-panel auth-card">
    <PaxPriceLogo /><span className="eyebrow">Área da administração</span><h1>Entrar para ler as dúvidas.</h1>
    <p className="muted">Somente a conta autorizada da administração vê as dúvidas enviadas na comparação. Clientes não precisam entrar aqui.</p>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
    <div className="form-stack"><Button variant="pax" size="pax" className="button button-primary button-full" disabled={busy} onClick={() => void signIn()}><LogIn size={17} />{busy ? "Abrindo o Google…" : "Entrar com Google"}</Button></div>
    <div className="notice question-feedback"><Info size={16} /><span>Este acesso é separado do PAX ID de teste usado nas demais telas.</span></div>
  </section></div>;
}
