import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Download, FilePlus2, FileText, Info, Scale, Trash2 } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PrescriptionSummary } from "@/components/PrescriptionSummary";
import { SyntheticFilePicker } from "@/components/SyntheticFilePicker";
import { api, type Prescription } from "@/services/api";
import { downloadPrescriptionFile } from "@/lib/demo";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/minhas-receitas")({
  head: () => seo("Minhas receitas · PAXPrice", "Organize documentos de exemplo em um cofre opcional disponível somente durante a sessão."),
  component: VaultPage,
});

function VaultPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Prescription[]>([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = async () => setItems(await api.vault.list());
  useEffect(() => { void refresh(); }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível continuar."); }
    finally { setBusy(false); }
  }

  return <>
    <PageHero eyebrow="Cofre opcional" title="Suas receitas, sob seu controle.">Use o cofre para reutilizar documentos nesta sessão ou vá direto à comparação. Nada é enviado a uma farmácia antes da sua autorização.</PageHero>
    <div className="container section-compact">
      <div className="notice"><Info size={17} /><span>Arquivos e aceites ficam somente na memória e desaparecem ao recarregar. Não selecione documentos reais.</span></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="bevel-panel form-panel section-compact">
        <span className="eyebrow">Adicionar documento de exemplo</span><h2>Entrada por código ou amostra</h2>
        <form className="button-row" onSubmit={event => { event.preventDefault(); void run(async () => { await api.vault.resgatar(code); setCode(""); }); }}><label className="sr-only" htmlFor="vault-code">Código da receita</label><input id="vault-code" className="input" value={code} onChange={event => setCode(event.target.value)} placeholder="RX-9042-PAX" /><Button variant="pax" size="pax" className="button button-primary" disabled={busy || !code.trim()}><FilePlus2 size={16} />Adicionar ao cofre</Button></form>
        <SyntheticFilePicker busy={busy} onSelect={file => void run(async () => { await api.vault.upload(file); })} />
      </section>
      {items.length === 0 ? <div className="empty-state"><FileText size={38} /><h2>Seu cofre está vazio</h2><p className="muted">Adicione a fórmula de teste ou compare sem usar o cofre.</p><Link to="/cotacao" className="button button-secondary">Ir direto à comparação</Link></div> : <div className="vault-list">{items.map(item => <article className="bevel-panel vault-card" key={item.id}>
        <div className="vault-card-header"><div><span className="eyebrow">{item.origem === "codigo" ? "Código portátil" : "Amostra PDF"}</span><h2>{item.titulo}</h2><p>Adicionada em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.criadoEm))}</p></div><FileText className="copper" /></div>
        <PrescriptionSummary prescription={item} />
        <div className="button-row vault-actions"><Button variant="pax" size="pax" className="button button-secondary" onClick={() => void run(async () => { const file = await api.vault.baixarOriginal(item.id); downloadPrescriptionFile(file.dataUrl, file.filename); })}><Download size={16} />Baixar original</Button><Button variant="pax" size="pax" className="button button-primary" onClick={() => { api.quotes.usar(item); void navigate({ to: "/cotacao" }); }}><Scale size={16} />Comparar esta receita</Button><Button variant="pax" size="pax" className="button button-ghost" onClick={() => void run(async () => { await api.vault.remover(item.id); })}><Trash2 size={16} />Remover</Button></div>
      </article>)}</div>}
    </div>
  </>;
}
