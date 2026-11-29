import { beforeEach, describe, expect, it } from "vitest";
import { api, buildAnonymousQuotePayload, quoteTotal, resetDemoServices, sortQuotes } from "@/services/api";
import { DEMO_EMAIL, DEMO_PASSWORD, RX_CODE, STORAGE_PREFIX, SYNTHETIC_PDF, syntheticDelivery } from "@/lib/demo";
import { safeHandoffUrl } from "@/lib/paxprice-rules";

beforeEach(() => { window.localStorage.clear(); resetDemoServices(); });

describe("PAX ID local", () => {
  it("entra com os dados de teste sem persistir senha ou dados clínicos", async () => {
    const session = await api.auth.entrar(DEMO_EMAIL, DEMO_PASSWORD);
    expect(session.profile.email).toBe(DEMO_EMAIL);
    const stored = window.localStorage.getItem(`${STORAGE_PREFIX}session`) ?? "";
    expect(stored).not.toContain(DEMO_PASSWORD);
    expect(session.profile).not.toHaveProperty("cpf");
    expect(session.profile).not.toHaveProperty("cid");
    await api.auth.sair();
    expect(await api.auth.getSession()).toBeNull();
  });

  it("recusa credenciais fora do acesso de teste", async () => {
    await expect(api.auth.entrar("real@exemplo.com", "qualquer")).rejects.toThrow("dados de teste");
  });
});

describe("entrada da receita", () => {
  it("aceita somente RX-9042-PAX", async () => {
    await expect(api.quotes.preparar({ codigo: "RX-0000-PAX" })).rejects.toThrow(RX_CODE);
    const result = await api.quotes.preparar({ codigo: "rx-9042-pax" });
    expect(result.substancias[0]).toEqual({ name: "Colecalciferol (Vitamina D3)", dose: "50.000 UI" });
  });

  it("aceita a amostra byte a byte e mantém o arquivo fora do armazenamento persistente", async () => {
    const file = new File([SYNTHETIC_PDF], "qualquer.pdf", { type: "application/pdf" });
    const result = await api.vault.upload(file);
    expect(result.arquivo?.dataUrl).toContain("data:application/pdf");
    expect(window.localStorage.length).toBe(0);
    expect(await api.vault.list()).toHaveLength(1);
    resetDemoServices();
    expect(await api.vault.list()).toHaveLength(0);
  });

  it("recusa conteúdo diferente mesmo com nome, tipo e tamanho iguais", async () => {
    const changed = SYNTHETIC_PDF.replace("PAXPRICE", "PAXPRICF");
    const file = new File([changed], "paxprice-amostra.pdf", { type: "application/pdf" });
    expect(file.size).toBe(new TextEncoder().encode(SYNTHETIC_PDF).length);
    await expect(api.vault.upload(file)).rejects.toThrow("somente a amostra");
  });
});

describe("comparação neutra", () => {
  it("exige consentimento antes das ofertas", async () => {
    await expect(api.quotes.demonstrar({ consentAccepted: false, quantidade: 4, ordenarPor: "preco" })).rejects.toThrow("Autorize");
  });

  it("ordena por preço total, prazo e ID sem privilégio PARLAB", async () => {
    const quotes = await api.quotes.demonstrar({ consentAccepted: true, quantidade: 4, ordenarPor: "preco" });
    const first = quotes[0];
    if (!first) throw new Error("Missing quote");
    expect(quoteTotal(first)).toBe(79.5);
    expect(quotes[0]?.farmacia).toBe("Norte Fórmulas");
    expect(quotes[0]?.prazoDias).toBe(4);
    expect(quotes.findIndex(item => item.parlab)).toBeGreaterThan(0);
    expect(quotes.find(item => item.parlab)?.preco).toBe(82.4);
  });

  it("ordena por prazo antes do preço", async () => {
    const quotes = await api.quotes.demonstrar({ consentAccepted: true, quantidade: 4, ordenarPor: "prazo" });
    expect(quotes[0]?.farmacia).toBe("Centro Magistral");
    expect(quotes[0]?.prazoDias).toBe(1);
  });

  it("usa ID público como desempate determinístico", () => {
    const offers = [
      { id: "q-b", preco: 10, frete: 2, prazoDias: 3 },
      { id: "q-a", preco: 11, frete: 1, prazoDias: 3 },
    ];
    expect(sortQuotes(offers, "preco").map(item => item.id)).toEqual(["q-a", "q-b"]);
    expect(sortQuotes([...offers].reverse(), "preco").map(item => item.id)).toEqual(["q-a", "q-b"]);
  });

  it.each([0, 1, 9])("permite cenário com %i ofertas", async quantidade => {
    const quotes = await api.quotes.demonstrar({ consentAccepted: true, quantidade, ordenarPor: "preco" });
    expect(quotes).toHaveLength(quantidade);
  });

  it("recusa quantidade negativa ou fracionada", async () => {
    await expect(api.quotes.demonstrar({ consentAccepted: true, quantidade: -1, ordenarPor: "preco" })).rejects.toThrow("inteiro");
    await expect(api.quotes.demonstrar({ consentAccepted: true, quantidade: 1.5, ordenarPor: "preco" })).rejects.toThrow("inteiro");
  });

  it("monta payload sem nome ou CPF", async () => {
    const prescription = await api.quotes.preparar({ codigo: RX_CODE });
    const payload = buildAnonymousQuotePayload({ ...prescription, patientName: "Nome proibido", patientCpf: "000.000.000-00" } as Parameters<typeof buildAnonymousQuotePayload>[0]);
    expect(JSON.stringify(payload)).not.toContain("Nome proibido");
    expect(JSON.stringify(payload)).not.toContain("000.000.000-00");
    expect(payload.neutral).toBe(true);
  });
});

