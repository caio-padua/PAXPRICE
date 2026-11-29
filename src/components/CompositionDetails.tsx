import type { Quote } from "@/services/api";

export function CompositionDetails({ quote }: { quote: Quote }) {
  if (!quote.composicao) return <p className="muted">Composição não informada.</p>;
  return <div className="composition-details">
    <dl>{quote.composicao.ingredientes.map((item, index) => <div key={`${index}-${item.nome}`}><dt>{item.tipo === "ativo" ? "Princípio ativo" : "Excipiente"}</dt><dd>{item.nome}<strong>{item.dose}</strong></dd></div>)}<div><dt>Forma / quantidade</dt><dd>{quote.composicao.forma} · {quote.composicao.quantidade} unidades</dd></div></dl>
    {quote.substituicao && <p className="substitution-warning">{quote.substituicao.motivo}<br />Proposta pendente de avaliação profissional; não comprova equivalência nem autoriza troca.</p>}
  </div>;
}