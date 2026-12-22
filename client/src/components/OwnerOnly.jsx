import { Navigate, Outlet, useOutletContext } from "react-router-dom";

// Branch staff are sent to their own orders instead
export default function OwnerOnly() {
  const context = useOutletContext();
  if (context.role !== "owner") return <Navigate to="/admin/orders" replace />;
  return <Outlet context={context} />;
}
