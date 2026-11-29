# PAXPrice — blueprint e prompt mestre de clonagem

## Como usar

Crie um projeto novo e independente no Lovable para `paxprice.com.br`. Cole o “PROMPT MESTRE” abaixo nesse novo projeto. Não execute este prompt no PaxLab: ele foi feito para criar outra aplicação, com domínio, dados e identidade próprios.

Para baixar o código completo do PaxLab, use **Exportar / GitHub** no topo direito do Lovable. Este documento e os contratos locais ajudam o novo projeto a reproduzir a arquitetura sem copiar o banco ou o antigo escopo Cloud.

---

## PROMPT MESTRE — COPIAR A PARTIR DAQUI

Crie o projeto frontend independente **PAXPrice**, para `paxprice.com.br`, pertencente ao Ecossistema PAX. Não altere o projeto PaxLab e não compartilhe seu armazenamento local com ele.

### 1. Autonomia de cores dentro do padrão visual PAX

Você tem autonomia criativa para escolher a paleta e a identidade cromática do PAXPrice, preservando obrigatoriamente a estrutura visual PAX descrita abaixo. Não substitua o forro risca de giz, os painéis acetinados retangulares, os estados bevel ou os logos proporcionais por outra linguagem. Crie uma experiência comercial confiável, voltada a comparação transparente por preço total e prazo. Não use bordô por obrigação e não copie a marca PAXLAB.

Paleta recomendada e exclusiva desta frente: **azul-petróleo profundo (`#15383D`) + cobre escovado (`#D2A078`) + marfim (`#F3EEE5`)**. Ela se diferencia do bordô/ouro PAXLAB, marinho/platina PAXFit, jade/ouro PAXScent e eucalipto/platina proposto ao PAXHOME. O design system documentado se chama **PAXPrice Linha Cobre**; isso não pressupõe uma skill formal instalada.

Três opções para o novo projeto, sem aplicação automática: (1) azul-petróleo/cobre, acima, recomendada; (2) grafite acetinado (`#41474C`), prata (`#CDD3D8`) e verde-lima de destaque (`#B8D975`), com leitura gelo (`#F3F6F7`); (3) azul aço (`#3C576E`), níquel (`#CCD4DA`) e coral suave de destaque (`#EFAB9A`), com leitura porcelana (`#F6F7F9`). Valide contraste, foco e legibilidade nos estados antes de aplicar qualquer opção. PAXScent jade/ouro é a base do pacote anterior, não confirmação de escolha definitiva do usuário; PAXHOME eucalipto/platina permanece proposta.

Referência histórica relatada: `skill-layout-paxter`, Padrão 47, “Tela sobre tecido risca de giz”. Não há skill formal ou caminho original confirmado neste ambiente. O padrão verificável é o design system em `src/styles/theme-tokens.css` e `src/styles.css`; não alegue que uma skill esteja instalada.

Reaproveite apenas a linguagem estrutural:

- forro fixo com risca dupla a 170° em ciclo de 22 px, nunca grade cruzada;
- conteúdo deslizando sobre o forro;
- painéis retangulares em up bevel;
- botões e navegação com inset bevel no hover e ao pressionar;
- logo recortado, sem fundo e sem distorção;
- boa responsividade, foco visível e `prefers-reduced-motion`.

Extraia toda a identidade para `src/styles/theme-tokens.css`, incluindo:

- `--brand-primary`, `--brand-surface`, `--brand-accent`, `--brand-pinstripe`;
- superfícies, texto, bordas, inputs e estados;
- gradientes, metais, sombras e texturas;
- variantes de leitura clara quando necessárias.

Não espalhe valores de cores pelos componentes. Preserve tokens semânticos para que toda a paleta possa ser trocada em um único arquivo.

### 2. Escopo técnico: somente frontend local

- Use TanStack Start, React 19, TypeScript, Tailwind 4 e o mesmo padrão de rotas do PaxLab.
- Não ative Lovable Cloud nem crie banco externo.
- Não envie dados ao PaxLab, PAXMED, Replit, farmácias ou provedores de pagamento.
- Use dados exclusivamente sintéticos. Perfil comercial fixo, carrinho e recibos podem usar `localStorage` versionado com prefixo próprio `paxprice.synthetic.v1.`; receitas, arquivos selecionados e aceites ficam somente em memória, nunca no localStorage, sessionStorage ou IndexedDB.
- Centralize chamadas em `src/services/api.ts`, com contratos e implementações locais substituíveis.
- Deixe claro em login, cotação, checkout e recibo que tudo é simulado.
- Não peça CPF, CID, prontuário ou dados reais de cartão.
- Não persista senhas.
- Não leia chaves do PaxLab, não copie credenciais, arquivos .env, banco, integrações ativas nem sessões. Não conecte backend, publique ou envie mensagens nesta etapa.
- Este roteiro descreve trabalho a realizar em outro projeto; copiar o texto não cria projeto, código, domínio, sessão ou integração.

