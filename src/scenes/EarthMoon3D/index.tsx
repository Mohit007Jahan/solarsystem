import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Stars, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useSimStore } from '../../store/useSimStore';
import { ATMOSPHERE_FRAGMENT_SHADER, ATMOSPHERE_VERTEX_SHADER } from '../../shaders/atmosphere';
import { EARTH_NIGHT_FRAGMENT_SHADER, EARTH_NIGHT_VERTEX_SHADER } from '../../shaders/earthNightLights';
import {
  createEarthCloudsTexture,
  createEarthNightLightsTexture,
  createProceduralMoonTexture,
  createTerrainBumpTexture,
} from '../../utils/proceduralTextures';

const MOON_ORBIT_RADIUS = 10.5;
const SUN_POS = new THREE.Vector3(36, 12, 22);

function LunarOrbitLine() {
  const lineObject = useMemo(() => {
    const segments = 96;
    const positions = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * MOON_ORBIT_RADIUS;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = Math.sin(a) * MOON_ORBIT_RADIUS;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#64748b',
      transparent: true,
      opacity: 0.5,
    });
    return new THREE.LineLoop(geo, mat);
  }, []);

  useEffect(() => {
    return () => {
      lineObject.geometry.dispose();
      (lineObject.material as THREE.Material).dispose();
    };
  }, [lineObject]);

  return <primitive object={lineObject} />;
}

function EarthMoonContent() {
  const earthSpinRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const earthTexture = useTexture('./textures/earth.webp');
  const spaceTexture = useTexture('./textures/space-bg.webp');
  const moonTexture = useMemo(() => createProceduralMoonTexture(), []);
  const moonBump = useMemo(() => createTerrainBumpTexture(505, 190), []);
  const earthBump = useMemo(() => createTerrainBumpTexture(202, 110), []);
  const earthClouds = useMemo(() => createEarthCloudsTexture(), []);
  const earthNight = useMemo(() => createEarthNightLightsTexture(earthTexture), [earthTexture]);

  const showOrbits = useSimStore((s) => s.showOrbits);
  const showLabels = useSimStore((s) => s.showLabels && !s.photoMode);
  const showAxes = useSimStore((s) => s.showAxes);

  useEffect(() => {
    earthTexture.colorSpace = THREE.SRGBColorSpace;
    spaceTexture.colorSpace = THREE.SRGBColorSpace;
    return () => {
      moonTexture.dispose();
      moonBump.dispose();
      earthBump.dispose();
      earthClouds.dispose();
      earthNight.dispose();
    };
  }, [earthTexture, spaceTexture, moonTexture, moonBump, earthBump, earthClouds, earthNight]);

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#56aeff') },
      uSunPos: { value: SUN_POS.clone() },
      uIntensity: { value: 0.98 },
    }),
    [],
  );

  const nightUniforms = useMemo(
    () => ({
      uNightMap: { value: earthNight },
      uSunPos: { value: SUN_POS.clone() },
    }),
    [earthNight],
  );

  useFrame((_, rawDelta) => {
    const { paused, speed } = useSimStore.getState();
    if (paused) return;
    const delta = Math.min(rawDelta, 0.05);
    if (earthSpinRef.current) {
      earthSpinRef.current.rotation.y += delta * 0.24 * speed;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.30 * speed;
    }
    if (moonOrbitRef.current) {
      moonOrbitRef.current.rotation.y += delta * 0.32 * speed;
    }
  });

  return (
    <>
      <color attach="background" args={['#04060c']} />
      <ambientLight intensity={0.48} color="#9db8e8" />
      <hemisphereLight args={['#a5c8ff', '#162038', 0.35]} />
      <directionalLight
        position={[SUN_POS.x, SUN_POS.y, SUN_POS.z]}
        intensity={2.4}
        color="#fff7e8"
      />

      <mesh>
        <sphereGeometry args={[160, 24, 16]} />
        <meshBasicMaterial map={spaceTexture} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <Stars radius={100} depth={45} count={1100} factor={2.5} saturation={0.1} fade />

      <group rotation={[0, 0, THREE.MathUtils.degToRad(23.44)]}>
        {/* Spin group keeps night city lights pixel-locked to Earth's continents */}
        <group ref={earthSpinRef}>
          <mesh>
            <sphereGeometry args={[3.4, 48, 36]} />
            <meshPhongMaterial
              map={earthTexture}
              bumpMap={earthBump}
              bumpScale={0.045}
              specular="#1e3a5f"
              shininess={12}
            />
          </mesh>

          <mesh>
            <sphereGeometry args={[3.42, 48, 36]} />
            <shaderMaterial
              vertexShader={EARTH_NIGHT_VERTEX_SHADER}
              fragmentShader={EARTH_NIGHT_FRAGMENT_SHADER}
              uniforms={nightUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        {/* Drifting atmospheric cloud deck */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[3.5, 44, 32]} />
          <meshLambertMaterial map={earthClouds} transparent opacity={0.72} depthWrite={false} />
        </mesh>

        {/* Fresnel atmosphere halo */}
        <mesh>
          <sphereGeometry args={[3.68, 36, 28]} />
          <shaderMaterial
            vertexShader={ATMOSPHERE_VERTEX_SHADER}
            fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
            uniforms={atmosphereUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {showAxes && (
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 10.6, 8]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.78} />
          </mesh>
        )}
      </group>
      {showLabels && (
        <Html
          position={[0, 4.45, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
            <span className="whitespace-nowrap rounded-full border border-sky-400/35 bg-[#070b14]/88 px-2.5 py-0.5 text-[10px] font-medium text-sky-200">
              Earth · 23.4° tilt
            </span>
        </Html>
      )}

      <group rotation={[THREE.MathUtils.degToRad(5.14), 0, 0]}>
        {showOrbits && <LunarOrbitLine />}
        <group ref={moonOrbitRef} rotation={[0, 0.8, 0]}>
          <mesh position={[MOON_ORBIT_RADIUS, 0, 0]}>
            <sphereGeometry args={[0.92, 36, 28]} />
            <meshPhongMaterial
              map={moonTexture}
              bumpMap={moonBump}
              bumpScale={0.055}
              specular="#1a1a1a"
              shininess={3}
            />
          </mesh>
          {showLabels && (
            <Html
              position={[MOON_ORBIT_RADIUS, 1.65, 0]}
              center
              zIndexRange={[5, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <span className="whitespace-nowrap rounded-full border border-white/20 bg-[#070b14]/88 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                Moon · Tidal Locked
              </span>
            </Html>
          )}
        </group>
      </group>

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        enableRotate
        enableZoom
        enablePan
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        minDistance={7}
        maxDistance={55}
      />
    </>
  );
}

export function EarthMoon3D() {
  const [lost, setLost] = useState(false);

  if (lost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#05060b] text-sm text-slate-400">
        WebGL context lost. Please reload or switch views.
      </div>
    );
  }

  return (
    <div className="relative z-0 h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
        camera={{ position: [0, 8, 22], fov: 42, near: 0.2, far: 400 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setLost(true);
          });
        }}
      >
        <Suspense fallback={null}>
          <EarthMoonContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
