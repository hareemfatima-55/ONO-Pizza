// "Deal 2" comes before "Deal 10". Deals without a number go last, by name.
function dealNumber(name = "") {
  const match = name.match(/deal\s*(?:no\.?|#|-)?\s*(\d+)/i);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

export function sortDeals(deals) {
  return [...deals].sort(
    (a, b) =>
      dealNumber(a.name) - dealNumber(b.name) ||
      String(a.name).localeCompare(String(b.name), undefined, { numeric: true }),
  );
}
