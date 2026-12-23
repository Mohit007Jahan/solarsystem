export const EARTH_NIGHT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const EARTH_NIGHT_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uNightMap;
  uniform vec3 uSunPos;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 sunDir = normalize(uSunPos - vWorldPos);
    float ndl = dot(normalize(vWorldNormal), sunDir);

    // City lights glow softly across the twilight terminator into the night hemisphere
    float nightMask = smoothstep(0.16, -0.24, ndl);
    vec3 lights = texture2D(uNightMap, vUv).rgb * nightMask;
    float lum = max(lights.r, max(lights.g, lights.b));

    gl_FragColor = vec4(lights * 1.45, lum * nightMask);
  }
`;
