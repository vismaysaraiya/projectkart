import {
  BarChart3, Boxes, ClipboardList, Home, Inbox, LayoutDashboard, LayoutGrid, MessageSquare, Package, Percent, Search, ShieldCheck,
  ShoppingCart, Store, Tags, UserRound, Users, Wallet, type LucideIcon,
} from "lucide-react";
import type { Role } from "@/data/types";

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: "cart" | "approvals" | "creatorOrders" | "openRequests" | "payouts" };

export const BOTTOM_NAV: Record<Role, NavItem[]> = {
  guest: [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/catalogue", label: "Explore", icon: Search },
    { to: "/custom-requests", label: "Custom", icon: MessageSquare },
    { to: "/cart", label: "Cart", icon: ShoppingCart, badge: "cart" },
    { to: "/account", label: "Account", icon: UserRound },
  ],
  customer: [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/catalogue", label: "Explore", icon: Search },
    { to: "/custom-requests", label: "Custom", icon: MessageSquare },
    { to: "/cart", label: "Cart", icon: ShoppingCart, badge: "cart" },
    { to: "/account", label: "Account", icon: UserRound },
  ],
  creator: [
    { to: "/creator", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/creator/listings", label: "Listings", icon: Boxes },
    { to: "/creator/orders", label: "Orders", icon: Package, badge: "creatorOrders" },
    { to: "/creator/requests", label: "Requests", icon: Inbox, badge: "openRequests" },
    { to: "/creator/earnings", label: "Earnings", icon: Wallet },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/approvals", label: "Approvals", icon: ShieldCheck, badge: "approvals" },
    { to: "/admin/orders", label: "Orders", icon: Package },
    { to: "/admin/customers", label: "Users", icon: Users },
    { to: "/admin/more", label: "More", icon: LayoutGrid },
  ],
};

export const SIDEBAR_NAV: Partial<Record<Role, NavItem[]>> = {
  creator: [
    { to: "/creator", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/creator/listings", label: "My listings", icon: Boxes },
    { to: "/creator/orders", label: "Orders", icon: Package, badge: "creatorOrders" },
    { to: "/creator/requests", label: "Custom requests", icon: Inbox, badge: "openRequests" },
    { to: "/creator/earnings", label: "Earnings & payouts", icon: Wallet },
    { to: "/creator/profile", label: "Studio profile", icon: Store },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/approvals", label: "Project approval", icon: ShieldCheck, badge: "approvals" },
    { to: "/admin/orders", label: "Orders", icon: Package },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/creators", label: "Creators", icon: Store },
    { to: "/admin/categories", label: "Categories", icon: Tags },
    { to: "/admin/commission", label: "Commission & settings", icon: Percent },
    { to: "/admin/payouts", label: "Payouts", icon: Wallet, badge: "payouts" },
    { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  ],
};

export const CUSTOMER_TOP_LINKS: NavItem[] = [
  { to: "/catalogue", label: "Explore", icon: Search },
  { to: "/categories", label: "Categories", icon: LayoutGrid },
  { to: "/custom-requests", label: "Custom projects", icon: MessageSquare },
  { to: "/orders", label: "My orders", icon: ClipboardList },
];

export const ROLE_HOME: Record<Role, string> = { guest: "/", customer: "/", creator: "/creator", admin: "/admin" };
