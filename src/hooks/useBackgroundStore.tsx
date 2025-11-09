import { create } from "zustand";

export type GradientType =
  | "linear"
  | "radial"
  | "mesh"
  | "conic"
  | "diamond"
  | "noiseGradient"
  | "blurredMesh"
  | "holographic"
  | "lightLeak";

export type HarmonyType = "complementary" | "triadic" | "analogous" | "tetradic" | "none";

interface BackgroundState {
  // State
  colorCount: number;
  colors: string[];
  gradientType: GradientType;
  position: { x: number; y: number };
  mouseFollow: boolean;
  harmony: HarmonyType;

  // Actions
  setColorCount: (count: number) => void;
  setColor: (index: number, color: string) => void;
  setGradientType: (type: GradientType) => void;
  setPosition: (x: number, y: number) => void;
  toggleMouseFollow: () => void;
  setHarmony: (type: HarmonyType) => void;
}

//hsl to hex
const hslToHex = (h: number, s: number, l: number): string => {
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const r = hue2rgb(p, q, h + 1 / 3);
  const g = hue2rgb(p, q, h);
  const b = hue2rgb(p, q, h - 1 / 3);
  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};


const generateHarmony = (baseHex: string, type: HarmonyType): string[] => {
  if (type === "none") return [baseHex];

  // Convert hex to RGB
  const c = parseInt(baseHex.slice(1), 16);
  const r = (c >> 16) / 255;
  const g = ((c >> 8) & 0xff) / 255;
  const b = (c & 0xff) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  const hues: number[] = [];
  switch (type) {
    case "complementary":
      hues.push(h, (h + 0.5) % 1);
      break;
    case "triadic":
      hues.push(h, (h + 0.333) % 1, (h + 0.666) % 1);
      break;
    case "analogous":
      hues.push((h - 0.083 + 1) % 1, h, (h + 0.083) % 1);
      break;
    case "tetradic":
      hues.push(h, (h + 0.25) % 1, (h + 0.5) % 1, (h + 0.75) % 1);
      break;
  }

  return hues.map((hue) => hslToHex(hue, Math.min(s * 1.2, 1), Math.min(l * 1.1, 0.95)));
};


export const useBackgroundStore = create<BackgroundState>((set, get) => ({
  // Default State
  colorCount: 2,
  colors: ["#d7d6d6ff", "#0d0d0dff"],
  gradientType: "linear",
  position: { x: 0.5, y: 0.5 },
  mouseFollow: false,
  harmony: "none",

  // Actions
  setColorCount: (count) =>
    set((state) => {
      const newColors = [...state.colors];
      while (newColors.length < count) newColors.push("#ffffff");
      return { colorCount: count, colors: newColors.slice(0, count) };
    }),

  setColor: (index, color) =>
    set((state) => {
      const updated = [...state.colors];
      updated[index] = color;
      return { colors: updated };
    }),

  setGradientType: (type) => set({ gradientType: type }),

  setPosition: (x, y) => set({ position: { x, y } }),

  toggleMouseFollow: () => set((s) => ({ mouseFollow: !s.mouseFollow })),

  setHarmony: (type) => {
    const { colors, colorCount } = get(); 
    const base = colors[0] ?? "#888888";
    const palette = type === "none" ? colors : generateHarmony(base, type);
    set({
      harmony: type,
      colors: palette.slice(0, colorCount),
    });
  },
}));

export default useBackgroundStore;