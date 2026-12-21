export type FabHole = {
  id: string;
  /** Which flange / face the hole sits on. */
  face: string;
  /** 0–1 along face primary axis. */
  u: number;
  /** 0–1 along face secondary axis. */
  v: number;
};

export type FabShapeKind = "L" | "Z" | "plate" | "chair";

export type FormedFabDims = {
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  bracketWidthMm: number;
  holeDiaMm: number;
  holeCount: number;
};

export function detectFabShape(assemblyType: string): FabShapeKind {
  const t = assemblyType.toLowerCase();
  if (t.includes("welded chair") || t.includes("support assembly")) return "chair";
  if (t.includes("chair") && !t.includes("l/z")) return "chair";
  if (t.includes("z bracket") || t.includes("bent z") || t.includes("z-bracket")) return "Z";
  if (t.includes("plate") || t.includes("gusset") || t.includes("slotted")) {
    return "plate";
  }
  return "L";
}

/**
 * Formed-part defaults taken from typical catalog photos:
 * SS/aluminium L 50-100 mm legs, 40-75 mm wide, 4-6 mm, Ø8-12 holes;
 * stone Z about 40-50 mm wide with 40-80 mm projection;
 * MS chair / support assemblies larger with Ø12-13 mm holes.
 */
export function defaultFormedDims(assemblyType: string): FormedFabDims {
  const t = assemblyType.toLowerCase();
  const shape = detectFabShape(assemblyType);
  if (shape === "plate") {
    if (t.includes("slotted")) {
      return {
        lengthMm: 200,
        widthMm: 80,
        thicknessMm: 8,
        bracketWidthMm: 80,
        holeDiaMm: 13,
        holeCount: 4,
      };
    }
    if (t.includes("gusset")) {
      return {
        lengthMm: 120,
        widthMm: 120,
        thicknessMm: 6,
        bracketWidthMm: 120,
        holeDiaMm: 12,
        holeCount: 2,
      };
    }
    return {
      lengthMm: 150,
      widthMm: 100,
      thicknessMm: 8,
      bracketWidthMm: 100,
      holeDiaMm: 13,
      holeCount: 4,
    };
  }
  if (shape === "Z") {
    return {
      lengthMm: 50,
      widthMm: 45,
      thicknessMm: 4,
      bracketWidthMm: 45,
      holeDiaMm: 10,
      holeCount: 2,
    };
  }
  if (shape === "chair") {
    if (t.includes("support")) {
      return {
        lengthMm: 150,
        widthMm: 120,
        thicknessMm: 8,
        bracketWidthMm: 100,
        holeDiaMm: 13,
        holeCount: 4,
      };
    }
    return {
      lengthMm: 100,
      widthMm: 80,
      thicknessMm: 6,
      bracketWidthMm: 75,
      holeDiaMm: 12,
      holeCount: 4,
    };
  }
  if (t.includes("cleat") || t.includes("aluminium")) {
    return {
      lengthMm: 75,
      widthMm: 50,
      thicknessMm: 5,
      bracketWidthMm: 50,
      holeDiaMm: 10,
      holeCount: 2,
    };
  }
  if (t.includes("bent l")) {
    return {
      lengthMm: 100,
      widthMm: 100,
      thicknessMm: 6,
      bracketWidthMm: 75,
      holeDiaMm: 12,
      holeCount: 4,
    };
  }
  return {
    lengthMm: 80,
    widthMm: 80,
    thicknessMm: 5,
    bracketWidthMm: 50,
    holeDiaMm: 10,
    holeCount: 2,
  };
}

/** Typical facade bracket width along the wall, independent of flange length. */
export function defaultBracketWidthMm(assemblyType: string, widthMm: number): number {
  const formed = defaultFormedDims(assemblyType);
  if (detectFabShape(assemblyType) === "plate") return widthMm;
  return formed.bracketWidthMm;
}

export function facesForShape(shape: FabShapeKind): string[] {
  if (shape === "plate") return ["front"];
  if (shape === "Z") return ["top", "web", "bottom"];
  if (shape === "chair") return ["back", "seat"];
  return ["vertical", "horizontal"];
}

/** Default hole layout when the hole count changes. */
export function defaultFabHoles(count: number, assemblyType: string): FabHole[] {
  const shape = detectFabShape(assemblyType);
  const faces = facesForShape(shape);
  const n = Math.max(0, Math.min(12, Math.round(count)));
  return Array.from({ length: n }, (_, i) => {
    const face = faces[i % faces.length];
    const slot = Math.floor(i / faces.length);
    const perFace = Math.ceil(n / faces.length);
    const along = (slot + 1) / (perFace + 1);
    return {
      id: `h-${i}`,
      face,
      u: along,
      v: shape === "plate" ? 0.35 + (i % 2) * 0.3 : 0.5,
    };
  });
}

/** Developed flat blank used for weight. Formed legs are not the cut size. */
export function developedBlankMm(
  shape: FabShapeKind,
  lengthMm: number,
  widthMm: number,
  thicknessMm: number,
  bracketWidthMm: number,
): { lengthMm: number; widthMm: number } {
  if (shape === "plate") {
    return { lengthMm, widthMm };
  }
  if (shape === "Z") {
    return {
      lengthMm: widthMm + lengthMm + widthMm,
      widthMm: bracketWidthMm,
    };
  }
  return {
    lengthMm: Math.max(lengthMm + widthMm - thicknessMm, lengthMm),
    widthMm: bracketWidthMm,
  };
}

export function dimLabels(shape: FabShapeKind): {
  length: string;
  width: string;
  span: string;
} {
  if (shape === "plate") {
    return { length: "Plate L", width: "Plate W", span: "Plate W" };
  }
  if (shape === "Z") {
    return { length: "Web / offset", width: "Flange length", span: "Bracket width" };
  }
  if (shape === "chair") {
    return { length: "Back height", width: "Seat length", span: "Bracket width" };
  }
  return { length: "Vertical leg", width: "Horizontal leg", span: "Bracket width" };
}
