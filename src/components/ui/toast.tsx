import * as React from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "success" | "error" | "info";
type ToastItem = { id: number; title: string; description?: string; tone: Tone };
type ToastFn = (title: string, opts?: { description?: string; tone?: Tone }) => void;

const ToastCtx = React.createContext<ToastFn>(() => {});
export const useToast = () => React.useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const toast = React.useCallback<ToastFn>((title, opts) => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s.slice(-1), { id, title, description: opts?.description, tone: opts?.tone ?? "success" }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[88px] z-[60] flex flex-col items-center gap-2 px-3 md:top-auto md:bottom-6 md:items-end md:pr-6" aria-live="polite">
        {items.map((t) => {
          const Icon = t.tone === "success" ? CheckCircle2 : t.tone === "error" ? XCircle : Info;
          return (
            <div key={t.id} onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} className="pointer-events-auto flex cursor-pointer w-full max-w-sm items-start gap-3 rounded-2xl border bg-white p-3.5 shadow-[var(--shadow-lift)] animate-in">
              <Icon className={cn("mt-0.5 size-5 shrink-0", t.tone === "success" ? "text-success" : t.tone === "error" ? "text-destructive" : "text-accent")} />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
