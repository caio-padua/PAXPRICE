import { describe, expect, it } from "vitest";
import { anonymousOffers, explanationSchema, offerQuestionSchema, questionContext } from "@/lib/offer-questions";
import { api, demoComposition } from "@/services/api";

async function input() {
  const quotes = await api.quotes.demonstrar({ consentAccepted: true, quantidade: 2, ordenarPor: "preco", incluirSubstituicoes: true });
  const original = quotes.find(quote => !quote.substituicao);
  const alternative = quotes.find(quote => quote.substituicao);
  if (!original || !alternative) throw new Error("Ofertas ausentes");
  return { pergunta: "O que muda na composição?", consentimentoIA: true as const, referencia: demoComposition, ofertas: anonymousOffers([original, alternative]) };
}

describe("Dúvidas sobre ofertas com IA", () => {
  it("exige autorização separada para enviar pergunta e composição", async () => {
    expect(offerQuestionSchema.safeParse({ ...await input(), consentimentoIA: false }).success).toBe(false);
    expect(offerQuestionSchema.safeParse(await input()).success).toBe(true);
  });
  it("envia declarações sem farmácia, ID, prescrição ou arquivo", async () => {
    const data = await input();
    expect(Object.keys(data.ofertas[0] ?? {}).sort()).toEqual(["composicao", "frete", "prazoDias", "preco", "rotulo"]);
    expect(offerQuestionSchema.safeParse({ ...data, arquivo: "receita.pdf" }).success).toBe(false);
  });
  it("fornece a diferença real de excipiente e preço total com frete", async () => {
    const data = offerQuestionSchema.parse(await input());
    const context = questionContext(data);
    expect(context.ofertas[1]?.diferencasDeclaradas).toEqual(["Excipiente: Óleo de girassol → Óleo de arroz (proposta fictícia)"]);
    expect(context.ofertas[1]?.total).toBe(74.5);
    data.ofertas[0] = { ...data.ofertas[1], rotulo: "Oferta 1", preco: 82.4, frete: 7.5, prazoDias: 3, composicao: demoComposition };
    expect(questionContext(data).ofertas[0]?.total).toBe(89.9);
  });
  it("mantém composição ausente como não informada", async () => {
    const data = offerQuestionSchema.parse(await input());
    const first = data.ofertas[0];
    if (!first) throw new Error("Oferta ausente");
    first.composicao = null;
    expect(questionContext(data).ofertas[0]?.diferencasDeclaradas).toEqual(["Composição não informada"]);
  });
  it("recusa contatos e CPF reconhecíveis antes do envio", async () => {
    const data = await input();
    for (const pergunta of ["Meu email é pessoa@example.com", "Meu CPF é 123.456.789-00", "Telefone 11999998888"]) expect(offerQuestionSchema.safeParse({ ...data, pergunta }).success).toBe(false);
  });
  it("exige ao menos um ponto de confirmação com farmacêutico na resposta", () => {
    expect(explanationSchema.safeParse({ resumo: "Resumo", diferencas: [], confirmarComFarmaceutico: [] }).success).toBe(false);
    expect(explanationSchema.safeParse({ resumo: "Resumo", diferencas: [], confirmarComFarmaceutico: ["Confirmar composição e compatibilidade do excipiente."] }).success).toBe(true);
  });
});
describe("Registro da dúvida para a administração", () => {
  it("guarda pergunta, ofertas anônimas e resposta, sem nome de farmácia", async () => {
    const { savedQuestionRow, anonymousOffers } = await import("@/lib/offer-questions");
    const { demoComposition } = await import("@/services/api");
    const quote = { id: "q1", farmacia: "Farmácia Secreta", preco: 60, frete: 10, prazoDias: 2, alvara: "x", parlab: false, composicao: demoComposition };
    const row = savedQuestionRow(
      { pergunta: "O que muda?", consentimentoIA: true, referencia: demoComposition, ofertas: anonymousOffers([quote, { ...quote, id: "q2" }]) },
      { resumo: "Resumo", diferencas: ["d"], confirmarComFarmaceutico: ["c"] },
    );
    expect(row.pergunta).toBe("O que muda?");
    expect(row.ofertas.map(offer => offer.rotulo)).toEqual(["Oferta 1", "Oferta 2"]);
    expect(row.confirmar).toEqual(["c"]);
    expect(JSON.stringify(row)).not.toContain("Farmácia Secreta");
  });
});
