import {
  Atom, Beaker, Bell, Bot, Brain, Building2, Calculator, Car, Castle, CircuitBoard, CloudRain, Code, Cog, Cpu, Dna, Droplets,
  Drama, Earth, FlaskConical, Flower2, Globe, Grid3x3, HeartPulse, Home, Landmark, Layers, Leaf, Lightbulb, Magnet, Map,
  Microscope, Monitor, Orbit, Palette, Pi, Recycle, Shapes, Sparkles, Sun, Telescope, TestTube, Timer, TrainFront, Trash2,
  Triangle, Utensils, Volcano, Wind, Wrench, type LucideIcon,
} from "lucide-react";

/** Icons available for project illustrations and categories. */
export const ICONS: Record<string, LucideIcon> = {
  Atom, Beaker, Bell, Bot, Brain, Building2, Calculator, Car, Castle, CircuitBoard, CloudRain, Code, Cog, Cpu, Dna, Droplets,
  Drama, Earth, FlaskConical, Flower2, Globe, Grid3x3, HeartPulse, Home, Landmark, Layers, Leaf, Lightbulb, Magnet, Map,
  Microscope, Monitor, Orbit, Palette, Pi, Recycle, Shapes, Sparkles, Sun, Telescope, TestTube, Timer, TrainFront, Trash2,
  Triangle, Utensils, Volcano, Wind, Wrench,
};
export const iconByName = (name: string): LucideIcon => ICONS[name] ?? Sparkles;

export type PastelKey = "violet" | "blue" | "cyan" | "emerald" | "amber" | "pink" | "orange" | "lime" | "indigo" | "rose";

/** Soft pastel backgrounds for categories and project illustrations. */
export const PASTELS: Record<PastelKey, { soft: string; tint: string; ink: string; from: string; to: string; dot: string }> = {
  violet: { soft: "bg-violet-50", tint: "bg-violet-100", ink: "text-violet-700", from: "#ede9fe", to: "#ddd6fe", dot: "#8b5cf6" },
  blue: { soft: "bg-blue-50", tint: "bg-blue-100", ink: "text-blue-700", from: "#dbeafe", to: "#bfdbfe", dot: "#3b82f6" },
  cyan: { soft: "bg-cyan-50", tint: "bg-cyan-100", ink: "text-cyan-700", from: "#cffafe", to: "#a5f3fc", dot: "#06b6d4" },
  emerald: { soft: "bg-emerald-50", tint: "bg-emerald-100", ink: "text-emerald-700", from: "#d1fae5", to: "#a7f3d0", dot: "#10b981" },
  amber: { soft: "bg-amber-50", tint: "bg-amber-100", ink: "text-amber-700", from: "#fef3c7", to: "#fde68a", dot: "#f59e0b" },
  pink: { soft: "bg-pink-50", tint: "bg-pink-100", ink: "text-pink-700", from: "#fce7f3", to: "#fbcfe8", dot: "#ec4899" },
  orange: { soft: "bg-orange-50", tint: "bg-orange-100", ink: "text-orange-700", from: "#ffedd5", to: "#fed7aa", dot: "#f97316" },
  lime: { soft: "bg-lime-50", tint: "bg-lime-100", ink: "text-lime-700", from: "#ecfccb", to: "#d9f99d", dot: "#84cc16" },
  indigo: { soft: "bg-indigo-50", tint: "bg-indigo-100", ink: "text-indigo-700", from: "#e0e7ff", to: "#c7d2fe", dot: "#6366f1" },
  rose: { soft: "bg-rose-50", tint: "bg-rose-100", ink: "text-rose-700", from: "#ffe4e6", to: "#fecdd3", dot: "#f43f5e" },
};
export const pastel = (key: string) => PASTELS[(key as PastelKey)] ?? PASTELS.violet;
export const PASTEL_KEYS = Object.keys(PASTELS) as PastelKey[];
