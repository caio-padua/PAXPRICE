import { beforeEach, describe, expect, it } from "vitest";
import { api, demoComposition, resetDemoServices } from "@/services/api";
import { comparisonHighlights, compositionDifferences, compositionRows } from "@/lib/paxprice-rules";
import { syntheticDelivery } from "@/lib/demo";

beforeEach(() => { resetDemoServices(); window.localStorage.clear(); });
const offers = (include = false) => api.quotes.demonstrar({ consentAccepted: true, quantidade: 4, ordenarPor: "preco", incluirSubstituicoes: include });

describe("Comparação de ofertas", () => {
  it("destaca todos os menores preços totais empatados e o menor prazo", async () => {
    const result = comparisonHighlights(await offers());
    expect(result.preco).toBe(79.5);
    expect(result.menoresPrecos).toEqual(["q-norte-00000003", "q-vita-00000000"]);
    expect(result.prazo).toBe(1);
    expect(result.menoresPrazos).toEqual(["q-centro-00000002"]);
  });
  it("inclui frete no destaque de preço", () => {
    expect(comparisonHighlights([{ id: "a", preco: 70, frete: 20, prazoDias: 1 }, { id: "b", preco: 80, frete: 0, prazoDias: 2 }]).menoresPrecos).toEqual(["b"]);
  });
  it("não inclui propostas substitutas por padrão", async () => {
    expect((await offers()).some(quote => quote.substituicao)).toBe(false);
  });
  it("separa a alternativa de R$ 74,50 dos destaques da fórmula original", async () => {
    const quotes = await offers(true);
    expect(quotes).toHaveLength(5);
    expect(quotes.find(quote => quote.substituicao)?.preco).toBe(74.5);
    const originals = quotes.filter(quote => compositionDifferences(demoComposition, quote.composicao).length === 0);
    expect(comparisonHighlights(originals).preco).toBe(79.5);
  });
  it("identifica mudança de princípio ativo sem presumir equivalência", () => {
    const changed = structuredClone(demoComposition);
    changed.ingredientes[0] = { nome: "Ativo fictício diferente", dose: "50.000 UI", tipo: "ativo" };
    expect(compositionDifferences(demoComposition, changed)).toEqual(["Princípio ativo: Colecalciferol (Vitamina D3) → Ativo fictício diferente"]);
  });
  it("identifica dose, excipiente, forma e quantidade diferentes", () => {
    const changed = structuredClone(demoComposition);
    changed.ingredientes[1] = { nome: "Excipiente fictício", dose: "200 mg", tipo: "excipiente" };
    changed.forma = "Solução"; changed.quantidade = 8;
    expect(compositionDifferences(demoComposition, changed)).toEqual(["Excipiente: Óleo de girassol → Excipiente fictício", "Dose de Excipiente fictício: 250 mg → 200 mg", "Forma: Cápsula → Solução", "Quantidade: 4 → 8"]);
  });
  it("não trata composição ausente como igual", () => {
    expect(compositionDifferences(demoComposition, undefined)).toEqual(["Composição não informada"]);
  });
  it("exige revisão explícita antes da seleção de substituição", async () => {
    const quote = (await offers(true)).find(item => item.substituicao);
    if (!quote) throw new Error("Missing alternative");
    expect(() => api.quotes.selecionar(quote, "receita-rx-9042", 4)).toThrow("Revise");
    api.quotes.selecionar(quote, "receita-rx-9042", 4, true);
    expect(api.quotes.selecionada()?.quote.id).toBe(quote.id);
  });
  it("lê a alternativa no pedido sem persistir composição ou motivo clínico", async () => {
    const quote = (await offers(true)).find(item => item.substituicao);
    if (!quote) throw new Error("Missing alternative");
    api.quotes.selecionar(quote, "receita-rx-9042", 4, true);
    const order = await api.quotes.finalizar({ quoteId: quote.id, prescriptionId: "receita-rx-9042", quantidade: 4, consentAccepted: true, entrega: syntheticDelivery, pagamento: "pix" });
    expect((await api.checkout.get(order.id))?.quote.composicao?.ingredientes[1]?.nome).toBe("Óleo de arroz (proposta fictícia)");
    const stored = window.localStorage.getItem("paxprice.synthetic.v1.orders") ?? "";
    expect(stored).not.toContain("Óleo de arroz");
    expect(stored).not.toContain("50.000 UI");
    resetDemoServices();
    expect((await api.checkout.get(order.id))?.revisaoPendente).toBe(true);
    expect((await api.checkout.get(order.id))?.quote.composicao).toBeUndefined();
  });
  it("registra substituto, dose e motivo no lance somente em memória", async () => {
    const bid = await api.pharmacy.enviarLance({ opportunityId: "oportunidade-001", preco: 75, frete: 0, prazoDias: 2, substituicao: { indice: 1, nome: "Excipiente fictício", dose: "250 mg", motivo: "Disponibilidade demonstrativa" } });
    expect(bid.composicao?.ingredientes[1]?.nome).toBe("Excipiente fictício");
    expect(bid.substituicao?.motivo).toBe("Disponibilidade demonstrativa");
    expect(window.localStorage.length).toBe(0);
  });
  it("recusa substituição sem dose ou motivo", async () => {
    await expect(api.pharmacy.enviarLance({ opportunityId: "oportunidade-001", preco: 75, frete: 0, prazoDias: 2, substituicao: { indice: 1, nome: "Excipiente fictício", dose: "", motivo: "" } })).rejects.toThrow("dose e motivo");
  });
  it("discrimina mais de um item com substância e dose originais e propostas", () => {
    const changed = structuredClone(demoComposition);
    changed.ingredientes[0] = { nome: "Ativo fictício", dose: "10 UI", tipo: "ativo" };
    changed.ingredientes[1] = { nome: "Óleo fictício", dose: "200 mg", tipo: "excipiente" };
    const rows = compositionRows(demoComposition, changed);
    expect(rows.filter(row => row.changed)).toHaveLength(2);
    expect(rows[0]?.original?.dose).toBe("50.000 UI");
    expect(rows[0]?.replacement?.dose).toBe("10 UI");
    expect(rows[1]?.original?.nome).toBe("Óleo de girassol");
    expect(rows[1]?.replacement?.nome).toBe("Óleo fictício");
  });
  it("leva vários itens e explicações do lance à comparação e ao pedido sem persistir", async () => {
    const substituicoes = [{ indice: 0, nome: "Ativo fictício", dose: "10 UI", motivo: "Explicação do primeiro item" }, { indice: 1, nome: "Óleo fictício", dose: "200 mg", motivo: "Explicação do segundo item" }];
    const bid = await api.pharmacy.enviarLance({ opportunityId: "oportunidade-001", preco: 70, frete: 5, prazoDias: 2, substituicoes });
    expect(bid.substituicoes).toEqual(substituicoes);
    expect((await offers(false)).some(quote => quote.id === bid.id)).toBe(false);
    expect((await offers(true)).find(quote => quote.id === bid.id)?.substituicoes).toEqual(substituicoes);
    expect(() => api.quotes.selecionar(bid, "receita-rx-9042", 4)).toThrow("Revise");
    api.quotes.selecionar(bid, "receita-rx-9042", 4, true);
    const order = await api.quotes.finalizar({ quoteId: bid.id, prescriptionId: "receita-rx-9042", quantidade: 4, consentAccepted: true, entrega: syntheticDelivery, pagamento: "pix" });
    expect((await api.checkout.get(order.id))?.quote.substituicoes).toEqual(substituicoes);
    expect(order.revisaoPendente).toBe(true);
    const stored = window.localStorage.getItem("paxprice.synthetic.v1.orders") ?? "";
    expect(stored).not.toContain("substituicoes");
    expect(stored).not.toContain("Explicação do segundo item");
  });
  it("recusa duas sugestões para o mesmo item original", async () => {
    await expect(api.pharmacy.enviarLance({ opportunityId: "oportunidade-001", preco: 75, frete: 0, prazoDias: 2, substituicoes: [{ indice: 1, nome: "Óleo A", dose: "200 mg", motivo: "Motivo A" }, { indice: 1, nome: "Óleo B", dose: "250 mg", motivo: "Motivo B" }] })).rejects.toThrow("Cada item original");
  });
  it("exige revisão de composição diferente mesmo sem marcador de substituição", async () => {
    const quote = (await offers(true)).find(item => item.substituicao);
    if (!quote) throw new Error("Alternativa ausente");
    const { substituicao: _proposal, ...withoutMarker } = quote;
    expect(() => api.quotes.selecionar(withoutMarker, "receita-rx-9042", 4)).toThrow("Revise");
  });
});