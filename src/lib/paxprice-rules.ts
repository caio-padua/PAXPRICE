export type QuoteLike = {
  id: string;
  preco: number;
  frete: number;
  prazoDias: number;
};

export function quoteTotal(quote: QuoteLike) {
  return Math.round((quote.preco + quote.frete) * 100) / 100;
}

export function sortQuotes<T extends QuoteLike>(quotes: T[], order: "preco" | "prazo"): T[] {
  return [...quotes].sort((a, b) => {
    const primary = order === "preco"
      ? quoteTotal(a) - quoteTotal(b) || a.prazoDias - b.prazoDias
      : a.prazoDias - b.prazoDias || quoteTotal(a) - quoteTotal(b);
    return primary || a.id.localeCompare(b.id, "pt-BR");
  });
}

export function buildAnonymousQuotePayload(prescription: {
  id: string;
  substancias: { name: string; dose: string }[];
  posologia: string;
  prescritor: { conselho: string; registro: string };
}) {
  return {
    reference: prescription.id,
    substancias: prescription.substancias.map(({ name, dose }) => ({ name, dose })),
    posologia: prescription.posologia,
    prescritor: {
      conselho: prescription.prescritor.conselho,
      registro: prescription.prescritor.registro,
    },
    ordenacao: "menor_preco_total_ou_prazo",
    neutral: true,
  };
}

export function validRxCode(code: string) {
  return code.trim().toUpperCase() === "RX-9042-PAX";
}

export function safeHandoffUrl(origin: string) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.hostname !== "paxprice.com.br") {
    throw new Error("Destino PAXPrice não permitido.");
  }
  url.search = "";
  url.hash = "";
  return url.toString();
}
