import { Button } from "@/components/ui/button";
import { ArrowRight, Clock3, ShieldAlert } from "lucide-react";
import type { Quote } from "@/services/api";
import { quoteTotal } from "@/lib/paxprice-rules";
import { brl } from "@/lib/demo";

export function OfferCard({ quote, onSelect }: { quote: Quote; onSelect: () => void }) {
  return (
    <article className="offer-card">
      <div className="offer-heading"><div><span className="eyebrow">Oferta participante</span><h3>{quote.farmacia}</h3></div><span className="offer-rank">#{quote.id.slice(-2)}</span></div>
      <p className="license-note"><ShieldAlert size={14} />{quote.alvara}</p>
      <div className="offer-price"><small>Preço total</small><strong>{brl(quoteTotal(quote))}</strong></div>
      <dl className="offer-details"><div><dt>Fórmula</dt><dd>{brl(quote.preco)}</dd></div><div><dt>Entrega</dt><dd>{brl(quote.frete)}</dd></div><div><dt>Prazo</dt><dd><Clock3 size={14} />{quote.prazoDias} {quote.prazoDias === 1 ? "dia útil" : "dias úteis"}</dd></div></dl>
      <p className="offer-id">ID público: {quote.id}</p>
      <Button variant="pax" size="pax" className="button button-primary button-full" onClick={onSelect}>Escolher esta oferta<ArrowRight size={16} /></Button>
    </article>
  );
}
