import type { Quote } from "@/services/api";
import { demoComposition } from "@/services/api";
import { compositionDifferences, compositionRows } from "@/lib/paxprice-rules";

export function CompositionDetails({ quote }: { quote: Quote }) {
  if (!quote.composicao) return <p className="muted">Composição não informada.</p>;
  const different = compositionDifferences(demoComposition, quote.composicao).length > 0;
  const proposals = quote.substituicoes ?? (quote.substituicao ? [quote.substituicao] : []);
  if (different) return <div className="composition-comparison">
    <div className="composition-column-head"><span>Fórmula original</span><span>Proposta da farmácia</span></div>
    {compositionRows(demoComposition, quote.composicao).sort((a, b) => Number(b.changed) - Number(a.changed)).map(row => <div className={`composition-item${row.changed ? " composition-item-changed" : ""}`} key={row.index}>
      <div className="composition-item-pair"><div><small>{row.original?.tipo === "ativo" ? "Princípio ativo" : "Excipiente"} · original</small><strong>{row.original?.nome ?? "Não consta"}</strong><span>Dose: {row.original?.dose ?? "Não informada"}</span></div><div><small>{row.changed ? "Substituição sugerida" : "Mantido na proposta"}</small><strong>{row.replacement?.nome ?? "Não informado"}</strong><span>Dose: {row.replacement?.dose ?? "Não informada"}</span></div></div>
      {row.changed && <div className="pharmacist-explanation"><strong>Explicação da farmácia · item {row.index + 1}</strong><p>{proposals.find(proposal => proposal.indice === row.index)?.motivo ?? "Explicação não informada. Confirme com o farmacêutico."}</p></div>}
    </div>)}
    <div className="composition-item-pair composition-format"><div><small>Forma / quantidade original</small><strong>{demoComposition.forma} · {demoComposition.quantidade} unidades</strong></div><div><small>Forma / quantidade proposta</small><strong>{quote.composicao.forma} · {quote.composicao.quantidade} unidades</strong></div></div>
    <p className="substitution-warning">Sugestão da farmácia, não autorização de uso. Avaliação profissional e autorização do prescritor, quando aplicável, continuam necessárias.</p>
  </div>;
  return <div className="composition-details">
    <dl>{quote.composicao.ingredientes.map((item, index) => <div key={`${index}-${item.nome}`}><dt>{item.tipo === "ativo" ? "Princípio ativo" : "Excipiente"}</dt><dd>{item.nome}<strong>{item.dose}</strong></dd></div>)}<div><dt>Forma / quantidade</dt><dd>{quote.composicao.forma} · {quote.composicao.quantidade} unidades</dd></div></dl>
    {quote.substituicao && <p className="substitution-warning">{quote.substituicao.motivo}<br />Proposta pendente de avaliação profissional; não comprova equivalência nem autoriza troca.</p>}
  </div>;
}