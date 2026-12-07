"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { GPUComputationRenderer, type Variable } from "three/addons/misc/GPUComputationRenderer.js";
import type { WaterIntroState } from "./intro";
import {
  DROP_BODY_FRAGMENT_SHADER,
  DROP_BODY_VERTEX_SHADER,
  DROP_HALO_FRAGMENT_SHADER,
  DROP_HALO_VERTEX_SHADER,
  HEIGHTMAP_FRAGMENT_SHADER,
  WATER_FRAGMENT_SHADER,
  WATER_VERTEX_SHADER,
} from "./waterShaders";

type Props = {
  introRef: RefObject<WaterIntroState>;
  energyRef: RefObject<number>;
  onReadyChange: (ready: boolean) => void;
};

const SIM_RES_HIGH = 256;
const SIM_RES_LOW = 128;
const SIM_WORLD_SIZE = 24;
const WATER_MESH_SIZE = 48;
const WATER_SEGMENTS_HIGH = 180;
const WATER_SEGMENTS_LOW = 32;
const BACKGROUND = 0x030508;

function isSoftwareRenderer(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (!info) return false;
    const name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || "");
    return /swiftshader|llvmpipe|lavapipe|microsoft basic render driver|software adapter/i.test(name);
  } catch {
    return false;
  }
}

