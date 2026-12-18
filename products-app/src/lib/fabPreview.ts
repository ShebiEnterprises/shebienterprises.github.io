export type FabHole = {
  id: string;
  /** Which flange / face the hole sits on. */
  face: string;
  /** 0–1 along face primary axis. */
  u: number;
  /** 0–1 along face secondary axis. */
  v: number;
};

export type FabShapeKind = "L" | "Z" | "plate";

export function detectFabShape(assemblyType: string): FabShapeKind {
  const t = assemblyType.toLowerCase();
  if (t.includes("z bracket") || t.includes("bent z") || /\bz\b/.test(t)) return "Z";
  if (
    t.includes("plate") ||
    t.includes("gusset") ||
    t.includes("cleat") ||
    t.includes("slotted")
  ) {
    return "plate";
  }
  return "L";
}

/** Default hole layout when the hole count changes. */
export function defaultFabHoles(count: number, assemblyType: string): FabHole[] {
  const shape = detectFabShape(assemblyType);
  const n = Math.max(0, Math.min(12, Math.round(count)));
  return Array.from({ length: n }, (_, i) => {
    const along = (i + 1) / (n + 1);
    if (shape === "plate") {
      return {
        id: `h-${i}`,
        face: "front",
        u: along,
        v: 0.35 + (i % 2) * 0.3,
      };
    }
    if (shape === "Z") {
      return {
        id: `h-${i}`,
        face: i % 2 === 0 ? "top" : "bottom",
        u: along,
        v: 0.5,
      };
    }
    return {
      id: `h-${i}`,
      face: i % 2 === 0 ? "vertical" : "horizontal",
      u: along,
      v: 0.5,
    };
  });
}
