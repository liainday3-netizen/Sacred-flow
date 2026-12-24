import * as THREE from "three";

const TAU = Math.PI * 2;

function makeFlowerOfLife(color) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.23, depthWrite: false });
  const radius = 1.42;
  const addRing = (x, y) => {
    const points = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * TAU;
      points.push(new THREE.Vector3(x + Math.cos(a) * radius, y + Math.sin(a) * radius, 0));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material));
  };
  addRing(0, 0);
  const offsets = [[1,0],[-1,0],[0.5,Math.sqrt(3)/2],[0.5,-Math.sqrt(3)/2],[-0.5,Math.sqrt(3)/2],[-0.5,-Math.sqrt(3)/2]];
  offsets.forEach(([x,y]) => addRing(x * radius, y * radius));
  group.rotation.x = Math.PI / 2;
  group.scale.setScalar(1.14);
  group.position.y = -0.15;
  return group;
}

function makeStars() {
  const count = 1600;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 12 + Math.random() * 34;
    const theta = Math.random() * TAU;
    const z = (Math.random() - 0.5) * 30;
    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.sin(theta) * r;
    positions[i * 3 + 2] = z;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: "#d8d4c8", size: 0.035, transparent: true, opacity: 0.7, sizeAttenuation: true });
  return new THREE.Points(geometry, material);
}

