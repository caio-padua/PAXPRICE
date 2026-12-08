import {
  CONSENT_VERSION,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  RX_CODE,
  STORAGE_PREFIX,
  SYNTHETIC_PDF,
  syntheticDelivery,
} from "@/lib/demo";
import { buildAnonymousQuotePayload, compositionDifferences, quoteTotal, sortQuotes, type FormulaComposition } from "@/lib/paxprice-rules";

export const demoComposition: FormulaComposition = {
  ingredientes: [{ nome: "Colecalciferol (Vitamina D3)", dose: "50.000 UI", tipo: "ativo" }, { nome: "Óleo de girassol", dose: "250 mg", tipo: "excipiente" }],
  forma: "Cápsula", quantidade: 4,
};
export type SubstitutionProposal = { indice: number; nome: string; dose: string; motivo: string };

export type CommercialProfile = {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cidade_uf: string;
};

export type LocalSession = { profile: CommercialProfile; issuedAt: string };

export interface AuthService {
  getSession(): Promise<LocalSession | null>;
  entrar(email: string, senha: string): Promise<LocalSession>;
  cadastrar(): Promise<LocalSession>;
  recuperar(email: string): Promise<{ mensagem: string }>;
  sair(): Promise<void>;
}

export type Prescription = {
  id: string;
  origem: "codigo" | "upload";
  titulo: string;
  codigo?: string;
  substancias: { name: string; dose: string }[];
  posologia: string;
  prescritor: { nome: string; conselho: string; registro: string };
  arquivo?: { nome: string; tipo: string; dataUrl: string };
  criadoEm: string;
};

export type ConsentRecord = {
  prescriptionId: string;
  versao: string;
  finalidade: "cotacao_anonima_demonstrativa";
  autorizadoEm: string;
};

export interface VaultService {
  list(): Promise<Prescription[]>;
  get(id: string): Promise<Prescription | null>;
  resgatar(codigo: string): Promise<Prescription>;
  upload(file: File): Promise<Prescription>;
  registrarConsentimento(prescriptionId: string, versao: string): Promise<ConsentRecord>;
  consentimento(prescriptionId: string): Promise<ConsentRecord | null>;
  baixarOriginal(id: string): Promise<{ dataUrl: string; filename: string }>;
  remover(id: string): Promise<void>;
}

export type Quote = {
  id: string;
  farmacia: string;
  preco: number;
  frete: number;
  prazoDias: number;
  alvara: string;
  parlab: boolean;
  composicao?: FormulaComposition;
  substituicao?: SubstitutionProposal;
  substituicoes?: SubstitutionProposal[];
};

export type DeliveryInput = {
  destinatario: string;
  cep: string;
  endereco: string;
  numero: string;
  cidade_uf: string;
};

export type LocalOrder = {
  id: string;
  criadoEm: string;
  quote: Quote;
  prescriptionId: string;
  entrega: DeliveryInput;
  pagamento: "pix" | "cartao";
  total: number;
  status: "pedido_simulado";
  revisaoPendente?: boolean;
};

export interface QuoteAdapterService {
  preparar(input: { codigo: string } | { file: File }): Promise<Prescription>;
  usar(prescription: Prescription): void;
  preparada(): Prescription | null;
  autorizar(prescriptionId: string, accepted: boolean): ConsentRecord | null;
  consentimento(): ConsentRecord | null;
  baixarPdfLivre(): Promise<{ dataUrl: string; filename: string }>;
  listar(receitaId: string, ordenarPor: "preco" | "prazo", quantidade?: number): Promise<Quote[]>;
  demonstrar(input: {
    consentAccepted: boolean;
    quantidade: number;
    ordenarPor: "preco" | "prazo";
    incluirSubstituicoes?: boolean;
  }): Promise<Quote[]>;
  selecionar(quote: Quote, prescriptionId: string, quantidade: number, revisouSubstituicao?: boolean): void;
  selecionada(): { quote: Quote; prescriptionId: string; quantidade: number } | null;
  finalizar(input: {
    quoteId: string;
    prescriptionId: string;
    quantidade: number;
    consentAccepted: boolean;
    entrega: DeliveryInput;
    pagamento: "pix" | "cartao";
  }): Promise<LocalOrder>;
}

