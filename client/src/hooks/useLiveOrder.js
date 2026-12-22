import { useEffect, useState } from "react";
import useFetch from "./useFetch";

// An order that re-checks itself every 5 seconds (simpler than a live
// connection, and free to run), until it is cancelled.
export default function useLiveOrder(id) {
  const url = `/api/orders/${id}`;
  const first = useFetch(url);
  const [latest, setLatest] = useState(null);

  const current = latest && latest._id === first.data?._id ? latest : first.data;
  const finished = current?.status === "cancelled";

  useEffect(() => {
    if (finished) return;
    let stopped = false;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const order = await res.json();
          if (!stopped) setLatest(order);
        }
      } catch {
        // A single failed check isn't worth showing an error for
      }
    }, 5000);
    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [url, finished]);

  return { data: current, error: first.error };
}
