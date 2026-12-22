import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import ScrollProgress from "./components/motion/ScrollProgress";
import Home from "./pages/Home";
import ScrollToTop from "./components/ScrollToTop";
import CustomerGate from "./components/CustomerGate";
import FlyToCart from "./components/motion/FlyToCart";
import Toaster from "./components/Toaster";
import ChatWidget from "./components/ChatWidget";
import Spinner from "./components/Spinner";
import { loaders } from "./pages/admin/loaders";

// Downloaded only when someone opens them, so the menu page loads faster
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderPage = lazy(() => import("./pages/OrderPage"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(loaders.login);
const AdminLayout = lazy(loaders.layout);
const MenuAdmin = lazy(loaders.menu);
const Availability = lazy(loaders.availability);
const BranchHours = lazy(loaders.branches);
const Deals = lazy(loaders.deals);
const Orders = lazy(loaders.orders);
const Reports = lazy(loaders.reports);
const OwnerOnly = lazy(loaders.ownerOnly);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <ScrollToTop />
      <Suspense fallback={<Spinner />}>
        <Routes>
          {/* Customer pages (sign-in required) */}
          <Route element={<CustomerGate />}>
            <Route path="/" element={<Home />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<OrderPage />} />
            <Route path="/track" element={<TrackOrder />} />
          </Route>

          {/* Admin pages */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="availability" element={<Availability />} />
            <Route path="orders" element={<Orders />} />
            <Route path="reports" element={<Reports />} />
            <Route element={<OwnerOnly />}>
              <Route index element={<MenuAdmin />} />
              <Route path="deals" element={<Deals />} />
              <Route path="branches" element={<BranchHours />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster />
      <FlyToCart />
      <ChatWidget />
    </MotionConfig>
  );
}
