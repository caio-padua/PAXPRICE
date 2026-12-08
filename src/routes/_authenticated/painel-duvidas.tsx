import { useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Info, LogOut, MessageCircleQuestion, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { deleteSavedQuestion, listSavedQuestions } from "@/lib/saved-questions.functions";
import { brl } from "@/lib/demo";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/painel-duvidas")({
  head: () => seo("Painel de dúvidas · PAXPrice", "Leia as dúvidas enviadas na comparação de ofertas, sem identificação de clientes."),
  loader: () => listSavedQuestions(),
  component: QuestionPanelPage,
  errorComponent: () => <div className="container section-compact"><p className="notice notice-error" role="alert">Não foi possível carregar as dúvidas. Recarregue a página.</p></div>,
});

function QuestionPanelPage() {
  const result = Route.useLoaderData();
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteSavedQuestion);
  const [error, setError] = useState("");

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  async function removeQuestion(id: string) {
    if (!window.confirm("Excluir esta dúvida definitivamente?")) return;
    setError("");
    try { await remove({ data: { id } }); await router.invalidate(); }
    catch { setError("Não foi possível excluir esta dúvida."); }
  }

  const when = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
  return <>
    <PageHero eyebrow="Painel de dúvidas" title="O que os clientes perguntam.">Perguntas enviadas na comparação e a explicação que receberam, sem nome nem contato.</PageHero>
    <div className="container section-compact">
      <div className="button-row"><Button asChild variant="pax" size="pax" className="button button-secondary"><Link to="/painel-ofertas">Painel de ofertas</Link></Button><Button variant="pax" size="pax" className="button button-ghost" onClick={() => void signOut()}><LogOut size={16} />Sair</Button></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {!result.admin ? <p className="notice notice-error section-compact" role="alert">Esta conta não tem permissão para ler as dúvidas. Saia e entre com a conta da administração.</p> : result.itens.length === 0 ? <div className="empty-state"><MessageCircleQuestion size={36} /><h2>Nenhuma dúvida ainda</h2><p className="muted">As dúvidas enviadas na comparação aparecem aqui.</p></div> : <section className="section-compact">
        <span className="eyebrow">{result.itens.length === 1 ? "1 dúvida" : `${result.itens.length} dúvidas`} · mais recentes primeiro</span>
        <div className="alternative-grid saved-questions">{result.itens.map(item => <article className="bevel-panel info-card saved-question" key={item.id}>
          <div className="panel-offer-head"><div><span className="eyebrow">{when.format(new Date(item.criadoEm))}</span><h3>{item.pergunta}</h3></div><Button variant="pax" size="pax" className="button button-ghost" aria-label="Excluir dúvida" title="Excluir dúvida" onClick={() => void removeQuestion(item.id)}><Trash2 size={16} /></Button></div>
          <ul className="saved-question-offers">{item.ofertas.map(offer => <li key={offer.rotulo}><strong>{offer.rotulo}</strong><span>{brl(offer.preco + offer.frete)} · {offer.prazoDias} {offer.prazoDias === 1 ? "dia útil" : "dias úteis"}</span><span>{offer.composicao ? offer.composicao.ingredientes.map(part => `${part.nome} ${part.dose}`).join(" · ") : "Composição não informada"}</span></li>)}</ul>
          <h4>Resposta da IA</h4><p>{item.resumo}</p>
          {item.diferencas.length > 0 && <><h4>Diferenças apontadas</h4><ul>{item.diferencas.map((text, index) => <li key={index}>{text}</li>)}</ul></>}
          {item.confirmar.length > 0 && <><h4>Para confirmar com um farmacêutico</h4><ul>{item.confirmar.map((text, index) => <li key={index}>{text}</li>)}</ul></>}
        </article>)}</div>
      </section>}
      <div className="notice section-compact"><Info size={17} /><span>As dúvidas são guardadas sem nome, e-mail, CPF ou telefone. Nenhum arquivo de receita é salvo.</span></div>
    </div>
  </>;
}
