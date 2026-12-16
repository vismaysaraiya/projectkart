import * as React from "react";
import type {
  CartItem, Category, Creator, Customer, CustomRequest, Order, OrderStatus, Payout, PaymentMethod, Project, Quotation, Role, Settings,
} from "@/data/types";
import {
  SEED_CATEGORIES, SEED_CREATORS, SEED_CUSTOMERS, SEED_ORDERS, SEED_PAYOUTS, SEED_PROJECTS, SEED_QUOTATIONS, SEED_REQUESTS, SEED_SETTINGS,
} from "@/data/seed";
import { daysFromNow } from "@/lib/utils";

const STORAGE_KEY = "projectkart-demo-v1";
const VERSION = 1;

export type CheckoutDraft = { kind: "cart" } | { kind: "quote"; requestId: string; quotationId: string };

export interface AppState {
  version: number;
  role: Role;
  currentCustomerId: string;
  currentCreatorId: string;
  categories: Category[];
  projects: Project[];
  creators: Creator[];
  customers: Customer[];
  orders: Order[];
  requests: CustomRequest[];
  quotations: Quotation[];
  payouts: Payout[];
  settings: Settings;
  cart: CartItem[];
  wishlist: string[];
  checkout: CheckoutDraft | null;
  orderSeq: number;
}

const freshState = (): AppState => ({
  version: VERSION,
  role: "guest",
  currentCustomerId: "cu-01",
  currentCreatorId: "cr-01",
  categories: SEED_CATEGORIES,
  projects: SEED_PROJECTS,
  creators: SEED_CREATORS,
  customers: SEED_CUSTOMERS,
  orders: SEED_ORDERS,
  requests: SEED_REQUESTS,
  quotations: SEED_QUOTATIONS,
  payouts: SEED_PAYOUTS,
  settings: SEED_SETTINGS,
  cart: [{ projectId: "pk-171", qty: 1 }],
  wishlist: ["pk-131", "pk-191", "pk-151"],
  checkout: null,
  orderSeq: 24160,
});

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === VERSION) return parsed;
    }
  } catch {
    /* storage unavailable: fall back to in-memory demo */
  }
  return freshState();
}

export interface PlaceOrderInput {
  deliveryMethod: "Courier" | "Pickup";
  address?: string;
  paymentMethod: PaymentMethod;
}

export interface NewRequestInput {
  title: string;
  categoryId: string;
  schoolClass: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  neededBy: string;
  deliveryPreference: "Courier" | "Pickup";
  city: Customer["city"];
}

