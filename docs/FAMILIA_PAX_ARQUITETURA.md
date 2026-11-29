# Família PAX — características, padrão visual e arquitetura PAXPrice

## O arquivo anterior já trazia tudo?

O ZIP PAXPrice anterior já continha o frontend independente, nove rotas, contratos TypeScript, adaptadores locais, testes, documentação Replit, OpenAPI e design system com forro risca de giz. Este complemento torna explícitas as características PAXFit/PAXScent, as paletas já usadas ou propostas e três alternativas para o PAXPrice. O código preserva a paleta petróleo/cobre inicial; as outras duas são opções, não temas já implementados.

## 1. Padrão visual compartilhado — não copiar a cor

Referência histórica informada: **skill-layout-paxter**, Padrão 47, “Tela sobre tecido risca de giz”, `leva-fabric`. Não foi localizado arquivo original ou skill formal instalada neste ambiente. Não há caminho confirmado a informar. O material verificável é o **design system PAX**, em `src/styles/theme-tokens.css`, `src/styles.css`, componentes e `AGENTS.md` do projeto de origem. Este documento especifica uma convenção reutilizável, não instala uma skill.

Preservar em todos os projetos:

- Forro acetinado de luminosidade média, com risca dupla a **170°**, repetição de **22 px**, sem grade cruzada.
- Forro fixo no viewport; somente conteúdo, catálogo e formulários rolam. No celular, testar o comportamento efetivo do fundo e usar camada fixa se necessário.
- Painéis retangulares lisos com relevo **up bevel**, sem faixas pretas, sem empilhar cartões decorativos dentro de cartões.
- Botões e navegação elevados no repouso e **inset bevel** ao passar o ponteiro ou pressionar. Manter foco visível e estado ativo reconhecível sem depender só da cor.
- Logos horizontais/retangulares elegantes, transparentes e proporcionais; nunca esticar ou cortar letras. Usar dimensões específicas para cabeçalho desktop, celular, rodapé e acesso. Não alterar o metal da arte oficial por simples troca de cor do tema.
- Tokens semânticos para superfícies, tecido, riscas, texto, metal, bordas, sombras e estados, centralizados em `src/styles/theme-tokens.css`. Componentes consomem tokens, não cores dispersas.
- Fontes locais: Georgia/Times para títulos e Segoe UI/Helvetica/Arial para interface, sem fontes remotas. Não dimensionar texto pela largura da tela.
- Versão celular com menu acessível, controles de toque, comparação empilhada sem perder preço total/prazo e sem rolagem horizontal involuntária.
- Rodapé normal; Admin · Arquitetura discreto e sublinhado dentro dele, nunca flutuante ou em faixa fixa adicional. Painel amplo mantém cabeçalho e submenus fora da área rolável.
- Avisos de teste curtos junto a ações sensíveis, sem faixas globais repetitivas: “Prévia de testes — sem envio/cobrança real”, conforme a ação.

## 2. Cores existentes e status real

| Frente | Identidade conhecida | Situação |
|---|---|---|
| PAXLAB | Bordô acetinado e ouro escovado | Identidade aprovada e preservada no projeto atual |
| PAXFit | Azul-marinho e platina | Escolhida pelo usuário para o pacote; logo oficial conserva ouro |
| PAXScent | Jade e ouro | Base utilizada no pacote anterior; escolha definitiva da paleta não confirmada |
| PAXHOME | Eucalipto e platina | Recomendação documentada, não domínio/serviço ativo |
| PAXPrice | Azul-petróleo e cobre | Base do ZIP anterior, aberta à escolha de outra paleta |

Não afirmar que essas cores foram conferidas em sites vizinhos ativos: a tabela descreve o histórico e as especificações disponíveis neste projeto. PAXMED/PAXCARE não têm uma paleta atual comprovada por esta revisão; não inventar valores.

## 3. PAXFit — características para um projeto independente

**Finalidade:** loja de roupas, calçados e artigos fitness. A navegação deve atender o comprador, não reproduzir formulários farmacêuticos.

