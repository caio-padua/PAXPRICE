import { Button } from "@/components/ui/button";
import { ArrowRight, Clock3, ShieldAlert, BadgeDollarSign, FlaskConical } from "lucide-react";
import { useState } from "react";
import type { Quote } from "@/services/api";
import { quoteTotal, compositionDifferences } from "@/lib/paxprice-rules";
import { demoComposition } from "@/services/api";
import { CompositionDetails } from "./CompositionDetails";
import { brl } from "@/lib/demo";

export function OfferCard({ quote, onSelect, menorPreco = false, menorPrazo = false }: { quote: Quote; onSelect: (reviewed: boolean) => void; menorPreco?: boolean; menorPrazo?: boolean }) {
  const [reviewed, setReviewed] = useState(false);
  const differences = compositionDifferences(demoComposition, quote.composicao);
  return (
    <article className="offer-card">
      <div className="offer-heading"><div><span className="eyebrow">Oferta participante</span><h3>{quote.farmacia}</h3></div><span className="offer-rank">#{quote.id.slice(-2)}</span></div>
      <div className="offer-highlights">{menorPreco && <span className="price-highlight"><BadgeDollarSign size={15} />Menor preço total</span>}{menorPrazo && <span className="deadline-highlight"><Clock3 size={15} />Menor prazo</span>}</div>
      <p className="license-note"><ShieldAlert size={14} />{quote.alvara}</p>
      <div className="offer-price"><small>Preço total</small><strong>{brl(quoteTotal(quote))}</strong></div>
      <dl className="offer-details"><div><dt>Fórmula</dt><dd>{brl(quote.preco)}</dd></div><div><dt>Entrega</dt><dd>{brl(quote.frete)}</dd></div><div><dt>Prazo</dt><dd><Clock3 size={14} />{quote.prazoDias} {quote.prazoDias === 1 ? "dia útil" : "dias úteis"}</dd></div></dl>
      <p className={differences.length ? "substitution-warning" : "composition-match"}><FlaskConical size={15} />{differences.length ? "Composição diferente · revisar" : "Mesmos dados declarados da fórmula"}</p>
      <details className="composition-disclosure"><summary>Ver composição e diferenças</summary><CompositionDetails quote={quote} />{differences.length > 0 && <ul className="difference-list">{differences.map(item => <li key={item}>{item}</li>)}</ul>}</details>
      {quote.substituicao && <label className="checkbox substitution-review"><input type="checkbox" aria-label={`Revisar substituição de ${quote.farmacia}`} checked={reviewed} onChange={event => setReviewed(event.target.checked)} /><span>Li as diferenças. A troca permanece pendente de avaliação profissional.</span></label>}
      <p className="offer-id">ID público: {quote.id}</p>
      <Button variant="pax" size="pax" className="button button-primary button-full" disabled={Boolean(quote.substituicao) && !reviewed} onClick={() => onSelect(reviewed)}>{quote.substituicao ? "Selecionar proposta de teste" : "Escolher esta oferta"}<ArrowRight size={16} /></Button>
    </article>
  );
}