export interface CheckoutService {
  get(id: string): Promise<LocalOrder | null>;
  list(): Promise<LocalOrder[]>;
}

export type PharmacyBid = { opportunityId: string; preco: number; frete: number; prazoDias: number; substituicao?: SubstitutionProposal; substituicoes?: SubstitutionProposal[] };
export interface PharmacyB2BService {
  oportunidades(): Promise<Prescription[]>;
  enviarLance(input: PharmacyBid): Promise<Quote>;
}

export type RegisteredOfferInput = { id?: string; farmacia: string; preco: number; frete: number; prazoDias: number; substituicoes?: SubstitutionProposal[] };
export interface OfferCatalogService {
  listar(): Promise<Quote[]>;
  salvar(input: RegisteredOfferInput): Promise<Quote>;
  remover(id: string): Promise<void>;
  limpar(): Promise<void>;
}

const CHANGE_EVENT = "paxprice:local-change";
const demoProfile: CommercialProfile = {
  id: "paxprice-demo",
  nome: "Cliente Exemplo",
  email: DEMO_EMAIL,
  telefone: "(11) 99999-0000",
  cidade_uf: "São Paulo / SP",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") throw new Error("Armazenamento disponível apenas no navegador.");
  window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
}

function remove(key: string): void {
  window.localStorage.removeItem(STORAGE_PREFIX + key);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
}

function id(prefix: string): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
  return `${prefix}-${random}`;
}

const localAuth: AuthService = {
  async getSession() {
    const session = read<LocalSession | null>("session", null);
    return session ? { profile: { ...demoProfile }, issuedAt: session.issuedAt } : null;
  },
  async entrar(email, senha) {
    if (email.trim().toLowerCase() !== DEMO_EMAIL || senha !== DEMO_PASSWORD) {
      throw new Error("Use os dados de teste exibidos nesta tela.");
    }
    const session = { profile: { ...demoProfile }, issuedAt: new Date().toISOString() };
    write("session", session);
    return session;
  },
  async cadastrar() {
    const session = { profile: { ...demoProfile }, issuedAt: new Date().toISOString() };
    write("profile", demoProfile);
    write("session", session);
    return session;
  },
  async recuperar(email) {
    if (email.trim().toLowerCase() !== DEMO_EMAIL) throw new Error("Use o e-mail de teste exibido.");
    return { mensagem: "Fluxo concluído nesta prévia. Nenhum e-mail foi enviado." };
  },
  async sair() { remove("session"); },
};

const demoPrescription: Prescription = {
  id: "receita-rx-9042",
  origem: "codigo",
  titulo: "Fórmula magistral · Vitamina D3",
  codigo: RX_CODE,
  substancias: [
    { name: "Colecalciferol (Vitamina D3)", dose: "50.000 UI" },
    { name: "Óleo de girassol", dose: "250 mg" },
  ],
  posologia: "1 cápsula por semana, conforme o documento de exemplo.",
  prescritor: { nome: "Prescritor Exemplo", conselho: "CRM", registro: "SP 000000" },
  criadoEm: "2026-11-29T00:00:00.000Z",
};

let memoryPrescriptions: Prescription[] = [];
let memoryConsents: ConsentRecord[] = [];
let selectedQuote: { quote: Quote; prescriptionId: string; quantidade: number } | null = null;
let preparedPrescription: Prescription | null = null;
let preparedConsent: ConsentRecord | null = null;
let memoryBids: Quote[] = [];
let memoryOrders: LocalOrder[] = [];
let memoryCatalog: Quote[] = [];
type StoredOffer = { id: string; farmacia: string; preco: number; frete: number; prazoDias: number };
const UNVERIFIED_LICENSE = "Licença não verificada · participante de exemplo";

