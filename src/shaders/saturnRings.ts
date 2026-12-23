export const SATURN_RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vPlanetCenter;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vPlanetCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    // Ring lies in local XY plane; true normal is (0, 0, 1) — fixes legacy 90-degree normal bug
    vWorldNormal = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SATURN_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uSunPos;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vPlanetCenter;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

    // Smooth inner and outer edge feathering
    float edgeFade = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.95, 1.0, t));

    // Procedural fine concentric icy ring bands
    float bands = 0.72 + 0.16 * sin(t * 95.0) + 0.12 * cos(t * 210.0);

    // Distinct icy bands mimicking C, B, Cassini Division, A, and Encke Gap
    float cRing = smoothstep(0.0, 0.18, t) * 0.45;
    float bRing = smoothstep(0.18, 0.24, t) * (1.0 - smoothstep(0.56, 0.60, t));
    float cassini = 1.0 - 0.88 * (smoothstep(0.57, 0.59, t) * (1.0 - smoothstep(0.64, 0.66, t)));
    float aRing = smoothstep(0.65, 0.69, t) * (1.0 - smoothstep(0.94, 0.99, t)) * 0.82;
    float encke = 1.0 - 0.72 * (smoothstep(0.86, 0.87, t) * (1.0 - smoothstep(0.89, 0.90, t)));

    float density = clamp((cRing + bRing + aRing) * cassini * encke * edgeFade * bands, 0.0, 1.0);

    // Warm cream-to-cool-grey icy palette
    vec3 colInner = vec3(0.76, 0.69, 0.56);
    vec3 colMid = vec3(0.92, 0.86, 0.74);
    vec3 colOuter = vec3(0.68, 0.66, 0.63);
    vec3 baseColor = mix(colInner, colMid, smoothstep(0.05, 0.42, t));
    baseColor = mix(baseColor, colOuter, smoothstep(0.62, 0.96, t));

    // Double-sided illumination relative to Sun position
    vec3 sunDir = normalize(uSunPos - vWorldPos);
    vec3 n = gl_FrontFacing ? vWorldNormal : -vWorldNormal;
    float lit = 0.38 + 0.62 * abs(dot(n, sunDir));

    // Cylindrical planet shadow cast behind Saturn (planet radius ~4.0)
    vec3 toFrag = vWorldPos - vPlanetCenter;
    vec3 fromSun = normalize(vPlanetCenter - uSunPos);
    float proj = dot(toFrag, fromSun);
    float perpDist = length(toFrag - fromSun * proj);
    float shadow = 1.0;
    if (proj > 0.0) {
      shadow = smoothstep(3.65, 4.15, perpDist);
    }

    vec3 finalColor = baseColor * lit * (0.18 + 0.82 * shadow);
    gl_FragColor = vec4(finalColor, density * 0.92);
  }
`;