export function createUniverse(canvas, accent = "#d7bd7b") {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobileViewport = window.matchMedia("(max-width: 700px)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport ? 1.35 : 1.8));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#05070b", 0.014);
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 120);
  camera.position.set(0, 2.1, 10.5);

  scene.add(new THREE.AmbientLight("#8c9aaa", 0.62));
  const key = new THREE.PointLight(accent, 28, 28, 2);
  key.position.set(3.5, 4.5, 3);
  scene.add(key);
  const fill = new THREE.PointLight("#5576a8", 18, 30, 2);
  fill.position.set(-4, -1, -3);
  scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);
  const stars = makeStars();
  world.add(stars);

  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: "#d7c18a", metalness: 0.28, roughness: 0.16,
    transmission: 0.12, thickness: 0.7, clearcoat: 1, clearcoatRoughness: 0.12,
    emissive: accent, emissiveIntensity: 0.22,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.12, 1), coreMaterial);
  world.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.62, 1),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.55 })
  );
  world.add(wire);

  const geometryForGate = (gateId) => {
    switch (gateId) {
      case "earth": return new THREE.BoxGeometry(1.75, 1.75, 1.75, 1, 1, 1);
      case "water": return new THREE.IcosahedronGeometry(1.2, 2);
      case "fire": return new THREE.TetrahedronGeometry(1.45, 1);
      case "air": return new THREE.OctahedronGeometry(1.38, 1);
      case "ether": return new THREE.DodecahedronGeometry(1.32, 1);
      case "crystal": return new THREE.IcosahedronGeometry(1.18, 2);
      case "one": return new THREE.SphereGeometry(1.16, 40, 28);
      default: return new THREE.IcosahedronGeometry(1.12, 1);
    }
  };

  const haloMaterial = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
  const halos = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3 + i * 0.36, 0.008, 8, 180), haloMaterial.clone());
    ring.rotation.set(Math.PI / 2 + i * 0.56, i * 0.7, i * 0.36);
    world.add(ring);
    halos.push(ring);
  }

  const flower = makeFlowerOfLife(accent);
  flower.position.z = -0.9;
  flower.scale.setScalar(1.25);
  world.add(flower);

  const nodes = [];
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * TAU;
    const node = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.105, 0),
      new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.7, metalness: 0.3, roughness: 0.22 })
    );
    node.position.set(Math.cos(angle) * 3.25, Math.sin(angle) * 1.25, Math.sin(angle * 2) * 0.5);
    world.add(node);
    nodes.push(node);
  }

  const guardianGeometries = [
    new THREE.TetrahedronGeometry(0.31, 0),
    new THREE.BoxGeometry(0.42, 0.42, 0.42),
    new THREE.OctahedronGeometry(0.34, 0),
    new THREE.DodecahedronGeometry(0.31, 0),
    new THREE.IcosahedronGeometry(0.31, 0),
  ];
  const guardians = guardianGeometries.map((geometry, index) => {
    const guardian = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.24, metalness: 0.52, roughness: 0.2, wireframe: index === 4 })
    );
    const angle = (index / guardianGeometries.length) * TAU + 0.3;
    guardian.position.set(Math.cos(angle) * 3.85, Math.sin(angle * 2) * 1.25, Math.sin(angle) * 0.8);
    world.add(guardian);
    return guardian;
  });

  const floor = new THREE.GridHelper(24, 48, accent, "#24303b");
  floor.position.y = -3.1;
  floor.material.transparent = true;
  floor.material.opacity = 0.12;
  world.add(floor);

  let frame = 0;
  let raf = 0;
  let disposed = false;
  let pointerX = 0;
  let pointerY = 0;
  const onPointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.34;
    pointerY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.2;
  };
  const onPointerLeave = () => { pointerX = 0; pointerY = 0; };
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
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
    frame += reducedMotion ? 0.001 : 0.005;
    const motionFactor = reducedMotion ? 0.2 : 1;
    world.rotation.y += (pointerX - world.rotation.y) * 0.018 * motionFactor;
    world.rotation.x += (pointerY - world.rotation.x) * 0.018 * motionFactor;
    core.rotation.y += 0.0025 * motionFactor;
    core.rotation.x = Math.sin(frame * 0.5) * 0.13 * motionFactor;
    wire.rotation.y -= 0.0015 * motionFactor;
    wire.rotation.x += 0.0009 * motionFactor;
    flower.rotation.z += 0.0007 * motionFactor;
    halos.forEach((ring, i) => {
      ring.rotation.z += (0.001 + i * 0.00035) * motionFactor;
      ring.rotation.x += 0.0003 * (i + 1) * motionFactor;
    });
    nodes.forEach((node, i) => {
      node.position.y += Math.sin(frame * 1.3 + i) * 0.0009 * motionFactor;
      node.rotation.x += 0.009 * motionFactor;
      node.rotation.y += 0.007 * motionFactor;
    });
    guardians.forEach((guardian, i) => {
      guardian.rotation.x += (0.002 + i * 0.00025) * motionFactor;
      guardian.rotation.y -= (0.0025 + i * 0.0002) * motionFactor;
    });
    stars.rotation.z += 0.00004 * motionFactor;
    renderer.render(scene, camera);
  };
  animate();

  return {
    setGate(gateId, nextAccent) {
      const nextGeometry = geometryForGate(gateId);
      core.geometry.dispose();
      core.geometry = nextGeometry;
      wire.geometry.dispose();
      wire.geometry = gateId === "one"
        ? new THREE.DodecahedronGeometry(1.62, 1)
        : new THREE.IcosahedronGeometry(1.62, gateId === "crystal" ? 2 : 1);
      key.color.set(nextAccent);
      coreMaterial.emissive.set(nextAccent);
      wire.material.color.set(nextAccent);
      halos.forEach((ring, index) => {
        ring.material.color.set(nextAccent);
        ring.rotation.set(Math.PI / 2 + index * 0.56, index * 0.7, index * 0.36 + (gateId === "water" ? 0.45 : 0));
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
      coreMaterial.emissiveIntensity = gateId === "fire" ? 0.38 : gateId === "one" ? 0.3 : 0.22;
      scene.fog.color.set(gateId === "water" ? "#06121b" : gateId === "fire" ? "#160b09" : gateId === "ether" ? "#0e0b1c" : "#05070b");
      scene.fog.density = gateId === "air" ? 0.009 : gateId === "crystal" ? 0.018 : 0.014;
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose());
        else object.material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