function validateCommercialTerms(input: { preco: number; frete: number; prazoDias: number }) {
  if (!Number.isFinite(input.preco) || input.preco <= 0 || !Number.isFinite(input.frete) || input.frete < 0) {
    throw new Error("Informe preço e frete válidos.");
  }
  if (!Number.isSafeInteger(input.prazoDias) || input.prazoDias < 1) throw new Error("Informe um prazo inteiro de ao menos 1 dia.");
}

function composeWithSubstitutions(replacements: SubstitutionProposal[]): FormulaComposition {
  const composicao = structuredClone(demoComposition);
  const usedIndices = new Set<number>();
  for (const replacement of replacements) {
    const original = composicao.ingredientes[replacement.indice];
    if (!Number.isSafeInteger(replacement.indice) || !original || !replacement.nome.trim() || !replacement.dose.trim() || !replacement.motivo.trim()) throw new Error("Informe substância, dose e motivo da substituição.");
    if (usedIndices.has(replacement.indice)) throw new Error("Cada item original só pode receber uma substituição na mesma proposta.");
    usedIndices.add(replacement.indice);
    composicao.ingredientes[replacement.indice] = { nome: replacement.nome.trim(), dose: replacement.dose.trim(), tipo: original.tipo };
  }
  return composicao;
}

/** Ofertas cadastradas no painel: termos comerciais ficam neste aparelho; propostas com substituição ficam só em memória. */
function registeredOffers(): Quote[] {
  const stored = read<StoredOffer[]>("offers", []).map(offer => ({ ...offer, alvara: UNVERIFIED_LICENSE, parlab: false, composicao: structuredClone(demoComposition) }));
  return [...structuredClone(memoryCatalog), ...stored];
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a amostra."));
    reader.readAsDataURL(file);
  });
}

async function validateSyntheticFile(file: File): Promise<string> {
  const expected = new TextEncoder().encode(SYNTHETIC_PDF);
  const invalid = "Selecione somente a amostra PAXPrice fornecida nesta página.";
  if (file.type !== "application/pdf" || file.size !== expected.length) throw new Error(invalid);
  const bytes = await new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (!(reader.result instanceof ArrayBuffer)) { reject(new Error(invalid)); return; }
      resolve(new Uint8Array(reader.result));
    };
    reader.onerror = () => reject(new Error(invalid));
    reader.readAsArrayBuffer(file);
  });
  if (!bytes.every((value, index) => value === expected[index])) throw new Error(invalid);
  return fileToDataUrl(file);
}

async function prescriptionFromCode(code: string): Promise<Prescription> {
  if (code.trim().toUpperCase() !== RX_CODE) throw new Error(`Código não localizado. Use ${RX_CODE}.`);
  return { ...demoPrescription, criadoEm: new Date().toISOString() };
}

async function prescriptionFromFile(file: File): Promise<Prescription> {
  const dataUrl = await validateSyntheticFile(file);
  return {
    ...demoPrescription,
    id: id("receita"),
    origem: "upload",
    titulo: "Fórmula enviada · amostra PAXPrice",
    arquivo: { nome: "paxprice-amostra.pdf", tipo: "application/pdf", dataUrl },
    criadoEm: new Date().toISOString(),
  };
}

