import Card from "./Card";
import Delta from "./Delta";
import HoursCard from "./HoursCard";
import OrderTypeSplit from "./OrderTypeSplit";
import RankedBars from "./RankedBars";
import StatTile from "./StatTile";
import TrendCard from "./TrendCard";
import AnimatedNumber from "../AnimatedNumber";
import { buildInsights, comparisonName } from "./insights";
import { branchName, count, plural, rupees } from "./format";

const tones = {
  good: { mark: "✓", look: "bg-green-100 text-green-800" },
  watch: { mark: "!", look: "bg-amber/15 text-amber" },
  neutral: { mark: "i", look: "bg-ink/10 text-ink" },
};

export default function ReportView({ report, onChooseBranch }) {
  const { totals, previous } = report;
  const placed = totals.orders + totals.cancelledOrders;

  if (placed === 0) {
    return (
      <Card>
        <p className="py-10 text-center font-body text-stone">
          No orders{" "}
          {report.isCurrent ? `yet this ${report.period}` : `in this ${report.period}`}.
          Use the arrows above to look at another {report.period}.
        </p>
      </Card>
    );
  }

  const insights = buildInsights(report);

  return (
    <div className="space-y-4">
      {/* ---- Headline figures ---- */}
      <Card order={0}>
        <p className="font-body text-sm font-semibold text-stone">Total sales</p>
        <p data-hero className="mt-1 font-body text-5xl font-bold text-ink">
          <AnimatedNumber value={totals.revenue} from={0} format={rupees} />
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-2 font-body text-sm text-stone">
          <Delta now={totals.revenue} before={previous.revenue} />
          compared with {comparisonName(report)} ({rupees(previous.revenue)})
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          order={1}
          label="Orders"
          value={totals.orders}
          before={previous.orders}
          format={count}
        />
        <StatTile
          order={2}
          label="Average order"
          value={totals.averageOrder}
          before={previous.averageOrder}
          format={rupees}
        />
        <StatTile
          order={3}
          label="Items sold"
          value={totals.itemsSold}
          before={previous.itemsSold}
          format={count}
        />
        <StatTile
          order={4}
          label="Cancelled orders"
          value={totals.cancelledOrders}
          before={previous.cancelledOrders}
          lowerIsBetter
          format={count}
          hint={totals.cancelledValue ? rupees(totals.cancelledValue) : undefined}
        />
      </div>

      {/* ---- In plain words ---- */}
      <Card order={1} title="What stands out">
        <ul className="grid gap-3 sm:grid-cols-2">
          {insights.map((item) => (
            <li
              key={item.title}
              className="flex gap-3 rounded-xl p-2 transition-colors hover:bg-page"
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-body text-xs font-bold ${tones[item.tone].look}`}
              >
                {tones[item.tone].mark}
              </span>
              <span className="font-body">
                <span className="block text-sm font-bold text-ink">{item.title}</span>
                <span className="block text-xs text-stone">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      {totals.orders > 0 && <TrendCard report={report} />}

      {report.branches.length > 0 && (
        <Card
          order={3}
          title="Branches side by side"
          note="Choose a branch to open its report"
        >
          <RankedBars
            label="Sales by branch"
            rows={report.branches.map((b) => ({
              key: b.slug,
              name: branchName(b.name),
              amount: b.revenue,
              value: rupees(b.revenue),
              detail:
                `${plural(b.orders, "order")} · average ${rupees(b.averageOrder)}` +
                (b.cancelledOrders ? ` · ${b.cancelledOrders} cancelled` : ""),
              extra: <Delta now={b.revenue} before={b.previousRevenue} />,
              hint: `Open the report for ${branchName(b.name)}`,
              onClick: () => onChooseBranch(b.slug),
            }))}
          />
        </Card>
      )}

      {totals.orders > 0 && (
        <>
          <HoursCard report={report} />

          <div className="grid gap-4 md:grid-cols-2">
            <Card order={4} title="Best sellers" note="By number sold">
              <RankedBars
                label="Best-selling items"
                rows={report.topItems.map((item) => ({
                  key: item.name,
                  name: item.name,
                  amount: item.quantity,
                  value: `${count(item.quantity)} sold`,
                  detail: rupees(item.revenue),
                }))}
              />
            </Card>

            <div className="space-y-4">
              <Card order={5} title="Sales by category">
                <RankedBars
                  label="Sales by category"
                  rows={report.categories.map((c) => ({
                    key: c.name,
                    name: c.name,
                    amount: c.revenue,
                    value: rupees(c.revenue),
                  }))}
                />
              </Card>
              <Card order={6} title="Delivery or pickup">
                <OrderTypeSplit types={report.orderTypes} />
              </Card>
            </div>
          </div>
        </>
      )}

      <p className="px-1 font-body text-xs text-stone">
        Sales count every order that wasn&rsquo;t cancelled. A day runs from{" "}
        {report.dayStartsAt} AM to {report.dayStartsAt} AM Pakistan time, so orders after
        midnight belong to the evening before. Deleted orders are not included.
      </p>
    </div>
  );
}