### 3. As três experiências obrigatórias

#### A) Entrada e conexão PAX ID

- Botão **Entrar com PAX ID** com sessão comercial simulada.
- Perfil apenas com nome, e-mail, telefone e cidade/UF.
- Use identidade e campos sintéticos fixos; não aceite credenciais, e-mails, endereços ou dados pessoais reais. Login e recuperação são simulações sem proteção ou envio.
- Tela de cadastro, perfil, sair e recuperação visual.
- Link discreto **← Voltar para Suplementos PAXLAB**, sem transmitir dados.
- Nenhum token, CPF, CID ou conteúdo clínico na URL.

#### B) Visitante demonstrativo — comparação neutra e cofre opcional

Ofereça duas entradas:

1. resgate pelo código fictício `RX-9042-PAX`, preenchendo somente substâncias, doses, posologia e prescritor fictício;
2. seleção somente da amostra PDF sintética fornecida pelo próprio projeto, validada por tipo, tamanho e comparação byte a byte. Recusar qualquer outro conteúdo; manter arquivo somente em memória, sem transmissão ou persistência.

A entrada direta deve funcionar sem login e sem passar pelo cofre. Não colocar dados de saúde, código RX, arquivos, identidade ou tokens em URL, fragmento ou parâmetros. Ao selecionar outra entrada, desmarcar o aceite e limpar ofertas anteriores. O cofre opcional preserva os mesmos controles de demonstração.

Cada receita deve ter:

- **Baixar PDF Livre**, com geração local ou download do PDF original;
- **Solicitar Orçamentos**, bloqueado até aceite demonstrativo inicialmente desmarcado, explicitamente sem validade jurídica;
- aceite com finalidade, versão e timestamp somente em memória;
- explicação de que nenhuma farmácia vê a receita antes da autorização;
- payload fictício sem nome/CPF do paciente;
- orçamentos com participante fictício, indicação “Licença não verificada · participante fictício”, preço, frete, preço total e prazo;
- cenários com zero, uma ou múltiplas ofertas sintéticas, sem limite comercial artificial (sujeito aos recursos do dispositivo);
- ordenação por menor preço total incluindo frete, depois prazo e ID público; por prazo, depois preço total e ID público. Desempate determinístico independente da ordem de entrada;
- PARLAB como opção comum, sem selo de recomendada, posição fixa ou privilégio;
- checkout simulado com entrega sintética fixa, PIX/cartão apenas como opções, sem números de cartão ou código PIX real; recibo local com leitura de volta pela interface, sem cobrança ou envio.

#### C) Portal B2B — Farmácia fictícia (não é credenciamento)

Crie uma tela demonstrativa separada para farmácias:

- painel com fórmulas anonimizadas;
- nenhum nome ou CPF antes da escolha;
- indicação “Licença não verificada · participante fictício”, nunca alegação de licença ativa ou credenciamento real;
- formulário de lance com preço e prazo;
- lista de oportunidades e estado de lance enviado;
- licença SaaS/espaço institucional apenas como conteúdo demonstrativo;
- nenhuma ação real de cobrança ou credenciamento.

### 4. Contratos TypeScript mínimos

Implemente contratos equivalentes em `src/services/api.ts`:

```ts
export type CommercialProfile = {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cidade_uf: string;
};

export type LocalSession = {
  profile: CommercialProfile;
  issuedAt: string;
};

export interface AuthService {
  getSession(): Promise<LocalSession | null>;
  entrar(email: string, senha: string): Promise<LocalSession>;
  cadastrar(input: Omit<CommercialProfile, "id"> & { senha: string }): Promise<LocalSession>;
  atualizarPerfil(input: Omit<CommercialProfile, "id" | "email">): Promise<LocalSession>;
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

export type Quote = {
  id: string;
  farmacia: string;
  preco: number;
  prazoDias: number;
  alvara: string;
  parlab: boolean;
  frete?: number;
};

export interface QuoteService {
  autorizar(prescriptionId: string, versao: string): Promise<{ autorizadoEm: string }>;
  listar(prescriptionId: string, ordenarPor: "preco" | "prazo"): Promise<Quote[]>;
}

export type PharmacyBid = {
  opportunityId: string;
  preco: number;
  prazoDias: number;
};

export interface PharmacyB2BService {
  oportunidades(): Promise<Prescription[]>;
  enviarLance(input: PharmacyBid): Promise<Quote>;
}

export type DeliveryInput = {
  destinatario: string;
  cep: string;
  endereco: string;
  numero: string;
  cidade_uf: string;
};

export interface CheckoutService {
  criar(input: {
    prescriptionId: string;
    quoteId: string;
    entrega: DeliveryInput;
    pagamento: "pix" | "cartao";
  }): Promise<{
    id: string;
    status: "pedido_simulado";
    total: number;
    criadoEm: string;
  }>;
}
```

Use validações no navegador e nos serviços locais. No futuro Replit, o servidor deverá repetir todas as regras, verificar propriedade, preço, estoque, consentimento, alvará e pagamento.

Adapte os exemplos acima aos contratos atuais do PaxLab sem importar a aplicação como dependência: `AuthService` (incluindo usarDemonstracao e recuperar), `CatalogService`, `VaultService` (incluindo list/get/resgatar/upload/registrarConsentimento/consentimento/baixarPdfLivre/remover/solicitarAvaliacao), `QuoteAdapterService`, `InjectablesService` e `CheckoutService`. Preserve assinaturas aplicáveis ou documente explicitamente as adaptações para comparação em vez de vitrine. Tipos Prescription, ConsentRecord, Quote, DeliveryInput e LocalOrder devem continuar tipados; nenhuma chamada HTTP nesta etapa.

O contrato atual `QuoteAdapterService` oferece:
```ts
interface QuoteAdapterService {
  preparar(input: { codigo: string } | { file: File }): Promise<Prescription>;
  listar(receitaId: string, ordenarPor: "preco" | "prazo", quantidade?: number): Promise<Quote[]>;
  demonstrar(input: { consentAccepted: boolean; quantidade: number; ordenarPor: "preco" | "prazo" }): Promise<Quote[]>;
  finalizar(input: { quoteId: string; quantidade: number; consentAccepted: boolean; pagamento: "pix" | "cartao" }): Promise<LocalOrder>;
}
```

Mantenha a solicitação direta PARLAB opcional e separada da lista orgânica, com aceite próprio e protocolo sintético sem comunicação. Não afirme licença real ou análise farmacêutica. Se adaptar setores da vitrine, mantenha composição, efeito pretendido ilustrativo, zoom e catálogo multimarcas sintético; PARLAB é marca própria proposta.

Não alterar nem remover Injetáveis/Nurse Care do projeto de origem. Se esses fluxos forem reproduzidos no clone, preserve as três travas demonstrativas de `src/lib/checkout-rules.ts`, repetidas por CheckoutService: receita fictícia vinculada; escolha de Nurse Care com data/turno e registro demonstrativo ou aplicador particular com nome sintético, conselho CRM/COREN, registro demonstrativo e UF; termo inicialmente desmarcado com assinatura sintética. Não verifica habilitação nem autoriza serviço real.

Inclua Transparência e Conformidade com editorial, informação pública essencial e checklist de revisão jurídica/sanitária. Organograma: PAXCARE é aplicativo B2C independente do PAXMED; relações comerciais e integrações são pretendidas, sem vínculos societários presumidos; PAXLAB é vitrine; PARLAB é marca própria proposta sujeita a licenças; PAXPrice comparação independente proposta; Nurse Care serviço proposto. Admin · Arquitetura é painel público demonstrativo, não autenticação ou proteção.

### 5. Estrutura sugerida