const localVault: VaultService = {
  async list() { return structuredClone(memoryPrescriptions); },
  async get(prescriptionId) {
    return structuredClone(memoryPrescriptions.find(item => item.id === prescriptionId) ?? null);
  },
  async resgatar(codigo) {
    const prescription = await prescriptionFromCode(codigo);
    const existing = memoryPrescriptions.find(item => item.id === prescription.id);
    if (existing) return structuredClone(existing);
    memoryPrescriptions = [prescription, ...memoryPrescriptions];
    return structuredClone(prescription);
  },
  async upload(file) {
    const prescription = await prescriptionFromFile(file);
    memoryPrescriptions = [prescription, ...memoryPrescriptions];
    return structuredClone(prescription);
  },
  async registrarConsentimento(prescriptionId, versao) {
    if (!(await localVault.get(prescriptionId))) throw new Error("Receita não encontrada nesta sessão.");
    const record: ConsentRecord = { prescriptionId, versao, finalidade: "cotacao_anonima_demonstrativa", autorizadoEm: new Date().toISOString() };
    memoryConsents = [record, ...memoryConsents.filter(item => item.prescriptionId !== prescriptionId)];
    return record;
  },
  async consentimento(prescriptionId) {
    return memoryConsents.find(item => item.prescriptionId === prescriptionId) ?? null;
  },
  async baixarOriginal(prescriptionId) {
    const prescription = await localVault.get(prescriptionId);
    if (!prescription) throw new Error("Receita não encontrada nesta sessão.");
    return {
      dataUrl: prescription.arquivo?.dataUrl ?? `data:application/pdf;charset=utf-8,${encodeURIComponent(SYNTHETIC_PDF)}`,
      filename: prescription.arquivo?.nome ?? "paxprice-receita-exemplo.pdf",
    };
  },
  async remover(prescriptionId) {
    memoryPrescriptions = memoryPrescriptions.filter(item => item.id !== prescriptionId);
    memoryConsents = memoryConsents.filter(item => item.prescriptionId !== prescriptionId);
  },
};

const quoteTemplates: Quote[] = [
  { id: "q-vita", farmacia: "Vita Magistral", preco: 79.5, frete: 0, prazoDias: 4, alvara: "Licença não verificada · participante de exemplo", parlab: false },
  { id: "q-parlab", farmacia: "PARLAB", preco: 82.4, frete: 7.5, prazoDias: 3, alvara: "Licença não verificada · participante de exemplo", parlab: true },
  { id: "q-centro", farmacia: "Centro Magistral", preco: 84.9, frete: 0, prazoDias: 1, alvara: "Licença não verificada · participante de exemplo", parlab: false },
  { id: "q-norte", farmacia: "Norte Fórmulas", preco: 79.5, frete: 0, prazoDias: 4, alvara: "Licença não verificada · participante de exemplo", parlab: false },
];

function generateQuotes(quantidade: number, incluirSubstituicoes = false): Quote[] {
  if (!Number.isSafeInteger(quantidade) || quantidade < 0) {
    throw new Error("A quantidade deve ser um número inteiro não negativo.");
  }
  const registered = registeredOffers();
  if (registered.length > 0) {
    if (quantidade === 0) return [];
    const isOriginal = (quote: Quote) => compositionDifferences(demoComposition, quote.composicao).length === 0;
    return incluirSubstituicoes ? [...registered, ...structuredClone(memoryBids.filter(bid => bid.substituicao))] : registered.filter(isOriginal);
  }
  const originals = Array.from({ length: quantidade }, (_, index) => {
    const base = quoteTemplates[index % quoteTemplates.length];
    if (!base) throw new Error("Oferta indisponível.");
    return {
      ...base,
      id: `${base.id}-${String(index).padStart(8, "0")}`,
      farmacia: index < quoteTemplates.length ? base.farmacia : `Farmácia Exemplo ${index + 1}`,
      parlab: index === 1,
      composicao: structuredClone(demoComposition),
    };
  });
  const first = originals[0];
  if (!incluirSubstituicoes || !first) return originals;
  const composicao = structuredClone(demoComposition);
  composicao.ingredientes[1] = { nome: "Óleo de arroz (proposta fictícia)", dose: "250 mg", tipo: "excipiente" };
  return [...originals, { ...first, id: `${first.id}-alternativa`, preco: 74.5, prazoDias: 2, composicao, substituicao: { indice: 1, nome: "Óleo de arroz (proposta fictícia)", dose: "250 mg", motivo: "Exemplo de proposta de troca de excipiente. Compatibilidade e equivalência não avaliadas." } }, ...structuredClone(memoryBids.filter(bid => bid.substituicao))];
}

