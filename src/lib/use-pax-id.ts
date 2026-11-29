import { useCallback, useEffect, useState } from "react";
import { api, type LocalSession } from "@/services/api";

export function usePaxId() {
  const [session, setSession] = useState<LocalSession | null>(null);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => {
    setSession(await api.auth.getSession());
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh();
    window.addEventListener("paxprice:local-change", refresh);
    return () => window.removeEventListener("paxprice:local-change", refresh);
  }, [refresh]);

  return { session, ready, refresh };
}
