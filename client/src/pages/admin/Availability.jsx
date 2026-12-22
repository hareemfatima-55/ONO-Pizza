import { useOutletContext } from "react-router-dom";
import AdminData from "../../components/AdminData";
import AvailabilityDashboard from "../../components/AvailabilityDashboard";
import useFetch from "../../hooks/useFetch";

export default function Availability() {
  const { role } = useOutletContext();
  const isOwner = role === "owner";
  const items = useFetch("/api/menu?sort=category");
  const branches = useFetch("/api/branches");

  return (
    <AdminData title="Availability" requests={[items, branches]}>
      {() => (
        <AvailabilityDashboard
          initialItems={items.data}
          isOwner={isOwner}
          myBranch={isOwner ? "" : role}
          branches={isOwner ? branches.data : []}
        />
      )}
    </AdminData>
  );
}
