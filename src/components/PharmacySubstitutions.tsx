import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoComposition, type SubstitutionProposal } from "@/services/api";

export function PharmacySubstitutions({ items, onChange }: { items: SubstitutionProposal[]; onChange: (items: SubstitutionProposal[]) => void }) {
  function update(index: number, values: Partial<SubstitutionProposal>) {
    onChange(items.map((item, position) => position === index ? { ...item, ...values } : item));
  }
  return <div className="substitution-fields">
    {items.map((item, index) => {
      const original = demoComposition.ingredientes[item.indice];
      return <fieldset className="pharmacy-substitution" key={index}>
        <legend>Substituição {index + 1}</legend>
        <div className="substitution-edit-header"><label className="field">Item original<select className="select" aria-label={`Item original ${index + 1}`} value={item.indice} onChange={event => update(index, { indice: Number(event.target.value) })}>{demoComposition.ingredientes.map((ingredient, position) => <option key={position} value={position} disabled={items.some((other, otherIndex) => otherIndex !== index && other.indice === position)}>{ingredient.tipo === "ativo" ? "Ativo" : "Excipiente"} · {ingredient.nome}</option>)}</select></label><Button variant="pax" size="pax" className="button button-secondary" aria-label={`Remover substituição ${index + 1}`} title="Remover substituição" disabled={items.length <= 1} onClick={() => onChange(items.filter((_, position) => position !== index))}><Trash2 size={16} /></Button></div>
        <div className="substitution-edit-pair"><div><span className="eyebrow">Original</span><label className="field">Substância<input className="input" readOnly value={original?.nome ?? ""} /></label><label className="field">Dose original<input className="input" readOnly value={original?.dose ?? ""} /></label></div><div><span className="eyebrow">Sugestão da farmácia</span><label className="field">Substituto · exemplo fictício<input className="input" aria-label={`Substituto ${index + 1}`} value={item.nome} onChange={event => update(index, { nome: event.target.value })} /></label><label className="field">Dose proposta<input className="input" aria-label={`Dose proposta ${index + 1}`} value={item.dose} onChange={event => update(index, { dose: event.target.value })} /></label></div></div>
        <label className="field">Explicação do farmacêutico para este item<textarea className="textarea" aria-label={`Explicação do farmacêutico ${index + 1}`} value={item.motivo} onChange={event => update(index, { motivo: event.target.value })} /></label>
      </fieldset>;
    })}
    <Button variant="pax" size="pax" className="button button-secondary" disabled={items.length >= demoComposition.ingredientes.length} onClick={() => { const indice = demoComposition.ingredientes.findIndex((_, index) => !items.some(item => item.indice === index)); if (indice < 0) return; onChange([...items, { indice, nome: "", dose: "", motivo: "" }]); }}><Plus size={16} />Adicionar outro item</Button>
    <p className="substitution-warning">Preencha dose e explicação para cada sugestão. A proposta não comprova equivalência nem autoriza uso ou troca.</p>
  </div>;
}