# PAXPrice · Design System Linha Cobre

## Recomendação cromática

**Azul-petróleo profundo + cobre escovado + marfim.** O petróleo comunica precisão e confiança; o cobre diferencia a etapa financeira sem repetir o ouro/bordô do PAXLAB, o marinho/platina do PAXFit, o jade/ouro do PAXScent ou o eucalipto/platina proposto ao PAXHOME.

- Base petróleo: `#15383D`.
- Primária: `#16434A`.
- Cobre: `#D2A078`.
- Marfim de leitura: `#F3EEE5`.
- Texto principal: `#F7F2E9`.

Os valores centrais ficam em `src/styles/theme-tokens.css`; componentes não definem cores isoladas.

## Convenção visual

Este é um **design system documentado**, não a alegação de uma skill formal instalada. Reaproveita a linguagem estrutural PAX:

- risca dupla a 170°, ciclo de 22 px, nunca grade cruzada;
- tecido fixo enquanto o conteúdo rola;
- painéis retangulares acetinados em up bevel;
- botões com inset bevel no hover e ao pressionar;
- logo retangular tipográfico, sem fundo preto e sem distorção;
- foco visível, responsividade e `prefers-reduced-motion`.

## Tipografia

Georgia/Times para títulos e Segoe UI/Helvetica/Arial para interface. Todas são pilhas locais, sem download externo.

## Componentes

Logo, cabeçalho responsivo, cartões de oferta, painéis de formulário, cofre, checkout, recibo, portal B2B, avisos contextuais, rodapé comum e documentação pública. Avisos de teste aparecem somente junto a ações sensíveis.

## Complemento de identidade

Consulte `FAMILIA_PAX_ARQUITETURA.md` para três paletas e as características das lojas. A escolha de cores é autônoma; o forro fixo 170°/22 px, os bevels e o logo proporcional são obrigatórios. A referência histórica skill-layout-paxter não foi confirmada como skill instalada. As duas paletas alternativas são propostas, não temas já implementados.
