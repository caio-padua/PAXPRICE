export const RX_CODE = "RX-9042-PAX";
export const CONSENT_VERSION = "cotacao-anonima-v1";
export const STORAGE_PREFIX = "paxprice.synthetic.v1.";
export const DEMO_EMAIL = "cliente@paxprice.local";
export const DEMO_PASSWORD = "teste123";

export const SYNTHETIC_PDF = "%PDF-1.4\n% PAXPRICE SYNTHETIC FILE ONLY\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 504 >>\nstream\nBT\n/F1 18 Tf\n50 780 Td\n24 TL\n(PAX PRICE - AMOSTRA SINTETICA) Tj\nT*\n/F1 11 Tf\n(Documento demonstrativo - sem validade clinica) Tj\nT*\n(Codigo: RX-9042-PAX) Tj\nT*\n(FORMULA DE EXEMPLO) Tj\nT*\n(Colecalciferol (Vitamina D3) ........ 50.000 UI) Tj\nT*\n(Oleo de girassol .................... 250 mg) Tj\nT*\n(Posologia de exemplo: 1 capsula por semana.) Tj\nT*\n(Prescritor ficticio: CRM SP 000000) Tj\nT*\n(Nao utilizar para tratamento ou dispensacao.) Tj\nT*\n(Nenhum dado pessoal real. Nenhum envio ou cobranca.) Tj\nET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000040 00000 n \n0000000089 00000 n \n0000000146 00000 n \n0000000272 00000 n \n0000000826 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n896\n%%EOF\n";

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
