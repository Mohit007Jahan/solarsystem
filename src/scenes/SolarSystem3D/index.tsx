import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, Stars, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ALL_BODIES_MAP,
  PLANETS_DATA,
  SUN_DATA,
  type CelestialBodyData,
  type MoonData,
  type QualityPreset,
  type ScaleMode,
} from '../../data/planets';
import { useSimStore } from '../../store/useSimStore';
import { ATMOSPHERE_FRAGMENT_SHADER, ATMOSPHERE_VERTEX_SHADER } from '../../shaders/atmosphere';
import { EARTH_NIGHT_FRAGMENT_SHADER, EARTH_NIGHT_VERTEX_SHADER } from '../../shaders/earthNightLights';
import { SATURN_RING_FRAGMENT_SHADER, SATURN_RING_VERTEX_SHADER } from '../../shaders/saturnRings';
import { SUN_GLOW_FRAGMENT_SHADER, SUN_GLOW_VERTEX_SHADER } from '../../shaders/sunGlow';
import { SUN_SURFACE_FRAGMENT_SHADER, SUN_SURFACE_VERTEX_SHADER } from '../../shaders/sunSurface';
import { URANUS_RING_FRAGMENT_SHADER, URANUS_RING_VERTEX_SHADER } from '../../shaders/uranusRings';
import {
  createEarthCloudsTexture,
  createEarthNightLightsTexture,
  createMajorMoonTexture,
  createProceduralPlutoTexture,
  createTerrainBumpTexture,
} from '../../utils/proceduralTextures';
import { computeHeliocentricPosition } from '../../utils/ephemeris';
import {
  ConstellationDome,
  DeepSpaceMissions,
  HalleysComet,
  PhotoSnapshotHelper,
} from './Extras';

const EXPLORER_CAMERA_POS = new THREE.Vector3(0, 74, 166);
const TRUE_CAMERA_POS = new THREE.Vector3(0, 82, 210);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

function getScaledRadius(body: CelestialBodyData, scaleMode: ScaleMode): number {
  if (scaleMode === 'explorer') return body.radius3D;
  if (body.id === 'sun') return 14;
  return Math.max((body.diameterKmNum / 1_392_700) * 46, 0.24);
}

function getScaledOrbit(body: CelestialBodyData, scaleMode: ScaleMode): number {
  if (scaleMode === 'explorer') return body.orbitRadius3D;
  if (body.id === 'sun') return 0;
  return 20 + Math.pow(body.distanceAU, 0.62) * 18;
}

