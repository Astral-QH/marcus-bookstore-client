import { useEffect, useState } from "react";
import { api, getErrorMessage } from "../services/api";
export function useData<T>(path: string) {
  const [version, refresh] = useState(0);
  const [state, set] = useState<{ path: string; data?: T; error?: string }>({
    path: "",
  });
  useEffect(() => {
    if (!path) return;
    const ctrl = new AbortController();
    api
      .get<T>(path, { signal: ctrl.signal })
      .then(({ data }) => {
        if (!ctrl.signal.aborted) set({ data, path });
      })
      .catch((err) => {
        if (!ctrl.signal.aborted) set({ error: getErrorMessage(err), path });
      });
    return () => ctrl.abort();
  }, [path, version]);
  return {
    ...(path === state.path ? state : {}),
    reload: () => refresh((x) => x + 1),
  };
}