```text
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── auth/
│   │   └── AuthModal.tsx
│   ├── vault/
│   │   ├── VaultCard.tsx
│   │   ├── RedeemCodeForm.tsx
│   │   └── UploadPrescription.tsx
│   ├── quotes/
│   │   ├── QuoteComparisonList.tsx
│   │   └── ConsentDialog.tsx
│   ├── pharmacy/
│   │   └── PharmacyB2BPortal.tsx
│   └── checkout/
│       └── CheckoutFlow.tsx
├── hooks/
│   └── use-pax-id.ts
├── lib/
│   ├── format.ts
│   ├── validation.ts
│   └── neutral-sort.ts
├── routes/
│   ├── index.tsx
│   ├── login.tsx
│   ├── minhas-receitas.tsx
│   ├── farmacia.tsx
│   ├── checkout.tsx
│   └── recibo.$id.tsx
├── services/
│   └── api.ts
├── styles/
│   └── theme-tokens.css
└── test/
    ├── local-services.test.ts
    ├── neutral-sort.test.ts
    └── prescription-files.test.ts
```

### 6. Dados fictícios de demonstração

- Código correto: `RX-9042-PAX`.
- Código incorreto: qualquer outro deve mostrar erro sem revelar dados.
- Orçamentos: conjunto padrão com quatro participantes fictícios e cenários 0/1/múltiplos, com preços e prazos diferentes.
- PARLAB não deve ser a primeira opção por padrão quando houver preço menor.
- Pagamento: PIX/cartão apenas como rótulos; nunca solicitar números reais.
- Exiba avisos de conteúdo fictício e ausência de transmissão externa.

### 7. Rotas e metadata

Cada rota de conteúdo deve ter `head()` próprio com título, description, `og:title`, `og:description`, `og:type` e `twitter:card`. Não usar “Lovable App”. Todo layout pai deve renderizar `<Outlet />`. Criar os arquivos de rota antes de adicionar links.

### 8. Testes obrigatórios

- RX correto/incorreto.
- Seleção da amostra sintética aceita; conteúdo diferente recusado mesmo com nome/tamanho iguais; arquivos e aceites nunca persistidos e eliminados ao recarregar.
- Consentimento obrigatório antes dos orçamentos.
- Payload sem nome/CPF.
- Ordenação concreta por preço total com frete, prazo e ID público; 0/1/múltiplas ofertas, sem privilégio PARLAB.
- PAX ID sem dados clínicos e sem senha persistida.
- Chaves, domínio e sessão independentes do PaxLab; nenhum dado ou token transferido entre aplicações. Simulação não constitui autorização real.
- Checkout exige orçamento, endereço e pagamento fictício.
- Recibo informa explicitamente que não houve cobrança.
- Testes de rotas, TypeScript e build sem erros.
- Navegador sem requisições a Cloud, Replit, PAXMED ou farmácias.

### 9. README

Documente:

- execução e dados fictícios;
- chaves `localStorage` versionadas;
- contratos de serviço;
- como substituir adaptadores locais por rotas Node/PostgreSQL no Replit;
- regras futuras de autenticação, RLS/autorização, arquivos privados, consentimento, pagamento e webhooks;
- que a operação real precisa de revisão jurídica e sanitária.

Conexão futura ao backend Replit, somente em etapa explicitamente autorizada: substituir as implementações locais em src/services/api.ts por adaptadores HTTP mantendo os contratos; autenticação e autorização no servidor, propriedade dos documentos, armazenamento privado, validações de preço/frete/estoque/licenças, minimização de dados, aceites por finalidade/versão/data, retenção, direitos dos titulares, pagamentos e webhooks verificados. Repetir regras no servidor e manter domínios/sessões separados. Não usar perfil local como prova de identidade, não incluir segredos no frontend e não declarar integração concluída antes de testar o serviço real.

Não ative backend e não declare integrações reais como concluídas. Entregue o frontend completo, testado e pronto para adaptadores Replit.

## FIM DO PROMPT MESTRE

---

## Referências reutilizáveis do PaxLab

- `src/services/api.ts`: exemplos de contratos, implementações locais e persistência versionada.
- `src/styles/theme-tokens.css`: tokens semânticos, risca, gradientes, metais e sombras.
- `src/styles.css`: estrutura bevel, foco, responsividade e movimento reduzido.
- `src/hooks/use-pax-id.ts`: sessão local reativa.
- `src/lib/checkout-rules.ts`: exemplo de regras puras testáveis.
- `src/routes/minhas-receitas.tsx`: resgate, upload, consentimento e orçamentos.
- `src/routes/carrinho.tsx`: fluxo de entrega, pagamento fictício e validações.
- `src/routes/recibo.$id.tsx`: recibo local sem cobrança.

O PAXPrice deve adaptar essas referências, não importar o PaxLab como dependência nem compartilhar suas chaves de armazenamento.