### Categorias e busca

- **Feminino:** leggings, tops, shorts, camisetas, conjuntos, agasalhos, jaquetas e tênis.
- **Masculino:** camisetas, regatas, shorts, calças, conjuntos, agasalhos, jaquetas e tênis.
- **Artigos fitness:** halteres/pesos, kettlebells, elásticos, colchonetes, cordas, luvas, bolsas, garrafas e acessórios.
- Busca por produto, marca, atividade e categoria; filtros por tamanho, cor, preço, material, peso/carga e disponibilidade, conforme o produto.

### Produto e jornada

Produto com marca, modelo, descrição, preço, SKU, fotos, zoom, vídeos quando fornecidos, tamanhos, cores, tabela de medidas, composição têxtil, conservação e disponibilidade por variante. Equipamentos precisam de peso, dimensões, material e orientação de uso pertinente, sem prometer resultados físicos.

Rotas sugeridas: início, loja, categoria, produto, carrinho, acesso/perfil, checkout, recibo/pedidos, como funciona, transparência e arquitetura. Toda navegação tem sua rota real. Seleção de variante precede adição ao carrinho; estoque e frete reais dependem do futuro servidor.

Contratos sugeridos: CatalogService, VariantService, CartService, AuthService, DeliveryService e CheckoutService. Dados comerciais de teste usam prefixo próprio `paxfit.synthetic.v1.`; não compartilhar sessão, pedidos ou carrinho com outras frentes. Não incluir receitas ou regras de enfermagem no checkout de roupa.

Identidade: marinho/platina, com logo oficial PAXFIT transparente e dourado, preservado sem distorção. As características acima são especificação; este ZIP contém código PAXPrice, não uma nova implementação PAXFit.

## 4. PAXScent — características para um projeto independente

**Finalidade:** loja de perfumaria e beleza, organizada tanto por categoria quanto pela intenção de compra.

### Sete setores principais

1. Perfumaria árabe.
2. Perfumaria europeia e internacional.
3. Corpo e banho: cremes, loções, body splash, sabonetes e desodorantes.
4. Maquiagem: base, corretivo, pó, blush, olhos, batons e preparação.
5. Skincare: limpeza, hidratação, proteção e cuidados faciais.
6. Cabelo: shampoo, condicionador, máscaras, finalizadores e ferramentas.
7. Kits, presentes e acessórios: nécessaires, pincéis, esponjas e conjuntos.

Busca por marca, família olfativa, notas, ocasião, concentração, volume, tipo de pele/cabelo, acabamento e faixa de preço. Intenções úteis: perfume para presente, fragrância fresca, fragrância noturna, hidratação, cuidados com cabelo e maquiagem do dia a dia. Não diagnosticar condições de saúde nem recomendar tratamentos clínicos.

### Ficha de produto

Perfumes: marca, nome, concentração, volume, família olfativa, notas de saída/coração/fundo verificadas, fabricante/importador e informações de rotulagem disponíveis. Cosméticos: tonalidade, acabamento, volume/peso, composição informada pelo fabricante, modo de uso e advertências. Todos: SKU, variante, preço, disponibilidade, fotos reais quando fornecidas, zoom, vídeo e vendedor.

Armani, Bvlgari, Victoria’s Secret e outras marcas solicitadas são referências de catálogo; menção não comprova estoque, revenda autorizada, originalidade, procedência ou importação regular. Não inventar vínculo com marcas, fornecedores do Paraguai ou registros sanitários. No protótipo, usar conteúdo de exemplo sem atribuir ofertas a empresas reais.

Rotas e contratos seguem a arquitetura de loja do PAXFit, adaptados aos filtros de perfumaria/beleza. Prefixo isolado `paxscent.synthetic.v1.`. Base anterior jade/ouro, pendente de escolha final; logo oficial PAXSCENT transparente, proporcional e sem fundo preto. Este documento não cria um novo código PAXScent.

## 5. PAXPrice — três opções próprias de cor

