import { count, fullDay, rupees } from "./format";

// The same figures as the chart, as a table
export default function DailyTable({ report }) {
  const days = report.days.filter((d) => !d.future);
  const { totals } = report;
  const cell = "px-2 py-2 text-right tabular-nums";

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] font-body text-sm text-ink">
        <thead>
          <tr className="border-b border-panel-line text-xs text-stone">
            <th scope="col" className="px-2 py-2 text-left font-semibold">
              Day
            </th>
            <th scope="col" className={`${cell} font-semibold`}>
              Orders
            </th>
            <th scope="col" className={`${cell} font-semibold`}>
              Sales
            </th>
            <th scope="col" className={`${cell} font-semibold`}>
              Average order
            </th>
            <th scope="col" className={`${cell} font-semibold`}>
              Cancelled
            </th>
            <th scope="col" className={`${cell} font-semibold`}>
              Sales, {report.period} before
            </th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr
              key={d.date}
              className="border-b border-panel-line/50 transition-colors hover:bg-page"
            >
              <th scope="row" className="px-2 py-2 text-left font-normal">
                {fullDay(d.date)}
              </th>
              <td className={cell}>{count(d.orders)}</td>
              <td className={cell}>{rupees(d.revenue)}</td>
              <td className={cell}>
                {d.orders ? rupees(Math.round(d.revenue / d.orders)) : "—"}
              </td>
              <td className={cell}>{count(d.cancelled)}</td>
              <td className={`${cell} text-stone`}>
                {d.previousRevenue === null ? "—" : rupees(d.previousRevenue)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-bold">
            <th scope="row" className="px-2 py-2 text-left">
              Total
            </th>
            <td className={cell}>{count(totals.orders)}</td>
            <td className={cell}>{rupees(totals.revenue)}</td>
            <td className={cell}>{totals.orders ? rupees(totals.averageOrder) : "—"}</td>
            <td className={cell}>{count(totals.cancelledOrders)}</td>
            <td className={cell} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
