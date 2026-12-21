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
import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  detectFabShape,
  facesForShape,
  type FabHole,
  type FabShapeKind,
} from "@/lib/fabPreview";

type Props = {
  assemblyType: string;
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  bracketWidthMm: number;
  holeDiaMm: number;
  holes: FabHole[];
  bends: number;
  weldMm: number;
  onLengthChange: (v: number) => void;
  onWidthChange: (v: number) => void;
  onThicknessChange: (v: number) => void;
  onBracketWidthChange: (v: number) => void;
  onHolesChange: (holes: FabHole[]) => void;
};

const SCALE = 0.01;
const STEEL = "#c5cedb";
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
  | {
      type: "dim";
      axis: "length" | "width" | "thickness" | "span";
      startX: number;
      startY: number;
      startValue: number;
    };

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

function SteelMaterial() {
  return (
    <meshStandardMaterial
      color={STEEL}
      metalness={0.38}
      roughness={0.48}
      envMapIntensity={0.4}
    />
  );
}

function HoleMesh({
  position,
  normal,
  radius,
  depth,
  id,
  selected,
  onPointerDown,
}: {
  position: [number, number, number];
  normal: [number, number, number];
  radius: number;
  depth: number;
  id: string;
  selected: boolean;
  onPointerDown: (e: ThreeEvent<PointerEvent>, id: string) => void;
}) {
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...normal).normalize());
    return q;
  }, [normal]);

  const r = Math.max(0.036, radius);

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
        <cylinderGeometry args={[r, r, Math.max(depth * 1.35, 0.04), 28]} />
        <meshStandardMaterial
          color={selected ? ACCENT : "#121a2c"}
          metalness={0.25}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, depth * 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r * 0.72, r * 1.08, 28]} />
        <meshBasicMaterial color={selected ? "#fff4c8" : "#f4f1e8"} side={THREE.DoubleSide} />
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
  axis: "length" | "width" | "thickness" | "span";
  onPointerDown: (
    e: ThreeEvent<PointerEvent>,
    axis: "length" | "width" | "thickness" | "span",
  ) => void;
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
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshStandardMaterial
          color={HANDLE}
          emissive={ACCENT}
          emissiveIntensity={0.28}
          metalness={0.4}
          roughness={0.35}
        />
      </mesh>
      <mesh visible={false} onPointerDown={(e) => onPointerDown(e, axis)}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

function WeldBead({
  points,
  opacity,
}: {
  points: [number, number, number][];
  opacity: number;
}) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  const geom = useMemo(() => new THREE.TubeGeometry(curve, 20, 0.014, 8, false), [curve]);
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

function Gusset({
  size,
  thickness,
  position,
}: {
  size: number;
  thickness: number;
  position: [number, number, number];
}) {
  const geom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(size, 0);
    s.lineTo(0, size);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false });
    g.translate(0, 0, -thickness / 2);
    return g;
  }, [size, thickness]);
  return (
    <mesh geometry={geom} position={position} castShadow>
      <SteelMaterial />
    </mesh>
  );
}

type FaceDef = {
  uDir: THREE.Vector3;
  vDir: THREE.Vector3;
  uLen: number;
  vLen: number;
  normal: [number, number, number];
  corner: THREE.Vector3;
  center: (u: number, v: number) => THREE.Vector3;
};

type SceneProps = Props & {
  shape: FabShapeKind;
  selectedHoleId: string | null;
  setSelectedHoleId: (id: string | null) => void;
  placingHole: boolean;
  onPlacedHole: () => void;
  controlsRef: MutableRefObject<OrbitControlsImpl | null>;
};

