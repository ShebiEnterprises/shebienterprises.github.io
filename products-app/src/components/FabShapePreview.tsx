"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  detectFabShape,
  type FabHole,
  type FabShapeKind,
} from "@/lib/fabPreview";

type Props = {
  assemblyType: string;
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  holes: FabHole[];
  bends: number;
  weldMm: number;
  onLengthChange: (v: number) => void;
  onWidthChange: (v: number) => void;
  onThicknessChange: (v: number) => void;
  onHolesChange: (holes: FabHole[]) => void;
};

const SCALE = 0.01; // 1 unit = 100 mm → 150 mm = 1.5
const HOLE_R = 0.045;
const STEEL = "#9aa6bc";
const ACCENT = "#c9a84c";
const HANDLE = "#e2c97a";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function mm(v: number) {
  return v * SCALE;
}

type DragKind =
  | { type: "orbit" }
  | { type: "hole"; id: string }
  | { type: "dim"; axis: "length" | "width" | "thickness" };

function useDragGuard(controlsRef: MutableRefObject<OrbitControlsImpl | null>) {
  const dragRef = useRef<DragKind>({ type: "orbit" });
  const setDrag = useCallback(
    (kind: DragKind) => {
      dragRef.current = kind;
      const c = controlsRef.current;
      if (c) c.enabled = kind.type === "orbit";
    },
    [controlsRef],
  );
  return { dragRef, setDrag };
}

function SteelMaterial({ roughness = 0.45 }: { roughness?: number }) {
  return (
    <meshStandardMaterial
      color={STEEL}
      metalness={0.82}
      roughness={roughness}
      envMapIntensity={0.9}
    />
  );
}

