import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ReceiptText } from "lucide-react";
import { api, type LocalOrder } from "@/services/api";
import { brl } from "@/lib/demo";
import { seo } from "@/lib/seo";
import { CompositionDetails } from "@/components/CompositionDetails";

export const Route = createFileRoute("/recibo/$id")({
  head: () => seo("Recibo local · PAXPrice", "Consulte o resumo local da comparação e do pedido de teste, sem cobrança."),
  component: ReceiptPage,
});

function ReceiptPage() {
  const { id } = Route.useParams();
  const [order, setOrder] = useState<LocalOrder | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { void api.checkout.get(id).then(result => { setOrder(result); setReady(true); }); }, [id]);

  if (ready && !order) return <div className="narrow-container section"><div className="empty-state"><ReceiptText size={40} /><h1>Recibo não localizado.</h1><p className="muted">Ele pode ter sido removido com os dados locais deste navegador.</p><Link to="/cotacao" className="button button-primary">Nova comparação</Link></div></div>;
  if (!order) return null;

  return <div className="narrow-container"><section className="bevel-panel receipt">
    <div className="receipt-icon"><Check size={30} /></div><span className="eyebrow">Resumo do pedido de teste</span><h1>Escolha registrada.</h1><p className="lead">Prévia de testes — sem cobrança real, comunicação à farmácia ou geração de entrega.</p>
    <div className="receipt-code"><small>Código local</small><br /><strong>{order.id}</strong></div>
    <CompositionDetails quote={order.quote} />
    {order.revisaoPendente && <p className="substitution-warning">Proposta com alteração · avaliação profissional pendente. Nenhuma substituição foi autorizada por este recibo.</p>}
    {!order.quote.composicao && <p className="muted">Os detalhes da fórmula ficam apenas na sessão e não são salvos neste recibo comercial.</p>}
    <dl className="receipt-details"><div><dt>Participante</dt><dd>{order.quote.farmacia}</dd></div><div><dt>Pagamento</dt><dd>{order.pagamento === "pix" ? "PIX · não processado" : "Cartão · não processado"}</dd></div><div><dt>Entrega</dt><dd>{order.entrega.endereco}, {order.entrega.numero}<br />{order.entrega.cidade_uf}</dd></div><div><dt>Prazo da oferta</dt><dd>{order.quote.prazoDias} dias úteis</dd></div><div><dt>Total</dt><dd><strong>{brl(order.total)}</strong></dd></div><div><dt>Registrado em</dt><dd>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" }).format(new Date(order.criadoEm))}</dd></div></dl>
    <p className="notice">Este recibo comprova apenas a interação local. Não é nota fiscal, confirmação de pagamento ou pedido comercial.</p>
    <div className="button-row section-compact"><Link to="/cotacao" className="button button-primary">Nova comparação</Link><Link to="/" className="button button-secondary">Voltar ao início</Link></div>
  </section></div>;
}
