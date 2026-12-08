import { useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircleQuestion, Send, LoaderCircle, Trash2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoComposition, type Quote } from "@/services/api";
import { brl } from "@/lib/demo";
import { quoteTotal } from "@/lib/paxprice-rules";
import { anonymousOffers, offerQuestionSchema, type OfferExplanation } from "@/lib/offer-questions";
import { explainOfferQuestion } from "@/lib/offer-questions.functions";

export function OfferQuestions({ offers }: { offers: Quote[] }) {
  const explain = useServerFn(explainOfferQuestion);
  const [selected, setSelected] = useState<string[]>(() => offers.slice(0, 2).map(offer => offer.id));
  const [question, setQuestion] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<OfferExplanation | null>(null);
  const [answeredQuestion, setAnsweredQuestion] = useState("");
  const revision = useRef(0);
  const inFlight = useRef(false);
  const chosen = selected.flatMap(id => { const offer = offers.find(item => item.id === id); return offer ? [offer] : []; });

  function clearAnswer() { revision.current += 1; setAnswer(null); setError(""); setAnsweredQuestion(""); }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (inFlight.current) return;
    const parsed = offerQuestionSchema.safeParse({ pergunta: question, consentimentoIA: consent, referencia: demoComposition, ofertas: anonymousOffers(chosen) });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira a pergunta e as ofertas selecionadas."); return; }
    clearAnswer();
    const current = revision.current;
    inFlight.current = true; setBusy(true);
    try {
      const result = await explain({ data: parsed.data });
      if (revision.current !== current) return;
      if (result.ok) { setAnswer(result.explicacao); setAnsweredQuestion(parsed.data.pergunta); }
      else setError(result.erro);
    } catch { if (revision.current === current) setError("Não foi possível consultar a IA. Sua pergunta foi mantida; tente novamente quando o serviço estiver disponível."); }
    finally { inFlight.current = false; setBusy(false); }
  }

  return <section className="offer-questions" aria-labelledby="offer-questions-title">
    <div className="question-heading"><MessageCircleQuestion size={26} /><div><span className="eyebrow">Dúvidas sobre a comparação · IA</span><h3 id="offer-questions-title">O que muda entre estas ofertas?</h3></div></div>
    <form className="form-stack" onSubmit={event => void submit(event)}>
      <fieldset className="question-offers" disabled={busy}><legend>Ofertas para esta pergunta · escolha de 2 a 4</legend>
        {offers.map(offer => <label className="checkbox" key={offer.id}><input type="checkbox" aria-label={`Comparar com IA: ${offer.farmacia} · ${offer.id}`} checked={selected.includes(offer.id)} disabled={!selected.includes(offer.id) && selected.length >= 4} onChange={event => { clearAnswer(); setSelected(event.target.checked ? [...selected, offer.id] : selected.filter(id => id !== offer.id)); }} /><span><strong>{offer.farmacia}</strong> · {brl(quoteTotal(offer))} · {offer.prazoDias} {offer.prazoDias === 1 ? "dia útil" : "dias úteis"}{offer.substituicao ? " · composição diferente" : ""}<small>{selected.includes(offer.id) ? `Oferta ${selected.indexOf(offer.id) + 1} na resposta` : offer.id}</small></span></label>)}
      </fieldset>
      <label className="field">Sua dúvida<textarea className="textarea" aria-label="Sua dúvida sobre as ofertas" value={question} disabled={busy} maxLength={1200} onChange={event => { clearAnswer(); setQuestion(event.target.value); }} placeholder="O que muda ao trocar o óleo de girassol pelo óleo de arroz? O que devo confirmar?" /><span>{question.length}/1200</span></label>
      <p className="muted question-privacy">Não informe nome, CPF, contato, sintomas ou dados pessoais. Somente sua pergunta e os dados declarados das ofertas escolhidas serão enviados ao AI Gateway; nenhum arquivo de receita será enviado. A pergunta e a resposta ficam salvas sem nome, para a administração do PAXPrice ler e melhorar o atendimento.</p>
      <label className="checkbox"><input type="checkbox" aria-label="Autorizar envio à IA" checked={consent} onChange={event => { clearAnswer(); setConsent(event.target.checked); }} /><span>Autorizo o envio da pergunta e da composição das ofertas selecionadas para esta explicação por IA e o registro da pergunta e da resposta, sem meu nome.</span></label>
      <div className="button-row"><Button variant="pax" size="pax" className="button button-primary" disabled={busy || !consent || chosen.length < 2 || question.trim().length < 3} type="submit">{busy ? <LoaderCircle size={17} className="question-loading" /> : <Send size={17} />}{busy ? "Analisando as diferenças…" : "Enviar dúvida"}</Button><Button variant="pax" size="pax" className="button button-secondary" type="button" disabled={busy} onClick={() => { clearAnswer(); setQuestion(""); setConsent(false); }}><Trash2 size={16} />Limpar pergunta</Button></div>
    </form>
    {error && <p className="notice notice-error question-feedback" role="alert">{error}</p>}
    <div aria-live="polite" aria-busy={busy}>
      {answer && <div className="question-answer"><span className="eyebrow">Explicação gerada por IA</span><p className="question-original">{answeredQuestion}</p><p>{answer.resumo}</p>{answer.diferencas.length > 0 && <><h4>Diferenças entre as ofertas</h4><ul>{answer.diferencas.map((item, index) => <li key={index}>{item}</li>)}</ul></>}<h4>Confirme com um farmacêutico</h4><ul>{answer.confirmarComFarmaceutico.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
    </div>
    <p className="notice question-feedback"><ShieldCheck size={17} /><span>A IA pode errar. Esta explicação não é uma prescrição, não comprova equivalência clínica e não autoriza substituições. A avaliação profissional continua necessária.</span></p>
  </section>;
}