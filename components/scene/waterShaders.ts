export const HEIGHTMAP_FRAGMENT_SHADER = /* glsl */ `
  #include <common>

  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform float uPointerRadius;
  uniform float uDropImpulse;
  uniform float uDropRadius;
  uniform vec2 uDropPos;
  uniform float uViscosity;
  uniform float uTime;

  void main() {
    vec2 cellSize = 1.0 / resolution.xy;
    vec2 uv = gl_FragCoord.xy * cellSize;

    vec4 heightData = texture2D(heightmap, uv);
    float current = heightData.x;
    float prev = heightData.y;

    float north = texture2D(heightmap, uv + vec2(0.0, cellSize.y)).x;
    float south = texture2D(heightmap, uv - vec2(0.0, cellSize.y)).x;
    float east  = texture2D(heightmap, uv + vec2(cellSize.x, 0.0)).x;
    float west  = texture2D(heightmap, uv - vec2(cellSize.x, 0.0)).x;

    // 2D wave equation with soft border damping
    float newHeight = (north + south + east + west) * 0.5 - prev;

    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float edgeDamp = smoothstep(0.0, 0.1, edgeDist);
    newHeight *= mix(0.9, uViscosity, edgeDamp);

    // Subtle organic dark-water breathing
    float ambient = sin(uv.x * 20.0 + uTime * 0.75) * cos(uv.y * 18.0 - uTime * 0.6) * 0.0005;
    newHeight += ambient;

    // Pointer / touch ripple impulse
    if (uPointerStrength > 0.0001) {
      float dist = length(uv - uPointer);
      float phase = clamp(dist * PI / max(uPointerRadius, 0.001), 0.0, PI);
      float impulse = (cos(phase) + 1.0) * 0.5;
      newHeight -= impulse * uPointerStrength;
    }

    // Intro white-light drop impact impulse
    if (uDropImpulse > 0.0001) {
      float dropDist = length(uv - uDropPos);
      float dropPhase = clamp(dropDist * PI / max(uDropRadius, 0.001), 0.0, PI);
      float dropWave = (cos(dropPhase) + 1.0) * 0.5;
      newHeight -= dropWave * uDropImpulse;
    }

    newHeight = clamp(newHeight, -1.6, 1.6);

    gl_FragColor = vec4(newHeight, current, 0.0, 1.0);
  }
`;

