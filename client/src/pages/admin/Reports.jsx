import { Navigate, useOutletContext, useSearchParams } from "react-router-dom";
import ReportView from "../../components/reports/ReportView";
import Segmented from "../../components/reports/Segmented";
import {
  addDays,
  branchName,
  dayMonth,
  monthName,
  year,
} from "../../components/reports/format";
import useFetch from "../../hooks/useFetch";
import useReport from "../../hooks/useReport";

const periods = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

const arrow =
  "flex h-9 w-9 items-center justify-center rounded-full border border-panel-line bg-panel text-lg font-bold text-ink hover:border-ono-red hover:text-ono-red disabled:opacity-35";

const rangeName = (r) =>
  r.period === "month"
    ? monthName(r.start)
    : `${dayMonth(r.start)} – ${dayMonth(r.end)} ${year(r.end)}`;

export default function Reports() {
  const { role } = useOutletContext();
  const isOwner = role === "owner";
  const branches = useFetch("/api/branches");

  // The choices live in the address bar, so a refresh keeps the same view
  const [params, setParams] = useSearchParams();
  const period = params.get("period") === "month" ? "month" : "week";
  const date = params.get("date");
  const branch = isOwner ? params.get("branch") || "all" : role;

  function choose(changes) {
    const next = { period, date, branch: isOwner ? branch : null, ...changes };
    const kept = Object.entries(next).filter(
      ([key, value]) =>
        value && !(key === "period" && value === "week") && value !== "all",
    );
    setParams(Object.fromEntries(kept), { replace: true });
  }

  const query = new URLSearchParams({ period, branch, ...(date && { date }) });
  const { report, error, loading } = useReport(`/api/reports?${query}`);

  if (error?.status === 401) return <Navigate to="/admin/login" replace />;

  const ownName = branches.data?.find((b) => b.slug === role)?.name;
  const branchOptions = [
    { value: "all", label: "All branches" },
    ...(branches.data || []).map((b) => ({
      value: b.slug,
      label: branchName(b.name),
    })),
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Reports</h1>
      {!isOwner && ownName && (
        <p className="mt-1 font-body text-sm text-stone">{ownName}</p>
      )}

      {/* ---- One set of controls for everything below ---- */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented
          label="Report length"
          options={periods}
          value={period}
          onChange={(value) => choose({ period: value })}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={arrow}
            aria-label={`Previous ${period}`}
            disabled={!report || loading}
            onClick={() => choose({ date: report.previousEnd })}
          >
            ‹
          </button>
          <p
            data-range
            aria-live="polite"
            className="min-w-40 text-center font-body text-sm font-bold text-ink"
          >
            {report ? rangeName(report) : "Loading..."}
          </p>
          <button
            type="button"
            className={arrow}
            aria-label={`Next ${period}`}
            disabled={!report || loading || report.isCurrent}
            onClick={() => choose({ date: addDays(report.end, 1) })}
          >
            ›
          </button>
        </div>
        {report?.isCurrent && !loading && (
          <span className="flex items-center gap-1.5 font-body text-xs font-semibold text-green-800">
            <span
              aria-hidden="true"
              className="h-2 w-2 animate-pulse rounded-full bg-green-600"
            />
            In progress · updates by itself
          </span>
        )}
        {date && (
          <button
            type="button"
            onClick={() => choose({ date: null })}
            className="font-body text-xs font-semibold text-ono-red underline"
          >
            Back to this {period}
          </button>
        )}
        {isOwner && (
          <div className="w-full">
            <Segmented
              label="Branch"
              options={branchOptions}
              value={branch}
              onChange={(value) => choose({ branch: value })}
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 font-body text-sm text-ono-red">
          {error.message || "Couldn't load the report."}
        </p>
      )}

      {/* The old figures fade while new ones load, so nothing jumps */}
      <div
        aria-busy={loading}
        className={`mt-5 transition-opacity duration-300 ${loading ? "opacity-50" : ""}`}
      >
        {report ? (
          <ReportView
            report={report}
            onChooseBranch={(slug) => {
              choose({ branch: slug });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : (
          !error && (
            <p role="status" className="py-10 text-center font-body text-stone">
              Loading the report...
            </p>
          )
        )}
      </div>
    </div>
  );
}
