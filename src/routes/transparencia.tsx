import { createFileRoute } from "@tanstack/react-router";
import { CircleDashed, ExternalLink, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/transparencia")({
  head: () => seo("Transparência e Conformidade · PAXPrice", "Critérios de neutralidade, privacidade, liberdade de escolha e pendências para operação real."),
  component: TransparencyPage,
});

const sources = [
  { label: "Lei Geral de Proteção de Dados · arts. 6, 11 e 18", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" },
  { label: "Código de Defesa do Consumidor · arts. 6, 31 e 49", url: "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm" },
  { label: "ANVISA · RDC 67/2007", url: "https://antigo.anvisa.gov.br/documents/10181/2718376/RDC_67_2007_COMP.pdf" },
  { label: "Código de Ética Médica · arts. 68 e 69", url: "https://cem.cfm.org.br/" },
];

export function TransparencyPage() {
  return <>
    <PageHero eyebrow="Informação pública essencial" title="Transparência e Conformidade">Critérios de funcionamento, limites da experiência e pontos que exigem revisão antes de qualquer operação real.</PageHero>
    <div className="container section-compact legal-layout">
      <nav className="bevel-panel legal-nav" aria-label="Nesta página"><a href="#neutralidade">Neutralidade</a><a href="#privacidade">Privacidade</a><a href="#escolha">Liberdade de escolha</a><a href="#fontes">Fontes oficiais</a><a href="#revisao">Revisão pendente</a></nav>
      <div className="legal-content">
        <section className="bevel-panel" id="neutralidade"><ShieldCheck className="copper" /><h2>Neutralidade da comparação</h2><p>A ordenação por preço considera fórmula + frete, depois prazo e ID público. A ordenação por prazo considera prazo, depois preço total e ID. A PARLAB participa sem privilégio de posição.</p><p>Ofertas patrocinadas, se existirem no futuro, devem ficar separadas e identificadas, sem alterar a lista orgânica.</p></section>
        <section className="bevel-panel" id="privacidade"><h2>Privacidade e dados de saúde</h2><p>Nesta prévia, receitas, arquivos e aceites permanecem apenas em memória. O payload de comparação exclui nome e CPF. Não coloque dados de saúde, identidade ou tokens em URLs.</p><p>Na operação futura, finalidade, base legal, minimização, retenção, segurança, direitos dos titulares e o limite do art. 11 §4 da LGPD precisam de avaliação especializada.</p></section>
        <section className="bevel-panel" id="escolha"><h2>Liberdade da receita</h2><p>O cliente pode baixar seu documento e escolher onde apresentá-lo. A comparação não deve induzir vínculo entre prescritor, farmácia ou marca. Nenhuma oferta desta prévia é recomendação clínica.</p><p>Prescrição, dispensação e publicidade de medicamentos dependem das normas sanitárias aplicáveis e da análise do caso concreto.</p></section>
        <section className="bevel-panel" id="fontes"><h2>Fontes normativas iniciais</h2><p>Referências para estudo, não parecer jurídico nem declaração de conformidade.</p><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}<ExternalLink size={13} /></a></li>)}</ul></section>
        <section className="bevel-panel" id="revisao"><h2>Checklist antes da produção</h2><ul className="checklist">{["Revisão jurídica e sanitária do fluxo completo", "Verificação de licenças e responsabilidade técnica de cada participante", "Autenticação e autorização no Replit, sem confiar no perfil local", "Armazenamento privado e política de retenção de documentos", "Consentimento por finalidade, versão e data no servidor", "Validação de preço, frete, estoque e elegibilidade no servidor", "Pagamento e webhooks verificados, sem dados de cartão no frontend", "Revisão de publicidade, cancelamento, consumidor e conflitos de interesse"].map(item => <li key={item}><CircleDashed size={16} /><span>{item} · pendente</span></li>)}</ul></section>
      </div>
    </div>
  </>;
}
