import { useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import '../styles/fun.css'

/* ═══════════════════════════════════════════════════════
   VERTEX SHADER — outputs clip-space coords directly
   ═══════════════════════════════════════════════════════ */
const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  // Force full-screen: ignore all camera matrices, output raw NDC
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

/* ═══════════════════════════════════════════════════════
   FRAGMENT SHADER — Physics-based black hole ray tracer
   with volumetric glow, energy pulses, shimmer, iridescence
   ═══════════════════════════════════════════════════════ */
const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uCameraPos;
uniform mat4 uCameraMatrix;
uniform vec2 uResolution;
uniform float uFov;

varying vec2 vUv;

#define MAX_STEPS 512
#define INNER_RADIUS 2.0
#define OUTER_RADIUS 8.0
#define EVENT_HORIZON 2.0
#define ESCAPE_DIST 50.0
#define PI 3.14159265359

/* ─── Hash noise ─── */
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

/* ─── Fractal Brownian Motion (5 octaves) ─── */
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < 5; i++) {
    value += amp * noise(p * freq);
    amp *= 0.5;
    freq *= 2.0;
  }
  return value;
}

/* ─── 3D noise for stars ─── */
float noise3D(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 45.5432))) * 43758.5453);
}

/* ─── Procedural starfield with color, twinkle, and nebula ─── */
vec3 starField(vec3 dir) {
  vec3 color = vec3(0.0);
  vec3 p = normalize(dir) * 200.0;
  float amp = 1.0;
  for (int i = 0; i < 6; i++) {
    vec3 fp = floor(p);
    float n = noise3D(fp);
    if (n > 0.982) {
      vec3 hue = vec3(noise3D(fp + 1.0), noise3D(fp + 2.0), noise3D(fp + 3.0));
      vec3 starCol = mix(vec3(1.0), hue * 0.6 + vec3(0.6, 0.7, 1.0), 0.7);
      color += starCol * smoothstep(0.982, 1.0, n) * amp * 1.8;
    }
    amp *= 0.4;
    p *= 1.7;
  }
  // Twinkle
  color *= sin(uTime * 3.0 + noise3D(dir * 12.0) * PI * 2.0) * 0.25 + 0.75;

  // Nebula / Milky-Way band
  float nebula = fbm(vec2(dir.x * 2.5, dir.z * 1.8) * 0.15 + uTime * 0.015);
  nebula = pow(nebula, 2.0) * 0.25;
  color += vec3(0.25, 0.18, 0.45) * nebula;

  return color;
}

/* ─── Schwarzschild geodesic acceleration ─── */
vec3 geodesicAccel(vec3 pos, float h2) {
  float r = length(pos);
  return -1.5 * h2 * pos / pow(r, 5.0);
}

