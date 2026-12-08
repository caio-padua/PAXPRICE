import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Info, Pencil, Plus, Save, Scale, Trash2, X } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/PageHero";
import { PharmacySubstitutions } from "@/components/PharmacySubstitutions";
import { CompositionDetails } from "@/components/CompositionDetails";
import { api, type Quote, type SubstitutionProposal } from "@/services/api";
import { comparisonHighlights, compositionDifferences, quoteTotal } from "@/lib/paxprice-rules";
import { demoComposition } from "@/services/api";
import { brl } from "@/lib/demo";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/painel-ofertas")({
  head: () => seo("Painel de ofertas · PAXPrice", "Cadastre preço, frete, prazo e substituições de cada farmácia; a comparação passa a usar essas ofertas."),
  component: OfferPanelPage,
});

const emptySubstitution = (): SubstitutionProposal[] => [{ indice: 1, nome: "", dose: "", motivo: "" }];

function OfferPanelPage() {
  const [offers, setOffers] = useState<Quote[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [farmacia, setFarmacia] = useState("");
  const [preco, setPreco] = useState("");
  const [frete, setFrete] = useState("0");
  const [prazoDias, setPrazoDias] = useState("3");
  const [withSubstitution, setWithSubstitution] = useState(false);
  const [substitutions, setSubstitutions] = useState<SubstitutionProposal[]>(emptySubstitution);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refresh() { setOffers(await api.offers.listar()); }
  useEffect(() => { void refresh(); }, []);

  function reset() {
    setEditingId(null); setFarmacia(""); setPreco(""); setFrete("0"); setPrazoDias("3"); setWithSubstitution(false); setSubstitutions(emptySubstitution());
  }

  function edit(offer: Quote) {
    setEditingId(offer.id); setFarmacia(offer.farmacia); setPreco(String(offer.preco)); setFrete(String(offer.frete)); setPrazoDias(String(offer.prazoDias));
    const items = offer.substituicoes ?? [];
    setWithSubstitution(items.length > 0); setSubstitutions(items.length > 0 ? structuredClone(items) : emptySubstitution());
    setMessage(""); setError("");
    window.document.getElementById("offer-form")?.scrollIntoView({ block: "start" });
  }

  async function act(action: () => Promise<string>) {
    setError(""); setMessage("");
    try { const text = await action(); await refresh(); setMessage(text); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível concluir."); }
  }

  function save() {
    void act(async () => {
      await api.offers.salvar({ ...(editingId ? { id: editingId } : {}), farmacia, preco: Number(preco.replace(",", ".")), frete: Number(frete.replace(",", ".")), prazoDias: Number(prazoDias), ...(withSubstitution ? { substituicoes: substitutions } : {}) });
      const text = editingId ? "Oferta atualizada. A próxima comparação já usa os novos valores." : "Oferta cadastrada. A próxima comparação já usa esta oferta.";
      reset();
      return text;
    });
  }

  const originals = offers.filter(offer => compositionDifferences(demoComposition, offer.composicao).length === 0);
  const highlights = comparisonHighlights(originals);

  return <>
    <PageHero eyebrow="Painel de ofertas" title="Cadastre as ofertas de cada farmácia.">Informe preço, frete e prazo. A comparação passa a mostrar as suas ofertas no lugar dos exemplos.</PageHero>
    <div className="container section-compact">
      <div className="notice"><Info size={17} /><span>As ofertas ficam guardadas somente neste aparelho. Ofertas com substituição valem até fechar ou recarregar a página, porque a composição não é gravada.</span></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}{message && <p className="notice notice-success" role="status">{message}</p>}
      <div className="b2b-grid section-compact">
        <section>
          <span className="eyebrow">Ofertas cadastradas</span><h2>{offers.length === 0 ? "Nenhuma oferta ainda" : offers.length === 1 ? "1 oferta" : `${offers.length} ofertas`}</h2>
          {offers.length === 0 ? <p className="muted">Enquanto não houver ofertas cadastradas, a comparação mostra as ofertas de exemplo.</p> : <>
            <div className="alternative-grid">{offers.map(offer => {
              const changed = compositionDifferences(demoComposition, offer.composicao).length > 0;
              return <article className="bevel-panel info-card panel-offer" key={offer.id}>
                <div className="panel-offer-head"><div><h3>{offer.farmacia}</h3><p>{brl(offer.preco)} + {brl(offer.frete)} de frete · {offer.prazoDias} {offer.prazoDias === 1 ? "dia útil" : "dias úteis"}</p></div><strong className="panel-offer-total">{brl(quoteTotal(offer))}</strong></div>
                <div className="panel-offer-tags">{!changed && highlights.menoresPrecos.includes(offer.id) && <span className="panel-tag panel-tag-price">Menor preço total</span>}{!changed && highlights.menoresPrazos.includes(offer.id) && <span className="panel-tag panel-tag-deadline">Menor prazo</span>}{changed && <span className="panel-tag panel-tag-substitution">Com substituição · só nesta sessão</span>}</div>
                {changed && <CompositionDetails quote={offer} />}
                <div className="button-row"><Button variant="pax" size="pax" className="button button-secondary" aria-label={`Editar oferta de ${offer.farmacia}`} onClick={() => edit(offer)}><Pencil size={16} />Editar</Button><Button variant="pax" size="pax" className="button button-ghost" aria-label={`Excluir oferta de ${offer.farmacia}`} onClick={() => void act(async () => { await api.offers.remover(offer.id); if (editingId === offer.id) reset(); return "Oferta excluída."; })}><Trash2 size={16} />Excluir</Button></div>
              </article>;
            })}</div>
            <div className="button-row section-compact"><Button asChild variant="pax" size="pax" className="button button-primary"><Link to="/cotacao"><Scale size={16} />Ver na comparação</Link></Button><Button variant="pax" size="pax" className="button button-ghost" onClick={() => { if (window.confirm("Excluir todas as ofertas cadastradas e voltar aos exemplos?")) void act(async () => { await api.offers.limpar(); reset(); return "Ofertas excluídas. A comparação voltou a usar os exemplos."; }); }}>Excluir todas</Button></div>
          </>}
          <p className="section-compact"><Link to="/painel-duvidas" className="admin-link">Abrir o painel de dúvidas dos clientes</Link></p>
        </section>
        <section className="bevel-panel" id="offer-form">
          <span className="eyebrow">{editingId ? "Editar oferta" : "Nova oferta"}</span><h2>{editingId ? "Atualize os valores" : "Cadastre uma oferta"}</h2>
          <form className="form-stack" onSubmit={event => { event.preventDefault(); save(); }}>
            <label className="field">Nome da farmácia<input className="input" aria-label="Nome da farmácia" value={farmacia} maxLength={80} onChange={event => setFarmacia(event.target.value)} placeholder="Ex.: Farmácia Boa Fórmula" /></label>
            <label className="field">Preço da fórmula (R$)<input className="input" aria-label="Preço da fórmula" inputMode="decimal" value={preco} onChange={event => setPreco(event.target.value)} placeholder="79,50" /></label>
            <label className="field">Frete (R$)<input className="input" aria-label="Frete" inputMode="decimal" value={frete} onChange={event => setFrete(event.target.value)} /></label>
            <label className="field">Prazo em dias úteis<input className="input" aria-label="Prazo em dias úteis" inputMode="numeric" value={prazoDias} onChange={event => setPrazoDias(event.target.value)} /></label>
            <label className="checkbox"><input aria-label="Oferta com substituição" type="checkbox" checked={withSubstitution} onChange={event => setWithSubstitution(event.target.checked)} /><span>Esta farmácia sugere substituir substância ou dose</span></label>
            {withSubstitution && <PharmacySubstitutions items={substitutions} onChange={setSubstitutions} />}
            <div className="summary-line"><span>Total com entrega</span><strong>{brl((Number(preco.replace(",", ".")) || 0) + (Number(frete.replace(",", ".")) || 0))}</strong></div>
            <div className="button-row"><Button type="submit" variant="pax" size="pax" className="button button-primary">{editingId ? <Save size={16} /> : <Plus size={16} />}{editingId ? "Salvar alterações" : "Cadastrar oferta"}</Button>{editingId && <Button type="button" variant="pax" size="pax" className="button button-ghost" onClick={reset}><X size={16} />Cancelar</Button>}</div>
          </form>
        </section>
      </div>
    </div>
  </>;
}