function useAppActions(setState: React.Dispatch<React.SetStateAction<AppState>>, getState: () => AppState) {
  return React.useMemo(() => {
    const patch = (fn: (s: AppState) => Partial<AppState>) => setState((s) => ({ ...s, ...fn(s) }));

    const nextTxn = () => `DEMO-TXN-${Math.floor(100000 + Math.random() * 899999)}`;
    const trackingNo = () => `PKDEMO${Math.floor(10000000 + Math.random() * 89999999)}IN`;

    return {
      setRole: (role: Role) => patch(() => ({ role })),
      setCurrentCreator: (id: string) => patch(() => ({ currentCreatorId: id })),
      setCurrentCustomer: (id: string) => patch(() => ({ currentCustomerId: id })),

      /* Cart & wishlist */
      addToCart: (projectId: string, qty = 1) =>
        patch((s) => {
          const existing = s.cart.find((c) => c.projectId === projectId);
          return {
            cart: existing
              ? s.cart.map((c) => (c.projectId === projectId ? { ...c, qty: Math.min(10, c.qty + qty) } : c))
              : [...s.cart, { projectId, qty }],
          };
        }),
      setCartQty: (projectId: string, qty: number) =>
        patch((s) => ({
          cart: qty <= 0 ? s.cart.filter((c) => c.projectId !== projectId) : s.cart.map((c) => (c.projectId === projectId ? { ...c, qty: Math.min(10, qty) } : c)),
        })),
      removeFromCart: (projectId: string) => patch((s) => ({ cart: s.cart.filter((c) => c.projectId !== projectId) })),
      toggleWishlist: (projectId: string) =>
        patch((s) => ({ wishlist: s.wishlist.includes(projectId) ? s.wishlist.filter((w) => w !== projectId) : [projectId, ...s.wishlist] })),

      startCheckout: (draft: CheckoutDraft) => patch(() => ({ checkout: draft })),

      /** Creates one order per creator (marketplace split). Returns the new order ids. */
      placeOrders: (input: PlaceOrderInput): string[] => {
        const s = getState();
        const draft = s.checkout;
        if (!draft) return [];
        const rate = s.settings.commissionRate;
        const now = new Date().toISOString();
        const groups: { creatorId: string; items: Order["items"]; type: Order["type"]; prep: number }[] = [];

        if (draft.kind === "cart") {
          for (const ci of s.cart) {
            const p = s.projects.find((x) => x.id === ci.projectId);
            if (!p) continue;
            let g = groups.find((x) => x.creatorId === p.creatorId);
            if (!g) groups.push((g = { creatorId: p.creatorId, items: [], type: "Ready-made", prep: 0 }));
            g.items.push({ projectId: p.id, name: p.name, image: p.image, price: p.price, qty: ci.qty });
            g.prep = Math.max(g.prep, p.prepTimeDays);
          }
        } else {
          const q = s.quotations.find((x) => x.id === draft.quotationId);
          const r = s.requests.find((x) => x.id === draft.requestId);
          if (!q || !r) return [];
          const cat = s.categories.find((c) => c.id === r.categoryId);
          groups.push({
            creatorId: q.creatorId,
            type: "Custom",
            prep: q.days,
            items: [{ name: `Custom: ${r.title}`, image: `icon:${cat?.icon ?? "Sparkles"}`, price: q.price, qty: 1, custom: { requestId: r.id, quotationId: q.id } }],
          });
        }

        let seq = s.orderSeq;
        const newOrders: Order[] = groups.map((g) => {
          const subtotal = g.items.reduce((a, i) => a + i.price * i.qty, 0);
          const deliveryFee = input.deliveryMethod === "Courier" && subtotal < s.settings.freeCourierAbove ? s.settings.courierFee : 0;
          const commission = Math.round((subtotal * rate) / 100);
          return {
            id: `PK-${++seq}`,
            customerId: s.currentCustomerId,
            creatorId: g.creatorId,
            items: g.items,
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            commissionRate: rate,
            commission,
            creatorEarning: subtotal - commission,
            deliveryMethod: input.deliveryMethod,
            address: input.deliveryMethod === "Courier" ? input.address : undefined,
            trackingNumber: input.deliveryMethod === "Courier" ? trackingNo() : undefined,
            courierPartner: input.deliveryMethod === "Courier" ? "DemoExpress Courier" : undefined,
            paymentMethod: input.paymentMethod,
            paymentStatus: input.paymentMethod === "COD" ? "Pending (COD)" : "Paid",
            transactionId: nextTxn(),
            status: "Placed" as OrderStatus,
            history: [{ status: "Placed" as OrderStatus, at: now, note: "Order placed (demo payment)" }],
            createdAt: now,
            expectedBy: daysFromNow(g.prep + (input.deliveryMethod === "Courier" ? 3 : 1)),
            type: g.type,
          };
        });

        setState((st) => {
          const next: AppState = { ...st, orders: [...newOrders, ...st.orders], orderSeq: seq, checkout: null };
          if (draft.kind === "cart") {
            next.cart = [];
            next.projects = st.projects.map((p) => {
              const ci = st.cart.find((c) => c.projectId === p.id);
              return ci ? { ...p, sold: p.sold + ci.qty } : p;
            });
          } else {
            const order = newOrders[0]!;
            next.requests = st.requests.map((r) =>
              r.id === draft.requestId ? { ...r, status: "Ordered", acceptedQuotationId: draft.quotationId, orderId: order.id } : r,
            );
            next.quotations = st.quotations.map((q) =>
              q.requestId === draft.requestId ? { ...q, status: q.id === draft.quotationId ? "Accepted" : "Declined" } : q,
            );
          }
          return next;
        });
        return newOrders.map((o) => o.id);
      },

      updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) =>
        patch((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  paymentStatus:
                    status === "Cancelled" ? (o.paymentMethod === "COD" ? o.paymentStatus : "Refunded") : (status === "Delivered" || status === "Picked Up") && o.paymentMethod === "COD" ? "Paid" : o.paymentStatus,
                  history: [...o.history, { status, at: new Date().toISOString(), note }],
                }
              : o,
          ),
        })),

      /* Custom requests */
      createRequest: (input: NewRequestInput): string => {
        const s = getState();
        const id = `CR-${1000 + s.requests.length + 1 + Math.floor(Math.random() * 90)}`;
        const now = new Date().toISOString();
        const cat = s.categories.find((c) => c.id === input.categoryId);
        // Simulate creators responding: pick up to 3 active creators, preferring matching specialties.
        const ranked = [...s.creators]
          .filter((c) => c.status === "Active")
          .sort((a, b) => Number(b.specialties.includes(cat?.name ?? "")) - Number(a.specialties.includes(cat?.name ?? "")) || b.rating - a.rating)
          .slice(0, 3);
        const mid = (input.budgetMin + input.budgetMax) / 2;
        const notes = [
          "Happy to take this up. I'll share progress photos before delivery.",
          "I've built similar models for school exhibitions. Sturdy build with a labelled chart.",
          "Can deliver a premium finish with extra working parts if you like.",
        ];
        const quotes: Quotation[] = ranked.map((c, i) => ({
          id: `Q-${Date.now().toString().slice(-5)}${i}`,
          requestId: id,
          creatorId: c.id,
          price: Math.round((mid * [0.92, 1.0, 1.12][i]!) / 10) * 10 - 1,
          days: [5, 4, 7][i]!,
          message: notes[i]!,
          includes: [["Explanation chart", "Labels"], ["Working parts", "Viva Q&A sheet"], ["Premium finish", "Protective cover"]][i]!,
          createdAt: now,
          status: "Submitted",
        }));
        const req: CustomRequest = { ...input, id, customerId: s.currentCustomerId, status: "Open", createdAt: now };
        setState((st) => ({ ...st, requests: [req, ...st.requests], quotations: [...quotes, ...st.quotations] }));
        return id;
      },
      submitQuotation: (q: Omit<Quotation, "id" | "createdAt" | "status">) =>
        patch((s) => ({
          quotations: [
            { ...q, id: `Q-${Date.now().toString().slice(-6)}`, createdAt: new Date().toISOString(), status: "Submitted" as const },
            ...s.quotations.filter((x) => !(x.requestId === q.requestId && x.creatorId === q.creatorId)),
          ],
        })),
      closeRequest: (id: string) => patch((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, status: "Closed" } : r)) })),

      /* Projects */
      saveProject: (p: Project) =>
        patch((s) => ({ projects: s.projects.some((x) => x.id === p.id) ? s.projects.map((x) => (x.id === p.id ? p : x)) : [p, ...s.projects] })),
      deleteProject: (id: string) => patch((s) => ({ projects: s.projects.filter((p) => p.id !== id), cart: s.cart.filter((c) => c.projectId !== id) })),
      setApproval: (id: string, approvalStatus: Project["approvalStatus"]) =>
        patch((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, approvalStatus } : p)) })),

      /* Admin */
      saveCategory: (c: Category) =>
        patch((s) => ({ categories: s.categories.some((x) => x.id === c.id) ? s.categories.map((x) => (x.id === c.id ? c : x)) : [...s.categories, c] })),
      setCustomerStatus: (id: string, status: Customer["status"]) =>
        patch((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, status } : c)) })),
      updateCustomer: (c: Customer) => patch((s) => ({ customers: s.customers.map((x) => (x.id === c.id ? c : x)) })),
      updateCreator: (c: Creator) => patch((s) => ({ creators: s.creators.map((x) => (x.id === c.id ? c : x)) })),
      updateSettings: (settings: Partial<Settings>) => patch((s) => ({ settings: { ...s.settings, ...settings } })),

      /* Payouts */
      requestPayout: (creatorId: string, amount: number) =>
        patch((s) => ({
          payouts: [{ id: `PO-${3000 + s.payouts.length + 1}`, creatorId, amount, status: "Requested", requestedAt: new Date().toISOString() }, ...s.payouts],
        })),
      advancePayout: (id: string) =>
        patch((s) => ({
          payouts: s.payouts.map((p) =>
            p.id !== id
              ? p
              : p.status === "Requested"
                ? { ...p, status: "Processing" }
                : { ...p, status: "Paid", paidAt: new Date().toISOString(), reference: `DEMO-UTR-${Math.floor(10000 + Math.random() * 89999)}` },
          ),
        })),

      resetDemo: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        setState({ ...freshState() });
      },
    };
  }, [setState, getState]);
}

type Actions = ReturnType<typeof useAppActions>;
const StateCtx = React.createContext<AppState | null>(null);
const ActionsCtx = React.createContext<Actions | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AppState>(load);
  const ref = React.useRef(state);
  ref.current = state;
  const getState = React.useCallback(() => ref.current, []);
  const actions = useAppActions(setState, getState);

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state]);

  return (
    <StateCtx.Provider value={state}>
      <ActionsCtx.Provider value={actions}>{children}</ActionsCtx.Provider>
    </StateCtx.Provider>
  );
}

export function useStore() {
  const s = React.useContext(StateCtx);
  if (!s) throw new Error("useStore must be used inside AppStoreProvider");
  return s;
}
export function useActions() {
  const a = React.useContext(ActionsCtx);
  if (!a) throw new Error("useActions must be used inside AppStoreProvider");
  return a;
}
