import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Building2, CheckCircle2, FileLock2, Info, Send } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/PageHero";
import { api, demoComposition, type Prescription, type Quote } from "@/services/api";
import { CompositionDetails } from "@/components/CompositionDetails";
import { brl } from "@/lib/demo";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/farmacia")({
  head: () => seo("Portal da farmácia · PAXPrice", "Conheça o fluxo B2B de oportunidades anonimizadas e propostas comparáveis por preço e prazo."),
  component: PharmacyPage,
});

function PharmacyPage() {
  const [opportunities, setOpportunities] = useState<Prescription[]>([]);
  const [bids, setBids] = useState<Quote[]>([]);
  const [preco, setPreco] = useState(79.5);
  const [frete, setFrete] = useState(0);
  const [prazoDias, setPrazoDias] = useState(4);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [proposeSubstitution, setProposeSubstitution] = useState(false);
  const [ingredient, setIngredient] = useState(1);
  const [replacement, setReplacement] = useState("");
  const [dose, setDose] = useState("");
  const [reason, setReason] = useState("");
  useEffect(() => { void api.pharmacy.oportunidades().then(setOpportunities); }, []);

  async function submit() {
    setError(""); setMessage("");
    try {
      const opportunity = opportunities[0];
      if (!opportunity) throw new Error("Nenhuma oportunidade disponível.");
      const bid = await api.pharmacy.enviarLance({ opportunityId: opportunity.id, preco, frete, prazoDias, ...(proposeSubstitution ? { substituicao: { indice: ingredient, nome: replacement, dose, motivo: reason } } : {}) });
      setBids(current => [bid, ...current]);
      setMessage("Lance local registrado. Nenhuma proposta foi enviada.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível registrar o lance."); }
  }

  return <>
    <PageHero eyebrow="PAXPrice para parceiros" title="Oportunidades claras. Propostas competitivas.">Uma visão do portal em que a farmácia analisa fórmulas sem identificação do cliente e apresenta preço, entrega e prazo.</PageHero>
    <div className="container section-compact">
      <div className="notice"><Info size={17} /><span>Prévia de testes — não representa credenciamento, licença ativa, envio de lance ou contratação real.</span></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}{message && <p className="notice notice-success" role="status">{message}</p>}
      <div className="b2b-grid section-compact">
        <section className="bevel-panel"><span className="eyebrow">Painel de oportunidades</span><h2>Fórmulas anonimizadas</h2>{opportunities.map(item => <article className="opportunity" key={item.id}><FileLock2 className="copper" /><h2>{item.titulo}</h2><p className="muted">Identificador {item.id} · cliente não informado</p><ul className="ingredient-list">{item.substancias.map(part => <li key={part.name}><span>{part.name}</span><span>{part.dose}</span></li>)}</ul><p>{item.posologia}</p><p className="license-note">Licença não verificada · participante de exemplo</p></article>)}</section>
        <section className="bevel-panel"><span className="eyebrow">Nova proposta</span><h2>Monte seu lance</h2><div className="form-stack"><label className="field">Preço da fórmula (R$)<input className="input" type="number" min={0.01} step={0.01} value={preco} onChange={event => setPreco(Number(event.target.value))} /></label><label className="field">Frete (R$)<input className="input" type="number" min={0} step={0.01} value={frete} onChange={event => setFrete(Number(event.target.value))} /></label><label className="field">Prazo em dias úteis<input className="input" type="number" min={1} step={1} value={prazoDias} onChange={event => setPrazoDias(Number(event.target.value))} /></label><label className="checkbox"><input aria-label="Propor substituição" type="checkbox" checked={proposeSubstitution} onChange={event => setProposeSubstitution(event.target.checked)} /><span>Propor substituição de substância ou dose</span></label>{proposeSubstitution && <div className="substitution-fields"><label className="field">Item original<select className="select" value={ingredient} onChange={event => setIngredient(Number(event.target.value))}>{demoComposition.ingredientes.map((item, index) => <option key={item.nome} value={index}>{item.tipo === "ativo" ? "Ativo" : "Excipiente"} · {item.nome} · {item.dose}</option>)}</select></label><label className="field">Substituto proposto · exemplo fictício<input className="input" value={replacement} onChange={event => setReplacement(event.target.value)} /></label><label className="field">Dose proposta<input className="input" value={dose} onChange={event => setDose(event.target.value)} /></label><label className="field">Motivo da proposta<textarea className="textarea" value={reason} onChange={event => setReason(event.target.value)} /></label><p className="substitution-warning">A proposta não atesta equivalência. Alterações permanecem pendentes de avaliação profissional e autorização do prescritor, quando aplicável.</p></div>}<div className="summary-line"><span>Total da proposta</span><strong>{brl(preco + frete)}</strong></div><Button variant="pax" size="pax" className="button button-primary button-full" onClick={() => void submit()}><Send size={16} />Registrar lance local</Button></div></section>
      </div>
      {bids.length > 0 && <section className="section-compact"><span className="eyebrow">Lances nesta sessão</span><h2>Propostas registradas</h2><div className="offers-grid">{bids.map(bid => <article className="bevel-panel info-card" key={bid.id}><CheckCircle2 className="copper" /><h3>{brl(bid.preco + bid.frete)}</h3><p>{bid.prazoDias} dias úteis · {bid.id}</p><CompositionDetails quote={bid} /></article>)}</div></section>}
      <section className="section-compact"><Building2 size={30} /><h2>Antes da operação real</h2><p className="muted">Validação sanitária, responsabilidade técnica, propriedade dos dados, autorização por finalidade e disponibilidade de estoque precisam ser verificadas no servidor.</p></section>
    </div>
  </>;
}
