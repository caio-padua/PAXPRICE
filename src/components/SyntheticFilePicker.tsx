import { Button } from "@/components/ui/button";
import { useRef } from "react";
import { Download, FileUp } from "lucide-react";
import { downloadSyntheticFile } from "@/lib/demo";

export function SyntheticFilePicker({ busy, onSelect }: { busy: boolean; onSelect: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="file-picker">
      <div><FileUp aria-hidden="true" /><div><strong>Usar uma receita em PDF</strong><p>A prévia aceita apenas a amostra fornecida abaixo.</p></div></div>
      <div className="button-row">
        <Button variant="pax" size="pax" type="button" className="button button-secondary" onClick={downloadSyntheticFile}><Download size={16} />Baixar amostra</Button>
        <Button variant="pax" size="pax" type="button" className="button button-primary" disabled={busy} onClick={() => inputRef.current?.click()}>Selecionar amostra</Button>
      </div>
      <input ref={inputRef} className="sr-only" aria-label="Selecionar amostra de receita" type="file" accept="application/pdf" onChange={event => {
        const file = event.target.files?.[0];
        if (file) onSelect(file);
        event.target.value = "";
      }} />
    </div>
  );
}
