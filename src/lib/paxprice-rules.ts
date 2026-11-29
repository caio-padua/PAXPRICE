export type QuoteLike = {
  id: string;
  preco: number;
  frete: number;
  prazoDias: number;
};

export type FormulaComposition = {
  ingredientes: { nome: string; dose: string; tipo: "ativo" | "excipiente" }[];
  forma: string;
  quantidade: number;
};

export function compositionDifferences(reference: FormulaComposition, proposed: FormulaComposition | undefined): string[] {
  if (!proposed) return ["Composição não informada"];
  const changes: string[] = [];
  reference.ingredientes.forEach((item, index) => {
    const next = proposed.ingredientes[index];
    if (!next) { changes.push(`${item.nome}: não informado`); return; }
    if (item.nome !== next.nome || item.tipo !== next.tipo) changes.push(`${item.tipo === "ativo" ? "Princípio ativo" : "Excipiente"}: ${item.nome} → ${next.nome}`);
    if (item.dose !== next.dose) changes.push(`Dose de ${next.nome}: ${item.dose} → ${next.dose}`);
  });
  proposed.ingredientes.slice(reference.ingredientes.length).forEach(item => changes.push(`Adição: ${item.nome} · ${item.dose}`));
  if (reference.forma !== proposed.forma) changes.push(`Forma: ${reference.forma} → ${proposed.forma}`);
  if (reference.quantidade !== proposed.quantidade) changes.push(`Quantidade: ${reference.quantidade} → ${proposed.quantidade}`);
  return changes;
}

export function comparisonHighlights<T extends QuoteLike>(quotes: T[]) {
  if (quotes.length === 0) return { preco: null, prazo: null, menoresPrecos: [] as string[], menoresPrazos: [] as string[] };
  const preco = quotes.reduce((min, quote) => Math.min(min, quoteTotal(quote)), Infinity);
  const prazo = quotes.reduce((min, quote) => Math.min(min, quote.prazoDias), Infinity);
  return { preco, prazo, menoresPrecos: quotes.filter(quote => quoteTotal(quote) === preco).map(quote => quote.id), menoresPrazos: quotes.filter(quote => quote.prazoDias === prazo).map(quote => quote.id) };
}

export function compositionRows(reference: FormulaComposition, proposed: FormulaComposition) {
  const count = Math.max(reference.ingredientes.length, proposed.ingredientes.length);
  return Array.from({ length: count }, (_, index) => {
    const original = reference.ingredientes[index];
    const replacement = proposed.ingredientes[index];
    return { index, original, replacement, changed: original?.nome !== replacement?.nome || original?.dose !== replacement?.dose || original?.tipo !== replacement?.tipo };
  });
}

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
