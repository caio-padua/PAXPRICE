import { beforeEach, describe, expect, it } from "vitest";
import { api, demoComposition, resetDemoServices } from "@/services/api";
import { comparisonHighlights, compositionDifferences } from "@/lib/paxprice-rules";
import { STORAGE_PREFIX } from "@/lib/demo";

beforeEach(() => { window.localStorage.clear(); resetDemoServices(); });
const compare = (include = false) => api.quotes.demonstrar({ consentAccepted: true, quantidade: 4, ordenarPor: "preco", incluirSubstituicoes: include });

describe("Painel de ofertas", () => {
  it("usa as ofertas cadastradas na comparação no lugar dos exemplos", async () => {
    await api.offers.salvar({ farmacia: "Farmácia A", preco: 60, frete: 10, prazoDias: 5 });
    await api.offers.salvar({ farmacia: "Farmácia B", preco: 65, frete: 0, prazoDias: 2 });
    const quotes = await compare();
    expect(quotes.map(quote => quote.farmacia)).toEqual(["Farmácia B", "Farmácia A"]);
    const highlights = comparisonHighlights(quotes);
    expect(highlights.preco).toBe(65);
    expect(highlights.prazo).toBe(2);
  });

  it("mostra todas as ofertas cadastradas, mesmo acima da quantidade pedida", async () => {
    for (let index = 0; index < 6; index += 1) await api.offers.salvar({ farmacia: `Farmácia ${index}`, preco: 50 + index, frete: 0, prazoDias: 3 });
    expect(await compare()).toHaveLength(6);
  });

  it("atualiza a comparação ao editar e volta aos exemplos ao excluir tudo", async () => {
    const saved = await api.offers.salvar({ farmacia: "Farmácia A", preco: 60, frete: 0, prazoDias: 5 });
    await api.offers.salvar({ id: saved.id, farmacia: "Farmácia A", preco: 45, frete: 0, prazoDias: 5 });
    expect((await compare()).map(quote => quote.preco)).toEqual([45]);
    await api.offers.limpar();
    expect(await compare()).toHaveLength(4);
  });

  it("recusa nome vazio, preço zero e prazo menor que 1 dia", async () => {
    await expect(api.offers.salvar({ farmacia: " ", preco: 10, frete: 0, prazoDias: 1 })).rejects.toThrow("nome da farmácia");
    await expect(api.offers.salvar({ farmacia: "Farmácia A", preco: 0, frete: 0, prazoDias: 1 })).rejects.toThrow("preço e frete");
    await expect(api.offers.salvar({ farmacia: "Farmácia A", preco: 10, frete: 0, prazoDias: 0 })).rejects.toThrow("prazo");
  });

  it("mantém oferta com substituição separada e fora do armazenamento do aparelho", async () => {
    await api.offers.salvar({ farmacia: "Farmácia A", preco: 60, frete: 0, prazoDias: 5 });
    await api.offers.salvar({ farmacia: "Farmácia C", preco: 40, frete: 0, prazoDias: 1, substituicoes: [{ indice: 1, nome: "Óleo fictício", dose: "200 mg", motivo: "Explicação de teste" }] });
    expect((await compare()).map(quote => quote.farmacia)).toEqual(["Farmácia A"]);
    const all = await compare(true);
    const changed = all.filter(quote => compositionDifferences(demoComposition, quote.composicao).length > 0);
    expect(changed.map(quote => quote.farmacia)).toEqual(["Farmácia C"]);
    const stored = window.localStorage.getItem(`${STORAGE_PREFIX}offers`) ?? "";
    expect(stored).toContain("Farmácia A");
    expect(stored).not.toContain("Óleo fictício");
    expect(stored).not.toContain("Farmácia C");
  });

  it("conclui o pedido de uma oferta cadastrada com o total cadastrado", async () => {
    const { syntheticDelivery } = await import("@/lib/demo");
    await api.offers.salvar({ farmacia: "Farmácia A", preco: 60, frete: 10, prazoDias: 5 });
    const [quote] = await compare();
    if (!quote) throw new Error("Missing quote");
    api.quotes.selecionar(quote, "receita-rx-9042", 4);
    const order = await api.quotes.finalizar({ quoteId: quote.id, prescriptionId: "receita-rx-9042", quantidade: 4, consentAccepted: true, entrega: syntheticDelivery, pagamento: "pix" });
    expect(order.total).toBe(70);
  });
});