As paletas são hipóteses visuais, não prova de que uma cor melhora conversão ou garante confiança. A autonomia é **cromática**, não autorização para abandonar o padrão PAX.

| Opção | Forro | Metal | Leitura/destaque | Característica |
|---|---|---|---|---|
| **1. Petróleo e cobre — recomendada** | `#15383D` | Cobre `#D2A078` | Marfim `#F3EEE5` | Comparação com personalidade comercial, distinta do bordô e marinho; já é a base implementada |
| **2. Grafite, prata e lima** | `#41474C` | Prata `#CDD3D8` | Gelo `#F3F6F7`; lima `#B8D975` | Mais neutra, precisa e orientada a tabelas; lima só para destaque, não fundo dominante |
| **3. Azul aço, níquel e coral** | `#3C576E` | Níquel `#CCD4DA` | Porcelana `#F6F7F9`; coral `#EFAB9A` | Azul médio, não marinho; coral distingue seleção e ações sem repetir ouro |

O novo projeto pode escolher uma delas ou propor alternativa coerente, consultando as identidades existentes. Centralizar tudo em tokens; preservar risca 170°/22 px e relevo. Verificar contraste mínimo aplicável (4,5:1 texto comum e 3:1 texto grande/controles), foco, seleção, erros e estados desabilitados. Metais e cores de destaque não precisam servir como cor de texto.

## 6. Arquitetura integral PAXPrice

### Separação de responsabilidades

- **Lovable:** telas, navegação, design system, contratos TypeScript e adaptadores locais.
- **Replit futuro:** autenticação, autorização, banco, documentos privados, ofertas, consentimentos, validações comerciais e pagamentos, somente após configuração e autorização próprias.
- Não ativar Cloud, conectar backend, publicar, enviar mensagens, transmitir receita ou copiar integrações/credenciais do PAXLAB.
- PAXPrice é projeto independente; domínio mencionado é intenção, não domínio ativado pelo ZIP.

### Rotas do código incluído

| Rota | Função |
|---|---|
| `/` | Entrada comercial para comparação |
| `/cotacao` | Código/amostra, consentimento e ofertas |
| `/minhas-receitas` | Cofre opcional em memória, baixar original |
| `/login` | Entrar, cadastro e recuperação locais de teste |
| `/farmacia` | Oportunidades anonimizadas e lances B2B locais |
| `/checkout` | Entrega de exemplo e PIX/cartão como escolhas |
| `/recibo/$id` | Leitura do pedido local, sem cobrança |
| `/transparencia` | Critérios, fontes e checklist jurídico/sanitário |
| `/arquitetura` | Documentação pública e downloads, sem proteção |

Cada rota de conteúdo tem metadata própria. Manter a organização TanStack Start, layouts com Outlet e regras de SSR; não trocar por outro roteador. Tipografia e mídia não devem carregar serviços externos automaticamente.

### Estrutura do pacote

- `src/components`: layout, logo, resumo de fórmula, oferta, seleção de amostra e apresentação.
- `src/routes`: as nove experiências acima e layout raiz.
- `src/services/api.ts`: contratos e implementações locais substituíveis.
- `src/lib/paxprice-rules.ts`: anonimização, consentimento e ordenação testáveis.
- `src/lib/demo.ts`: dados de exemplo.
- `src/lib/use-pax-id.ts`: estado comercial local.
- `src/styles/theme-tokens.css`: cores, metais, riscas e sombras.
- `src/styles.css`: estrutura, tipografia, estados e comportamento de tela.
- `src/test`: testes das regras e serviços.
- `docs/REPLIT.md` e `docs/replit-adapter.example.ts`: plano e exemplo de substituição por API real, sem conexão ativa.
- `public/downloads`: arquitetura, contratos e OpenAPI inspecionáveis.

### Fluxo principal

Entrada direta → código `RX-9042-PAX` ou amostra PDF byte-verificada → composição com doses alinhadas → consentimento inicialmente desmarcado → ofertas → ordenação → seleção → entrega fixa de teste → opção PIX/cartão sem números reais → pedido local → recibo.

