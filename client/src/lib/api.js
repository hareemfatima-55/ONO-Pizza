// GET a JSON resource; throws an Error carrying the HTTP status on failure
async function request(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error(body.message || "Could not load data from the server.");
    error.status = res.status;
    throw error;
  }
  return res.json();
}

// Requests started before the page that needs them has appeared
const early = new Map();
const FRESH_MS = 5000;

export function prefetch(url) {
  const promise = request(url);
  promise.catch(() => {}); // reported later by whoever asks for it
  early.set(url, { promise, startedAt: Date.now() });
}

export function getJson(url) {
  const entry = early.get(url);
  early.delete(url);
  if (entry && Date.now() - entry.startedAt < FRESH_MS) return entry.promise;
  return request(url);
}
