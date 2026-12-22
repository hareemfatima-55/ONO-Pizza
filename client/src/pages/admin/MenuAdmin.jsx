import AdminData from "../../components/AdminData";
import AdminDashboard from "../../components/AdminDashboard";
import useFetch from "../../hooks/useFetch";

export default function MenuAdmin() {
  const items = useFetch("/api/menu?sort=category");

  return (
    <AdminData title="Menu Admin" requests={[items]}>
      {() => <AdminDashboard initialItems={items.data} />}
    </AdminData>
  );
}
