import AdminData from "../../components/AdminData";
import DealsDashboard from "../../components/DealsDashboard";
import useFetch from "../../hooks/useFetch";

export default function Deals() {
  const deals = useFetch("/api/deals");

  return (
    <AdminData title="Deals Pe Deals" requests={[deals]}>
      {() => <DealsDashboard initialDeals={deals.data} />}
    </AdminData>
  );
}
