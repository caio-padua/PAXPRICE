import { createFileRoute } from "@tanstack/react-router";
import { Download, FileCode2, Network, Palette } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/arquitetura")({
  head: () => seo("Admin · Arquitetura · PAXPrice", "Documentação pública do design system, contratos locais, organograma e futura conexão Replit."),
  component: ArchitecturePage,
});

const contract = `QuoteAdapterService.preparar({ codigo } | { file })
QuoteAdapterService.demonstrar({ consentAccepted, quantidade, ordenarPor })
QuoteAdapterService.autorizar(prescriptionId, accepted) · consentimento() · baixarPdfLivre()
QuoteAdapterService.finalizar({ quoteId, prescriptionId, quantidade, consentAccepted, entrega, pagamento })
VaultService.resgatar(codigo) · upload(file) · baixarOriginal(id)
PharmacyB2BService.oportunidades() · enviarLance(input)
CheckoutService.get(id) · list()`;

export function ArchitecturePage() {
  return <>
    <PageHero eyebrow="Documentação técnica pública" title="Admin · Arquitetura">Painel editorial e técnico da prévia. Não é área autenticada, não protege segredos e não representa controle de acesso.</PageHero>
    <div className="container section-compact">
      <section className="bevel-panel form-panel"><span className="eyebrow">Arquivos prontos</span><h2>Baixe a especificação</h2><p className="muted">Arquivos incluídos no frontend são publicamente acessíveis. Não use este espaço para dados reservados.</p><div className="button-row"><a className="button button-primary" href="/downloads/paxprice-arquitetura.txt" download><Download size={16} />Baixar arquitetura</a><a className="button button-secondary" href="/downloads/paxprice-contratos.json" download><FileCode2 size={16} />Baixar contratos JSON</a><a className="button button-secondary" href="/downloads/paxprice-openapi.yaml" download><Download size={16} />Baixar OpenAPI</a></div></section>
      <div className="card-grid section-compact">
        <section className="bevel-panel info-card"><div className="icon-box"><Palette /></div><h3>Design system próprio</h3><p>Azul-petróleo profundo e cobre escovado. Risca dupla a 170° em ciclo de 22 px, forro fixo e painéis acetinados em relevo. Tokens em theme-tokens.css.</p></section>
        <section className="bevel-panel info-card"><div className="icon-box"><Network /></div><h3>Organograma proposto</h3><p>PAXLAB é vitrine; PARLAB é marca própria proposta; PAXPrice é comparador independente. PAXFit e PAXScent são lojas independentes. PAXCARE é B2C independente do PAXMED; PAXHOME e Nurse Care são propostas. Sem vínculos ou integrações presumidos.</p></section>
        <section className="bevel-panel info-card"><div className="icon-box"><FileCode2 /></div><h3>Backend Replit</h3><p>Nenhuma conexão está ativa. Os adaptadores locais podem ser substituídos por HTTP mantendo os contratos, com autorização e validações repetidas no servidor.</p></section>
      </div>
      <section className="bevel-panel form-panel"><span className="eyebrow">Contratos em uso</span><h2>Fronteira substituível</h2><pre className="contract">{contract}</pre><p className="muted">Receitas, arquivos e consentimentos usam memória. Perfil comercial e recibos usam apenas chaves paxprice.synthetic.v1.*.</p></section>
      <section className="section-compact"><span className="eyebrow">Referências da versão 2.1</span><h2>Família PAX, projetos independentes.</h2><p className="muted">Petróleo e cobre permanecem no PAXPrice. Grafite/prata/lima e azul aço/níquel/coral são alternativas documentadas, não temas ativos. A convenção visual é documentada; não há skill histórica instalada confirmada.</p><div className="button-row"><a className="button button-secondary" href="/downloads/FAMILIA_PAX_ARQUITETURA.md" download><Download size={16} />Família PAX · arquitetura</a><a className="button button-secondary" href="/downloads/PAXPRICE_CLONE_PROMPT.md" download><FileCode2 size={16} />Blueprint PAXPrice</a></div></section>
    </div>
  </>;
}