function assertSyntheticDelivery(delivery: DeliveryInput) {
  if (JSON.stringify(delivery) !== JSON.stringify(syntheticDelivery)) {
    throw new Error("Nesta prévia, use somente o endereço de exemplo preenchido.");
  }
}

const localQuotes: QuoteAdapterService = {
  async preparar(input) {
    preparedPrescription = "codigo" in input ? await prescriptionFromCode(input.codigo) : await prescriptionFromFile(input.file);
    preparedConsent = null;
    selectedQuote = null;
    return structuredClone(preparedPrescription);
  },
  usar(prescription) { preparedPrescription = structuredClone(prescription); preparedConsent = null; selectedQuote = null; },
  preparada() { return preparedPrescription ? structuredClone(preparedPrescription) : null; },
  autorizar(prescriptionId, accepted) {
    if (!preparedPrescription || preparedPrescription.id !== prescriptionId) throw new Error("Prepare a fórmula antes de autorizar.");
    selectedQuote = null;
    preparedConsent = accepted ? { prescriptionId, versao: CONSENT_VERSION, finalidade: "cotacao_anonima_demonstrativa", autorizadoEm: new Date().toISOString() } : null;
    return preparedConsent ? structuredClone(preparedConsent) : null;
  },
  consentimento() { return preparedConsent ? structuredClone(preparedConsent) : null; },
  async baixarPdfLivre() {
    if (!preparedPrescription) throw new Error("Prepare a fórmula antes de baixar.");
    return {
      dataUrl: preparedPrescription.arquivo?.dataUrl ?? `data:application/pdf;charset=utf-8,${encodeURIComponent(SYNTHETIC_PDF)}`,
      filename: preparedPrescription.arquivo?.nome ?? "paxprice-receita-exemplo.pdf",
    };
  },
  async listar(receitaId, ordenarPor, quantidade = 4) {
    if (!(await localVault.consentimento(receitaId))) throw new Error("Autorize a comparação antes de ver as ofertas.");
    return sortQuotes(generateQuotes(quantidade), ordenarPor);
  },
  async demonstrar(input) {
    if (!input.consentAccepted) throw new Error("Autorize a comparação antes de ver as ofertas.");
    return sortQuotes(generateQuotes(input.quantidade, input.incluirSubstituicoes), input.ordenarPor);
  },
  selecionar(quote, prescriptionId, quantidade, revisouSubstituicao = false) {
    if (compositionDifferences(demoComposition, quote.composicao).length > 0 && !revisouSubstituicao) throw new Error("Revise a substituição antes de selecionar a proposta.");
    selectedQuote = { quote: { ...quote }, prescriptionId, quantidade };
  },
  selecionada() {
    return selectedQuote ? structuredClone(selectedQuote) : null;
  },
  async finalizar(input) {
    if (!input.consentAccepted) throw new Error("A autorização é obrigatória.");
    if (!selectedQuote || selectedQuote.quote.id !== input.quoteId || selectedQuote.prescriptionId !== input.prescriptionId) {
      throw new Error("Selecione novamente uma oferta.");
    }
    const current = generateQuotes(input.quantidade, compositionDifferences(demoComposition, selectedQuote.quote.composicao).length > 0).find(quote => quote.id === input.quoteId);
    if (!current || quoteTotal(current) !== quoteTotal(selectedQuote.quote)) {
      throw new Error("A oferta mudou. Refaça a comparação.");
    }
    assertSyntheticDelivery(input.entrega);
    const order: LocalOrder = {
      id: id("PAXPRICE"),
      criadoEm: new Date().toISOString(),
      quote: { ...current },
      prescriptionId: input.prescriptionId,
      entrega: { ...input.entrega },
      pagamento: input.pagamento,
      total: quoteTotal(current),
      status: "pedido_simulado",
      ...(compositionDifferences(demoComposition, current.composicao).length > 0 ? { revisaoPendente: true } : {}),
    };
    memoryOrders = [structuredClone(order), ...memoryOrders];
    const { composicao: _composition, substituicao: _substitution, substituicoes: _substitutions, ...commercialQuote } = order.quote;
    write("orders", [{ ...order, quote: commercialQuote }, ...read<LocalOrder[]>("orders", [])]);
    selectedQuote = null;
    return order;
  },
};