function HoleMesh({
  position,
  normal,
  id,
  selected,
  onPointerDown,
}: {
  position: [number, number, number];
  normal: [number, number, number];
  id: string;
  selected: boolean;
  onPointerDown: (e: ThreeEvent<PointerEvent>, id: string) => void;
}) {
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...normal).normalize());
    return q;
  }, [normal]);

  return (
    <group position={position} quaternion={quat}>
      <mesh
        onPointerDown={(e) => onPointerDown(e, id)}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      >
        <cylinderGeometry args={[HOLE_R, HOLE_R, 0.05, 24]} />
        <meshStandardMaterial
          color={selected ? ACCENT : "#1b2b4b"}
          metalness={0.3}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[HOLE_R * 0.55, HOLE_R * 1.15, 24]} />
        <meshBasicMaterial color={selected ? "#fff4c8" : "#f3f1ec"} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function DimHandle({
  position,
  axis,
  onPointerDown,
}: {
  position: [number, number, number];
  axis: "length" | "width" | "thickness";
  onPointerDown: (e: ThreeEvent<PointerEvent>, axis: "length" | "width" | "thickness") => void;
}) {
  return (
    <group position={position}>
      <mesh
        onPointerDown={(e) => onPointerDown(e, axis)}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "ew-resize";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      >
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color={HANDLE} emissive={ACCENT} emissiveIntensity={0.25} metalness={0.4} roughness={0.35} />
      </mesh>
      {/* Invisible larger hit target */}
      <mesh visible={false} onPointerDown={(e) => onPointerDown(e, axis)}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

function WeldBead({ points, opacity }: { points: [number, number, number][]; opacity: number }) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  const geom = useMemo(() => new THREE.TubeGeometry(curve, 20, 0.018, 8, false), [curve]);
  return (
    <mesh geometry={geom}>
      <meshStandardMaterial
        color={ACCENT}
        emissive={ACCENT}
        emissiveIntensity={0.35}
        metalness={0.2}
        roughness={0.6}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

type SceneProps = Props & {
  shape: FabShapeKind;
  selectedHoleId: string | null;
  setSelectedHoleId: (id: string | null) => void;
  controlsRef: MutableRefObject<OrbitControlsImpl | null>;
};

function BracketScene({
  shape,
  lengthMm,
  widthMm,
  thicknessMm,
  holes,
  bends,
  weldMm,
  onLengthChange,
  onWidthChange,
  onThicknessChange,
  onHolesChange,
  selectedHoleId,
  setSelectedHoleId,
  controlsRef,
}: SceneProps) {
  const { camera, gl } = useThree();
  const { dragRef, setDrag } = useDragGuard(controlsRef);
  const L = mm(lengthMm);
  const W = mm(widthMm);
  const T = Math.max(mm(thicknessMm), 0.02);
  const depth = mm(Math.max(40, Math.min(120, widthMm * 0.55)));

  const facePlanes = useMemo(() => {
    if (shape === "plate") {
      return {
        front: {
          origin: new THREE.Vector3(0, T / 2, 0),
          uDir: new THREE.Vector3(1, 0, 0),
          vDir: new THREE.Vector3(0, 0, 1),
          uLen: L,
          vLen: W,
          normal: [0, 1, 0] as [number, number, number],
          center: (u: number, v: number) =>
            new THREE.Vector3(-L / 2 + u * L, T / 2 + 0.01, -W / 2 + v * W),
        },
      };
    }
    if (shape === "Z") {
      return {
        top: {
          origin: new THREE.Vector3(0, L, 0),
          uDir: new THREE.Vector3(1, 0, 0),
          vDir: new THREE.Vector3(0, 0, 1),
          uLen: W,
          vLen: depth,
          normal: [0, 1, 0] as [number, number, number],
          center: (u: number, v: number) =>
            new THREE.Vector3(-W / 2 + u * W, L + 0.01, -depth / 2 + v * depth),
        },
        bottom: {
          origin: new THREE.Vector3(0, 0, 0),
          uDir: new THREE.Vector3(1, 0, 0),
          vDir: new THREE.Vector3(0, 0, 1),
          uLen: W,
          vLen: depth,
          normal: [0, 1, 0] as [number, number, number],
          center: (u: number, v: number) =>
            new THREE.Vector3(-W / 2 + u * W, T + 0.01, -depth / 2 + v * depth),
        },
        web: {
          origin: new THREE.Vector3(0, 0, 0),
          uDir: new THREE.Vector3(0, 1, 0),
          vDir: new THREE.Vector3(0, 0, 1),
          uLen: L,
          vLen: depth,
          normal: [1, 0, 0] as [number, number, number],
          center: (u: number, v: number) =>
            new THREE.Vector3(T / 2 + 0.01, u * L, -depth / 2 + v * depth),
        },
      };
    }
    // L
    return {
      vertical: {
        origin: new THREE.Vector3(0, 0, 0),
        uDir: new THREE.Vector3(0, 1, 0),
        vDir: new THREE.Vector3(0, 0, 1),
        uLen: L,
        vLen: depth,
        normal: [1, 0, 0] as [number, number, number],
        center: (u: number, v: number) =>
          new THREE.Vector3(T / 2 + 0.01, u * L, -depth / 2 + v * depth),
      },
      horizontal: {
        origin: new THREE.Vector3(0, 0, 0),
        uDir: new THREE.Vector3(1, 0, 0),
        vDir: new THREE.Vector3(0, 0, 1),
        uLen: W,
        vLen: depth,
        normal: [0, 1, 0] as [number, number, number],
        center: (u: number, v: number) =>
          new THREE.Vector3(u * W, T / 2 + 0.01, -depth / 2 + v * depth),
      },
    };
  }, [shape, L, W, T, depth]);

  const projectToFace = useCallback(
    (face: string, point: THREE.Vector3) => {
      const f = facePlanes[face as keyof typeof facePlanes];
      if (!f) return { u: 0.5, v: 0.5 };
      const corner =
        shape === "plate"
          ? new THREE.Vector3(-L / 2, T / 2, -W / 2)
          : face === "vertical" || face === "web"
            ? new THREE.Vector3(T / 2, 0, -depth / 2)
            : face === "top"
              ? new THREE.Vector3(-W / 2, L, -depth / 2)
              : face === "bottom"
                ? new THREE.Vector3(-W / 2, T, -depth / 2)
                : new THREE.Vector3(0, T / 2, -depth / 2);
      const rel = point.clone().sub(corner);
      const u = clamp(rel.dot(f.uDir) / f.uLen, 0.08, 0.92);
      const v = clamp(rel.dot(f.vDir) / f.vLen, 0.12, 0.88);
      return { u, v };
    },
    [facePlanes, shape, L, W, T, depth],
  );

  const onHolePointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>, id: string) => {
      e.stopPropagation();
      setSelectedHoleId(id);
      setDrag({ type: "hole", id });
      const target = e.nativeEvent.target as HTMLElement | null;
      target?.setPointerCapture?.(e.pointerId);
    },
    [setDrag, setSelectedHoleId],
  );

  const onDimPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>, axis: "length" | "width" | "thickness") => {
      e.stopPropagation();
      setDrag({ type: "dim", axis });
      (e.nativeEvent.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    },
    [setDrag],
  );

  useEffect(() => {
    const el = gl.domElement;

    const onMove = (ev: PointerEvent) => {
      const kind = dragRef.current;
      if (kind.type === "orbit") return;

      const rect = el.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

      if (kind.type === "hole") {
        const hole = holes.find((h) => h.id === kind.id);
        if (!hole) return;
        const face = facePlanes[hole.face as keyof typeof facePlanes];
        if (!face) return;
        const plane = new THREE.Plane(
          new THREE.Vector3(...face.normal),
          -new THREE.Vector3(...face.normal).dot(face.center(0.5, 0.5)),
        );
        const hit = new THREE.Vector3();
        if (!raycaster.ray.intersectPlane(plane, hit)) return;
        const { u, v } = projectToFace(hole.face, hit);
        onHolesChange(holes.map((h) => (h.id === kind.id ? { ...h, u, v } : h)));
        return;
      }

      if (kind.type === "dim") {
        const hit = new THREE.Vector3();
        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        const dragPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
          camDir.clone().negate(),
          new THREE.Vector3(L / 2, L / 2, 0),
        );
        if (!raycaster.ray.intersectPlane(dragPlane, hit)) return;

        if (kind.axis === "length") {
          const next = clamp(Math.round(Math.abs(hit.y) / SCALE / 5) * 5, 40, 400);
          onLengthChange(next);
        } else if (kind.axis === "width") {
          const next = clamp(Math.round(Math.abs(hit.x) / SCALE / 5) * 5, 40, 300);
          onWidthChange(next);
        } else {
          const next = clamp(Math.round((Math.abs(hit.y) * 0.4) / SCALE * 2) / 2, 2, 20);
          onThicknessChange(next);
        }
      }
    };

    const onUp = () => {
      if (dragRef.current.type !== "orbit") {
        setDrag({ type: "orbit" });
        document.body.style.cursor = "default";
      }
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onUp);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onUp);
    };
  }, [
    camera,
    gl,
    holes,
    facePlanes,
    projectToFace,
    onHolesChange,
    onLengthChange,
    onWidthChange,
    onThicknessChange,
    dragRef,
    setDrag,
    L,
  ]);

  const weldOpacity = Math.min(1, 0.35 + weldMm / 200);

  // Gentle idle bob when not dragging
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current || dragRef.current.type !== "orbit") return;
    if (controlsRef.current && (controlsRef.current as unknown as { _isDragging?: boolean })) {
      // keep still while orbiting — OrbitControls handles rotation
    }
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.015;
  });

  const bendMarks = Math.max(0, Math.min(4, bends));

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={1.15} castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.35} color="#c9d4ee" />

      <group ref={groupRef} position={[0, -L * 0.35, 0]}>
        {shape === "plate" && (
          <mesh castShadow receiveShadow position={[0, T / 2, 0]}>
            <boxGeometry args={[L, T, W]} />
            <SteelMaterial />
          </mesh>
        )}

        {shape === "L" && (
          <>
            {/* Vertical leg */}
            <mesh castShadow receiveShadow position={[T / 2, L / 2, 0]}>
              <boxGeometry args={[T, L, depth]} />
              <SteelMaterial />
            </mesh>
            {/* Horizontal leg */}
            <mesh castShadow receiveShadow position={[W / 2, T / 2, 0]}>
              <boxGeometry args={[W, T, depth]} />
              <SteelMaterial />
            </mesh>
            {Array.from({ length: bendMarks }).map((_, i) => (
              <mesh
                key={i}
                position={[T + 0.04 + i * 0.03, T + 0.02, -depth / 2 + 0.08 + i * 0.05]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
                <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.4} />
              </mesh>
            ))}
            {weldMm > 0 && (
              <WeldBead
                opacity={weldOpacity}
                points={[
                  [T, T, -depth * 0.35],
                  [T * 1.2, T * 1.4, 0],
                  [T, T, depth * 0.35],
                ]}
              />
            )}
          </>
        )}

        {shape === "Z" && (
          <>
            <mesh castShadow receiveShadow position={[0, L - T / 2, 0]}>
              <boxGeometry args={[W, T, depth]} />
              <SteelMaterial />
            </mesh>
            <mesh castShadow receiveShadow position={[T / 2 - W / 2, L / 2, 0]}>
              <boxGeometry args={[T, L, depth]} />
              <SteelMaterial />
            </mesh>
            <mesh castShadow receiveShadow position={[0, T / 2, 0]}>
              <boxGeometry args={[W, T, depth]} />
              <SteelMaterial />
            </mesh>
            {Array.from({ length: bendMarks }).map((_, i) => (
              <mesh key={i} position={[-W / 2 + T + 0.05, T + 0.03 + i * 0.04, 0]}>
                <boxGeometry args={[0.1, 0.015, depth * 0.5]} />
                <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.35} />
              </mesh>
            ))}
            {weldMm > 0 && (
              <WeldBead
                opacity={weldOpacity}
                points={[
                  [-W / 2 + T, T, -depth * 0.3],
                  [-W / 2 + T, L / 2, 0],
                  [-W / 2 + T, L - T, depth * 0.3],
                ]}
              />
            )}
          </>
        )}

        {holes.map((h) => {
          const face = facePlanes[h.face as keyof typeof facePlanes];
          if (!face) return null;
          const pos = face.center(h.u, h.v);
          return (
            <HoleMesh
              key={h.id}
              id={h.id}
              position={[pos.x, pos.y, pos.z]}
              normal={face.normal}
              selected={selectedHoleId === h.id}
              onPointerDown={onHolePointerDown}
            />
          );
        })}

        {/* Dimension handles */}
        {shape === "plate" ? (
          <>
            <DimHandle
              position={[L / 2 + 0.12, T / 2, 0]}
              axis="length"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[0, T / 2, W / 2 + 0.12]}
              axis="width"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[0, T + 0.14, 0]}
              axis="thickness"
              onPointerDown={onDimPointerDown}
            />
          </>
        ) : shape === "L" ? (
          <>
            <DimHandle
              position={[T / 2, L + 0.12, 0]}
              axis="length"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[W + 0.12, T / 2, 0]}
              axis="width"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[T + 0.1, T + 0.1, depth / 2 + 0.08]}
              axis="thickness"
              onPointerDown={onDimPointerDown}
            />
          </>
        ) : (
          <>
            <DimHandle
              position={[0, L + 0.12, 0]}
              axis="length"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[W / 2 + 0.12, T / 2, 0]}
              axis="width"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[-W / 2 - 0.1, L / 2, depth / 2 + 0.08]}
              axis="thickness"
              onPointerDown={onDimPointerDown}
            />
          </>
        )}
      </group>

      <ContactShadows
        position={[0, -L * 0.35 - 0.02, 0]}
        opacity={0.45}
        scale={8}
        blur={2.5}
        far={4}
      />
      <Environment preset="warehouse" environmentIntensity={0.45} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={1.2}
        maxDistance={6}
        maxPolarAngle={Math.PI * 0.88}
        target={[shape === "plate" ? 0 : W * 0.25, L * 0.2, 0]}
      />
    </>
  );
}