/* ─── Runge-Kutta 4th order integration ─── */
void rk4Step(inout vec3 pos, inout vec3 vel, float h2, float dt) {
  vec3 k1v = geodesicAccel(pos, h2);
  vec3 k1x = vel;

  vec3 k2v = geodesicAccel(pos + 0.5 * dt * k1x, h2);
  vec3 k2x = vel + 0.5 * dt * k1v;

  vec3 k3v = geodesicAccel(pos + 0.5 * dt * k2x, h2);
  vec3 k3x = vel + 0.5 * dt * k2v;

  vec3 k4v = geodesicAccel(pos + dt * k3x, h2);
  vec3 k4x = vel + dt * k3v;

  pos += (dt / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x);
  vel += (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
}

/* ─── Disk density: spiral arms + FBM + energy pulses ─── */
float diskDensity(vec3 hitPos) {
  float r = length(hitPos.xz);
  float angle = atan(hitPos.z, hitPos.x);

  // 2-arm logarithmic spiral
  float spiral = sin(2.0 * angle - 6.0 * log(max(r, 0.1)) + uTime * 0.3) * 0.5 + 0.5;

  // FBM turbulence
  vec2 noiseCoord = vec2(r * 2.0, angle * 2.0 + uTime * 0.1);
  float turbulence = fbm(noiseCoord);

  // Energy pulse waves radiating outward
  float pulse = sin(r * 4.0 - uTime * 2.0) * 0.5 + 0.5;
  pulse *= smoothstep(INNER_RADIUS, INNER_RADIUS + 2.0, r);

  // Radial profile: fade at inner and outer edges
  float innerEdge = smoothstep(INNER_RADIUS, INNER_RADIUS + 1.0, r);
  float outerEdge = smoothstep(OUTER_RADIUS, OUTER_RADIUS - 1.5, r);

  float density = innerEdge * outerEdge;
  density *= mix(0.5, 1.0, spiral);
  density *= mix(0.6, 1.0, turbulence);
  density *= mix(0.8, 1.0, pulse);

  return density;
}

/* ─── Disk color: temperature + Doppler + redshift + shimmer + iridescence ─── */
vec3 diskColor(vec3 hitPos, vec3 rayDir) {
  float r = length(hitPos.xz);
  float angle = atan(hitPos.z, hitPos.x);

  // Heat shimmer: perturb sample position with noise
  float shimmer = noise(vec2(angle * 8.0 + uTime * 3.0, r * 4.0)) * 0.15;
  float shimR = r + shimmer;

  // Temperature coloring: hot inner → cool outer (blue palette)
  vec3 hotColor  = vec3(0.85, 0.95, 1.0);   // inner: bright white-blue
  vec3 warmColor = vec3(0.3, 0.5, 1.0);      // mid: vivid blue
  vec3 coolColor = vec3(0.05, 0.12, 0.55);   // outer: deep dark blue

  float tempT = smoothstep(INNER_RADIUS, OUTER_RADIUS, shimR);
  vec3 baseColor = mix(hotColor, warmColor, smoothstep(0.0, 0.4, tempT));
  baseColor = mix(baseColor, coolColor, smoothstep(0.3, 1.0, tempT));

  // Iridescence: viewing-angle-dependent color shift
  vec3 diskNormal = vec3(0.0, 1.0, 0.0);
  float viewAngle = abs(dot(normalize(rayDir), diskNormal));
  vec3 iridescentColor = vec3(
    0.3 + 0.3 * sin(viewAngle * 6.0 + 0.0),
    0.3 + 0.3 * sin(viewAngle * 6.0 + 2.1),
    0.5 + 0.3 * sin(viewAngle * 6.0 + 4.2)
  );
  baseColor = mix(baseColor, iridescentColor, 0.15);

  // Energy pulse brightness modulation
  float pulse = sin(r * 4.0 - uTime * 2.0) * 0.3 + 0.7;

  // Keplerian orbital velocity
  float orbitalSpeed = 1.0 / sqrt(max(r, 0.5));
  vec3 orbitalVel = orbitalSpeed * vec3(-sin(angle), 0.0, cos(angle));

  // Doppler shift
  float vLOS = dot(normalize(orbitalVel), normalize(rayDir));
  float dopplerFactor = sqrt(abs((1.0 - vLOS) / (1.0 + vLOS)));

  // Gravitational redshift
  float rObs = length(uCameraPos);
  float gravRedshift = clamp(
    sqrt(max(0.01, (1.0 - 2.0 / r)) / max(0.01, (1.0 - 2.0 / rObs))),
    0.5, 2.0
  );

  // Combined shift
  float totalShift = clamp(dopplerFactor * gravRedshift, 0.3, 2.5);
  float brightness = pow(totalShift, 2.0);
  brightness = max(brightness, 0.15);
  brightness *= pulse;

  // Relativistic beaming — approaching side explodes in brightness
  float beaming = 1.0 + 5.0 * max(vLOS, 0.0);
  brightness *= beaming;

  // Inner edge overexposure (HDR hot glow)
  float innerHeat = smoothstep(INNER_RADIUS + 2.0, INNER_RADIUS, r);
  brightness += innerHeat * 1.5;

  return baseColor * brightness;
}

void main() {
  // ─── Ray generation ───
  vec2 uv = vUv * 2.0 - 1.0;
  float aspect = uResolution.x / uResolution.y;
  uv.x *= aspect;

  float fovScale = tan(uFov * 0.5);
  uv *= fovScale;

  vec3 rayDirCam = normalize(vec3(uv, -1.0));
  vec3 rayDir = normalize((uCameraMatrix * vec4(rayDirCam, 0.0)).xyz);
  vec3 rayPos = uCameraPos;

  // Angular momentum for geodesic
  vec3 hVec = cross(rayPos, rayDir);
  float h2 = dot(hVec, hVec);

  // ─── Camera-aware step size ───
  float camDist = length(uCameraPos);

  // ─── Ray march with RK4 ───
  vec3 color = vec3(0.0);
  float diskAlpha = 0.0;
  bool fellIn = false;
  float minY = 100.0;       // track closest approach to disk plane
  float minYRadius = 100.0;  // radius at that point
  float closestR = 1e20;

  for (int i = 0; i < MAX_STEPS; i++) {
    vec3 prevPos = rayPos;
    float r = length(rayPos);

    // Camera-distance-aware adaptive step size
    float baseDt = max(0.02, camDist * 0.004);
    float nearBH = smoothstep(6.0, 2.0, r);
    float nearDisk = smoothstep(0.8, 0.0, abs(rayPos.y));
    float dt = baseDt * mix(1.0, 0.25, max(nearBH, nearDisk));

    rk4Step(rayPos, rayDir, h2, dt);

    float rNew = length(rayPos);
    closestR = min(closestR, rNew);

    // Track closest approach to disk plane (for volumetric halo)
    if (abs(rayPos.y) < minY && rNew > EVENT_HORIZON && rNew < OUTER_RADIUS + 2.0) {
      minY = abs(rayPos.y);
      minYRadius = length(rayPos.xz);
    }

    // Fell into event horizon
    if (rNew < EVENT_HORIZON) {
      fellIn = true;
      break;
    }

    // Escaped
    if (rNew > ESCAPE_DIST) {
      break;
    }

    // ─── Disk intersection: ray crossed y=0 plane ───
    if (prevPos.y * rayPos.y < 0.0) {
      float t = prevPos.y / (prevPos.y - rayPos.y);
      vec3 hitPos = mix(prevPos, rayPos, t);
      float hitR = length(hitPos.xz);

      if (hitR > INNER_RADIUS && hitR < OUTER_RADIUS) {
        float density = diskDensity(hitPos);
        vec3 dColor = diskColor(hitPos, rayDir);

        // Front-to-back compositing
        float alpha = clamp(density * 1.3, 0.0, 1.0);
        color += dColor * alpha * (1.0 - diskAlpha);
        diskAlpha += alpha * (1.0 - diskAlpha);

        if (diskAlpha > 0.95) break;
      }
    }
  }

  // ─── Volumetric halo: soft glow for rays passing near the disk plane ───
  float haloIntensity = 0.0;
  if (minYRadius > INNER_RADIUS && minYRadius < OUTER_RADIUS + 1.0) {
    haloIntensity = exp(-minY * 3.0) * 0.4;
    haloIntensity *= smoothstep(INNER_RADIUS, INNER_RADIUS + 1.0, minYRadius);
    haloIntensity *= smoothstep(OUTER_RADIUS + 1.0, OUTER_RADIUS - 1.0, minYRadius);
  }
  vec3 haloColor = vec3(0.15, 0.3, 0.9) * haloIntensity;

  // ─── Photon ring + event horizon glow ───
  float photonRing = exp(-pow((closestR - 3.0) / 0.4, 2.0)) * 0.7;
  float horizonGlow = exp(-pow((closestR - 2.2) / 0.3, 2.0)) * 0.5;

  vec3 glowColor = vec3(0.3, 0.5, 1.0) * photonRing
                  + vec3(0.15, 0.25, 0.8) * horizonGlow
                  + haloColor;

  // ─── Polar jets ───
  float jet = 0.0;
  if (abs(normalize(rayDir).y) > 0.65) {
    float axisDist = length(rayPos.xz) / max(length(rayPos), 2.5);
    jet = exp(-axisDist * 14.0) * smoothstep(12.0, 3.0, length(rayPos)) * 0.9;
  }
  glowColor += vec3(0.7, 0.85, 1.4) * jet * 1.2;

  // ─── Final compositing ───
  if (fellIn) {
    gl_FragColor = vec4(vec3(0.1, 0.2, 0.7) * horizonGlow, 1.0);
  } else if (diskAlpha > 0.01 || haloIntensity > 0.01 || jet > 0.01) {
    vec3 finalColor = color + glowColor;

    // Bloom: two layers — boosted for beaming
    float luminance = dot(finalColor, vec3(0.299, 0.587, 0.114));
    finalColor += vec3(0.3, 0.45, 1.0) * smoothstep(0.2, 1.5, luminance) * 0.6;
    finalColor += vec3(0.1, 0.2, 0.5) * smoothstep(0.05, 0.9, luminance) * 0.3;

    float finalAlpha = max(diskAlpha, clamp(photonRing + horizonGlow + haloIntensity + jet, 0.0, 1.0));
    gl_FragColor = vec4(finalColor, finalAlpha);
  } else {
    // Ray escaped — starfield + nebula background
    vec3 bg = starField(rayDir) * 0.045;
    gl_FragColor = vec4(bg + glowColor, 1.0);
  }
}
`

/* ═══════════════════════════════════════════════════════
   BlackHoleShaderQuad — full-screen ray-traced quad
   ═══════════════════════════════════════════════════════ */
function BlackHoleShaderQuad() {
  const materialRef = useRef()
  const { size } = useThree()

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3(0, 4, 12) },
    uCameraMatrix: { value: new THREE.Matrix4() },
    uResolution: { value: new THREE.Vector2(size.width, size.height) },
    uFov: { value: (50 * Math.PI) / 180 }
  }), [])

  useFrame((state) => {
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uCameraPos.value.copy(state.camera.position)
    mat.uniforms.uCameraMatrix.value.copy(state.camera.matrixWorld)
    mat.uniforms.uResolution.value.set(state.size.width, state.size.height)
    mat.uniforms.uFov.value = (state.camera.fov * Math.PI) / 180
  })

  return (
    <mesh frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        depthTest={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

/* ═══════════════════════════════════════════════════════
   BlackHoleScene
   ═══════════════════════════════════════════════════════ */
function BlackHoleScene() {
  return (
    <>
      <color attach="background" args={['#000000']} />

      <BlackHoleShaderQuad />

      <OrbitControls
        enableZoom={true}
        enablePan={false}
        enableRotate={true}
        autoRotate={true}
        autoRotateSpeed={0.3}
        maxDistance={25}
        minDistance={5}
      />
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   FunPage — page wrapper
   ═══════════════════════════════════════════════════════ */
function FunPage() {
  const navigate = useNavigate()

  return (
    <motion.div
      className="page-fun"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.button
        className="fun-back-btn"
        onClick={() => navigate('/welcome')}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        ← back
      </motion.button>

      <Canvas
        camera={{ position: [0, 4, 12], fov: 50 }}
        className="fun-canvas"
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false, toneMapping: THREE.NoToneMapping }}
        dpr={[1, 2]}
      >
        <BlackHoleScene />
      </Canvas>

      <motion.p
        className="fun-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1.5 }}
      >
        drag to rotate · scroll to zoom
      </motion.p>
    </motion.div>
  )
}

export default FunPage