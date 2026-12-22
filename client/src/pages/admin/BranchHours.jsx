import AdminData from "../../components/AdminData";
import BranchHoursDashboard from "../../components/BranchHoursDashboard";
import useFetch from "../../hooks/useFetch";

export default function BranchHours() {
  const branches = useFetch("/api/branches");

  return (
    <AdminData title="Branches" requests={[branches]}>
      {() => (
        <BranchHoursDashboard
          initialBranches={branches.data.map((b) => ({
            ...b,
            openTime: b.openTime || "16:00",
            closeTime: b.closeTime || "04:00",
          }))}
        />
      )}
    </AdminData>
  );
}
