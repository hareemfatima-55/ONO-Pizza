import Card from "./Card";
import ColumnChart from "./ColumnChart";
import {
  FROM_NOON,
  compact,
  count,
  hourName,
  listOf,
  peakHours,
  plural,
  rupees,
} from "./format";

// Only the stretch of the day that had orders, at least eight hours wide
function busyStretch(hours) {
  const list = FROM_NOON.map((h) => hours[h]);
  let first = list.findIndex((h) => h.orders > 0);
  let last = list.findLastIndex((h) => h.orders > 0);
  while (last - first < 7) {
    if (first > 0) first -= 1;
    if (last - first < 7 && last < 23) last += 1;
  }
  return list.slice(first, last + 1);
}

export default function HoursCard({ report }) {
  const stretch = busyStretch(report.hours);
  const peak = Math.max(...stretch.map((h) => h.orders));

  const bars = stretch.map((h, i) => ({
    key: h.hour,
    label: hourName(h.hour).replace(" ", "").toLowerCase(),
    showLabel: stretch.length <= 10 || i % 2 === 0,
    value: h.orders,
    muted: h.orders < peak,
    title: `${hourName(h.hour)} – ${hourName((h.hour + 1) % 24)}`,
    rows: [
      { label: h.orders === 1 ? "order" : "orders", value: count(h.orders) },
      { label: "in sales", value: rupees(h.revenue) },
    ],
  }));
  const peaks = peakHours(report.hours).map((h) => hourName(h.hour));
  const where = peaks.length > 3 ? `${peaks.length} different hours` : listOf(peaks);

  return (
    <Card
      order={3}
      title="Busiest hours"
      note={`Orders by time of day, Pakistan time. Peak in red: ${plural(peak, "order")} at ${where}.`}
    >
      <ColumnChart
        bars={bars}
        wholeNumbers
        formatTick={compact}
        ariaLabel="Orders for each hour of the day"
      />
    </Card>
  );
}
