import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const TAU = Math.PI * 2;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function makeFlowerOfLife(color) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false });
  const radius = 1.42;
  const addRing = (x, y, scale = 1) => {
    const points = [];
    for (let i = 0; i <= 144; i++) {
      const a = (i / 144) * TAU;
      points.push(new THREE.Vector3(x + Math.cos(a) * radius * scale, y + Math.sin(a) * radius * scale, 0));
    }
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material.clone()));
  };
  addRing(0, 0);
  const offsets = [[1,0],[-1,0],[0.5,Math.sqrt(3)/2],[0.5,-Math.sqrt(3)/2],[-0.5,Math.sqrt(3)/2],[-0.5,-Math.sqrt(3)/2]];
  offsets.forEach(([x,y]) => addRing(x * radius, y * radius));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    addRing(Math.cos(a) * radius * 1.72, Math.sin(a) * radius * 1.72, 0.48);
  }
  group.rotation.x = Math.PI / 2;
  group.scale.setScalar(1.14);
  group.position.y = -0.15;
  return group;
}

function makeStars() {
  const count = 2400;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorA = new THREE.Color("#d8d4c8");
  const colorB = new THREE.Color("#8ba9d2");
  for (let i = 0; i < count; i++) {
    const r = 12 + Math.random() * 38;
    const theta = Math.random() * TAU;
    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.sin(theta) * r;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    const c = colorA.clone().lerp(colorB, Math.random() * 0.55);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.042, vertexColors: true, transparent: true, opacity: 0.78, sizeAttenuation: true });
  return new THREE.Points(geometry, material);
}

function makeOrbit(radius, tube, color, opacity = 0.34) {
  return new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 10, 256),
    new THREE.MeshStandardMaterial({ color, metalness: 0.72, roughness: 0.24, emissive: color, emissiveIntensity: 0.16, transparent: true, opacity })
  );
}

function geometryForGate(gateId) {
  switch (gateId) {
    case "earth": return new THREE.BoxGeometry(1.78, 1.78, 1.78, 4, 4, 4);
    case "water": return new THREE.IcosahedronGeometry(1.22, 4);
    case "fire": return new THREE.TetrahedronGeometry(1.48, 3);
    case "air": return new THREE.OctahedronGeometry(1.4, 3);
    case "ether": return new THREE.DodecahedronGeometry(1.34, 2);
    case "crystal": return new THREE.IcosahedronGeometry(1.2, 4);
    case "one": return new THREE.SphereGeometry(1.16, 96, 72);
    default: return new THREE.IcosahedronGeometry(1.14, 3);
  }
}

