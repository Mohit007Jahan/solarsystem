import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { MISSIONS_DATA } from '../../data/missions';
import { useSimStore } from '../../store/useSimStore';

/**
 * Halley's Comet on a high-eccentricity inclined orbit with a dynamic cyan ion tail
 * that physically points strictly AWAY from the Sun every frame.
 */
export function HalleysComet({ visible }: { visible: boolean }) {
  const cometRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0.65);
  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);

  const semiMajor = 56;
  const e = 0.72;
  const incRad = THREE.MathUtils.degToRad(24);
  const awayVec = useMemo(() => new THREE.Vector3(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const orbitLine = useMemo(() => {
    const segs = 112;
    const pts = new Float32Array(segs * 3);
    const p = semiMajor * (1 - e * e);
    for (let i = 0; i < segs; i++) {
      const th = (i / segs) * Math.PI * 2;
      const r = p / (1 + e * Math.cos(th));
      pts[i * 3] = Math.cos(th) * r;
      pts[i * 3 + 1] = 0;
      pts[i * 3 + 2] = Math.sin(th) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.28,
    });
    return new THREE.LineLoop(geo, mat);
  }, []);

  // Narrow apex starts right at comet nucleus (y=0) and fans outward along +Y (rotated away from Sun)
  const tailGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(1.15, 10, 14, 1, true);
    g.rotateX(Math.PI);
    g.translate(0, 5, 0);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      orbitLine.geometry.dispose();
      (orbitLine.material as THREE.Material).dispose();
      tailGeo.dispose();
    };
  }, [orbitLine, tailGeo]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const { paused, speed } = useSimStore.getState();
    const delta = Math.min(rawDelta, 0.05);
    if (!paused) {
      // Kepler-like angular speedup near perihelion
      const p = semiMajor * (1 - e * e);
      const r = p / (1 + e * Math.cos(angleRef.current));
      angleRef.current += delta * speed * (12 / Math.max(r, 10));
    }

    if (cometRef.current) {
      const p = semiMajor * (1 - e * e);
      const r = p / (1 + e * Math.cos(angleRef.current));
      cometRef.current.position.set(
        Math.cos(angleRef.current) * r,
        0,
        Math.sin(angleRef.current) * r,
      );

      // Point tail directly away from the Sun at (0, 0, 0) in world space
      if (tailRef.current) {
        cometRef.current.getWorldPosition(worldPos);
        awayVec.copy(worldPos).normalize();
        quat.setFromUnitVectors(upAxis, awayVec);
        tailRef.current.quaternion.copy(quat);
        // Brighter/longer tail closer to Sun!
        const tailLen = THREE.MathUtils.clamp(24 - r * 0.2, 5.5, 19);
        tailRef.current.scale.set(1, tailLen / 10, 1);
      }
    }
  });

  if (!visible) return null;

  return (
    <group rotation={[incRad, 0.35, -0.18]}>
      {showOrbits && <primitive object={orbitLine} />}
      <group ref={cometRef}>
        {/* Rocky icy nucleus */}
        <mesh>
          <dodecahedronGeometry args={[0.42, 0]} />
          <meshLambertMaterial color="#e0f2fe" />
        </mesh>
        {/* Glowing cyan coma */}
        <mesh>
          <sphereGeometry args={[0.92, 16, 12]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            opacity={0.34}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Dynamic solar-wind ion tail fanning outward strictly away from the Sun */}
        <mesh ref={tailRef} geometry={tailGeo}>
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {showLabels && (
          <Html
            position={[0, 1.8, 0]}
            center
            zIndexRange={[5, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span className="whitespace-nowrap rounded-full border border-cyan-300/35 bg-[#070b14]/82 px-2 py-0.5 text-[9px] font-medium text-cyan-200">
              Halley&apos;s Comet
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}

/** Faint deep-space mission trajectories & spacecraft markers */
export function DeepSpaceMissions({ visible }: { visible: boolean }) {
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);

  const lineObjects = useMemo(() => {
    return MISSIONS_DATA.map((m) => {
      const pts = new Float32Array(m.path.flat());
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: m.color,
        transparent: true,
        opacity: 0.45,
      });
      return { id: m.id, line: new THREE.Line(geo, mat) };
    });
  }, []);

  useEffect(() => {
    return () => {
      lineObjects.forEach((l) => {
        l.line.geometry.dispose();
        (l.line.material as THREE.Material).dispose();
      });
    };
  }, [lineObjects]);

  if (!visible) return null;

  return (
    <group>
      {MISSIONS_DATA.map((m, idx) => (
        <group key={m.id}>
          <primitive object={lineObjects[idx].line} />
          <mesh position={m.position}>
            <octahedronGeometry args={[0.7, 0]} />
            <meshBasicMaterial color={m.color} />
          </mesh>
          {showLabels && (
            <Html
              position={[m.position[0], m.position[1] + 1.6, m.position[2]]}
              center
              zIndexRange={[5, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <span
                className="whitespace-nowrap rounded border px-1.5 py-0.5 text-[9px] font-medium"
                style={{
                  borderColor: `${m.color}66`,
                  backgroundColor: 'rgba(7,11,20,0.86)',
                  color: m.color,
                }}
              >
                {m.name}
              </span>
            </Html>
          )}
        </group>
      ))}
    </group>
  );
}

/** Stylized outer celestial-sphere constellation wireframes */
const CONSTELLATION_PATTERNS: [number, number][][][] = [
  // Each pattern is an array of polylines in local (x, y) degrees around a dome direction
  [[[-8, 6], [-2, 8], [4, 5], [10, 4], [14, -2], [10, -8], [4, -4], [4, 5]]], // Big Dipper
  [[[-6, 10], [6, 9], [2, 0], [-2, -1], [-5, -10], [5, -9]], [[-2, 0], [0, 0], [2, 0]]], // Orion
  [[[-10, 4], [-5, -3], [0, 3], [5, -4], [10, 2]]], // Cassiopeia
  [[[-9, 0], [0, 0], [9, 0]], [[0, -10], [0, 10]]], // Cygnus cross
  [[[-10, 4], [-4, 6], [2, 4], [6, 0], [4, -5], [0, -8], [-4, -7]]], // Leo hook
  [[[-10, -4], [-4, 0], [2, 2], [8, 8]], [[-4, 0], [-8, 8]]], // Taurus V
];

function sphericalToVec3(raDeg: number, decDeg: number, r: number): [number, number, number] {
  const ra = THREE.MathUtils.degToRad(raDeg);
  const dec = THREE.MathUtils.degToRad(decDeg);
  return [
    r * Math.cos(dec) * Math.cos(ra),
    r * Math.sin(dec),
    r * Math.cos(dec) * Math.sin(ra),
  ];
}

export function ConstellationDome({ visible }: { visible: boolean }) {
  const segments = useMemo(() => {
    const anchors: [number, number][] = [
      [35, 38],
      [115, -12],
      [185, 42],
      [250, 18],
      [310, -28],
      [15, -32],
    ];
    const verts: number[] = [];
    const radius = 380;

    anchors.forEach(([baseRa, baseDec], idx) => {
      const pattern = CONSTELLATION_PATTERNS[idx % CONSTELLATION_PATTERNS.length];
      pattern.forEach((poly) => {
        for (let i = 0; i < poly.length - 1; i++) {
          const p0 = sphericalToVec3(baseRa + poly[i][0] * 1.4, baseDec + poly[i][1] * 1.2, radius);
          const p1 = sphericalToVec3(
            baseRa + poly[i + 1][0] * 1.4,
            baseDec + poly[i + 1][1] * 1.2,
            radius,
          );
          verts.push(...p0, ...p1);
        }
      });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.24,
    });
    return new THREE.LineSegments(geo, mat);
  }, []);

  useEffect(() => {
    return () => {
      segments.geometry.dispose();
      (segments.material as THREE.Material).dispose();
    };
  }, [segments]);

  if (!visible) return null;
  return <primitive object={segments} />;
}

/** One-shot clean PNG poster exporter (zero persistent preserveDrawingBuffer cost) */
export function PhotoSnapshotHelper() {
  const { gl, scene, camera } = useThree();
  const captureSignal = useSimStore((s) => s.captureSignal);
  const lastSignal = useRef(captureSignal);

  useEffect(() => {
    if (captureSignal === lastSignal.current) return;
    lastSignal.current = captureSignal;

    gl.render(scene, camera);
    try {
      const url = gl.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `solar-system-${new Date().toISOString().slice(0, 10)}.png`;
      a.click();
    } catch {
      // Ignore tainted-canvas edge cases
    }
  }, [captureSignal, gl, scene, camera]);

  return null;
}
