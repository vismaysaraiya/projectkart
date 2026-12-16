import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import type { Role } from "@/data/types";
import { useActions, useStore } from "@/store/AppStore";
import { Button } from "@/components/ui/button";

const NAMES: Record<Role, string> = { guest: "Guest", customer: "Parent", creator: "Creator", admin: "Admin" };

/** Demo-friendly guard: instead of blocking, offers a one-tap mock sign-in/role switch. */
export function RoleGate({ allow, children, message }: { allow: Role[]; children: React.ReactNode; message?: string }) {
  const s = useStore();
  const a = useActions();
  const nav = useNavigate();
  if (allow.includes(s.role)) return <>{children}</>;
  const target = allow[0]!;
  return (
    <div className="mx-auto mt-10 max-w-md rounded-3xl border bg-white p-6 text-center shadow-[var(--shadow-soft)]">
      <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-violet-100">
        <Lock className="size-5 text-primary" />
      </span>
      <h2 className="text-lg font-extrabold">{target === "customer" ? "Sign in to continue" : `${NAMES[target]} area`}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {message ?? (target === "customer" ? "Use the demo parent account — no password or registration needed." : `Switch to the demo ${NAMES[target].toLowerCase()} account to view this page.`)}
      </p>
      <div className="mt-5 flex flex-col gap-2">
        <Button onClick={() => a.setRole(target)}>{target === "customer" ? "Continue as demo parent" : `Switch to ${NAMES[target]} view`}</Button>
        <Button variant="ghost" onClick={() => nav("/")}>Back to home</Button>
      </div>
    </div>
  );
}
