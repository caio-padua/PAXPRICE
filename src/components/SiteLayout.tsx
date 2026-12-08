import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Building2, FileText, Menu, Scale, UserRound, X } from "lucide-react";
import { PaxPriceLogo } from "./PaxPriceLogo";
import { api } from "@/services/api";
import { usePaxId } from "@/lib/use-pax-id";

const navigation = [
  { to: "/cotacao", label: "Comparar receita" },
  { to: "/minhas-receitas", label: "Minhas receitas" },
  { to: "/farmacia", label: "Sou farmácia" },
  { to: "/painel-ofertas", label: "Painel de ofertas" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { session } = usePaxId();
  const navigate = useNavigate();

  async function signOut() {
    await api.auth.sair();
    setOpen(false);
    await navigate({ to: "/" });
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <PaxPriceLogo />
        <Button variant="pax" size="pax" className="menu-toggle" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen(value => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
        <nav className={`main-nav${open ? " is-open" : ""}`} aria-label="Navegação principal">
          {navigation.map(item => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} activeProps={{ className: "active" }}>{item.label}</Link>)}
          <Link to="/login" className="nav-account" onClick={() => setOpen(false)}><UserRound size={17} />{session ? "Minha conta" : "Entrar com PAX ID"}</Link>
          {session && <Button variant="pax" size="pax" className="nav-signout" onClick={() => void signOut()}>Sair</Button>}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div><PaxPriceLogo compact /><p>Comparação independente, critérios abertos e liberdade de escolha.</p></div>
        <div><h2>Compare</h2><Link to="/cotacao"><Scale size={14} />Iniciar cotação</Link><Link to="/minhas-receitas"><FileText size={14} />Cofre opcional</Link></div>
        <div><h2>Parceiros</h2><Link to="/farmacia"><Building2 size={14} />Portal da farmácia</Link><Link to="/transparencia">Transparência e Conformidade</Link></div>
        <div><h2>Projeto</h2><Link to="/painel-ofertas">Painel de ofertas</Link><Link to="/painel-duvidas">Painel de dúvidas</Link><Link to="/arquitetura" className="admin-link">Admin · Arquitetura</Link><span className="muted">PAXLAB · ponte futura</span></div>
      </div>
      <div className="footer-bottom"><span>© 2026 PAXPrice</span><span>Frontend independente · integração Replit prevista</span></div>
    </footer>
  );
}
