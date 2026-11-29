import type { Prescription } from "@/services/api";

export function PrescriptionSummary({ prescription }: { prescription: Prescription }) {
  return (
    <div className="prescription-summary">
      <span className="eyebrow">Fórmula para comparar</span>
      <h3>{prescription.titulo}</h3>
      <ul className="ingredient-list">
        {prescription.substancias.map(item => <li key={item.name}><span>{item.name}</span><span>{item.dose}</span></li>)}
      </ul>
      <p className="muted"><strong>Posologia:</strong> {prescription.posologia}</p>
      <p className="muted"><strong>Prescrição:</strong> {prescription.prescritor.conselho} {prescription.prescritor.registro}</p>
    </div>
  );
}
