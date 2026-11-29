export const RX_CODE = "RX-9042-PAX";
export const CONSENT_VERSION = "cotacao-anonima-v1";
export const STORAGE_PREFIX = "paxprice.synthetic.v1.";
export const DEMO_EMAIL = "cliente@paxprice.local";
export const DEMO_PASSWORD = "teste123";

export const SYNTHETIC_PDF = "%PDF-1.4\n% PAXPRICE SYNTHETIC FILE ONLY\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 0 >>\nstream\n\nendstream\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF";

export const syntheticDelivery = {
  destinatario: "Cliente Exemplo",
  cep: "01310-100",
  endereco: "Avenida Exemplo",
  numero: "100",
  cidade_uf: "São Paulo / SP",
};

export function brl(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function downloadSyntheticFile() {
  const url = URL.createObjectURL(new Blob([SYNTHETIC_PDF], { type: "application/pdf" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "paxprice-amostra.pdf";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPrescriptionFile(dataUrl: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