export const WATER_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uHeightmap;
  uniform float uSimWorldSize;
  uniform float uDisplacementScale;

  varying vec2 vSimUv;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vec2 simUv = vec2(
      0.5 + worldPosition.x / uSimWorldSize,
      0.5 - worldPosition.z / uSimWorldSize
    );

    // Sample physical height only inside the active simulation pool
    float insideX = smoothstep(0.0, 0.06, simUv.x) * smoothstep(1.0, 0.94, simUv.x);
    float insideY = smoothstep(0.0, 0.06, simUv.y) * smoothstep(1.0, 0.94, simUv.y);
    float poolMask = insideX * insideY;

    float h = texture2D(uHeightmap, clamp(simUv, 0.0, 1.0)).x * poolMask;
    worldPosition.y += h * uDisplacementScale;

    vSimUv = simUv;
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const WATER_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uHeightmap;
  uniform float uSimWorldSize;
  uniform vec2 uDispersionOrigin;
  uniform float uDispersionRadius;
  uniform float uDispersionIntensity;
  uniform vec3 uPointerWorld;
  uniform float uPointerGlow;
  uniform float uTime;
  uniform float uImpactFlash;

  varying vec2 vSimUv;
  varying vec3 vWorldPos;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float samplePoolHeight(vec2 uv) {
    float mask = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x)
               * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
    return texture2D(uHeightmap, clamp(uv, 0.0, 1.0)).x * mask;
  }

  void main() {
    float eps = 1.0 / 256.0;

    float hL = samplePoolHeight(vSimUv - vec2(eps, 0.0));
    float hR = samplePoolHeight(vSimUv + vec2(eps, 0.0));
    float hD = samplePoolHeight(vSimUv - vec2(0.0, eps));
    float hU = samplePoolHeight(vSimUv + vec2(0.0, eps));
    float hC = samplePoolHeight(vSimUv);

    // World-space surface normal (Y is up, Z corresponds to -V)
    vec3 normal = normalize(vec3((hL - hR) * 3.1, 0.19, (hU - hD) * 3.1));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Deep abyssal water palette
    vec3 deepColor = vec3(0.008, 0.014, 0.024);   // #020406
    vec3 midWater  = vec3(0.018, 0.044, 0.076);   // #050b13
    vec3 crestTint = vec3(0.58, 0.75, 0.92);      // silver-blue moonlight

    float radialDist = length(vWorldPos.xz);
    float centerDepth = exp(-radialDist * 0.14);
    vec3 baseWater = mix(deepColor, midWater, centerDepth * 0.7);

    // True 3D Fresnel + overhead soft moonlight reflection
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.4);
    vec3 overheadDir = normalize(vec3(-0.22, 0.88, 0.42));
    vec3 halfOverhead = normalize(overheadDir + viewDir);
    float specOverhead = pow(max(dot(normal, halfOverhead), 0.0), 54.0);

    // Interactive pointer light gliding over the 3D water surface
    vec3 pointerLightPos = vec3(uPointerWorld.x, 1.6, uPointerWorld.z);
    vec3 pointerDir = normalize(pointerLightPos - vWorldPos);
    vec3 halfPointer = normalize(pointerDir + viewDir);
    float pointerDist = length(vWorldPos.xz - uPointerWorld.xz);
    float pointerAtten = exp(-pointerDist * 0.45) * uPointerGlow;
    float specPointer = pow(max(dot(normal, halfPointer), 0.0), 68.0) * pointerAtten;

    // Expanding white-light dispersion shockwave from drop or clicked nav origin (world units)
    float dispersionDist = length(vWorldPos.xz - uDispersionOrigin);
    float ringDelta = dispersionDist - uDispersionRadius;
    float ringBand = exp(-(ringDelta * ringDelta) * 0.72);
    float innerWash = smoothstep(uDispersionRadius + 1.0, max(uDispersionRadius - 4.2, 0.0), dispersionDist) * 0.22;

    float waveSlope = length(normal.xz);
    float causticBoost = (ringBand * (0.72 + waveSlope * 4.4) + innerWash * waveSlope * 2.5) * uDispersionIntensity;

    // Impact glow at origin right when the droplet or transition ripple starts
    float impactCore = exp(-(dispersionDist * dispersionDist) * 1.6) * uImpactFlash;

    vec3 color = baseWater;
    color += crestTint * fresnel * 0.48;
    color += crestTint * specOverhead * 0.34;
    color += vec3(0.88, 0.94, 1.0) * (specPointer * 0.85 + pointerAtten * 0.045);
    color += vec3(0.96, 0.98, 1.0) * causticBoost;
    color += vec3(1.0) * impactCore;
    color += vec3(0.75, 0.87, 0.98) * max(hC, 0.0) * 0.2;

    // Smooth horizon alpha fade into the #030508 container so low camera angles never show geometry edges
    float horizonFog = smoothstep(11.0, 21.0, radialDist);

    // Micro-dither to eliminate banding in dark gradients
    float dither = (hash12(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) / 255.0;
    color += dither;

    gl_FragColor = vec4(color, 1.0 - horizonFog);
  }
`;

export const DROP_BODY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const DROP_BODY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float ndotv = max(dot(n, v), 0.0);

    // Anti-aliased sub-pixel outer silhouette
    float edgeAlpha = smoothstep(0.0, 0.24, ndotv);

    // Translucent dark-water core with silver-white moonlight refraction & Fresnel rim
    float fresnel = pow(1.0 - ndotv, 2.3);
    vec3 lightDir = normalize(vec3(-0.38, 0.72, 0.58));
    vec3 halfVec = normalize(lightDir + v);
    float specMain = pow(max(dot(n, halfVec), 0.0), 72.0);

    // Secondary soft bottom internal caustic catchlight typical of real water droplets
    vec3 bottomCatchDir = normalize(vec3(0.25, -0.6, 0.75));
    float specSub = pow(max(dot(n, normalize(bottomCatchDir + v)), 0.0), 18.0) * 0.25;

    vec3 waterCore = mix(vec3(0.05, 0.11, 0.18), vec3(0.16, 0.26, 0.38), pow(ndotv, 1.4));
    vec3 silverRim = vec3(0.82, 0.91, 1.0) * fresnel * 0.95;
    vec3 color = waterCore + silverRim + vec3(1.0) * (specMain * 1.15 + specSub);

    // Translucent center (dark water shows through), brighter reflective rim & catchlights
    float waterAlpha = mix(0.42, 0.96, clamp(fresnel * 0.9 + specMain + specSub, 0.0, 1.0));
    float tipSoft = smoothstep(1.0, 0.85, vUv.y);
    float alpha = edgeAlpha * waterAlpha * mix(0.6, 1.0, tipSoft) * uOpacity;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const DROP_HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const DROP_HALO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float glow = pow(rim, 3.2);
    gl_FragColor = vec4(vec3(0.94, 0.98, 1.0), glow * uOpacity);
  }
`;
