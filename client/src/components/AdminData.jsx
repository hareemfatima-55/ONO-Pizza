import { Navigate } from "react-router-dom";
import { PageSkeleton } from "./admin/ui";

// Shared loading / error handling for the admin pages
export default function AdminData({ title, requests, children }) {
  const error = requests.map((r) => r.error).find(Boolean);

  if (error?.status === 401) return <Navigate to="/admin/login" replace />;
  if (error) {
    return (
      <div role="alert" className="px-6 py-10 text-center font-body">
        <p className="text-red-700">{error.message}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-hollow mt-4 rounded-full bg-ono-red px-6 py-2 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }
  if (requests.some((r) => !r.data)) {
    return <PageSkeleton title={title} />;
  }
  return children();
}
