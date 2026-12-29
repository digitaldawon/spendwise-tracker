import { useState, useEffect, useCallback } from "react";
import { financeService } from "../services/finance.service";
export default function useFinance(month) {
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  const key = (month || "current") + ":" + revision;
  useEffect(() => {
    const controller = new AbortController();
    financeService.overview(month, controller.signal).then((data) => {
      if (!controller.signal.aborted) setState({ key, data, error: "", loading: false });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ key, data: null, error: error.response?.data?.message || "Unable to load your finances. Please try again.", loading: false });
    });
    return () => controller.abort();
  }, [month, key]);
  return { ...(state?.key === key ? state : { data: null, error: "", loading: true }), refresh };
}
