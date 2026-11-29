// EXEMPLO FUTURO — fora de src e não compilado. Não há integração ativa.
// Só usar após implantar a API real, configurar CORS e autorizar a conexão.
import type { AuthService, LocalSession } from "../src/services/api";

const apiUrl = import.meta.env.VITE_PAXPRICE_API_URL as string | undefined;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiUrl) throw new Error("API Replit não configurada.");
  const response = await fetch(new URL(path, apiUrl), {
    ...init,
    credentials: "include",
    headers: { "content-type": "application/json", ...init?.headers },
  });
  if (!response.ok) throw new Error("A API recusou a operação.");
  return response.json() as Promise<T>;
}

export const replitAuthExample: AuthService = {
  getSession: () => request<LocalSession | null>("/v1/me"),
  entrar: (email, senha) => request<LocalSession>("/v1/auth/login", { method: "POST", body: JSON.stringify({ email, senha }) }),
  cadastrar: () => { throw new Error("Cadastro real exige endpoint e validação próprios."); },
  recuperar: () => { throw new Error("Recuperação real exige endpoint e provedor de e-mail."); },
  sair: () => request<void>("/v1/auth/logout", { method: "POST", body: "{}" }),
};
