# Conexão futura ao backend Replit

## Limite atual

Não há URL, credencial, fetch, WebSocket ou integração ativa. O arquivo `.env.example` é apenas documentação. Não coloque segredos em `VITE_*`: todo valor com esse prefixo é público no navegador.

## Divisão de responsabilidades

**Neste projeto Lovable:** telas, validações imediatas, contratos TypeScript, adaptadores HTTP futuros, estados de carregamento/erro e apresentação.

**No Replit:** Node + PostgreSQL, contas e sessões, autorização, documentos privados, consentimentos, ofertas, estoque, pedidos, pagamentos, webhooks, auditoria e retenção.

## Adaptação sem reescrever telas

1. Implantar e testar a API no Replit.
2. Configurar `VITE_PAXPRICE_API_URL` somente com a origem HTTPS pública da API.
3. Criar implementações de `AuthService`, `VaultService`, `QuoteAdapterService`, `PharmacyB2BService` e `CheckoutService` que chamem a API.
4. Trocar somente as implementações exportadas em `src/services/api.ts`; manter os tipos consumidos pelas telas.
5. Repetir no servidor todas as regras dos testes locais.
6. Testar sessão, permissões, erros, cancelamento, rede e recibo antes de declarar integração concluída.

## Endpoints propostos

| Método | Caminho | Finalidade |
|---|---|---|
| POST | `/v1/auth/login` | Sessão real, sem dados clínicos no token |
| POST | `/v1/auth/logout` | Encerrar sessão |
| GET | `/v1/me` | Perfil comercial do titular autenticado |
| POST | `/v1/prescriptions/resolve` | Resgate por código no corpo HTTPS |
| POST | `/v1/prescriptions/upload-intent` | Intenção de upload privado, com limites |
| GET | `/v1/prescriptions` | Somente documentos do titular |
| GET | `/v1/prescriptions/:id/download` | URL privada curta ou bytes autorizados |
| POST | `/v1/consents` | Finalidade, versão e data no servidor |
| POST | `/v1/quotes/search` | Fórmula anonimizada e critérios; sem CPF/nome |
| POST | `/v1/pharmacy/bids` | Lance de participante autorizado |
| POST | `/v1/orders` | Recalcular oferta, frete, estoque e total |
| GET | `/v1/orders/:id` | Somente pedido do titular |
| POST | `/v1/webhooks/payment` | Assinatura e idempotência do provedor |

O contrato inicial está em `public/downloads/paxprice-openapi.yaml`. Ajuste-o à API real antes de implementar o adaptador.

## Modelo PostgreSQL sugerido

Tabelas conceituais, não migrations deste frontend:

- `users`: id, nome, email normalizado único, telefone, cidade_uf, timestamps.
- `sessions`: hash do token, usuário, expiração, revogação; nunca senha ou token em texto puro.
- `prescriptions`: id, owner_id, origem, payload clínico criptografado, objeto privado, timestamps.
- `consents`: id, prescription_id, subject_id, finalidade, versão, data, revogação.
- `pharmacies`: id, razão social, status de verificação, licenças e revisões; não marcar verificada sem evidência.
- `quotes`: id, prescription_id, pharmacy_id, preço, frete, prazo, expiração, status.
- `orders`: id, owner_id, quote_id, total calculado, endereço protegido, pagamento e status.
- `payment_events`: evento único, assinatura verificada, payload e processamento idempotente.
- `audit_events`: ator, ação, recurso, data e metadados mínimos.

Use migrations e transações no Replit. IDs internos não devem expor sequência ou informação clínica. Não referencie usuários de outro domínio PAX como se houvesse sessão compartilhada.

## Autenticação e autorização

Prefira cookie `HttpOnly`, `Secure`, `SameSite=Lax` emitido pela API, com CORS restrito à origem exata do PAXPrice. Se frontend e API usarem domínios diferentes, avalie `SameSite=None; Secure`, CSRF e CORS com credenciais; nunca use `Access-Control-Allow-Origin: *` com credenciais.

Cada consulta deve verificar o titular do recurso no servidor. Um perfil local, papel no token ou campo enviado pelo navegador não prova autorização. Farmácia só acessa oportunidades permitidas e nunca recebe identidade antes da etapa juridicamente autorizada.

## Documentos e dados de saúde

- Upload privado, MIME e extensão não bastam: inspecionar assinatura e conteúdo no servidor.
- Limitar tamanho, páginas e taxa; usar antimalware e fila isolada quando necessário.
- Não registrar documento ou dados clínicos em logs, analytics ou URLs.
- Definir retenção, eliminação, exportação e direitos dos titulares.
- Avaliar o art. 11 §4 da LGPD e finalidade de cada compartilhamento com assessoria especializada.
- Não usar dados de saúde para segmentação publicitária ou vantagem econômica indevida.

## Ofertas e pedidos

O servidor calcula total = preço + frete, valida prazo e estoque, aplica o mesmo desempate público e impede alteração de participante, preço ou quantidade pelo navegador. PARLAB não recebe privilégio. Ofertas patrocinadas devem ser separadas da lista orgânica.

Pedido e pagamento exigem idempotência. Não confie em redirect, status local ou webhook sem assinatura. Não armazene número de cartão; use provedor apropriado. Recibo local não é confirmação financeira.

## Checklist de ativação

- [ ] Revisão jurídica/sanitária e contratos entre participantes.
- [ ] Licenças, responsabilidade técnica e escopo de cada farmácia verificados.
- [ ] Testes de autorização horizontal/vertical e propriedade de documentos.
- [ ] Migrações, backups, retenção e eliminação testados.
- [ ] Consentimento versionado e revogável.
- [ ] CORS, CSRF, cookies, rate limit, logs mínimos e secrets no Replit.
- [ ] Preço/frete/estoque recalculados e lances auditáveis.
- [ ] Pagamento/webhooks idempotentes e conciliação.
- [ ] Testes de rede e falha no frontend, sem afirmar sucesso antes da resposta real.
