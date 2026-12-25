import { useState } from "react";

export const field =
  "rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--foreground)]";
export const primary = "rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white";
export const card =
  "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--foreground)]";

export function useAction(reload: () => void) {
  const [message, setMessage] = useState("");

  const run = async (request: () => Promise<unknown>) => {
    setMessage("");
    try {
      await request();
      reload();
      return true;
    } catch (e) {
      setMessage((e as Error).message);
      return false;
    }
  };

  return { message, run };
}