function qualityConfig(q: QualityPreset) {
  if (q === 'low') {
    return { dpr: [1, 1] as [number, number], segs: [24, 18] as [number, number], stars: 650, belt: 120, kuiper: 90 };
  }
  if (q === 'high') {
    return { dpr: [1, 2] as [number, number], segs: [52, 40] as [number, number], stars: 2400, belt: 340, kuiper: 240 };
  }
  return { dpr: [1, 1.5] as [number, number], segs: [36, 28] as [number, number], stars: 1200, belt: 220, kuiper: 150 };
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function SpaceBackdrop() {
  const texture = useTexture('./textures/space-bg.webp');
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  return (
    <mesh>
      <sphereGeometry args={[620, 24, 16]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function InstancedBelt({
  count,
  innerR,
  outerR,
  height,
  speedMult,
  palette,
  seed,
  minScale,
  maxScale,
  visible,
}: {
  count: number;
  innerR: number;
  outerR: number;
  height: number;
  speedMult: number;
  palette: string[];
  seed: number;
  minScale: number;
  maxScale: number;
  visible: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rng = seededRandom(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const angle = rng() * Math.PI * 2;
      const radius = innerR + rng() * (outerR - innerR);
      const y = (rng() - 0.5) * height;
      const s = minScale + rng() * (maxScale - minScale);
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
      dummy.scale.set(
        s * (0.7 + rng() * 0.55),
        s * (0.6 + rng() * 0.5),
        s * (0.7 + rng() * 0.55),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(palette[Math.floor(rng() * palette.length)]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, height, innerR, maxScale, minScale, outerR, palette, seed]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const { paused, speed, useLiveDate } = useSimStore.getState();
    if (paused || useLiveDate || !meshRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    meshRef.current.rotation.y += delta * speedMult * speed;
  });

  if (!visible) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshLambertMaterial color="#ffffff" />
    </instancedMesh>
  );
}

/** Elliptical Keplerian orbit loop */
function OrbitRing({
  semiMajor,
  eccentricity,
  active,
  inclinationRad = 0,
  opacity = 0.36,
}: {
  semiMajor: number;
  eccentricity: number;
  active: boolean;
  inclinationRad?: number;
  opacity?: number;
}) {
  const lineObject = useMemo(() => {
    const segments = 96;
    const positions = new Float32Array(segments * 3);
    const e = eccentricity;
    const p = semiMajor * (1 - e * e);
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const r = p / (1 + e * Math.cos(theta));
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: active ? '#38bdf8' : '#475569',
      transparent: true,
      opacity: active ? 0.55 : opacity,
    });
    return new THREE.LineLoop(geo, mat);
  }, [semiMajor, eccentricity, active, opacity]);

  useEffect(() => {
    return () => {
      lineObject.geometry.dispose();
      (lineObject.material as THREE.Material).dispose();
    };
  }, [lineObject]);

  return (
    <group rotation={[inclinationRad, 0, 0]}>
      <primitive object={lineObject} />
    </group>
  );
}

function AxialTiltRod({ radius, color }: { radius: number; color: string }) {
  const lineObj = useMemo(() => {
    const half = radius * 1.65;
    const pts = new Float32Array([0, -half, 0, 0, half, 0]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.78 });
    return new THREE.Line(geo, mat);
  }, [radius, color]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  return <primitive object={lineObj} />;
}

function MoonOrbit({
  moon,
  geometry,
  scaleFactor,
  showOrbit,
}: {
  moon: MoonData;
  geometry: THREE.SphereGeometry;
  scaleFactor: number;
  showOrbit: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const incRad = THREE.MathUtils.degToRad(moon.inclinationDeg ?? 0);
  const moonTex = useMemo(() => createMajorMoonTexture(moon.id), [moon.id]);

  useEffect(() => {
    return () => {
      moonTex.dispose();
    };
  }, [moonTex]);

  useFrame((_, rawDelta) => {
    const { paused, speed, useLiveDate } = useSimStore.getState();
    if (paused || useLiveDate || !groupRef.current) return;
    groupRef.current.rotation.y += Math.min(rawDelta, 0.05) * moon.orbitSpeed3D * speed;
  });

  const orbitR = moon.orbitRadius3D * scaleFactor;
  const r = Math.max(moon.radius3D * scaleFactor, 0.08);

  return (
    <group rotation={[incRad, 0, 0]}>
      {showOrbit && (
        <OrbitRing semiMajor={orbitR} eccentricity={0} active={false} opacity={0.18} />
      )}
      <group ref={groupRef} rotation={[0, moon.initialAngle, 0]}>
        <mesh geometry={geometry} position={[orbitR, 0, 0]} scale={r}>
          <meshLambertMaterial map={moonTex} />
        </mesh>
      </group>
    </group>
  );
}

function SunMesh({
  geometry,
  scaleMode,
  onRegister,
}: {
  geometry: THREE.SphereGeometry;
  scaleMode: ScaleMode;
  onRegister: (id: string, obj: THREE.Object3D | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(SUN_DATA.texture);
  const selectBody = useSimStore((s) => s.selectBody);
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);
  const showAxes = useSimStore((s) => s.showAxes);

  const radius = getScaledRadius(SUN_DATA, scaleMode);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
  }, [texture]);

  useEffect(() => {
    onRegister(SUN_DATA.id, groupRef.current);
    return () => onRegister(SUN_DATA.id, null);
  }, [onRegister]);

  const surfaceUniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uTime: { value: 0 },
    }),
    [texture],
  );
  const glowUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const { paused, speed } = useSimStore.getState();
    if (!paused) {
      surfaceUniforms.uTime.value += delta * Math.max(speed, 0.35);
      glowUniforms.uTime.value += delta;
      if (meshRef.current) {
        meshRef.current.rotation.y += delta * SUN_DATA.rotationSpeed3D * speed;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <pointLight color="#fff4dc" intensity={2.9} distance={0} decay={0} />
      <group rotation={[0, 0, THREE.MathUtils.degToRad(SUN_DATA.axialTiltDeg)]}>
        <mesh
          ref={meshRef}
          geometry={geometry}
          scale={radius}
          onClick={(e) => {
            e.stopPropagation();
            selectBody(SUN_DATA.id);
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <shaderMaterial
            vertexShader={SUN_SURFACE_VERTEX_SHADER}
            fragmentShader={SUN_SURFACE_FRAGMENT_SHADER}
            uniforms={surfaceUniforms}
          />
        </mesh>
        {showAxes && <AxialTiltRod radius={radius} color="#fde68a" />}
      </group>
      {/* Inner tight fiery corona */}
      <mesh geometry={geometry} scale={radius * 1.28}>
        <shaderMaterial
          vertexShader={SUN_GLOW_VERTEX_SHADER}
          fragmentShader={SUN_GLOW_FRAGMENT_SHADER}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      {/* Outer wide soft halo */}
      <mesh geometry={geometry} scale={radius * 1.72}>
        <shaderMaterial
          vertexShader={SUN_GLOW_VERTEX_SHADER}
          fragmentShader={SUN_GLOW_FRAGMENT_SHADER}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>
      {showLabels && (
        <Html
          position={[0, radius + 2.0, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <button
            type="button"
            onClick={() => selectBody(SUN_DATA.id)}
            className="pointer-events-auto whitespace-nowrap rounded-full border border-amber-400/40 bg-[#070b14]/88 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 uppercase transition hover:border-amber-300"
          >
            Sun
          </button>
        </Html>
      )}
    </group>
  );
}

const BUMP_SEEDS: Record<string, number> = {
  mercury: 101,
  earth: 202,
  mars: 303,
  pluto: 404,
};

function PlanetBody({
  data,
  geometry,
  texture,
  scaleMode,
  onRegister,
}: {
  data: CelestialBodyData;
  geometry: THREE.SphereGeometry;
  texture: THREE.Texture;
  scaleMode: ScaleMode;
  onRegister: (id: string, obj: THREE.Object3D | null) => void;
}) {
  const planetGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(data.initialAngle);

  const selectBody = useSimStore((s) => s.selectBody);
  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);
  const showAxes = useSimStore((s) => s.showAxes);
  const showMoons = useSimStore((s) => s.showMoons);
  const useLiveDate = useSimStore((s) => s.useLiveDate);
  const dateMs = useSimStore((s) => s.dateMs);
  const isSelected = useSimStore((s) => s.selectedBodyId === data.id);

  const isEarth = data.id === 'earth';
  const radius = getScaledRadius(data, scaleMode);
  const semiMajor = getScaledOrbit(data, scaleMode);
  const scaleFactor = radius / data.radius3D;
  const ringInner = data.rings ? data.rings.innerRadius * scaleFactor : 0;
  const ringOuter = data.rings ? data.rings.outerRadius * scaleFactor : 1;

  // Optional procedural surface bump map for rocky worlds
  const bumpSeed = BUMP_SEEDS[data.id];
  const bumpMap = useMemo(
    () => (bumpSeed ? createTerrainBumpTexture(bumpSeed, data.id === 'mercury' ? 200 : 120) : null),
    [bumpSeed, data.id],
  );

  // Earth-only animated swirling clouds + real-continent-masked night city lights
  const earthClouds = useMemo(() => (isEarth ? createEarthCloudsTexture() : null), [isEarth]);
  const earthNight = useMemo(
    () => (isEarth ? createEarthNightLightsTexture(texture) : null),
    [isEarth, texture],
  );

  useEffect(() => {
    return () => {
      bumpMap?.dispose();
      earthClouds?.dispose();
      earthNight?.dispose();
    };
  }, [bumpMap, earthClouds, earthNight]);

  useEffect(() => {
    onRegister(data.id, planetGroupRef.current);
    return () => onRegister(data.id, null);
  }, [data.id, onRegister]);

  useEffect(() => {
    if (useLiveDate) {
      angleRef.current = computeHeliocentricPosition(data.id, dateMs).angleRad;
    }
  }, [useLiveDate, dateMs, data.id]);

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(data.atmosphereColor ?? '#4fa8ff') },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uIntensity: { value: isEarth ? 0.92 : 0.45 },
    }),
    [data.atmosphereColor, isEarth],
  );

  const nightUniforms = useMemo(
    () => ({
      uNightMap: { value: earthNight },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
    }),
    [earthNight],
  );

  const ringUniforms = useMemo(
    () => ({
      uInnerRadius: { value: ringInner },
      uOuterRadius: { value: ringOuter },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
    }),
    [ringInner, ringOuter],
  );

  const tiltRad = THREE.MathUtils.degToRad(data.axialTiltDeg);
  const inclinationRad = THREE.MathUtils.degToRad(data.orbitalInclinationDeg ?? 0);

  useFrame((_, rawDelta) => {
    const { paused, speed, useLiveDate: live } = useSimStore.getState();
    const delta = Math.min(rawDelta, 0.05);

    if (!paused && !live) {
      angleRef.current += delta * data.orbitSpeed3D * speed;
    }
    if (!paused && spinGroupRef.current) {
      spinGroupRef.current.rotation.y += delta * data.rotationSpeed3D * speed;
    }
    if (!paused && cloudRef.current) {
      cloudRef.current.rotation.y += delta * (data.rotationSpeed3D * 1.18) * speed;
    }

    if (planetGroupRef.current) {
      const e = data.eccentricity;
      const p = semiMajor * (1 - e * e);
      const r = p / (1 + e * Math.cos(angleRef.current));
      planetGroupRef.current.position.set(
        Math.cos(angleRef.current) * r,
        0,
        Math.sin(angleRef.current) * r,
      );
    }
  });

  return (
    <>
      {showOrbits && (
        <OrbitRing
          semiMajor={semiMajor}
          eccentricity={data.eccentricity}
          active={isSelected}
          inclinationRad={inclinationRad}
        />
      )}
      <group rotation={[inclinationRad, 0, 0]}>
        <group ref={planetGroupRef}>
          <group rotation={[0, 0, tiltRad]}>
            {/* Spin group locks Earth's continent-masked night city lights strictly to Earth's rotation */}
            <group ref={spinGroupRef}>
              <mesh
                geometry={geometry}
                scale={radius}
                onClick={(e) => {
                  e.stopPropagation();
                  selectBody(data.id);
                }}
                onPointerOver={() => {
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                }}
              >
                {bumpMap ? (
                  <meshPhongMaterial
                    map={texture}
                    bumpMap={bumpMap}
                    bumpScale={data.id === 'mercury' ? 0.06 : 0.035}
                    specular={isEarth ? '#3b82f6' : '#222222'}
                    shininess={isEarth ? 18 : 4}
                  />
                ) : (
                  <meshLambertMaterial map={texture} />
                )}
              </mesh>

              {earthNight && (
                <mesh geometry={geometry} scale={radius * 1.006}>
                  <shaderMaterial
                    vertexShader={EARTH_NIGHT_VERTEX_SHADER}
                    fragmentShader={EARTH_NIGHT_FRAGMENT_SHADER}
                    uniforms={nightUniforms}
                    transparent
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              )}
            </group>

            {earthClouds && (
              <mesh ref={cloudRef} geometry={geometry} scale={radius * 1.028}>
                <meshLambertMaterial map={earthClouds} transparent opacity={0.72} depthWrite={false} />
              </mesh>
            )}

            {showAxes && <AxialTiltRod radius={radius} color="#7dd3fc" />}

            {data.atmosphereColor && (
              <mesh geometry={geometry} scale={radius * 1.07}>
                <shaderMaterial
                  vertexShader={ATMOSPHERE_VERTEX_SHADER}
                  fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
                  uniforms={atmosphereUniforms}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            )}

            {data.rings && (
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[ringInner, ringOuter, 72]} />
                <shaderMaterial
                  vertexShader={
                    data.rings.style === 'saturn'
                      ? SATURN_RING_VERTEX_SHADER
                      : URANUS_RING_VERTEX_SHADER
                  }
                  fragmentShader={
                    data.rings.style === 'saturn'
                      ? SATURN_RING_FRAGMENT_SHADER
                      : URANUS_RING_FRAGMENT_SHADER
                  }
                  uniforms={ringUniforms}
                  transparent
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>

          {showMoons &&
            data.majorMoons?.map((moon) => (
              <MoonOrbit
                key={moon.id}
                moon={moon}
                geometry={geometry}
                scaleFactor={scaleFactor}
                showOrbit={showOrbits}
              />
            ))}

          {showLabels && (
            <Html
              position={[0, radius + 1.5, 0]}
              center
              zIndexRange={[5, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <button
                type="button"
                onClick={() => selectBody(data.id)}
                className={`pointer-events-auto whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide transition ${
                  isSelected
                    ? 'border-sky-400 bg-sky-500/88 text-white'
                    : 'border-white/15 bg-[#070b14]/84 text-slate-200 hover:border-sky-400/70 hover:text-white'
                }`}
              >
                {data.name}
              </button>
            </Html>
          )}
        </group>
      </group>
    </>
  );
}

function TexturedPlanet({
  data,
  geometry,
  scaleMode,
  onRegister,
}: {
  data: CelestialBodyData;
  geometry: THREE.SphereGeometry;
  scaleMode: ScaleMode;
  onRegister: (id: string, obj: THREE.Object3D | null) => void;
}) {
  const texture = useTexture(data.texture);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  return (
    <PlanetBody
      data={data}
      geometry={geometry}
      texture={texture}
      scaleMode={scaleMode}
      onRegister={onRegister}
    />
  );
}

function ProceduralPluto({
  data,
  geometry,
  scaleMode,
  onRegister,
}: {
  data: CelestialBodyData;
  geometry: THREE.SphereGeometry;
  scaleMode: ScaleMode;
  onRegister: (id: string, obj: THREE.Object3D | null) => void;
}) {
  const texture = useMemo(() => createProceduralPlutoTexture(), []);
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <PlanetBody
      data={data}
      geometry={geometry}
      texture={texture}
      scaleMode={scaleMode}
      onRegister={onRegister}
    />
  );
}

function CameraController({
  bodyRefs,
  scaleMode,
}: {
  bodyRefs: React.RefObject<Map<string, THREE.Object3D>>;
  scaleMode: ScaleMode;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const selectedBodyId = useSimStore((s) => s.selectedBodyId);
  const cameraResetSignal = useSimStore((s) => s.cameraResetSignal);

  const isTransitioning = useRef(false);
  const hasMounted = useRef(false);
  const desiredTarget = useRef(new THREE.Vector3());
  const desiredCamPos = useRef(new THREE.Vector3());
  const tempWorldPos = useRef(new THREE.Vector3());
  const prevTargetPos = useRef(new THREE.Vector3());
  const hasLockedTarget = useRef(false);

  const resetPos = scaleMode === 'true' ? TRUE_CAMERA_POS : EXPLORER_CAMERA_POS;

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    isTransitioning.current = true;
    hasLockedTarget.current = false;
  }, [selectedBodyId, cameraResetSignal]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = Math.min(rawDelta, 0.05);
    const lerpFactor = 1 - Math.exp(-delta * 5);

    if (selectedBodyId && bodyRefs.current) {
      const obj = bodyRefs.current.get(selectedBodyId);
      const body = ALL_BODIES_MAP[selectedBodyId];
      if (obj && body) {
        obj.getWorldPosition(tempWorldPos.current);
        desiredTarget.current.copy(tempWorldPos.current);

        if (isTransitioning.current) {
          const r = getScaledRadius(body, scaleMode);
          const dist = Math.max(r * 4.5, 6.5);
          desiredCamPos.current.set(
            tempWorldPos.current.x + dist * 0.65,
            tempWorldPos.current.y + dist * 0.42,
            tempWorldPos.current.z + dist * 0.85,
          );
          camera.position.lerp(desiredCamPos.current, lerpFactor);
          controls.target.lerp(desiredTarget.current, lerpFactor);
          if (camera.position.distanceTo(desiredCamPos.current) < 0.35) {
            isTransitioning.current = false;
            hasLockedTarget.current = true;
            prevTargetPos.current.copy(tempWorldPos.current);
          }
        } else {
          if (hasLockedTarget.current) {
            camera.position.x += tempWorldPos.current.x - prevTargetPos.current.x;
            camera.position.y += tempWorldPos.current.y - prevTargetPos.current.y;
            camera.position.z += tempWorldPos.current.z - prevTargetPos.current.z;
          }
          controls.target.copy(desiredTarget.current);
          prevTargetPos.current.copy(tempWorldPos.current);
          hasLockedTarget.current = true;
        }
      }
    } else if (isTransitioning.current) {
      camera.position.lerp(resetPos, lerpFactor);
      controls.target.lerp(DEFAULT_TARGET, lerpFactor);
      if (camera.position.distanceTo(resetPos) < 0.6 && controls.target.distanceTo(DEFAULT_TARGET) < 0.3) {
        isTransitioning.current = false;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enableRotate
      enableZoom
      enablePan
      minPolarAngle={0}
      maxPolarAngle={Math.PI}
      minDistance={2.2}
      maxDistance={460}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

const ASTEROID_PALETTE = ['#9c9489', '#7d7870', '#b1a290', '#8d867e', '#6f6b64'];
const KUIPER_PALETTE = ['#94a8c4', '#7f95b5', '#b0c2d9', '#6e819c'];

function SolarSystemContent({ quality }: { quality: QualityPreset }) {
  const cfg = qualityConfig(quality);
  const sharedSphere = useMemo(() => new THREE.SphereGeometry(1, cfg.segs[0], cfg.segs[1]), [cfg.segs[0], cfg.segs[1]]);
  const bodyRefs = useRef<Map<string, THREE.Object3D>>(new Map());
  const scaleMode = useSimStore((s) => s.scaleMode);
  const showBelt = useSimStore((s) => s.showBelt);
  const showKuiper = useSimStore((s) => s.showKuiper);
  const showComet = useSimStore((s) => s.showComet);
  const showMissions = useSimStore((s) => s.showMissions);
  const showConstellations = useSimStore((s) => s.showConstellations);

  useEffect(() => {
    return () => {
      sharedSphere.dispose();
    };
  }, [sharedSphere]);

  const registerBody = useCallback((id: string, obj: THREE.Object3D | null) => {
    if (obj) bodyRefs.current.set(id, obj);
    else bodyRefs.current.delete(id);
  }, []);

  const mainInner = scaleMode === 'true' ? 50 : 30.8;
  const mainOuter = scaleMode === 'true' ? 62 : 34.4;
  const kuiperInner = scaleMode === 'true' ? 175 : 81.5;
  const kuiperOuter = scaleMode === 'true' ? 205 : 94.0;

  return (
    <>
      <color attach="background" args={['#05060b']} />
      <ambientLight intensity={0.72} color="#cbd5f5" />
      <hemisphereLight args={['#a5c8ff', '#27304d', 0.45]} />
      <SpaceBackdrop />
      <Stars radius={270} depth={90} count={cfg.stars} factor={3.0} saturation={0.1} fade speed={0.2} />
      <SunMesh geometry={sharedSphere} scaleMode={scaleMode} onRegister={registerBody} />
      {PLANETS_DATA.map((planet) =>
        planet.texture ? (
          <TexturedPlanet
            key={planet.id}
            data={planet}
            geometry={sharedSphere}
            scaleMode={scaleMode}
            onRegister={registerBody}
          />
        ) : (
          <ProceduralPluto
            key={planet.id}
            data={planet}
            geometry={sharedSphere}
            scaleMode={scaleMode}
            onRegister={registerBody}
          />
        ),
      )}
      <InstancedBelt
        count={cfg.belt}
        innerR={mainInner}
        outerR={mainOuter}
        height={1.4}
        speedMult={0.032}
        palette={ASTEROID_PALETTE}
        seed={42}
        minScale={0.08}
        maxScale={0.22}
        visible={showBelt}
      />
      <InstancedBelt
        count={cfg.kuiper}
        innerR={kuiperInner}
        outerR={kuiperOuter}
        height={3.2}
        speedMult={0.008}
        palette={KUIPER_PALETTE}
        seed={777}
        minScale={0.09}
        maxScale={0.26}
        visible={showKuiper}
      />
      <HalleysComet visible={showComet} />
      <DeepSpaceMissions visible={showMissions} />
      <ConstellationDome visible={showConstellations} />
      <PhotoSnapshotHelper />
      <CameraController bodyRefs={bodyRefs} scaleMode={scaleMode} />
    </>
  );
}

export function SolarSystem3D({ active = true }: { active?: boolean }) {
  const [contextLost, setContextLost] = useState(false);
  const selectBody = useSimStore((s) => s.selectBody);
  const quality = useSimStore((s) => s.quality);
  const cfg = qualityConfig(quality);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#05060b] px-6 text-center">
        <h2 className="text-xl font-semibold text-white">WebGL context was lost</h2>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          Your graphics driver reset the 3D viewport. Click retry or switch to the 2D Orrery view.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="mt-5 rounded-full bg-sky-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-sky-400"
        >
          Retry 3D View
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-0 h-full w-full">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={cfg.dpr}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', stencil: false }}
        camera={{
          position: [EXPLORER_CAMERA_POS.x, EXPLORER_CAMERA_POS.y, EXPLORER_CAMERA_POS.z],
          fov: 46,
          near: 0.2,
          far: 1800,
        }}
        onPointerMissed={() => selectBody(null)}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <Suspense fallback={null}>
          <SolarSystemContent quality={quality} />
        </Suspense>
      </Canvas>
    </div>
  );
}
