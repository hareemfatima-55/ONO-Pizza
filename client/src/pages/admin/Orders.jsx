import { useOutletContext } from "react-router-dom";
import AdminData from "../../components/AdminData";
import OrdersDashboard from "../../components/OrdersDashboard";
import useFetch from "../../hooks/useFetch";

export default function Orders() {
  const { role } = useOutletContext();
  const orders = useFetch("/api/orders");

  return (
    <AdminData title="Orders" requests={[orders]}>
      {() => (
        <OrdersDashboard
          initialOrders={orders.data}
          showBranchColumn={role === "owner"}
        />
      )}
    </AdminData>
  );
}
