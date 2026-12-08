import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type SavedOffer = { rotulo: string; preco: number; frete: number; prazoDias: number; composicao: { ingredientes: { nome: string; dose: string; tipo: string }[]; forma: string; quantidade: number } | null };
export type SavedQuestion = { id: string; criadoEm: string; pergunta: string; ofertas: SavedOffer[]; resumo: string; diferencas: string[]; confirmar: string[] };
type ListResult = { admin: false } | { admin: true; itens: SavedQuestion[] };

// Leitura reservada à administradora: o papel é conferido aqui e novamente pelas regras do banco.
export const listSavedQuestions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ListResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { admin: false };
    const { data, error } = await context.supabase.from("offer_questions").select("id, created_at, pergunta, ofertas, resumo, diferencas, confirmar").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("Não foi possível carregar as dúvidas.");
    return { admin: true, itens: data.map(row => ({ id: row.id, criadoEm: row.created_at, pergunta: row.pergunta, ofertas: row.ofertas as unknown as SavedOffer[], resumo: row.resumo, diferencas: row.diferencas as unknown as string[], confirmar: row.confirmar as unknown as string[] })) };
  });

export const deleteSavedQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: removed, error } = await context.supabase.from("offer_questions").delete().eq("id", data.id).select("id");
    if (error || removed.length === 0) throw new Error("Não foi possível excluir esta dúvida.");
    return { ok: true };
  });
