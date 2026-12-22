import { useEffect, useState } from "react";
import { getJson } from "../lib/api";

// Loads data from the API. Pass null to wait before fetching.
export default function useFetch(url) {
  const [result, setResult] = useState({ url: null, data: null, error: null });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    getJson(url)
      .then((data) => !cancelled && setResult({ url, data, error: null }))
      .catch((error) => !cancelled && setResult({ url, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [url]);

  // Never hand back data that belongs to a previous URL
  const isCurrent = result.url === url;
  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
  };
}