const localCheckout: CheckoutService = {
  async get(orderId) { return structuredClone(memoryOrders.find(order => order.id === orderId) ?? read<LocalOrder[]>("orders", []).find(order => order.id === orderId) ?? null); },
  async list() { return read<LocalOrder[]>("orders", []).map(order => structuredClone(memoryOrders.find(item => item.id === order.id) ?? order)); },
};

const b2bOpportunity: Prescription = {
  ...demoPrescription,
  id: "oportunidade-001",
  titulo: "Oportunidade anonimizada · Vitamina D3",
  prescritor: { nome: "Oculto nesta etapa", conselho: "CRM", registro: "Oculto" },
};

const localPharmacy: PharmacyB2BService = {
  async oportunidades() { return structuredClone([b2bOpportunity]); },
  async enviarLance(input) {
    if (input.opportunityId !== b2bOpportunity.id) throw new Error("Oportunidade não localizada.");
    validateCommercialTerms(input);
    const replacements = input.substituicoes ?? (input.substituicao ? [input.substituicao] : []);
    const composicao = composeWithSubstitutions(replacements);
    const bid: Quote = {
      id: id("lance"),
      farmacia: "Farmácia Parceira Exemplo",
      preco: input.preco,
      frete: input.frete,
      prazoDias: input.prazoDias,
      alvara: "Licença não verificada · participante de exemplo",
      parlab: false,
      composicao,
      ...(replacements[0] ? { substituicao: structuredClone(replacements[0]), substituicoes: structuredClone(replacements) } : {}),
    };
    memoryBids = [bid, ...memoryBids];
    return bid;
  },
};

const localOffers: OfferCatalogService = {
  async listar() { return registeredOffers(); },
  async salvar(input) {
    const farmacia = input.farmacia.trim();
    if (farmacia.length < 2 || farmacia.length > 80) throw new Error("Informe o nome da farmácia (2 a 80 caracteres).");
    validateCommercialTerms(input);
    const replacements = input.substituicoes ?? [];
    const composicao = composeWithSubstitutions(replacements);
    const offerId = input.id ?? id("oferta");
    const terms: StoredOffer = { id: offerId, farmacia, preco: input.preco, frete: input.frete, prazoDias: input.prazoDias };
    const offer: Quote = {
      ...terms, alvara: UNVERIFIED_LICENSE, parlab: false, composicao,
      ...(replacements[0] ? { substituicao: structuredClone(replacements[0]), substituicoes: structuredClone(replacements) } : {}),
    };
    memoryCatalog = memoryCatalog.filter(item => item.id !== offerId);
    const others = read<StoredOffer[]>("offers", []).filter(item => item.id !== offerId);
    if (replacements.length > 0) { memoryCatalog = [offer, ...memoryCatalog]; write("offers", others); }
    else write("offers", [terms, ...others]);
    return structuredClone(offer);
  },
  async remover(offerId) {
    memoryCatalog = memoryCatalog.filter(item => item.id !== offerId);
    write("offers", read<StoredOffer[]>("offers", []).filter(item => item.id !== offerId));
  },
  async limpar() { memoryCatalog = []; write("offers", []); },
};

export const api = {
  offers: localOffers,
  auth: localAuth,
  vault: localVault,
  quotes: localQuotes,
  checkout: localCheckout,
  pharmacy: localPharmacy,
};

export { CONSENT_VERSION, buildAnonymousQuotePayload, quoteTotal, sortQuotes };

export function resetDemoServices() {
  memoryPrescriptions = [];
  memoryConsents = [];
  memoryBids = [];
  memoryOrders = [];
  memoryCatalog = [];
  selectedQuote = null;
  preparedPrescription = null;
  preparedConsent = null;
}
