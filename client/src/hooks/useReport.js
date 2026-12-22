import { useEffect, useState } from "react";

// Loads a report. While the next one is on its way the last one stays on
// screen, and a report that includes today refreshes every 30 seconds.
export default function useReport(url) {
  const [result, setResult] = useState({
    url: null,
    shown: null,
    report: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    let timer;
    // A failed refresh keeps its figures. A failed new choice shows none, so
    // one branch's numbers are never left under another's name.
    const fail = (error) =>
      setResult((old) => ({
        url,
        error,
        shown: old.shown === url ? url : null,
        report: old.shown === url ? old.report : null,
      }));

    async function load() {
      let refresh = true;
      try {
        const res = await fetch(url);
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok) {
          setResult({ url, shown: url, report: data, error: null });
          refresh = data.isCurrent;
        } else {
          fail({ status: res.status, message: data.message });
        }
      } catch {
        if (cancelled) return;
        fail({ message: "Couldn't reach the server. Trying again..." });
      }
      if (refresh) timer = setTimeout(load, 30000);
    }
    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [url]);

  return {
    report: result.report,
    error: result.url === url ? result.error : null,
    loading: result.url !== url,
  };
}
