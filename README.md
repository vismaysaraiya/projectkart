# ProjectKart — school project marketplace (demo)

ProjectKart is a clickable, mobile-first demo of a multi-vendor marketplace. Parents buy ready-made school projects or request custom ones from creators. Creators list projects, send quotations and track their earnings. Admins approve listings and manage the platform.

> **This is a demo.** All people, products, orders and payments are sample data. There is no backend, no real sign-up and no real payment gateway. The payment screens are simulated, and the app never asks for card or bank details. Demo changes are saved in your browser's `localStorage`.

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (design tokens in `src/index.css`)
- shadcn/ui-style components built on Radix UI primitives (`src/components/ui`)
- Lucide icons
- React Router v6 (`HashRouter`, so it works on any static host)
- Recharts for the dashboard charts
- `localStorage` for demo persistence

## Getting started

You need **Node.js 20.19+ or 22.12+** (needed by Vite 8) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
npm run typecheck  # TypeScript only
npm run build:artifact  # build using an in-memory router (for sandboxed iframes) into dist-artifact/
```

`dist/` is a static site that you can deploy to Netlify, Vercel, GitHub Pages, S3 or any other static host. It uses hash URLs (`/#/catalogue`), so the host needs no rewrite rules.

## Trying the demo

Use the **role switcher** (the pill in the top bar) to switch between:

| Role | Lands on | What to try |
|---|---|---|
| Guest | Home | Browse, search, filter, wishlist, add to cart. Checkout asks you to "continue as demo parent". |
| Parent / Customer | Home | Checkout with courier or pickup, simulate payment success or failure, track orders, cancel, post a custom request, compare quotations and accept one. |
| Creator / Seller | `/creator` | Confirm and move orders through each status, send quotes, add or edit a project (with photo upload), request a payout, edit your studio profile. |
| Admin | `/admin` | Approve or reject listings, block customers, verify or suspend creators, manage categories, change the commission and COD settings, process payouts, view reports. |

The role switcher also lets you pick which sample parent or creator is signed in, turn **Cash on Delivery** on or off, and **reset the demo data**.

### End-to-end journeys

1. **Ready-made purchase:** Explore → filter → product → Add to cart → Cart (change quantities) → Checkout → choose Courier or Pickup → UPI, Card or COD → *Simulate success* → order confirmation, with a mock tracking number (courier) or the creator's address and pickup code (pickup).
2. **Order fulfilment:** switch to Creator → Orders → "Mark as Confirmed / In Progress / Shipped / Delivered". The parent's tracking timeline updates. Admin can also set any status from the order page.
3. **Custom project:** Custom → Post a request. Three creators reply instantly with simulated quotations. Sort them by price, speed or rating → Select quote → Checkout. The creator also sees the request under Requests and can send their own quote.
4. **New listing:** Creator → Listings → Add. It is saved as *Pending* → Admin → Project approval → Approve → it now appears in the shop.
5. **Payouts:** Creator → Earnings → Withdraw → Admin → Payouts → Approve → Mark paid.

All dashboard numbers (sales, commission, earnings, balances, charts) are computed live from the orders in your browser, so they change as you use the app.

## Sample data

Defined in `src/data/seed.ts`:

- 10 categories: Science, Physics, Chemistry, Biology, Mathematics, Art & Craft, Social Studies, Environmental Studies, Computer Science, Robotics
- 42 projects (40 approved and 2 waiting for approval), priced from ₹199 to ₹2,499
- 10 creators and 15 customers across Ahmedabad, Gandhinagar, Surat, Vadodara, Mumbai, Pune and Bengaluru
- 18 orders across every status, courier and pickup
- 5 custom requests (Solar System – Class 5, Rainwater Harvesting – Class 7, Hydraulic Bridge – Class 8, Human Digestive System – Class 6, Renewable Energy – Class 7). Each open request has 2–3 quotations.
- Payout history and platform settings (12% commission, ₹79 courier fee, free courier above ₹999 per creator, COD on)

Seed dates are relative to today, so the demo always looks current. Phone numbers are masked placeholders and email addresses use `example.com`.

### Project images

The seed projects use **generated illustrations** (category pastel and an icon) in place of product photos. No stock photos are bundled. Creators can upload a real photo in the project form. It is resized in the browser and stored as a data URL. To use real images for the seed data, set a project's `image` field to an image URL or a file in `public/`. `ProjectImage` renders any value that starts with `http`, `data:` or `blob:` as a photo.

## Project structure

```
src/
  App.tsx                 routes (creator and admin pages are lazy-loaded)
  index.css               Tailwind + design tokens
  data/                   types and seed data
  store/                  AppStore (context + actions + localStorage) and selectors
  lib/                    utils (INR formatting, dates) and the palette/icon registry
  components/
    ui/                   shadcn-style primitives: button, card, badge, input, dialog/sheet, tabs, switch, toast…
    layout/               AppShell (top nav, bottom nav, footer), DashboardShell (sidebar), RoleSwitcher
    shared/               ProjectCard, ProjectImage, charts, RoleGate, status badges…
  pages/
    customer/             home, catalogue, detail, cart, checkout, orders, custom requests, wishlist, account
    creator/              dashboard, listings, project form, orders, requests, earnings, profile
    admin/                dashboard, customers, creators, approvals, categories, orders, commission, payouts, reports
    shared/OrderDetail    one order page with customer, creator and admin modes
```

### Business rules (demo)

- A cart with items from several creators is split into **one order per creator**. The courier fee applies per creator shipment below the free-delivery threshold.
- Courier flow: Placed → Confirmed → In Progress → Shipped → Delivered. Pickup flow: Placed → Confirmed → In Progress → Ready for Pickup → Picked Up.
- Parents can cancel while an order is *Placed* or *Confirmed*. Card and UPI payments are marked as a demo refund.
- Commission is stored on each order when it is placed, so changing the rate later only affects new orders.
- A creator's balance becomes available when an order is delivered or picked up. Available = earned − paid − payouts in progress.
- Hidden categories and suspended creators take their projects out of the shop.

### Notes on shadcn/ui

The components in `src/components/ui` follow shadcn/ui conventions (Radix primitives, `cva` variants, `cn()` helper, CSS-variable theme), and `components.json` is included. They were written by hand rather than generated with the shadcn CLI. You can still add more components with `npx shadcn@latest add <component>`. Check the generated code against the Tailwind v4 setup in `src/index.css`.

## Resetting

Use **Role switcher → Reset demo data**, or clear the `projectkart-demo-v1` key from your browser's localStorage.