function BracketScene({
  shape,
  lengthMm,
  widthMm,
  thicknessMm,
  bracketWidthMm,
  holeDiaMm,
  holes,
  weldMm,
  onLengthChange,
  onWidthChange,
  onThicknessChange,
  onBracketWidthChange,
  onHolesChange,
  selectedHoleId,
  setSelectedHoleId,
  placingHole,
  onPlacedHole,
  controlsRef,
}: SceneProps) {
  const { camera, gl, scene } = useThree();
  const { dragRef, setDrag } = useDragGuard(controlsRef);
  const L = mm(lengthMm);
  const W = mm(widthMm);
  const T = Math.max(mm(thicknessMm), 0.018);
  const S = mm(shape === "plate" ? widthMm : bracketWidthMm);
  const holeR = mm(Math.max(3, holeDiaMm) / 2);
  const steelName = "fab-steel";

  const facePlanes = useMemo(() => {
    const make = (
      corner: THREE.Vector3,
      uDir: THREE.Vector3,
      vDir: THREE.Vector3,
      uLen: number,
      vLen: number,
      normal: [number, number, number],
      lift: number,
    ): FaceDef => ({
      uDir,
      vDir,
      uLen,
      vLen,
      normal,
      corner,
      center: (u, v) =>
        corner
          .clone()
          .add(uDir.clone().multiplyScalar(u * uLen))
          .add(vDir.clone().multiplyScalar(v * vLen))
          .add(new THREE.Vector3(...normal).multiplyScalar(lift)),
    });

    if (shape === "plate") {
      return {
        front: make(
          new THREE.Vector3(-L / 2, T, -W / 2),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(0, 0, 1),
          L,
          W,
          [0, 1, 0],
          0.002,
        ),
      };
    }
    if (shape === "Z") {
      return {
        top: make(
          new THREE.Vector3(-W / 2, L, -S / 2),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(0, 0, 1),
          W,
          S,
          [0, 1, 0],
          0.002,
        ),
        bottom: make(
          new THREE.Vector3(-W / 2, T, -S / 2),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(0, 0, 1),
          W,
          S,
          [0, 1, 0],
          0.002,
        ),
        web: make(
          new THREE.Vector3(-W / 2 + T, 0, -S / 2),
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, 0, 1),
          L,
          S,
          [1, 0, 0],
          0.002,
        ),
      };
    }
    if (shape === "chair") {
      return {
        back: make(
          new THREE.Vector3(T, 0, -S / 2),
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, 0, 1),
          L,
          S,
          [1, 0, 0],
          0.002,
        ),
        seat: make(
          new THREE.Vector3(0, T, -S / 2),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(0, 0, 1),
          W,
          S,
          [0, 1, 0],
          0.002,
        ),
      };
    }
    return {
      vertical: make(
        new THREE.Vector3(T, 0, -S / 2),
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, 0, 1),
        L,
        S,
        [1, 0, 0],
        0.002,
      ),
      horizontal: make(
        new THREE.Vector3(0, T, -S / 2),
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(0, 0, 1),
        W,
        S,
        [0, 1, 0],
        0.002,
      ),
    };
  }, [shape, L, W, T, S]);

  const projectToFace = useCallback(
    (face: string, point: THREE.Vector3) => {
      const f = facePlanes[face as keyof typeof facePlanes] as FaceDef | undefined;
      if (!f) return { u: 0.5, v: 0.5 };
      const rel = point.clone().sub(f.corner);
      const u = clamp(rel.dot(f.uDir) / f.uLen, 0.1, 0.9);
      const v = clamp(rel.dot(f.vDir) / f.vLen, 0.14, 0.86);
      return { u, v };
    },
    [facePlanes],
  );

  const pickFaceHit = useCallback(
    (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const meshes: THREE.Object3D[] = [];
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.name === steelName) meshes.push(obj);
      });
      const hits = raycaster.intersectObjects(meshes, false);
      if (!hits.length) return null;
      const hit = hits[0];
      const n = hit.face?.normal.clone() || new THREE.Vector3(0, 1, 0);
      n.transformDirection(hit.object.matrixWorld).normalize();
      let bestFace = "";
      let bestDot = -1;
      for (const [name, def] of Object.entries(facePlanes)) {
        const d = n.dot(new THREE.Vector3(...(def as FaceDef).normal));
        if (d > bestDot) {
          bestDot = d;
          bestFace = name;
        }
      }
      if (!bestFace || bestDot < 0.45) return null;
      return { face: bestFace, point: hit.point };
    },
    [camera, facePlanes, gl, scene],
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
    (
      e: ThreeEvent<PointerEvent>,
      axis: "length" | "width" | "thickness" | "span",
    ) => {
      e.stopPropagation();
      const startValue =
        axis === "length"
          ? lengthMm
          : axis === "width"
            ? widthMm
            : axis === "span"
              ? bracketWidthMm
              : thicknessMm;
      setDrag({
        type: "dim",
        axis,
        startX: e.nativeEvent.clientX,
        startY: e.nativeEvent.clientY,
        startValue,
      });
      (e.nativeEvent.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    },
    [lengthMm, widthMm, thicknessMm, bracketWidthMm, setDrag],
  );

  const onSteelPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!placingHole || holes.length >= 12) return;
      e.stopPropagation();
      const picked = pickFaceHit(e.nativeEvent.clientX, e.nativeEvent.clientY);
      if (!picked) return;
      const { u, v } = projectToFace(picked.face, picked.point);
      const id = `h-${Date.now()}`;
      onHolesChange([...holes, { id, face: picked.face, u, v }]);
      setSelectedHoleId(id);
      onPlacedHole();
    },
    [
      placingHole,
      holes,
      pickFaceHit,
      projectToFace,
      onHolesChange,
      setSelectedHoleId,
      onPlacedHole,
    ],
  );

  useEffect(() => {
    const el = gl.domElement;

    const onMove = (ev: PointerEvent) => {
      const kind = dragRef.current;
      if (kind.type === "orbit") return;

      if (kind.type === "dim") {
        const dx = ev.clientX - kind.startX;
        const dy = kind.startY - ev.clientY;
        if (kind.axis === "length") {
          onLengthChange(clamp(Math.round((kind.startValue + dy * 0.7) / 5) * 5, 30, 400));
        } else if (kind.axis === "width") {
          onWidthChange(clamp(Math.round((kind.startValue + dx * 0.7) / 5) * 5, 30, 400));
        } else if (kind.axis === "span") {
          onBracketWidthChange(
            clamp(Math.round((kind.startValue + dx * 0.55) / 5) * 5, 30, 200),
          );
        } else {
          onThicknessChange(
            clamp(Math.round((kind.startValue + dy * 0.08) * 2) / 2, 2, 20),
          );
        }
        return;
      }

      if (kind.type === "hole") {
        const hole = holes.find((h) => h.id === kind.id);
        if (!hole) return;
        const face = facePlanes[hole.face as keyof typeof facePlanes] as FaceDef | undefined;
        if (!face) return;
        const rect = el.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
        const plane = new THREE.Plane(
          new THREE.Vector3(...face.normal),
          -new THREE.Vector3(...face.normal).dot(face.center(0.5, 0.5)),
        );
        const hit = new THREE.Vector3();
        if (!raycaster.ray.intersectPlane(plane, hit)) return;
        const { u, v } = projectToFace(hole.face, hit);
        onHolesChange(holes.map((h) => (h.id === kind.id ? { ...h, u, v } : h)));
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
    onBracketWidthChange,
    dragRef,
    setDrag,
  ]);

  const groupRef = useRef<THREE.Group>(null);
  const framed = useRef("");
  useEffect(() => {
    const key = `${shape}:${Math.round(lengthMm / 20)}:${Math.round(widthMm / 20)}`;
    if (framed.current === key) return;
    framed.current = key;
    const maxDim = Math.max(L, W, S, 0.55);
    camera.position.set(maxDim * 1.7, maxDim * 1.25, maxDim * 2.05);
    camera.lookAt(shape === "plate" ? 0 : W * 0.28, L * 0.32, 0);
    const c = controlsRef.current;
    if (c) {
      c.target.set(shape === "plate" ? 0 : W * 0.28, L * 0.32, 0);
      c.update();
    }
  }, [camera, controlsRef, shape, L, W, S, lengthMm, widthMm]);

  const weldOpacity = Math.min(1, 0.35 + weldMm / 200);
  const gussetOn = shape === "chair";
  const gussetSize = Math.min(L, W) * 0.42;

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[4, 6, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#c9d4ee" />
      <hemisphereLight args={["#f4f7fb", "#8b93a7", 0.35]} />

      <group ref={groupRef} position={[0, -L * 0.28, 0]}>
        {shape === "plate" && (
          <mesh
            name={steelName}
            castShadow
            receiveShadow
            position={[0, T / 2, 0]}
            onPointerDown={onSteelPointerDown}
          >
            <boxGeometry args={[L, T, W]} />
            <SteelMaterial />
          </mesh>
        )}

        {(shape === "L" || shape === "chair") && (
          <>
            <mesh
              name={steelName}
              castShadow
              receiveShadow
              position={[T / 2, L / 2, 0]}
              onPointerDown={onSteelPointerDown}
            >
              <boxGeometry args={[T, L, S]} />
              <SteelMaterial />
            </mesh>
            <mesh
              name={steelName}
              castShadow
              receiveShadow
              position={[W / 2, T / 2, 0]}
              onPointerDown={onSteelPointerDown}
            >
              <boxGeometry args={[W, T, S]} />
              <SteelMaterial />
            </mesh>
            {gussetOn && (
              <>
                <Gusset
                  size={gussetSize}
                  thickness={Math.max(T * 0.85, 0.03)}
                  position={[T, T, -S / 2 + 0.01]}
                />
                {shape === "chair" && (
                  <Gusset
                    size={gussetSize}
                    thickness={Math.max(T * 0.85, 0.03)}
                    position={[T, T, S / 2 - 0.01]}
                  />
                )}
              </>
            )}
            {weldMm > 0 && (
              <WeldBead
                opacity={weldOpacity}
                points={[
                  [T, T, -S * 0.35],
                  [T * 1.15, T * 1.35, 0],
                  [T, T, S * 0.35],
                ]}
              />
            )}
          </>
        )}

        {shape === "Z" && (
          <>
            <mesh
              name={steelName}
              castShadow
              receiveShadow
              position={[0, L - T / 2, 0]}
              onPointerDown={onSteelPointerDown}
            >
              <boxGeometry args={[W, T, S]} />
              <SteelMaterial />
            </mesh>
            <mesh
              name={steelName}
              castShadow
              receiveShadow
              position={[-W / 2 + T / 2, L / 2, 0]}
              onPointerDown={onSteelPointerDown}
            >
              <boxGeometry args={[T, L, S]} />
              <SteelMaterial />
            </mesh>
            <mesh
              name={steelName}
              castShadow
              receiveShadow
              position={[0, T / 2, 0]}
              onPointerDown={onSteelPointerDown}
            >
              <boxGeometry args={[W, T, S]} />
              <SteelMaterial />
            </mesh>
            {weldMm > 0 && (
              <WeldBead
                opacity={weldOpacity}
                points={[
                  [-W / 2 + T, T, -S * 0.3],
                  [-W / 2 + T, L / 2, 0],
                  [-W / 2 + T, L - T, S * 0.3],
                ]}
              />
            )}
          </>
        )}

        {holes.map((h) => {
          const face = facePlanes[h.face as keyof typeof facePlanes] as FaceDef | undefined;
          if (!face) return null;
          const pos = face.center(h.u, h.v);
          return (
            <HoleMesh
              key={h.id}
              id={h.id}
              position={[pos.x, pos.y, pos.z]}
              normal={face.normal}
              radius={holeR}
              depth={T}
              selected={selectedHoleId === h.id}
              onPointerDown={onHolePointerDown}
            />
          );
        })}

        {shape === "plate" ? (
          <>
            <DimHandle position={[L / 2 + 0.1, T / 2, 0]} axis="length" onPointerDown={onDimPointerDown} />
            <DimHandle position={[0, T / 2, W / 2 + 0.1]} axis="width" onPointerDown={onDimPointerDown} />
            <DimHandle position={[0, T + 0.12, 0]} axis="thickness" onPointerDown={onDimPointerDown} />
          </>
        ) : shape === "Z" ? (
          <>
            <DimHandle position={[0, L + 0.1, 0]} axis="length" onPointerDown={onDimPointerDown} />
            <DimHandle position={[W / 2 + 0.1, T / 2, 0]} axis="width" onPointerDown={onDimPointerDown} />
            <DimHandle
              position={[-W / 2 - 0.08, L / 2, S / 2 + 0.08]}
              axis="thickness"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[W / 2 + 0.08, L / 2, S / 2 + 0.1]}
              axis="span"
              onPointerDown={onDimPointerDown}
            />
          </>
        ) : (
          <>
            <DimHandle position={[T / 2, L + 0.1, 0]} axis="length" onPointerDown={onDimPointerDown} />
            <DimHandle position={[W + 0.1, T / 2, 0]} axis="width" onPointerDown={onDimPointerDown} />
            <DimHandle
              position={[T + 0.08, T + 0.08, S / 2 + 0.08]}
              axis="thickness"
              onPointerDown={onDimPointerDown}
            />
            <DimHandle
              position={[W * 0.55, T + 0.1, S / 2 + 0.1]}
              axis="span"
              onPointerDown={onDimPointerDown}
            />
          </>
        )}
      </group>

      <ContactShadows
        position={[0, -L * 0.28 - 0.02, 0]}
        opacity={0.4}
        scale={10}
        blur={2.4}
        far={5}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={0.35}
        maxDistance={14}
        maxPolarAngle={Math.PI * 0.88}
      />
    </>
  );
}