function PreviewCanvas(props: Props & { shape: FabShapeKind; selectedHoleId: string | null; setSelectedHoleId: (id: string | null) => void }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  return (
    <Canvas
      className="fab-preview__canvas"
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [2.4, 1.8, 2.8], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => props.setSelectedHoleId(null)}
    >
      <color attach="background" args={["#e8ecf3"]} />
      <Suspense fallback={null}>
        <BracketScene {...props} controlsRef={controlsRef} />
      </Suspense>
    </Canvas>
  );
}

export function FabShapePreview({
  assemblyType,
  lengthMm,
  widthMm,
  thicknessMm,
  holes,
  bends,
  weldMm,
  onLengthChange,
  onWidthChange,
  onThicknessChange,
  onHolesChange,
}: Props) {
  const shape = detectFabShape(assemblyType);
  const [selectedHoleId, setSelectedHoleId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const addHole = () => {
    if (holes.length >= 12) return;
    const face =
      shape === "plate"
        ? "front"
        : shape === "Z"
          ? holes.length % 2 === 0
            ? "top"
            : "bottom"
          : holes.length % 2 === 0
            ? "vertical"
            : "horizontal";
    const id = `h-${Date.now()}`;
    onHolesChange([
      ...holes,
      { id, face, u: 0.5, v: 0.5 },
    ]);
    setSelectedHoleId(id);
  };

  const removeSelected = () => {
    if (!selectedHoleId) return;
    onHolesChange(holes.filter((h) => h.id !== selectedHoleId));
    setSelectedHoleId(null);
  };

  return (
    <div className="fab-preview" data-shape={shape}>
      <div className="fab-preview__stage fab-preview__stage--3d">
        {mounted ? (
          <PreviewCanvas
            assemblyType={assemblyType}
            lengthMm={lengthMm}
            widthMm={widthMm}
            thicknessMm={thicknessMm}
            holes={holes}
            bends={bends}
            weldMm={weldMm}
            onLengthChange={onLengthChange}
            onWidthChange={onWidthChange}
            onThicknessChange={onThicknessChange}
            onHolesChange={onHolesChange}
            shape={shape}
            selectedHoleId={selectedHoleId}
            setSelectedHoleId={setSelectedHoleId}
          />
        ) : (
          <div className="fab-preview__loading" aria-hidden>
            Loading 3D preview…
          </div>
        )}

        <div className="fab-preview__toolbar" role="toolbar" aria-label="3D preview tools">
          <button type="button" className="fab-preview__tool" onClick={addHole}>
            + Hole
          </button>
          <button
            type="button"
            className="fab-preview__tool"
            onClick={removeSelected}
            disabled={!selectedHoleId}
          >
            Remove hole
          </button>
          <span className="fab-preview__tool-hint">Drag gold knobs to size · drag holes to place</span>
        </div>

        <div className="fab-preview__dims">
          <span>
            {Math.round(lengthMm)} × {Math.round(widthMm)} mm
          </span>
          <span>{thicknessMm} mm thick · {holes.length} holes</span>
        </div>
      </div>
    </div>
  );
}
