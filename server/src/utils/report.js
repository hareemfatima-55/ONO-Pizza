// The sums behind the weekly and monthly reports.
//
// Dates are worked out in Pakistan time (UTC+5, no daylight saving). ONO trades
// past midnight, so a "day" runs from 6 AM to 6 AM: an order placed at 1 AM on
// Sunday belongs to Saturday night.
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const PAKISTAN_OFFSET = 5 * HOUR;
export const DAY_STARTS_AT = 6; // o'clock, Pakistan time
const SHIFT = DAY_STARTS_AT * HOUR - PAKISTAN_OFFSET;

// Days are counted as whole numbers (days since 1 January 1970)
const dayOf = (time) => Math.floor((time - SHIFT) / DAY);
const startOfDay = (day) => day * DAY + SHIFT;
const dateText = (day) => new Date(day * DAY).toISOString().slice(0, 10);

// "2026-11-30" -> day number, or null when it isn't a real date
export function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const time = Date.parse(`${text}T00:00:00Z`);
  const day = time / DAY;
  return Number.isInteger(day) && dateText(day) === text ? day : null;
}

// The week (Monday to Sunday) or calendar month around a date, and the one before
export function periodRange(period, date, now = Date.now()) {
  const today = dayOf(now);
  const anchor = Math.min(date ?? today, today);
  const at = new Date(anchor * DAY);
  let start, end, previousStart;

  if (period === "month") {
    const year = at.getUTCFullYear();
    const month = at.getUTCMonth();
    start = Date.UTC(year, month, 1) / DAY;
    end = Date.UTC(year, month + 1, 1) / DAY;
    previousStart = Date.UTC(year, month - 1, 1) / DAY;
  } else {
    start = anchor - ((at.getUTCDay() + 6) % 7);
    end = start + 7;
    previousStart = start - 7;
  }

  const isCurrent = today >= start && today < end;
  // An unfinished period is compared with the same stretch of the one before:
  // on Tuesday evening, "this week" is set against last Monday to Tuesday evening.
  const previousCutoff = isCurrent
    ? Math.min(startOfDay(previousStart) + (now - startOfDay(start)), startOfDay(start))
    : startOfDay(start);

  return {
    period,
    start,
    end,
    previousStart,
    today,
    isCurrent,
    from: new Date(startOfDay(previousStart)),
    currentFrom: startOfDay(start),
    to: new Date(startOfDay(end)),
    previousCutoff,
  };
}

const isCancelled = (order) => order.status === "cancelled";
const sum = (list, pick) => list.reduce((total, entry) => total + pick(entry), 0);

function totalsOf(orders) {
  const sold = orders.filter((o) => !isCancelled(o));
  const cancelled = orders.filter(isCancelled);
  const revenue = sum(sold, (o) => o.totalPrice);
  return {
    revenue,
    orders: sold.length,
    averageOrder: sold.length ? Math.round(revenue / sold.length) : 0,
    itemsSold: sum(sold, (o) => sum(o.items, (i) => i.quantity)),
    cancelledOrders: cancelled.length,
    cancelledValue: sum(cancelled, (o) => o.totalPrice),
  };
}

// Adds up quantity and money for each key, biggest first
function tally(lines, keyOf) {
  const rows = new Map();
  for (const line of lines) {
    const name = keyOf(line);
    const row = rows.get(name) || { name, quantity: 0, revenue: 0 };
    row.quantity += line.quantity;
    row.revenue += line.price * line.quantity;
    rows.set(name, row);
  }
  return [...rows.values()];
}

export function buildReport({ range, orders, menuItems, deals, branches, branch }) {
  const time = (o) => new Date(o.createdAt).getTime();
  const current = orders.filter((o) => time(o) >= range.currentFrom);
  const earlier = orders.filter((o) => time(o) < range.currentFrom);
  const comparable = earlier.filter((o) => time(o) < range.previousCutoff);
  const sold = current.filter((o) => !isCancelled(o));

  const groupByDay = (list) => {
    const days = new Map();
    for (const order of list) {
      const day = dayOf(time(order));
      if (!days.has(day)) days.set(day, []);
      days.get(day).push(order);
    }
    return days;
  };
  const currentDays = groupByDay(current);
  const earlierDays = groupByDay(earlier);

  const days = [];
  for (let day = range.start; day < range.end; day++) {
    const totals = totalsOf(currentDays.get(day) || []);
    // The matching day of the period before (a shorter month may not have one)
    const match = range.previousStart + (day - range.start);
    const before = match < range.start ? totalsOf(earlierDays.get(match) || []) : null;
    days.push({
      date: dateText(day),
      future: day > range.today,
      revenue: totals.revenue,
      orders: totals.orders,
      cancelled: totals.cancelledOrders,
      previousDate: before ? dateText(match) : null,
      previousRevenue: before ? before.revenue : null,
      previousOrders: before ? before.orders : null,
    });
  }

  // Orders by hour of the day, Pakistan time
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    orders: 0,
    revenue: 0,
  }));
  for (const order of sold) {
    const slot = hours[new Date(time(order) + PAKISTAN_OFFSET).getUTCHours()];
    slot.orders += 1;
    slot.revenue += order.totalPrice;
  }

  const lines = sold.flatMap((o) => o.items);
  const categoryOfName = new Map(menuItems.map((m) => [m.name, m.category]));
  const categoryOfId = new Map(menuItems.map((m) => [String(m._id), m.category]));
  const dealNames = new Set(deals.map((d) => d.name));
  const categoryOf = (line) => {
    if (line.dealId) return "Deals";
    return (
      categoryOfId.get(line.menuItemId) ||
      categoryOfName.get(line.name) ||
      // Older orders don't say which lines were deals
      (dealNames.has(line.name) || line.selectedOptions?.length
        ? "Deals"
        : "No longer on the menu")
    );
  };

  const orderTypes = ["delivery", "pickup"].map((type) => {
    const list = sold.filter((o) => o.orderType === type);
    return { type, orders: list.length, revenue: sum(list, (o) => o.totalPrice) };
  });

  // Side-by-side branch figures, only when looking at every branch
  let branchRows = [];
  if (branch === "all") {
    const names = new Map(branches.map((b) => [b.slug, b.name]));
    for (const order of orders) {
      if (!names.has(order.branch)) names.set(order.branch, order.branchName);
    }
    branchRows = [...names]
      .map(([slug, name]) => ({
        slug,
        name,
        ...totalsOf(current.filter((o) => o.branch === slug)),
        previousRevenue: totalsOf(comparable.filter((o) => o.branch === slug)).revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue || a.name.localeCompare(b.name));
  }

  return {
    period: range.period,
    branch,
    start: dateText(range.start),
    end: dateText(range.end - 1),
    previousStart: dateText(range.previousStart),
    previousEnd: dateText(range.start - 1),
    isCurrent: range.isCurrent,
    dayStartsAt: DAY_STARTS_AT,
    totals: totalsOf(current),
    previous: totalsOf(comparable),
    days,
    hours,
    topItems: tally(lines, (l) => l.name)
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 8),
    categories: tally(lines, categoryOf).sort((a, b) => b.revenue - a.revenue),
    orderTypes,
    branches: branchRows,
  };
}
