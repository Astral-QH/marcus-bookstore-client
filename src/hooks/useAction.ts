import { useState } from "react";
import { api, getErrorMessage } from "../services/api";
export function useAction(reload?: () => void) {
  const [message, set] = useState(""),
    [busy, lock] = useState(false);
  async function act(
    method: string,
    url: string,
    data?: unknown,
    question?: string,
  ) {
    if (busy || (question && !confirm(question))) return false;
    lock(true);
    set("");
    try {
      await api.request({ method, url, data });
      reload?.();
      set("Đã lưu thay đổi.");
      return true;
    } catch (e) {
      set(getErrorMessage(e));
      return false;
    } finally {
      lock(false);
    }
  }
  return { act, busy, message };
}