describe("checkout e recibo locais", () => {
  async function select() {
    const prescription = await api.quotes.preparar({ codigo: RX_CODE });
    const quotes = await api.quotes.demonstrar({ consentAccepted: true, quantidade: 4, ordenarPor: "preco" });
    const quote = quotes[0];
    if (!quote) throw new Error("Missing quote");
    api.quotes.selecionar(quote, prescription.id, 4);
    return { prescription, quote };
  }

  it("conclui com oferta, consentimento, endereço de exemplo e pagamento", async () => {
    const { prescription, quote } = await select();
    const order = await api.quotes.finalizar({ quoteId: quote.id, prescriptionId: prescription.id, quantidade: 4, consentAccepted: true, entrega: syntheticDelivery, pagamento: "pix" });
    expect(order.total).toBe(79.5);
    expect(order.status).toBe("pedido_simulado");
    expect((await api.checkout.get(order.id))?.id).toBe(order.id);
    expect(window.localStorage.getItem(`${STORAGE_PREFIX}orders`)).not.toContain(DEMO_PASSWORD);
  });

  it("não conclui sem consentimento", async () => {
    const { prescription, quote } = await select();
    await expect(api.quotes.finalizar({ quoteId: quote.id, prescriptionId: prescription.id, quantidade: 4, consentAccepted: false, entrega: syntheticDelivery, pagamento: "pix" })).rejects.toThrow("obrigatória");
  });

  it("não aceita endereço real ou alterado", async () => {
    const { prescription, quote } = await select();
    await expect(api.quotes.finalizar({ quoteId: quote.id, prescriptionId: prescription.id, quantidade: 4, consentAccepted: true, entrega: { ...syntheticDelivery, destinatario: "Pessoa Real" }, pagamento: "cartao" })).rejects.toThrow("endereço de exemplo");
  });

  it("não conclui sem oferta selecionada", async () => {
    const prescription = await api.quotes.preparar({ codigo: RX_CODE });
    await expect(api.quotes.finalizar({ quoteId: "inexistente", prescriptionId: prescription.id, quantidade: 4, consentAccepted: true, entrega: syntheticDelivery, pagamento: "pix" })).rejects.toThrow("Selecione");
  });
});

describe("B2B e isolamento", () => {
  it("valida lance e mantém participante sem licença verificada", async () => {
    const [opportunity] = await api.pharmacy.oportunidades();
    if (!opportunity) throw new Error("Missing opportunity");
    const bid = await api.pharmacy.enviarLance({ opportunityId: opportunity.id, preco: 75, frete: 4.5, prazoDias: 2 });
    expect(bid.alvara).toContain("não verificada");
    expect(bid.preco + bid.frete).toBe(79.5);
    await expect(api.pharmacy.enviarLance({ opportunityId: opportunity.id, preco: 0, frete: 0, prazoDias: 2 })).rejects.toThrow("válidos");
  });

  it("mantém handoff sem query, token ou dado clínico", () => {
    expect(safeHandoffUrl("https://paxprice.com.br/cotacao?cpf=000#token=1")).toBe("https://paxprice.com.br/cotacao");
    expect(() => safeHandoffUrl("https://paxlab.com.br/cotacao")).toThrow("não permitido");
  });
});


describe("v2.1 direct quotation", () => {
  it("records anonymous quotation purpose, version and timestamp only in memory", async () => {
    const prescription = await api.quotes.preparar({ codigo: "RX-9042-PAX" });
    expect(api.quotes.consentimento()).toBeNull();
    const consent = api.quotes.autorizar(prescription.id, true);
    expect(consent?.finalidade).toBe("cotacao_anonima_demonstrativa");
    expect(consent?.versao).toBe("cotacao-anonima-v1");
    expect(Number.isFinite(Date.parse(consent?.autorizadoEm ?? ""))).toBe(true);
    expect(window.localStorage.length).toBe(0);
    resetDemoServices();
    expect(api.quotes.consentimento()).toBeNull();
  });

  it("clears consent and offer selection when replacing a prescription", async () => {
    const prescription = await api.quotes.preparar({ codigo: "RX-9042-PAX" });
    api.quotes.autorizar(prescription.id, true);
    const [quote] = await api.quotes.demonstrar({ consentAccepted: true, quantidade: 1, ordenarPor: "preco" });
    if (!quote) throw new Error("Missing quote");
    api.quotes.selecionar(quote, prescription.id, 1);
    await api.quotes.preparar({ file: new File([SYNTHETIC_PDF], "sample.pdf", { type: "application/pdf" }) });
    expect(api.quotes.consentimento()).toBeNull();
    expect(api.quotes.selecionada()).toBeNull();
  });

  it("provides the same free PDF before consent without requiring an account or vault", async () => {
    await api.quotes.preparar({ codigo: "RX-9042-PAX" });
    const file = await api.quotes.baixarPdfLivre();
    expect(decodeURIComponent(file.dataUrl.split(",")[1] ?? "")).toBe(SYNTHETIC_PDF);
    expect(await api.auth.getSession()).toBeNull();
    expect(await api.vault.list()).toEqual([]);
    expect(api.quotes.consentimento()).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("preserves the original uploaded sample in the free download", async () => {
    await api.quotes.preparar({ file: new File([SYNTHETIC_PDF], "sample.pdf", { type: "application/pdf" }) });
    const file = await api.quotes.baixarPdfLivre();
    expect(atob(file.dataUrl.split(",")[1] ?? "")).toBe(SYNTHETIC_PDF);
    expect(file.filename).toBe("paxprice-amostra.pdf");
  });
});
