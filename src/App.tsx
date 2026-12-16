import * as React from "react";
import { HashRouter, MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppStoreProvider } from "@/store/AppStore";
import { ToastProvider } from "@/components/ui/toast";
import { AppShell, DashboardShell } from "@/components/layout/AppShell";
import { RoleGate } from "@/components/shared/RoleGate";

import Home from "@/pages/customer/Home";
import Categories from "@/pages/customer/Categories";
import Catalogue from "@/pages/customer/Catalogue";
import ProjectDetail from "@/pages/customer/ProjectDetail";
import CreatorStore from "@/pages/customer/CreatorStore";
import Cart from "@/pages/customer/Cart";
import Checkout from "@/pages/customer/Checkout";
import OrderSuccess from "@/pages/customer/OrderSuccess";
import Orders from "@/pages/customer/Orders";
import OrderDetail from "@/pages/shared/OrderDetail";
import CustomRequests from "@/pages/customer/CustomRequests";
import NewCustomRequest from "@/pages/customer/NewCustomRequest";
import CustomRequestDetail from "@/pages/customer/CustomRequestDetail";
import Wishlist from "@/pages/customer/Wishlist";
import Account from "@/pages/customer/Account";

const CreatorDashboard = React.lazy(() => import("@/pages/creator/Dashboard"));
const CreatorListings = React.lazy(() => import("@/pages/creator/Listings"));
const ProjectForm = React.lazy(() => import("@/pages/creator/ProjectForm"));
const CreatorOrders = React.lazy(() => import("@/pages/creator/Orders"));
const CreatorRequests = React.lazy(() => import("@/pages/creator/Requests"));
const CreatorEarnings = React.lazy(() => import("@/pages/creator/Earnings"));
const CreatorProfile = React.lazy(() => import("@/pages/creator/Profile"));

const AdminDashboard = React.lazy(() => import("@/pages/admin/Dashboard"));
const AdminCustomers = React.lazy(() => import("@/pages/admin/Customers"));
const AdminCreators = React.lazy(() => import("@/pages/admin/Creators"));
const AdminApprovals = React.lazy(() => import("@/pages/admin/Approvals"));
const AdminCategories = React.lazy(() => import("@/pages/admin/Categories"));
const AdminOrders = React.lazy(() => import("@/pages/admin/Orders"));
const AdminCommission = React.lazy(() => import("@/pages/admin/Commission"));
const AdminPayouts = React.lazy(() => import("@/pages/admin/Payouts"));
const AdminReports = React.lazy(() => import("@/pages/admin/Reports"));
const AdminMore = React.lazy(() => import("@/pages/admin/More"));

const future = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

/** HashRouter works on any static host; "memory" mode is used for sandboxed previews. */
const Router = ({ children }: { children: React.ReactNode }) =>
  import.meta.env.VITE_ROUTER_MODE === "memory" ? <MemoryRouter future={future}>{children}</MemoryRouter> : <HashRouter future={future}>{children}</HashRouter>;

const C = ({ children }: { children: React.ReactNode }) => <RoleGate allow={["customer"]}>{children}</RoleGate>;

export default function App() {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <Router>
          <React.Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">Loading…</div>}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Home />} />
              <Route path="categories" element={<Categories />} />
              <Route path="catalogue" element={<Catalogue />} />
              <Route path="project/:id" element={<ProjectDetail />} />
              <Route path="creators/:id" element={<CreatorStore />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<C><Checkout /></C>} />
              <Route path="order-success" element={<C><OrderSuccess /></C>} />
              <Route path="orders" element={<C><Orders /></C>} />
              <Route path="orders/:id" element={<C><OrderDetail mode="customer" /></C>} />
              <Route path="custom-requests" element={<C><CustomRequests /></C>} />
              <Route path="custom-requests/new" element={<C><NewCustomRequest /></C>} />
              <Route path="custom-requests/:id" element={<C><CustomRequestDetail /></C>} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="account" element={<C><Account /></C>} />
            </Route>

            <Route path="creator" element={<DashboardShell role="creator" />}>
              <Route index element={<CreatorDashboard />} />
              <Route path="listings" element={<CreatorListings />} />
              <Route path="listings/new" element={<ProjectForm />} />
              <Route path="listings/:id/edit" element={<ProjectForm />} />
              <Route path="orders" element={<CreatorOrders />} />
              <Route path="orders/:id" element={<OrderDetail mode="creator" />} />
              <Route path="requests" element={<CreatorRequests />} />
              <Route path="earnings" element={<CreatorEarnings />} />
              <Route path="profile" element={<CreatorProfile />} />
            </Route>

            <Route path="admin" element={<DashboardShell role="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="creators" element={<AdminCreators />} />
              <Route path="approvals" element={<AdminApprovals />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/:id" element={<OrderDetail mode="admin" />} />
              <Route path="commission" element={<AdminCommission />} />
              <Route path="payouts" element={<AdminPayouts />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="more" element={<AdminMore />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </React.Suspense>
        </Router>
      </ToastProvider>
    </AppStoreProvider>
  );
}
