import * as React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Heart, Search, ShoppingCart, UserRound, Sparkles } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { isActive } from "@/store/selectors";
import { RoleSwitcher } from "./RoleSwitcher";
import { RoleGate } from "@/components/shared/RoleGate";
import { BOTTOM_NAV, CUSTOMER_TOP_LINKS, SIDEBAR_NAV, type NavItem } from "./nav-config";
import { cn } from "@/lib/utils";

export function useBadges() {
  const s = useStore();
  return React.useMemo(() => {
    const cart = s.cart.reduce((a, c) => a + c.qty, 0);
    const approvals = s.projects.filter((p) => p.approvalStatus === "Pending").length;
    const creatorOrders = s.orders.filter((o) => o.creatorId === s.currentCreatorId && isActive(o)).length;
    const me = s.creators.find((c) => c.id === s.currentCreatorId);
    const openRequests = s.requests.filter(
      (r) => r.status === "Open" && !s.quotations.some((q) => q.requestId === r.id && q.creatorId === me?.id),
    ).length;
    const payouts = s.payouts.filter((p) => p.status !== "Paid").length;
    return { cart, approvals, creatorOrders, openRequests, payouts } as Record<NonNullable<NavItem["badge"]>, number>;
  }, [s]);
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2", className)} aria-label="ProjectKart home">
      <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-md">
        <Sparkles className="size-4 text-white" />
      </span>
      <span className="text-[17px] font-extrabold tracking-tight">
        Project<span className="text-primary">Kart</span>
      </span>
    </Link>
  );
}

function CountDot({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
      {n > 9 ? "9+" : n}
    </span>
  );
}