function waterGeometry(segments: number) {
  const geometry = new THREE.PlaneGeometry(WATER_MESH_SIZE, WATER_MESH_SIZE, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function teardropGeometry() {
  const points: THREE.Vector2[] = [];
  const steps = 56;
  const width = 0.17;
  const halfHeight = 0.23;
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI;
    const r = width * Math.sin(theta) * Math.pow(Math.max(Math.cos(theta * 0.5), 0), 1.35);
    points.push(new THREE.Vector2(r, -Math.cos(theta) * halfHeight));
  }
  const geometry = new THREE.LatheGeometry(points, 64);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Dark-mode backdrop: a GPU heightfield water simulation. Pointer moves and clicks make ripples,
 * and the home intro drops a droplet into it. If WebGL is unavailable nothing renders and the
 * gradient behind shows through.
 */
export default function WaterCanvas({ introRef, energyRef, onReadyChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const giveUp = () => {
      onReadyChange(true);
      return () => onReadyChange(false);
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return giveUp();
    }

    let lowQuality = isSoftwareRenderer(renderer);
    const pixelRatio = () => (lowQuality ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(BACKGROUND, 1);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 120);

    // Heightfield simulation (ping-pong render targets on the GPU)
    const simRes = lowQuality ? SIM_RES_LOW : SIM_RES_HIGH;
    const gpuCompute = new GPUComputationRenderer(simRes, simRes, renderer);
    if (renderer.capabilities.isWebGL2) gpuCompute.setDataType(THREE.HalfFloatType);

    const heightmap: Variable = gpuCompute.addVariable("heightmap", HEIGHTMAP_FRAGMENT_SHADER, gpuCompute.createTexture());
    gpuCompute.setVariableDependencies(heightmap, [heightmap]);

    const sim = heightmap.material.uniforms;
    sim.uPointer = { value: new THREE.Vector2(0.5, 0.5) };
    sim.uPointerStrength = { value: 0 };
    sim.uPointerRadius = { value: 0.04 };
    sim.uDropImpulse = { value: 0 };
    sim.uDropRadius = { value: 0.085 };
    sim.uDropPos = { value: new THREE.Vector2(0.5, 0.5) };
    sim.uViscosity = { value: 0.986 };
    sim.uTime = { value: 0 };

    const initError = gpuCompute.init();
    if (initError !== null) {
      console.warn("Water simulation unavailable:", initError);
      renderer.dispose();
      renderer.domElement.remove();
      return giveUp();
    }

    // Displaced water surface on y = 0
    let geometry = waterGeometry(lowQuality ? WATER_SEGMENTS_LOW : WATER_SEGMENTS_HIGH);
    const water = new THREE.ShaderMaterial({
      uniforms: {
        uHeightmap: { value: null },
        uSimWorldSize: { value: SIM_WORLD_SIZE },
        uDisplacementScale: { value: 0.42 },
        uDispersionOrigin: { value: new THREE.Vector2(0, 0) },
        uDispersionRadius: { value: 0 },
        uDispersionIntensity: { value: 0 },
        uPointerWorld: { value: new THREE.Vector3(0, 0, 0) },
        uPointerGlow: { value: 0 },
        uTime: { value: 0 },
        uImpactFlash: { value: 0 },
      },
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
    });
    const waterMesh = new THREE.Mesh(geometry, water);
    scene.add(waterMesh);

    // Falling droplet with a faint moonlit halo
    const drop = new THREE.Group();
    const dropGeometry = teardropGeometry();
    const dropMaterial = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 } },
      vertexShader: DROP_BODY_VERTEX_SHADER,
      fragmentShader: DROP_BODY_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    drop.add(new THREE.Mesh(dropGeometry, dropMaterial));

    const haloGeometry = new THREE.SphereGeometry(0.32, 48, 48);
    const haloMaterial = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 } },
      vertexShader: DROP_HALO_VERTEX_SHADER,
      fragmentShader: DROP_HALO_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeometry, haloMaterial);
    halo.position.y = -0.05;
    halo.scale.set(0.95, 1.25, 0.95);
    drop.add(halo);
    scene.add(drop);

    // Pointer → water plane, so ripples land under the cursor at any camera angle
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    const pointerWorld = water.uniforms.uPointerWorld.value as THREE.Vector3;
    const pointerSim = sim.uPointer.value as THREE.Vector2;

    let targetStrength = 0;
    let targetGlow = 0;
    let navEnergy = 0;
    let lastSim = { x: 0.5, y: 0.5 };
    let hasMoved = false;

    const aspect = () => container.clientWidth / Math.max(container.clientHeight, 1);

    const placeCamera = (pitchDeg: number) => {
      const a = aspect();
      const t = THREE.MathUtils.clamp((pitchDeg - 22) / (90 - 22), 0, 1);
      const startRadius = a < 1 ? 13.5 : 10.2;
      const endRadius = a < 1 ? 10.5 / Math.max(a, 0.55) : 11.0;
      const radius = THREE.MathUtils.lerp(startRadius, endRadius, t);
      const pitch = THREE.MathUtils.degToRad(pitchDeg);
      camera.position.set(0, radius * Math.sin(pitch), radius * Math.cos(pitch));
      // Orthogonal up vector avoids a gimbal flip when looking straight down
      camera.up.set(0, Math.cos(pitch), -Math.sin(pitch));
      camera.lookAt(0, 0, 0);
    };

    const raycast = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.ray.intersectPlane(plane, hitPoint);
      if (!hit) return null;
      return {
        world: hit,
        x: THREE.MathUtils.clamp(0.5 + hit.x / SIM_WORLD_SIZE, 0.02, 0.98),
        y: THREE.MathUtils.clamp(0.5 - hit.z / SIM_WORLD_SIZE, 0.02, 0.98),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = raycast(e.clientX, e.clientY);
      if (!hit) return;
      pointerWorld.copy(hit.world);
      pointerSim.set(hit.x, hit.y);

      const distance = hasMoved ? Math.hypot(hit.x - lastSim.x, hit.y - lastSim.y) : 0.01;
      hasMoved = true;
      lastSim = hit;

      targetStrength = Math.min(0.068, 0.014 + distance * 1.3);
      sim.uPointerRadius.value = e.pointerType === "touch" ? 0.048 : 0.032;
      targetGlow = 1;

      // Ripples near the top-right navigation shake it harder
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const nearNav = 0.35 + Math.max(0, nx - 0.35) * (1 - Math.min(ny, 0.7)) * 1.1;
      navEnergy = Math.min(1, navEnergy + targetStrength * 3.2 * nearNav);
    };

    const onPointerDown = (e: PointerEvent) => {
      const hit = raycast(e.clientX, e.clientY);
      if (!hit) return;
      pointerWorld.copy(hit.world);
      pointerSim.set(hit.x, hit.y);
      sim.uPointerRadius.value = e.pointerType === "touch" ? 0.065 : 0.046;
      sim.uPointerStrength.value = 0.18;
      targetStrength = 0.08;
      targetGlow = 1;
      navEnergy = Math.min(1, navEnergy + 0.65);
    };

    const onPointerLeave = () => {
      targetGlow = 0;
    };

    const onResize = () => {
      camera.aspect = aspect();
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    // Slow devices drop to a coarser mesh and 1× pixels after a sustained run of slow frames
    const stepDownQuality = () => {
      lowQuality = true;
      onResize();
      const coarse = waterGeometry(WATER_SEGMENTS_LOW);
      waterMesh.geometry = coarse;
      geometry.dispose();
      geometry = coarse;
    };

    const clock = new THREE.Clock();
    let paused = document.hidden;
    let frame = 0;
    let slowFrames = 0;
    let slowMs = 0;
    let lastNow = performance.now();

    const onVisibilityChange = () => {
      paused = document.hidden;
      if (paused) return;
      clock.getDelta();
      lastNow = performance.now();
      slowFrames = 0;
      slowMs = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (paused) return;

      const now = performance.now();
      const frameMs = now - lastNow;
      lastNow = now;
      frame++;

      // Skip shader warm-up frames; 48 ms leaves room for 30 fps battery-saver modes
      if (!lowQuality && frame > 20) {
        slowFrames++;
        slowMs += frameMs;
        if (slowFrames >= 45) {
          if (slowMs / slowFrames > 48) stepDownQuality();
          slowFrames = 0;
          slowMs = 0;
        }
      }

      const elapsed = clock.getElapsedTime();
      sim.uTime.value = elapsed;
      water.uniforms.uTime.value = elapsed;

      const intro = introRef.current;
      placeCamera(intro.cameraPitchDeg);

      drop.visible = intro.dropOpacity > 0.005;
      drop.position.set(0, intro.dropY, 0);
      drop.scale.setScalar(intro.dropScale);
      dropMaterial.uniforms.uOpacity.value = intro.dropOpacity;
      haloMaterial.uniforms.uOpacity.value = intro.dropOpacity * 0.16;

      sim.uDropImpulse.value = intro.dropImpulse;
      water.uniforms.uDispersionRadius.value = intro.dispersionRadius;
      water.uniforms.uDispersionIntensity.value = intro.dispersionIntensity;
      water.uniforms.uImpactFlash.value = intro.impactFlash;

      if (intro.dispersionIntensity > 0.04 && intro.dispersionRadius > 3) {
        navEnergy = Math.max(navEnergy, Math.min(1, intro.dispersionIntensity * 0.78));
      }
      navEnergy *= 0.968;
      energyRef.current = navEnergy;

      sim.uPointerStrength.value = THREE.MathUtils.lerp(sim.uPointerStrength.value as number, targetStrength, 0.35);
      targetStrength *= 0.72;
      water.uniforms.uPointerGlow.value = THREE.MathUtils.lerp(water.uniforms.uPointerGlow.value as number, targetGlow, 0.08);

      gpuCompute.compute();
      water.uniforms.uHeightmap.value = gpuCompute.getCurrentRenderTarget(heightmap).texture;
      renderer.render(scene, camera);
    };

    placeCamera(introRef.current.cameraPitchDeg);
    onReadyChange(true);
    animate();

    return () => {
      onReadyChange(false);
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      geometry.dispose();
      water.dispose();
      dropGeometry.dispose();
      dropMaterial.dispose();
      haloGeometry.dispose();
      haloMaterial.dispose();
      gpuCompute.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [introRef, energyRef, onReadyChange]);

  return <div ref={containerRef} className="absolute inset-0 touch-pinch-zoom" />;
}
