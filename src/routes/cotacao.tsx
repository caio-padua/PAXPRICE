import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, BadgeDollarSign, Clock3, Download, FileSearch, FlaskConical, Info, Scale } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PrescriptionSummary } from "@/components/PrescriptionSummary";
import { SyntheticFilePicker } from "@/components/SyntheticFilePicker";
import { OfferCard } from "@/components/OfferCard";
import { OfferQuestions } from "@/components/OfferQuestions";
import { api, type ConsentRecord, type Prescription, type Quote } from "@/services/api";
import { downloadPrescriptionFile } from "@/lib/demo";
import { seo } from "@/lib/seo";
import { comparisonHighlights, compositionDifferences, quoteTotal, sortQuotes } from "@/lib/paxprice-rules";
import { brl } from "@/lib/demo";
import { demoComposition } from "@/services/api";

export const Route = createFileRoute("/cotacao")({
  head: () => seo("Comparar receita · PAXPrice", "Compare preço, prazo e composição de ofertas e tire dúvidas com IA sobre o que confirmar com um farmacêutico."),
  component: QuotePage,
});

function QuotePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [document, setDocument] = useState<Prescription | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [consent, setConsent] = useState<ConsentRecord | null>(null);
  const [quantity, setQuantity] = useState(4);
  const [order, setOrder] = useState<"preco" | "prazo">("preco");
  const [offers, setOffers] = useState<Quote[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [includeSubstitutions, setIncludeSubstitutions] = useState(false);
  const [registeredCount, setRegisteredCount] = useState(0);
  useEffect(() => { void api.offers.listar().then(items => setRegisteredCount(items.length)); }, []);
  const resultsRef = useRef<HTMLElement>(null);
  const [scrollRequest, setScrollRequest] = useState(0);
  const unchanged = (offers ?? []).filter(quote => compositionDifferences(demoComposition, quote.composicao).length === 0);
  const alternatives = (offers ?? []).filter(quote => compositionDifferences(demoComposition, quote.composicao).length > 0);
  const highlights = comparisonHighlights(unchanged);
  const priceWinners = unchanged.filter(quote => highlights.menoresPrecos.includes(quote.id));
  const deadlineWinners = unchanged.filter(quote => highlights.menoresPrazos.includes(quote.id));
  function scrollTo(id: string) {
    window.document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  }
  useEffect(() => {
    if (scrollRequest === 0) return;
    resultsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    resultsRef.current?.focus({ preventScroll: true });
  }, [scrollRequest]);

  useEffect(() => { const next = api.quotes.preparada(); setDocument(next); if (next) api.quotes.autorizar(next.id, false); }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível concluir."); }
    finally { setBusy(false); }
  }

  function prepare(input: { codigo: string } | { file: File }) {
    void run(async () => {
      const next = await api.quotes.preparar(input);
      setDocument(next); setAccepted(false); setConsent(null); setOffers(null); setCode(""); setIncludeSubstitutions(false);
    });
  }

  function compare() {
    void run(async () => {
      if (!document) return;
      const next = await api.quotes.demonstrar({ consentAccepted: accepted, quantidade: registeredCount > 0 ? Math.max(1, quantity) : quantity, ordenarPor: order, incluirSubstituicoes: includeSubstitutions });
      setOffers(next);
      setScrollRequest(value => value + 1);
    });
  }

  function choose(quote: Quote, reviewed = false) {
    if (!document) return;
    api.quotes.selecionar(quote, document.id, quantity, reviewed);
    void navigate({ to: "/checkout" });
  }

  return <>
    <PageHero eyebrow="Cotação independente" title="Compare antes de escolher.">Sem login ou cofre obrigatório. O consentimento é exigido antes das ofertas e nenhum dado de saúde entra na URL.</PageHero>
    <div className="container section-compact">
      <div className="notice"><Info size={17} /><span>Prévia de testes — use somente o código e a amostra fornecidos. Nenhuma receita é transmitida.</span></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="quote-layout section-compact">
        <section className="bevel-panel">
          <span className="eyebrow">Etapa 1</span><h2>Apresente a fórmula</h2>
          <form className="form-stack" onSubmit={event => { event.preventDefault(); prepare({ codigo: code }); }}>
            <label className="field">Código de teste<input className="input" aria-label="Código da receita" value={code} onChange={event => setCode(event.target.value)} placeholder="RX-9042-PAX" autoComplete="off" /></label>
            <Button variant="pax" size="pax" className="button button-primary" disabled={busy || !code.trim()}><FileSearch size={16} />Localizar fórmula</Button>
          </form>
          <SyntheticFilePicker busy={busy} onSelect={file => prepare({ file })} />
          {document && <><PrescriptionSummary prescription={document} /><div className="button-row vault-actions"><Button variant="pax" size="pax" className="button button-secondary" onClick={() => void run(async () => { const file = await api.quotes.baixarPdfLivre(); downloadPrescriptionFile(file.dataUrl, file.filename); })}><Download size={16} />Baixar PDF Livre</Button></div></>}
        </section>
        <section className="bevel-panel">
          <span className="eyebrow">Etapa 2</span><h2>Defina a comparação</h2>
          <p className="muted">A autorização vale somente para esta experiência local e não substitui consentimento operacional.</p>
          <div className="form-stack">
            <label className="checkbox"><input aria-label="Autorizar comparação" type="checkbox" checked={accepted} disabled={!document} onChange={event => { if (!document) return; setAccepted(event.target.checked); setConsent(api.quotes.autorizar(document.id, event.target.checked)); setOffers(null); }} /><span>Autorizo o uso desta fórmula de exemplo para cotação anônima, sem nome ou CPF. Aceite demonstrativo, sem validade jurídica.</span></label>
            {consent && <p className="consent-record" role="status">Cotação anônima · {consent.versao}<br />Aceite local em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(consent.autorizadoEm))}</p>}
            <div className="form-grid">
              {registeredCount > 0 ? <p className="consent-record field-full" role="status">Usando as {registeredCount} {registeredCount === 1 ? "oferta cadastrada" : "ofertas cadastradas"} no painel de ofertas.</p> : <label className="field">Quantidade de ofertas<input className="input" aria-label="Quantidade de ofertas" type="number" min={0} step={1} value={quantity} onChange={event => { setQuantity(Number(event.target.value)); setOffers(null); }} /></label>}
              <label className="field">Ordenar por<select className="select" aria-label="Ordenar ofertas" value={order} onChange={event => { setOrder(event.target.value === "prazo" ? "prazo" : "preco"); setOffers(null); }}><option value="preco">Menor preço total</option><option value="prazo">Menor prazo</option></select></label>
            </div>
            <label className="checkbox"><input aria-label="Incluir propostas com substituição" type="checkbox" checked={includeSubstitutions} onChange={event => { setIncludeSubstitutions(event.target.checked); setOffers(null); }} /><span>Também quero ver propostas com substituição, separadas da fórmula original.</span></label>
            <Button variant="pax" size="pax" className="button button-primary" disabled={!document || !accepted || busy || !Number.isSafeInteger(quantity) || quantity < 0} onClick={compare}><Scale size={17} />Ver ofertas</Button>
            <p className="muted">Zero, uma ou várias ofertas, sem limite comercial fixo. A renderização depende apenas dos recursos do dispositivo.</p>
          </div>
        </section>
      </div>
      {offers && <section ref={resultsRef} tabIndex={-1} className="results-section" aria-label="Resultados da comparação">
        <div className="results-toolbar"><div><span className="eyebrow">Etapa 3 · resultado</span><h2>{offers.length === 1 ? "1 oferta encontrada" : `${offers.length} ofertas encontradas`}</h2><p>Preço total inclui entrega. Desempate: {order === "preco" ? "total → prazo → ID" : "prazo → total → ID"}.</p></div><label className="field">Ordenar resultados<select className="select" aria-label="Ordenar resultados" value={order} onChange={event => { const next = event.target.value === "prazo" ? "prazo" : "preco"; setOrder(next); setOffers(sortQuotes(offers, next)); }}><option value="preco">Menor preço total</option><option value="prazo">Menor prazo</option></select></label></div>
        {offers.length === 0 ? <div className="empty-state"><FileSearch size={36} /><h2>Nenhuma oferta neste cenário</h2><p className="muted">Aumente a quantidade para explorar outros resultados.</p></div> : <>
          <div className="winner-grid">
            <article className="winner-tile winner-price"><div className="winner-title"><BadgeDollarSign size={24} /><span>Melhor preço total</span></div><strong className="winner-value">{highlights.preco === null ? "Não informado" : brl(highlights.preco)}</strong><p className="winner-scope">Fórmula original · entrega incluída{priceWinners.length > 1 ? " · empate" : ""}</p><div className="winner-choices">{priceWinners.map(quote => <div key={quote.id}><strong>{quote.farmacia}</strong><span>{quote.prazoDias} dias úteis</span><Button variant="pax" size="pax" className="button button-primary" onClick={() => choose(quote)}>Escolher e pagar<ArrowRight size={16} /></Button></div>)}</div>{priceWinners[0] && <Button variant="pax" size="pax" className="button button-ghost winner-detail" onClick={() => scrollTo(`offer-${priceWinners[0]?.id}`)}>Ver oferta abaixo<ArrowDown size={16} /></Button>}</article>
            <article className="winner-tile winner-deadline"><div className="winner-title"><Clock3 size={24} /><span>Menor prazo</span></div><strong className="winner-value">{highlights.prazo ?? "—"} <small>{highlights.prazo === 1 ? "dia útil" : "dias úteis"}</small></strong><p className="winner-scope">Fórmula original{deadlineWinners.length > 1 ? " · empate" : ""}</p><div className="winner-choices">{deadlineWinners.map(quote => <div key={quote.id}><strong>{quote.farmacia}</strong><span>{brl(quoteTotal(quote))} com entrega</span><Button variant="pax" size="pax" className="button button-primary" onClick={() => choose(quote)}>Escolher e pagar<ArrowRight size={16} /></Button></div>)}</div>{deadlineWinners[0] && <Button variant="pax" size="pax" className="button button-ghost winner-detail" onClick={() => scrollTo(`offer-${deadlineWinners[0]?.id}`)}>Ver oferta abaixo<ArrowDown size={16} /></Button>}</article>
            <article className="winner-tile winner-substitution"><div className="winner-title"><FlaskConical size={24} /><span>Substituições sugeridas</span></div><strong className="winner-value">{alternatives.length} <small>{alternatives.length === 1 ? "proposta" : "propostas"}</small></strong><p className="winner-scope">Composição diferente · avaliação pendente</p><p className="muted">Original e proposta lado a lado, com dose e explicação por item.</p><Button variant="pax" size="pax" className="button button-secondary" disabled={alternatives.length === 0} onClick={() => scrollTo("substitution-results")}>Ver substituições<ArrowDown size={16} /></Button>{alternatives.length === 0 && <small className="muted">{includeSubstitutions ? "Nenhuma proposta neste cenário." : "Ative propostas com substituição antes de comparar."}</small>}</article>
          </div>
          <p className="comparison-context">Compare também princípios ativos, doses, excipientes, forma e quantidade. Dados declarados iguais não comprovam qualidade ou equivalência clínica.</p>
          <h3 className="offer-group-title">Fórmula original · {unchanged.length} ofertas</h3>
          <div className="offers-grid">{unchanged.map(quote => <OfferCard key={quote.id} quote={quote} menorPreco={highlights.menoresPrecos.includes(quote.id)} menorPrazo={highlights.menoresPrazos.includes(quote.id)} onSelect={reviewed => choose(quote, reviewed)} />)}</div>
          {alternatives.length > 0 && <section id="substitution-results" className="alternative-results"><h3>Propostas com composição diferente · {alternatives.length}</h3><p className="substitution-warning">Não entram nos destaques da fórmula original. A troca de ativo, dose ou excipiente exige avaliação profissional e, quando aplicável, autorização do prescritor. As propostas são de teste, sem recomendação de uso.</p><div className="alternative-grid">{alternatives.map(quote => <OfferCard key={quote.id} quote={quote} onSelect={reviewed => choose(quote, reviewed)} />)}</div></section>}
          {offers.length >= 2 && <OfferQuestions key={offers.map(offer => offer.id).sort().join("|")} offers={offers} />}
        </>}
      </section>}
    </div>
  </>;
}
