import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Info, LogIn, UserRound } from "lucide-react";
import { PaxPriceLogo } from "@/components/PaxPriceLogo";
import { api } from "@/services/api";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { seo } from "@/lib/seo";
import { usePaxId } from "@/lib/use-pax-id";

export const Route = createFileRoute("/login")({
  head: () => seo("Acesso PAX ID · PAXPrice", "Acesse o perfil comercial PAXPrice e organize sua experiência de comparação."),
  component: LoginPage,
});

type Tab = "entrar" | "cadastro" | "recuperar";

function LoginPage() {
  const navigate = useNavigate();
  const { session } = usePaxId();
  const [tab, setTab] = useState<Tab>("entrar");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(""); setMessage("");
    try { await action(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível continuar."); }
    finally { setBusy(false); }
  }

  if (session) return <div className="narrow-container"><section className="bevel-panel auth-card"><PaxPriceLogo /><span className="eyebrow">PAX ID conectado</span><h1>Olá, {session.profile.nome.split(" ")[0]}.</h1><p className="muted">{session.profile.email} · {session.profile.cidade_uf}</p><div className="button-row"><Link to="/minhas-receitas" className="button button-primary">Abrir minhas receitas</Link><Link to="/cotacao" className="button button-secondary">Nova comparação</Link></div></section></div>;

  return <div className="narrow-container"><section className="bevel-panel auth-card">
    <PaxPriceLogo /><span className="eyebrow">Uma conta, nenhum dado clínico</span><h1>Seu acesso PAX ID.</h1><p className="muted">Perfil comercial para acompanhar sua experiência. Receitas continuam separadas e somente em memória.</p>
    <div className="tabs" role="tablist" aria-label="Opções de acesso">{(["entrar", "cadastro", "recuperar"] as Tab[]).map(item => <Button variant="pax" size="pax" key={item} role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); setError(""); setMessage(""); }}>{item === "entrar" ? "Entrar" : item === "cadastro" ? "Criar conta" : "Recuperar acesso"}</Button>)}</div>
    <div className="notice"><Info size={16} /><span>Prévia de testes — não informe e-mail ou senha reais. Nenhuma autenticação ou mensagem externa é realizada.</span></div>
    {error && <p className="notice notice-error" role="alert">{error}</p>}{message && <p className="notice notice-success" role="status">{message}</p>}
    {tab === "entrar" && <form className="form-stack section-compact" onSubmit={event => { event.preventDefault(); void run(async () => { await api.auth.entrar(email, password); await navigate({ to: "/minhas-receitas" }); }); }}>
      <label className="field">E-mail de teste<input className="input" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="off" /></label>
      <label className="field">Senha de teste<input className="input" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="off" /></label>
      <div className="auth-meta"><span>E-mail: <strong>{DEMO_EMAIL}</strong></span><span>Senha: <strong>{DEMO_PASSWORD}</strong></span></div>
      <Button variant="pax" size="pax" className="button button-primary button-full" disabled={busy}><LogIn size={17} />Entrar na prévia</Button>
    </form>}
    {tab === "cadastro" && <div className="form-stack section-compact"><div className="auth-meta"><strong>Perfil comercial de exemplo</strong><span>Cliente Exemplo</span><span>{DEMO_EMAIL}</span><span>(11) 99999-0000 · São Paulo / SP</span></div><p className="muted">Nenhum dado digitado ou senha será armazenado. O cadastro cria somente esta sessão local.</p><Button variant="pax" size="pax" className="button button-primary button-full" disabled={busy} onClick={() => void run(async () => { await api.auth.cadastrar(); await navigate({ to: "/minhas-receitas" }); })}><UserRound size={17} />Criar acesso local</Button></div>}
    {tab === "recuperar" && <form className="form-stack section-compact" onSubmit={event => { event.preventDefault(); void run(async () => setMessage((await api.auth.recuperar(email)).mensagem)); }}><label className="field">E-mail de teste<input className="input" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="off" /></label><Button variant="pax" size="pax" className="button button-primary button-full" disabled={busy}>Simular recuperação</Button></form>}
  </section></div>;
}
