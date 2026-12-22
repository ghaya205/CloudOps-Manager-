import { useEffect } from "react";
import { api, fetchAll, useApi, ALERTS_EVENT, type ApiAlert } from "@/lib/api";

const loadAlerts = () => fetchAll<ApiAlert>("/alerts");

export function useAlerts() {
  const { data, error, reload } = useApi(loadAlerts);

  useEffect(() => {
    window.addEventListener(ALERTS_EVENT, reload);
    const timer = window.setInterval(reload, 30000);
    return () => {
      window.removeEventListener(ALERTS_EVENT, reload);
      window.clearInterval(timer);
    };
  }, [reload]);

  const act = async (id: string, action: "acknowledge" | "resolve") => {
    try {
      await api(`/alerts/${id}/${action}`, "PATCH", {});
      window.dispatchEvent(new Event(ALERTS_EVENT));
    } catch (e) {
      window.alert((e as Error).message);
      reload();
    }
  };

  return { data, error, act };
}

export const severityLabel = {
  CRITICAL: "Critical",
  WARNING: "Warning",
  INFO: "Info",
} as const;
