import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CreditCard, Info, LockKeyhole, MapPin, QrCode } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { api, type Quote } from "@/services/api";
import { brl, syntheticDelivery } from "@/lib/demo";
import { quoteTotal } from "@/lib/paxprice-rules";
import { seo } from "@/lib/seo";
import { CompositionDetails } from "@/components/CompositionDetails";

export const Route = createFileRoute("/checkout")({
  head: () => seo("Finalizar comparação · PAXPrice", "Revise oferta, endereço de exemplo e forma de pagamento sem cobrança real."),
  component: CheckoutPage,
});

type Selection = { quote: Quote; prescriptionId: string; quantidade: number } | null;

function CheckoutPage() {
  const navigate = useNavigate();
  const [selection, setSelection] = useState<Selection>(null);
  const [ready, setReady] = useState(false);
  const [payment, setPayment] = useState<"pix" | "cartao">("pix");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setSelection(api.quotes.selecionada()); setReady(true); }, []);

  async function finish() {
    if (!selection) return;
    setBusy(true); setError("");
    try {
      const order = await api.quotes.finalizar({ quoteId: selection.quote.id, prescriptionId: selection.prescriptionId, quantidade: selection.quantidade, consentAccepted: true, entrega: syntheticDelivery, pagamento: payment });
      await navigate({ to: "/recibo/$id", params: { id: order.id } });
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível concluir."); }
    finally { setBusy(false); }
  }

  if (ready && !selection) return <div className="narrow-container section"><div className="empty-state"><h1>Escolha uma oferta primeiro.</h1><p className="muted">A seleção fica em memória e precisa ser refeita após recarregar a página.</p><Link to="/cotacao" className="button button-primary">Iniciar comparação</Link></div></div>;

  return <>
    <PageHero eyebrow="Revisão final" title="Tudo claro antes de concluir.">Confira a oferta, a entrega e o pagamento. Nenhum número de cartão ou código PIX será solicitado.</PageHero>
    <div className="container section-compact">
      <div className="notice"><Info size={17} /><span>Prévia de testes — sem envio, cobrança, reserva de estoque ou entrega real.</span></div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {selection && <div className="checkout-grid section-compact">
        <section className="bevel-panel">
          <span className="eyebrow"><MapPin size={14} /> Entrega</span><h2>Endereço de exemplo</h2>
          <div className="form-grid">
            <label className="field field-full">Destinatário<input className="input" readOnly value={syntheticDelivery.destinatario} /></label>
            <label className="field">CEP<input className="input" readOnly value={syntheticDelivery.cep} /></label>
            <label className="field">Cidade / UF<input className="input" readOnly value={syntheticDelivery.cidade_uf} /></label>
            <label className="field field-full">Endereço<input className="input" readOnly value={`${syntheticDelivery.endereco}, ${syntheticDelivery.numero}`} /></label>
          </div>
          <fieldset className="section-compact"><legend><strong>Forma de pagamento</strong></legend><div className="radio-row"><label><input type="radio" name="payment" checked={payment === "pix"} onChange={() => setPayment("pix")} /><QrCode size={17} />PIX</label><label><input type="radio" name="payment" checked={payment === "cartao"} onChange={() => setPayment("cartao")} /><CreditCard size={17} />Cartão</label></div></fieldset>
          <p className="muted"><LockKeyhole size={14} /> Os campos são fixos para impedir a entrada de dados pessoais nesta prévia.</p>
        </section>
        <aside className="bevel-panel order-summary">
          <span className="eyebrow">Sua escolha</span><h2>{selection.quote.farmacia}</h2><p className="muted">{selection.quote.alvara}</p>
          <CompositionDetails quote={selection.quote} />
          <div className="summary-line"><span>Fórmula</span><strong>{brl(selection.quote.preco)}</strong></div><div className="summary-line"><span>Entrega · {selection.quote.prazoDias} dias úteis</span><strong>{brl(selection.quote.frete)}</strong></div>
          <div className="summary-total"><span>Total</span><strong>{brl(quoteTotal(selection.quote))}</strong></div>
          <div className="button-row section-compact"><Link to="/cotacao" className="button button-secondary">Voltar às ofertas</Link><Button variant="pax" size="pax" className="button button-primary" disabled={busy} onClick={() => void finish()}>Concluir pedido de teste</Button></div>
        </aside>
      </div>}
    </div>
  </>;
}
