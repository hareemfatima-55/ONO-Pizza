import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import SignIn from "./SignIn";
import Spinner from "./Spinner";
import ErrorMessage from "./ErrorMessage";

// Every customer page sits behind this: sign in once, then carry on
export default function CustomerGate() {
  const customer = useAuthStore((state) => state.customer);
  const status = useAuthStore((state) => state.status);
  const load = useAuthStore((state) => state.load);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") return <Spinner text="Loading ONO Pizza..." />;
  if (status === "error") {
    return <ErrorMessage message="Could not load data from the server." />;
  }
  if (!customer) return <SignIn />;
  return <Outlet />;
}