O cofre e o login não são obrigatórios para comparar. Trocar a receita/entrada limpa ofertas e desmarca consentimento. Arquivo diferente da amostra é recusado, mesmo com nome/tamanho iguais. Arquivos, receitas, consentimento, seleção e lances só ficam em memória; recarregar os elimina. Perfil e recibos sintéticos podem usar `paxprice.synthetic.v1.*`; senha nunca é persistida.

### Neutralidade e contratos

Preço total = preço da fórmula + frete. Ordenação por preço: total → prazo → identificador público. Ordenação por prazo: prazo → total → identificador público. Desempate independe da ordem de entrada. Cenários com 0, 1 e múltiplas ofertas, sem teto comercial arbitrário. PARLAB é participante comum, sem prioridade, selo de melhor ou licença presumida. Publicidade institucional, se adicionada, fica separada e identificada, sem influenciar lista orgânica ou usar dados de saúde.

Preservar contratos de autenticação local, cofre, comparação, lances e checkout conforme `src/services/api.ts`. O arquivo mestre acompanha exemplos e adaptações; não importar a loja de origem como dependência. A resposta real do servidor deve informar preço/frete, prazo, versão, status e identificadores verificáveis; não confiar nos valores enviados pelo navegador.

### Ligações propostas

PAXLAB é vitrine; PARLAB marca própria proposta, eventual operação condicionada a licenças. PAXPrice é comparação independente. PAXFit e PAXScent são lojas independentes. PAXCARE é aplicativo B2C independente do PAXMED. PAXHOME/Nurse Care são assistência proposta, não habilitação ou serviço automaticamente ativo.

Links entre frentes são opcionais e não transmitem receita, identidade, consentimento, token ou código na URL. Não compartilhar localStorage, cookies ou sessões por conveniência. Futura identidade comum depende de autenticação projetada e autorizada no servidor; o PAX ID local não é SSO real. O pacote não presume vínculo societário ou comercial.

### Produção no Replit — requisitos antes de ativar

Autenticação e autorização no servidor; propriedade dos documentos; upload privado com validação; consentimento por finalidade/versão/data; minimização, retenção e direitos do titular; verificação de participantes/licenças/RT; validação de fórmula, estoque, preço, frete e prazo; pagamentos por provedor adequado, webhooks assinados, idempotência, cancelamentos e recibos reais. Repetir todas as regras de negócio no servidor. Não colocar segredos ou dados estratégicos no frontend.

Informação pública e arquivos de arquitetura são inspecionáveis, inclusive um painel chamado Admin. Não simular proteção, IA, envio de e-mail ou validação profissional. Normas e precedentes são separados; revisão jurídica/sanitária continua pendente e não há alegação de legalização.

### Verificação exigida ao importar

Rodar testes de RX, arquivo byte a byte, consentimento, anonimização, memória, ordenação com frete/desempate, 0/1/múltiplas ofertas, neutralidade PARLAB, checkout, recibo e B2B. Conferir desktop e celular: navegação, teclado, controles, logo, tecido fixo, downloads, erros e volta do recibo. Inspecionar rede e distinguir tráfego da aplicação do editor/infraestrutura. Não declarar integração ou publicação concluída sem executar e comprovar.

Nesta revisão apenas a documentação e o prompt foram ampliados; as telas e testes do ZIP original foram preservados. A verificação anterior registrou 20 testes e compilação aprovados. Não foi repetida uma execução funcional completa nesta revisão documental.

## 7. Instrução curta para copiar no novo projeto

Use o código do ZIP PAXPrice e o roteiro `PROMPT_NOVO_PROJETO.md`. Preserve a linguagem PAX deste documento: forro fixo 170°/22 px, relevo acetinado, logo retangular e tokens. Escolha uma das três paletas ou proponha alternativa que não copie as outras frentes. Só as cores são autônomas. Faça as telas locais e mantenha todos os contratos substituíveis pelo backend futuro Replit. Não conectar, publicar ou transmitir dados nesta etapa. PAXFit/PAXScent são referências de família, não setores dentro do comparador.
