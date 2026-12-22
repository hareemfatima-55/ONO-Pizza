import { useState } from "react";
import Card from "./Card";
import ColumnChart from "./ColumnChart";
import DailyTable from "./DailyTable";
import Segmented from "./Segmented";
import { compact, count, dayNumber, fullDay, rupees, shortWeekday } from "./format";

const measures = [
  { value: "revenue", label: "Sales" },
  { value: "orders", label: "Orders" },
];

// Day-by-day sales or order counts, with the period before marked on top
export default function TrendCard({ report }) {
  const [measure, setMeasure] = useState("revenue");
  const [asTable, setAsTable] = useState(false);
  const weekly = report.period === "week";
  const isMoney = measure === "revenue";
  const show = isMoney ? rupees : count;
  const before = isMoney ? "previousRevenue" : "previousOrders";

  const bars = report.days.map((d) => ({
    key: d.date,
    label: weekly ? shortWeekday(d.date) : dayNumber(d.date),
    // A month has too many days to name each one
    showLabel: weekly || [1, 5, 10, 15, 20, 25, 30].includes(dayNumber(d.date)),
    value: d[measure],
    compare: d[before],
    title: fullDay(d.date),
    rows: [
      d.future
        ? { label: "still to come", value: "—" }
        : { label: isMoney ? "in sales" : "orders", value: show(d[measure]) },
      ...(d[before] === null
        ? []
        : [{ label: `on ${fullDay(d.previousDate)}`, value: show(d[before]) }]),
    ],
  }));

  const thisName = report.isCurrent
    ? `This ${report.period}`
    : `Selected ${report.period}`;

  return (
    <Card
      order={2}
      title={isMoney ? "Sales by day" : "Orders by day"}
      note="Point at a day to see its figures"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {!asTable && (
            <Segmented
              small
              label="Show"
              options={measures}
              value={measure}
              onChange={setMeasure}
            />
          )}
          <button
            type="button"
            onClick={() => setAsTable((v) => !v)}
            className="rounded-full border border-panel-line px-3 py-1.5 font-body text-xs font-semibold text-ink hover:border-ono-red hover:text-ono-red"
          >
            {asTable ? "Show chart" : "Show table"}
          </button>
        </div>
      }
    >
      {asTable ? (
        <DailyTable report={report} />
      ) : (
        <>
          <ul className="mb-2 flex flex-wrap gap-4 font-body text-xs text-stone">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-ono-red" />
              {thisName}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-ink" />
              {report.period === "week" ? "Week" : "Month"} before
            </li>
          </ul>
          <ColumnChart
            bars={bars}
            wholeNumbers
            formatTick={compact}
            ariaLabel={`${isMoney ? "Sales" : "Orders"} for each day`}
          />
        </>
      )}
    </Card>
  );
}