function PreviewCanvas(
  props: Props & {
    shape: FabShapeKind;
    selectedHoleId: string | null;
    setSelectedHoleId: (id: string | null) => void;
    placingHole: boolean;
    onPlacedHole: () => void;
  },
) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  return (
    <Canvas
      className="fab-preview__canvas"
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [2.2, 1.6, 2.6], fov: 40, near: 0.05, far: 50 }}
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
  bracketWidthMm,
  holeDiaMm,
  holes,
  bends,
  weldMm,
  onLengthChange,
  onWidthChange,
  onThicknessChange,
  onBracketWidthChange,
  onHolesChange,
}: Props) {
  const shape = detectFabShape(assemblyType);
  const [selectedHoleId, setSelectedHoleId] = useState<string | null>(null);
  const [placingHole, setPlacingHole] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const addHoleNow = () => {
    if (holes.length >= 12) return;
    const faces = facesForShape(shape);
    const face = faces[holes.length % faces.length];
    const id = `h-${Date.now()}`;
    onHolesChange([...holes, { id, face, u: 0.5, v: 0.5 }]);
    setSelectedHoleId(id);
    setPlacingHole(false);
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
            bracketWidthMm={bracketWidthMm}
            holeDiaMm={holeDiaMm}
            holes={holes}
            bends={bends}
            weldMm={weldMm}
            onLengthChange={onLengthChange}
            onWidthChange={onWidthChange}
            onThicknessChange={onThicknessChange}
            onBracketWidthChange={onBracketWidthChange}
            onHolesChange={onHolesChange}
            shape={shape}
            selectedHoleId={selectedHoleId}
            setSelectedHoleId={setSelectedHoleId}
            placingHole={placingHole}
            onPlacedHole={() => setPlacingHole(false)}
          />
        ) : (
          <div className="fab-preview__loading" aria-hidden>
            Loading 3D preview...
          </div>
        )}

        <div className="fab-preview__toolbar" role="toolbar" aria-label="3D preview tools">
          <button type="button" className="fab-preview__tool" onClick={addHoleNow}>
            + Hole
          </button>
          <button
            type="button"
            className={`fab-preview__tool ${placingHole ? "is-active" : ""}`}
            onClick={() => setPlacingHole((v) => !v)}
          >
            {placingHole ? "Click steel to punch" : "Punch on face"}
          </button>
          <button
            type="button"
            className="fab-preview__tool"
            onClick={removeSelected}
            disabled={!selectedHoleId}
          >
            Remove hole
          </button>
          <span className="fab-preview__tool-hint">
            + Hole adds immediately · drag holes to place · drag gold knobs to size · Ø{" "}
            {holeDiaMm} mm
          </span>
        </div>

        <div className="fab-preview__dims">
          <span>
            {Math.round(lengthMm)} × {Math.round(widthMm)}
            {shape !== "plate" ? ` × ${Math.round(bracketWidthMm)}` : ""} mm
          </span>
          <span>
            {thicknessMm} mm thick · {holes.length} holes · Ø {holeDiaMm} mm
          </span>
        </div>
      </div>
    </div>
  );
}