function HeaderSearch({ className }: { className?: string }) {
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = React.useState(() => new URLSearchParams(loc.search).get("q") ?? "");
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        nav(`/catalogue${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search projects, e.g. solar system, Class 7"
        className="h-11 w-full rounded-full border border-input bg-muted/60 pl-10 pr-4 text-[15px] placeholder:text-muted-foreground/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ring/30 md:h-10 md:text-sm"
        aria-label="Search projects"
      />
    </form>
  );
}

function TopNav() {
  const s = useStore();
  const badges = useBadges();
  const loc = useLocation();
  const shopper = s.role === "guest" || s.role === "customer";
  const showMobileSearch = shopper && ["/", "/catalogue", "/categories"].includes(loc.pathname);
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--hdr", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-lg">
      <div className="bg-gradient-to-r from-violet-700 to-blue-700 px-4 py-1 text-center text-[11px] font-semibold text-white">
        <span className="sm:hidden">Demo · sample data · simulated payments</span>
        <span className="hidden sm:inline">Demo app · sample data · payments are simulated, no real money moves</span>
      </div>
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 md:h-16 md:gap-6">
        <Logo />
        {shopper && <HeaderSearch className="hidden max-w-md flex-1 md:block" />}
        {shopper && (
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {CUSTOMER_TOP_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => cn("rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground", isActive && "bg-violet-50 text-primary")}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
        {!shopper && <div className="hidden flex-1 md:block" />}
        <div className="ml-auto flex items-center gap-1.5 md:gap-2">
          <RoleSwitcher />
          {shopper && (
            <>
              <Link to="/wishlist" className="relative hidden size-10 items-center justify-center rounded-full hover:bg-muted md:flex" aria-label="Wishlist">
                <Heart className="size-5" />
                <CountDot n={s.wishlist.length} />
              </Link>
              <Link to="/cart" className="relative flex size-10 items-center justify-center rounded-full hover:bg-muted" aria-label={`Cart, ${badges.cart} items`}>
                <ShoppingCart className="size-5" />
                <CountDot n={badges.cart} />
              </Link>
              <Link to="/account" className="hidden size-10 items-center justify-center rounded-full hover:bg-muted md:flex" aria-label="Account">
                <UserRound className="size-5" />
              </Link>
            </>
          )}
        </div>
      </div>
      {showMobileSearch && <HeaderSearch className="px-4 pb-3 md:hidden" key={loc.search} />}
    </header>
  );
}

function BottomNav() {
  const s = useStore();
  const badges = useBadges();
  const items = BOTTOM_NAV[s.role];
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 backdrop-blur-lg md:hidden" aria-label="Primary">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((it) => {
          const Icon = it.icon;
          const n = it.badge ? badges[it.badge] : 0;
          return (
            <li key={it.to}>
              <NavLink
                to={it.to}
                end={it.end}
                className={({ isActive }) => cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground", isActive && "text-primary")}
              >
                {({ isActive }) => (
                  <>
                    <span className={cn("relative flex h-7 w-12 items-center justify-center rounded-full transition", isActive && "bg-violet-100")}>
                      <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
                      <CountDot n={n} />
                    </span>
                    {it.label}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="mt-16 hidden border-t bg-muted/50 md:block">
      <div className="mx-auto grid max-w-7xl grid-cols-4 gap-8 px-4 py-10 text-sm">
        <div className="col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-muted-foreground">A demo marketplace connecting parents with skilled creators for ready-made and custom school projects.</p>
          <p className="mt-3 text-xs text-muted-foreground">All products, people and transactions shown are sample data.</p>
        </div>
        <div className="grid content-start gap-2">
          <p className="font-bold">Shop</p>
          <Link to="/catalogue" className="text-muted-foreground hover:text-foreground">All projects</Link>
          <Link to="/categories" className="text-muted-foreground hover:text-foreground">Categories</Link>
          <Link to="/custom-requests/new" className="text-muted-foreground hover:text-foreground">Request a custom project</Link>
        </div>
        <div className="grid content-start gap-2">
          <p className="font-bold">Deliveries</p>
          <span className="text-muted-foreground">Courier across India</span>
          <span className="text-muted-foreground">Pickup from creators in Ahmedabad, Gandhinagar, Surat, Vadodara, Mumbai, Pune & Bengaluru</span>
        </div>
      </div>
    </footer>
  );
}

/** Shell for shopper-facing pages. */
export function AppShell() {
  const loc = useLocation();
  React.useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);
  return (
    <div className="min-h-dvh">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-4 md:pb-10 md:pt-6">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}

/** Shell for creator and admin dashboards: sidebar on desktop, bottom nav on mobile. */
export function DashboardShell({ role }: { role: "creator" | "admin" }) {
  const s = useStore();
  const badges = useBadges();
  const loc = useLocation();
  React.useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);
  const items = SIDEBAR_NAV[role] ?? [];
  const me = s.creators.find((c) => c.id === s.currentCreatorId);
  return (
    <div className="min-h-dvh bg-[#fbfaff]">
      <TopNav />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-28 pt-4 md:pb-10 md:pt-6">
        {s.role === role && <aside className="sticky top-28 hidden h-fit w-60 shrink-0 md:block">
          <div className="mb-3 rounded-2xl border bg-white p-3">
            <p className="text-[11px] font-semibold text-muted-foreground">{role === "creator" ? "Creator studio" : "Admin console"}</p>
            <p className="truncate text-sm font-bold">{role === "creator" ? me?.studio : "ProjectKart Ops (demo)"}</p>
          </div>
          <nav className="grid gap-0.5" aria-label={`${role} navigation`}>
            {items.map((it) => {
              const Icon = it.icon;
              const n = it.badge ? badges[it.badge] : 0;
              return (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.end}
                  className={({ isActive }) =>
                    cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-white hover:text-foreground", isActive && "bg-white text-primary shadow-sm ring-1 ring-border")
                  }
                >
                  <Icon className="size-[18px]" />
                  <span className="flex-1">{it.label}</span>
                  {n > 0 && <span className="rounded-full bg-violet-100 px-2 text-[11px] font-bold text-violet-700">{n}</span>}
                </NavLink>
              );
            })}
          </nav>
        </aside>}
        <main className="min-w-0 flex-1">
          <RoleGate allow={[role]}>
            <Outlet />
          </RoleGate>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
