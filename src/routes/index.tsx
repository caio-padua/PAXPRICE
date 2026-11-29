import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, FileLock2, Scale, ShieldCheck, SlidersHorizontal, Store } from "lucide-react";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("PAXPrice · Compare fórmulas com clareza", "Compare preço total e prazo de fórmulas manipuladas com critérios abertos e liberdade de escolha."),
  component: HomePage,
});

function HomePage() {
  return <>
    <div className="container hero">
      <div>
        <span className="eyebrow">Comparação independente de fórmulas</span>
        <h1>PAX PRICE<em>A escolha é sua.</em></h1>
        <p className="lead">Coloque preço total e prazo lado a lado. Compare participantes sem recomendação comercial escondida e decida com informação clara.</p>
        <div className="button-row hero-actions"><Link to="/cotacao" className="button button-primary">Comparar minha receita<ArrowRight size={17} /></Link><a href="#como-funciona" className="button button-secondary">Como funciona</a></div>
        <p className="hero-note"><ShieldCheck size={16} />Sem conta obrigatória · sem dados pessoais na URL</p>
      </div>
      <div className="hero-visual" aria-label="Exemplo visual de comparação">
        <div className="comparison-preview">
          <div className="preview-top"><div><span className="eyebrow">Exemplo de comparação</span><strong>Vitamina D3 · 50.000 UI</strong></div><span className="preview-badge">4 ofertas</span></div>
          <div className="preview-row featured"><span>Vita Magistral</span><strong>R$ 79,50</strong><small>Menor preço total · 4 dias úteis</small></div>
          <div className="preview-row"><span>Centro Magistral</span><strong>R$ 84,90</strong><small>Menor prazo · 1 dia útil</small></div>
          <div className="preview-row"><span>PARLAB</span><strong>R$ 89,90</strong><small>Participante comum · 3 dias úteis</small></div>
          <div className="preview-footer"><Scale size={16} />Ordenação neutra, inclusive para a marca própria.</div>
        </div>
      </div>
    </div>
    <div className="metrics" aria-label="Critérios de comparação">
      <div className="metric"><strong>Total</strong><span>Fórmula + entrega, sem surpresa</span></div>
      <div className="metric"><strong>Prazo</strong><span>Dias úteis na mesma medida</span></div>
      <div className="metric"><strong>Desempate</strong><span>Critério público e determinístico</span></div>
    </div>
    <section className="section" id="como-funciona">
      <div className="container"><div className="section-heading"><div><span className="eyebrow">Do documento à escolha</span><h2>Simples para quem compara.</h2></div><p>Você controla a entrada, autoriza a finalidade da cotação e só então visualiza as ofertas.</p></div>
        <div className="card-grid">
          <article className="bevel-panel info-card"><div className="icon-box"><FileLock2 /></div><h3>1. Apresente a fórmula</h3><p>Use o código de teste ou a amostra fornecida. A entrada direta não exige cofre nem cadastro.</p></article>
          <article className="bevel-panel info-card"><div className="icon-box"><SlidersHorizontal /></div><h3>2. Escolha o critério</h3><p>Ordene por preço total ou prazo. O desempate usa o identificador público da oferta.</p></article>
          <article className="bevel-panel info-card"><div className="icon-box"><Store /></div><h3>3. Decida livremente</h3><p>Compare participantes nas mesmas condições. PARLAB não recebe posição preferencial.</p></article>
        </div>
      </div>
    </section>
    <section className="light-section section">
      <div className="container"><div className="section-heading"><div><span className="eyebrow">Arquitetura de confiança</span><h2>Transparência em cada etapa.</h2></div><Link to="/transparencia" className="button button-secondary">Ver compromissos<ArrowRight size={16} /></Link></div>
        <div className="steps">
          <article className="step"><h3>Dados sob controle</h3><p>O payload da comparação exclui nome e CPF. Receitas e arquivos ficam apenas na memória desta prévia.</p></article>
          <article className="step"><h3>Sem falsa credencial</h3><p>Participantes e licenças não são apresentados como verificados antes de uma validação real.</p></article>
          <article className="step"><h3>Pronto para evoluir</h3><p>Contratos TypeScript separam a experiência das futuras APIs e do banco PostgreSQL no Replit.</p></article>
        </div>
      </div>
    </section>
    <section className="section-compact"><div className="container bevel-panel form-panel"><div className="section-heading"><div><span className="eyebrow">Para farmácias</span><h2>Receba oportunidades. Envie sua proposta.</h2></div><div><p>Fórmulas sem identificação do cliente e lances comparáveis pelo mesmo critério.</p><Link to="/farmacia" className="button button-primary">Conhecer o portal<ArrowRight size={16} /></Link></div></div><p className="muted"><Check size={15} /> Participação e licenças dependem de verificação antes da operação real.</p></div></section>
  </>;
}
