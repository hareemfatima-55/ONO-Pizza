import {
  branchName,
  count,
  fullDay,
  hourName,
  listOf,
  peakHours,
  plural,
  rupees,
} from "./format";

const share = (part, whole) => Math.round((part / whole) * 100);

// What the comparison figures are measured against, in words
export function comparisonName({ period, isCurrent }) {
  if (isCurrent) return `the same point last ${period}`;
  return `the ${period} before`;
}

// The report in a few plain sentences
export function buildInsights(report) {
  const { totals, previous, days, hours, topItems, branches } = report;
  const lines = [];
  const add = (tone, title, text) => lines.push({ tone, title, text });
  const against = comparisonName(report);

  if (totals.orders > 0 && previous.revenue > 0) {
    const difference = totals.revenue - previous.revenue;
    const percent = share(Math.abs(difference), previous.revenue);
    if (percent === 0) {
      add("neutral", "Sales are level", `About the same as ${against}.`);
    } else {
      add(
        difference > 0 ? "good" : "watch",
        `Sales are ${difference > 0 ? "up" : "down"} ${percent}%`,
        `${rupees(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than ${against}.`,
      );
    }
  } else if (totals.orders > 0) {
    add("neutral", "Nothing to compare with", `There were no sales at ${against}.`);
  }

  const sellingDays = days.filter((d) => d.orders > 0);
  if (sellingDays.length > 1) {
    const best = sellingDays.reduce((a, b) => (b.revenue > a.revenue ? b : a));
    add(
      "good",
      `Best day: ${fullDay(best.date)}`,
      `${rupees(best.revenue)} from ${plural(best.orders, "order")}.`,
    );
  }

  const peaks = peakHours(hours);
  // Only worth saying when some hours clearly stand above the rest
  if (peaks.length > 0 && peaks.length <= 3 && peaks[0].orders > 1) {
    const [first] = peaks;
    if (peaks.length === 1) {
      add(
        "neutral",
        `Busiest hour: ${hourName(first.hour)} – ${hourName((first.hour + 1) % 24)}`,
        `${count(first.orders)} of ${plural(totals.orders, "order")} (${share(first.orders, totals.orders)}%) arrive then. Have the kitchen ready.`,
      );
    } else {
      add(
        "neutral",
        `Busiest hours: ${listOf(peaks.map((p) => hourName(p.hour)))}`,
        `${plural(first.orders, "order")} in each of those hours. Have the kitchen ready.`,
      );
    }
  }

  if (topItems.length > 0) {
    const [top] = topItems;
    add(
      "good",
      `Top seller: ${top.name}`,
      `${count(top.quantity)} sold, bringing in ${rupees(top.revenue)}.`,
    );
  }

  if (branches.length > 1 && totals.revenue > 0) {
    const [leader] = branches;
    const quiet = branches.filter((b) => b.orders === 0);
    add(
      "neutral",
      `${branchName(leader.name)} leads`,
      `${share(leader.revenue, totals.revenue)}% of all sales.` +
        (quiet.length
          ? ` No sales from ${quiet.map((b) => branchName(b.name)).join(" or ")}.`
          : ""),
    );
  }

  const placed = totals.orders + totals.cancelledOrders;
  if (totals.cancelledOrders > 0) {
    add(
      "watch",
      `${plural(totals.cancelledOrders, "order")} cancelled`,
      `${share(totals.cancelledOrders, placed)}% of orders placed, worth ${rupees(totals.cancelledValue)}.`,
    );
  } else if (placed > 0) {
    add("good", "No cancellations", "Every order placed went ahead.");
  }

  return lines;
}