export function createUniverse(canvas, accent = "#d7bd7b") {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobileViewport = window.matchMedia("(max-width: 700px)").matches;
  const reducedMotion = window.matchMedia(reducedMotionQuery).matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport ? 1.5 : 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#05070b", 0.011);
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 140);
  const initialCamera = new THREE.Vector3(0, 1.25, 9.2);
  camera.position.copy(initialCamera);

  scene.add(new THREE.HemisphereLight("#c8d9ef", "#15101d", 1.15));
  scene.add(new THREE.AmbientLight("#8c9aaa", 0.38));
  const key = new THREE.PointLight(accent, 42, 32, 2);
  key.position.set(3.5, 4.5, 3);
  scene.add(key);
  const fill = new THREE.PointLight("#5576a8", 24, 34, 2);
  fill.position.set(-4, -1, -3);
  scene.add(fill);
  const rim = new THREE.PointLight("#b5d9ec", 20, 28, 2);
  rim.position.set(0, 2, -5);
  scene.add(rim);

  const world = new THREE.Group();
  scene.add(world);
  const stars = makeStars();
  world.add(stars);

  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: "#d7c18a", metalness: 0.36, roughness: 0.12,
    transmission: 0.2, thickness: 1.1, ior: 1.42,
    clearcoat: 1, clearcoatRoughness: 0.08,
    emissive: accent, emissiveIntensity: 0.25,
    flatShading: false,
  });
  const core = new THREE.Mesh(geometryForGate("earth"), coreMaterial);
  world.add(core);

  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 3),
    new THREE.MeshPhysicalMaterial({ color: "#f2e6c8", metalness: 0.18, roughness: 0.08, transmission: 0.48, thickness: 1.5, transparent: true, opacity: 0.72, emissive: accent, emissiveIntensity: 0.18 })
  );
  world.add(innerCore);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.68, 3),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.24 })
  );
  world.add(wire);
  const innerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.42, 2),
    new THREE.MeshBasicMaterial({ color: "#dce7ef", wireframe: true, transparent: true, opacity: 0.12 })
  );
  world.add(innerWire);

  const haloGroup = new THREE.Group();
  world.add(haloGroup);
  const halos = [];
  for (let i = 0; i < 5; i++) {
    const ring = makeOrbit(2.12 + i * 0.34, i === 2 ? 0.012 : 0.007, accent, 0.25);
    ring.rotation.set(Math.PI / 2 + i * 0.39, i * 0.52, i * 0.28);
    haloGroup.add(ring);
    halos.push(ring);
  }

  const fineOrbit = makeOrbit(2.78, 0.004, "#dce7ef", 0.2);
  fineOrbit.rotation.set(0.8, 0.25, 0.4);
  haloGroup.add(fineOrbit);

  const flower = makeFlowerOfLife(accent);
  flower.position.z = -1.05;
  flower.scale.setScalar(1.28);
  world.add(flower);

  const nodes = [];
  const nodeGeometry = new THREE.OctahedronGeometry(0.12, 1);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * TAU;
    const node = new THREE.Mesh(
      nodeGeometry,
      new THREE.MeshPhysicalMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.9, metalness: 0.45, roughness: 0.16, clearcoat: 1 })
    );
    node.position.set(Math.cos(angle) * 3.25, Math.sin(angle) * 1.25, Math.sin(angle * 2) * 0.5);
    world.add(node);
    const satellite = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 16, 12),
      new THREE.MeshBasicMaterial({ color: "#f4e7c6" })
    );
    satellite.position.copy(node.position).multiplyScalar(1.08);
    world.add(satellite);
    nodes.push(node);
  }

  const guardianGeometries = [
    new THREE.TetrahedronGeometry(0.34, 1),
    new THREE.BoxGeometry(0.44, 0.44, 0.44, 2, 2, 2),
    new THREE.OctahedronGeometry(0.37, 1),
    new THREE.DodecahedronGeometry(0.34, 1),
    new THREE.IcosahedronGeometry(0.34, 1),
  ];
  const guardians = guardianGeometries.map((geometry, index) => {
    const guardian = new THREE.Mesh(
      geometry,
      new THREE.MeshPhysicalMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.28, metalness: 0.68, roughness: 0.16, clearcoat: 1, wireframe: index === 4 })
    );
    const angle = (index / guardianGeometries.length) * TAU + 0.3;
    guardian.position.set(Math.cos(angle) * 3.85, Math.sin(angle * 2) * 1.25, Math.sin(angle) * 0.8);
    world.add(guardian);
    return guardian;
  });

  const floor = new THREE.GridHelper(28, 70, accent, "#24303b");
  floor.position.y = -3.1;
  floor.material.transparent = true;
  floor.material.opacity = 0.1;
  world.add(floor);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.minDistance = 4.8;
  controls.maxDistance = 17;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI - 0.22;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.8;
  controls.target.set(0, 0, 0);
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;
  controls.update();
  canvas.style.touchAction = "none";
  canvas.setAttribute("tabindex", "0");
  canvas.setAttribute("aria-label", "Interactive 3D sacred geometry. Drag to rotate, pinch or scroll to zoom.");

  let frame = 0;
  let raf = 0;
  let disposed = false;
  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const animate = () => {
    if (disposed) return;
    raf = requestAnimationFrame(animate);
    frame += reducedMotion ? 0.001 : 0.004;
    const motionFactor = reducedMotion ? 0.16 : 1;
    controls.update();
    core.rotation.y += 0.0017 * motionFactor;
    core.rotation.x = Math.sin(frame * 0.5) * 0.1 * motionFactor;
    innerCore.rotation.y -= 0.0025 * motionFactor;
    innerCore.rotation.z += 0.0015 * motionFactor;
    wire.rotation.y -= 0.0011 * motionFactor;
    wire.rotation.x += 0.0007 * motionFactor;
    innerWire.rotation.y += 0.001 * motionFactor;
    flower.rotation.z += 0.00035 * motionFactor;
    halos.forEach((ring, i) => {
      ring.rotation.z += (0.0007 + i * 0.0002) * motionFactor;
      ring.rotation.x += 0.00016 * (i + 1) * motionFactor;
    });
    nodes.forEach((node, i) => {
      node.position.y += Math.sin(frame * 1.3 + i) * 0.0006 * motionFactor;
      node.rotation.x += 0.006 * motionFactor;
      node.rotation.y += 0.005 * motionFactor;
    });
    guardians.forEach((guardian, i) => {
      guardian.rotation.x += (0.0015 + i * 0.0002) * motionFactor;
      guardian.rotation.y -= (0.0018 + i * 0.00015) * motionFactor;
    });
    stars.rotation.z += 0.000025 * motionFactor;
    renderer.render(scene, camera);
  };
  animate();

  const resetView = () => {
    camera.position.copy(initialCamera);
    controls.target.set(0, 0, 0);
    controls.update();
  };

  return {
    zoomIn() { controls.dollyIn(1.22); controls.update(); },
    zoomOut() { controls.dollyOut(1.22); controls.update(); },
    resetView,
    setGate(gateId, nextAccent) {
      const nextGeometry = geometryForGate(gateId);
      core.geometry.dispose();
      core.geometry = nextGeometry;
      wire.geometry.dispose();
      wire.geometry = gateId === "one"
        ? new THREE.DodecahedronGeometry(1.68, 3)
        : new THREE.IcosahedronGeometry(1.68, gateId === "crystal" ? 4 : 3);
      key.color.set(nextAccent);
      coreMaterial.emissive.set(nextAccent);
      wire.material.color.set(nextAccent);
      halos.forEach((ring, index) => {
        ring.material.color.set(nextAccent);
        ring.material.emissive.set(nextAccent);
        ring.rotation.set(Math.PI / 2 + index * 0.39, index * 0.52, index * 0.28 + (gateId === "water" ? 0.45 : 0));
      });
      nodes.forEach((node) => {
        node.material.color.set(nextAccent);
        node.material.emissive.set(nextAccent);
      });
      guardians.forEach((guardian) => {
        guardian.material.color.set(nextAccent);
        guardian.material.emissive.set(nextAccent);
      });
      flower.children.forEach((child) => child.material.color.set(nextAccent));
      coreMaterial.emissiveIntensity = gateId === "fire" ? 0.4 : gateId === "one" ? 0.32 : 0.25;
      scene.fog.color.set(gateId === "water" ? "#06121b" : gateId === "fire" ? "#160b09" : gateId === "ether" ? "#0e0b1c" : "#05070b");
      scene.fog.density = gateId === "air" ? 0.008 : gateId === "crystal" ? 0.015 : 0.011;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose());
        else object.material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
