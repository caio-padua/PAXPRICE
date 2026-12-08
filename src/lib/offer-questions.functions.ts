import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { explanationSchema, offerQuestionSchema, OFFER_QUESTION_INSTRUCTIONS, questionContext, savedQuestionRow, type OfferExplanation } from "./offer-questions";

type Result = { ok: true; explicacao: OfferExplanation } | { ok: false; erro: string };

// Public: only user-supplied anonymous comparison data, never private account reads.
// The app's CSRF middleware applies; no prescription files or storage operations.
export const explainOfferQuestion = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => offerQuestionSchema.parse(input))
  .handler(async ({ data }): Promise<Result> => {
    setResponseHeader("Cache-Control", "no-store");
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const response = await generateResponse({
        model: "openai/gpt-6.1-sol",
        instructions: OFFER_QUESTION_INSTRUCTIONS,
        input: [{ role: "user", content: JSON.stringify(questionContext(data)) }],
        reasoning: { effort: "low" },
        text: { format: {
          type: "json_schema", name: "explicacao_ofertas", strict: true,
          schema: {
            type: "object", additionalProperties: false,
            properties: {
              resumo: { type: "string" },
              diferencas: { type: "array", items: { type: "string" } },
              confirmarComFarmaceutico: { type: "array", items: { type: "string" } },
            },
            required: ["resumo", "diferencas", "confirmarComFarmaceutico"],
          },
        } },
      });
      const contents = response.output.flatMap(item => item.type === "message" ? item.content : []);
      if (contents.some(item => item.type === "refusal")) return { ok: false, erro: "A IA não pôde responder a essa pergunta. Consulte um farmacêutico." };
      if (response.status !== "completed") return { ok: false, erro: "A explicação não foi concluída. Sua pergunta foi mantida; consulte um farmacêutico." };
      const content = contents.filter(item => item.type === "output_text").map(item => item.text).join("");
      const explicacao = explanationSchema.parse(JSON.parse(content));
      try {
        // Gravação do sistema, após validação e consentimento; a leitura é restrita à administração.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("offer_questions").insert(savedQuestionRow(data, explicacao));
        if (error) console.error("offer-question-save", { code: error.code });
      } catch { console.error("offer-question-save", { code: "unavailable" }); }
      return { ok: true, explicacao };
    } catch (error) {
      if (error instanceof GatewayError) {
        // Correlation only; never log question, composition, raw provider errors or credentials.
        console.error("offer-question-gateway", { code: error.code, status: error.httpStatus, outcome: error.outcome, ids: error.ids });
        if (error.code === "payment_required") return { ok: false, erro: "A IA está sem créditos. O responsável pelo app precisa repor os créditos para continuar." };
        if (error.code === "permission_denied") return { ok: false, erro: "O acesso ao modelo está bloqueado pelas configurações do espaço de trabalho. O responsável precisa liberar o acesso." };
        if (error.code === "rate_limited") return { ok: false, erro: "A IA está recebendo muitas solicitações. Aguarde antes de enviar outra pergunta." };
      }
      return { ok: false, erro: "Não foi possível obter a explicação. Sua pergunta foi mantida e não houve reenvio automático. Consulte um farmacêutico." };
    }
  });