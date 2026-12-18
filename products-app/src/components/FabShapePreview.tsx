"use client";

type ShapeKind = "L" | "Z" | "plate";

type Props = {
  assemblyType: string;
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  holes: number;
  bends: number;
  weldMm: number;
  pulseKey: number;
};

function detectShape(assemblyType: string): ShapeKind {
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

export function FabShapePreview({
  assemblyType,
  lengthMm,
  widthMm,
  thicknessMm,
  holes,
  bends,
  weldMm,
  pulseKey,
}: Props) {
  const shape = detectShape(assemblyType);
  const aspect = Math.max(0.45, Math.min(1.8, lengthMm / Math.max(40, widthMm)));
  const t = Math.max(6, Math.min(28, thicknessMm * 2.2));
  const holeCount = Math.max(0, Math.min(8, Math.round(holes)));

  const viewW = 320;
  const viewH = 220;
  const maxLeg = 150;
  const legA = Math.min(maxLeg, 70 + aspect * 40);
  const legB = Math.min(maxLeg, 55 + (1 / aspect) * 35);

  const holePositions = Array.from({ length: holeCount }, (_, i) => {
    const along = (i + 1) / (holeCount + 1);
    if (shape === "plate") {
      return { cx: 70 + along * 180, cy: 110 + ((i % 2) * 18 - 9) };
    }
    if (shape === "Z") {
      return i % 2 === 0
        ? { cx: 70 + along * 90, cy: 55 }
        : { cx: 160 + along * 90, cy: 165 };
    }
    // L: alternate flanges
    return i % 2 === 0
      ? { cx: 78, cy: 50 + along * (legA - 20) }
      : { cx: 90 + along * (legB - 10), cy: 50 + legA - t / 2 };
  });

  const weldOpacity = Math.min(1, weldMm / 200);
  const bendMarks = Math.max(0, Math.min(4, bends));

  return (
    <div className="fab-preview" key={pulseKey} data-shape={shape}>
      <div className="fab-preview__stage">
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          className="fab-preview__svg"
          role="img"
          aria-label={`Preview of ${assemblyType}`}
        >
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d8dde8" />
              <stop offset="45%" stopColor="#9aa6bc" />
              <stop offset="100%" stopColor="#6d7a93" />
            </linearGradient>
            <linearGradient id="steelEdge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4f6fa" />
              <stop offset="100%" stopColor="#5b6780" />
            </linearGradient>
            <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodOpacity="0.28" />
            </filter>
          </defs>

          <rect
            x="18"
            y="18"
            width="284"
            height="184"
            rx="18"
            fill="rgba(27,43,75,0.04)"
            stroke="rgba(27,43,75,0.08)"
          />

          {shape === "plate" && (
            <g filter="url(#softShadow)" className="fab-preview__part">
              <rect
                x={160 - legA / 2}
                y={110 - legB / 2}
                width={legA}
                height={legB}
                rx="4"
                fill="url(#steel)"
                stroke="#3d4c6a"
                strokeWidth="1.5"
              />
              <rect
                x={160 - legA / 2}
                y={110 - legB / 2}
                width={t * 0.35}
                height={legB}
                fill="url(#steelEdge)"
                opacity="0.55"
              />
            </g>
          )}

          {shape === "L" && (
            <g filter="url(#softShadow)" className="fab-preview__part">
              <path
                d={`M 70 ${50 + legA}
                    V 50
                    H ${70 + t}
                    V ${50 + legA - t}
                    H ${70 + legB}
                    V ${50 + legA}
                    Z`}
                fill="url(#steel)"
                stroke="#3d4c6a"
                strokeWidth="1.5"
              />
              {Array.from({ length: bendMarks }).map((_, i) => (
                <line
                  key={i}
                  className="fab-preview__bend"
                  x1={70 + t + 4}
                  y1={50 + legA - t - 2 - i * 5}
                  x2={70 + t + 28}
                  y2={50 + legA - t - 2 - i * 5}
                  stroke="#c9a84c"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}

          {shape === "Z" && (
            <g filter="url(#softShadow)" className="fab-preview__part">
              <path
                d={`M 55 45
                    H ${55 + legA}
                    V ${45 + t}
                    H ${55 + t}
                    V ${45 + legB}
                    H ${55 + legA}
                    V ${45 + legB + t}
                    H 55
                    V ${45 + legB}
                    H ${55 + legA - t}
                    V ${45 + t}
                    H 55
                    Z`}
                fill="url(#steel)"
                stroke="#3d4c6a"
                strokeWidth="1.5"
              />
              {Array.from({ length: bendMarks }).map((_, i) => (
                <line
                  key={i}
                  className="fab-preview__bend"
                  x1={60 + i * 8}
                  y1={45 + t + 6}
                  x2={88 + i * 8}
                  y2={45 + t + 6}
                  stroke="#c9a84c"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}

          {holePositions.map((h, i) => (
            <g key={i} className="fab-preview__hole">
              <circle cx={h.cx} cy={h.cy} r="7" fill="#1b2b4b" opacity="0.85" />
              <circle cx={h.cx} cy={h.cy} r="3.5" fill="#f3f1ec" />
            </g>
          ))}

          {weldMm > 0 && (
            <path
              className="fab-preview__weld"
              d={
                shape === "plate"
                  ? `M ${160 - legA / 2 + 8} ${110 + legB / 2 - 4} H ${160 + legA / 2 - 8}`
                  : shape === "Z"
                    ? `M 70 ${45 + t} L ${55 + t} ${45 + legB}`
                    : `M ${70 + t} ${50 + legA - t} L ${70 + 36} ${50 + legA - t - 24}`
              }
              stroke="#e2c97a"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="4 5"
              opacity={0.35 + weldOpacity * 0.65}
              fill="none"
            />
          )}
        </svg>

        <div className="fab-preview__dims">
          <span>{Math.round(lengthMm)} × {Math.round(widthMm)} mm</span>
          <span>{thicknessMm} mm thick</span>
        </div>
      </div>
    </div>
  );
}
