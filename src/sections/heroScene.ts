import * as THREE from "three";
import type { Product } from "../lib/catalog";

export type SceneApi = {
  setProgress: (p: number) => void;
  intro: () => void;
  destroy: () => void;
};

type Opts = { canvas: HTMLCanvasElement; products: Product[]; lite: boolean; onPick: (p: Product) => void; onHover: (p: Product | null) => void };

/**
 * A red showroom: real product cut-outs stand on white plinths along a corridor.
 * Scroll progress (0..1) dollies the camera down the aisle, the pointer adds parallax,
 * and each product slowly turns to face the camera. Clicking a product opens it.
 */
export function createHeroScene({ canvas, products, lite, onPick, onHover }: Opts): SceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const RED = new THREE.Color("#c8141b");
  const scene = new THREE.Scene();
  scene.background = RED.clone();
  scene.fog = new THREE.Fog(RED.clone(), 9, lite ? 30 : 38);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  const camBase = new THREE.Vector3(0, 1.55, 9);

  // Light: warm key, cool rim, red bounce from the floor.
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a0b10, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(4, 9, 6);
  key.castShadow = !lite;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
  key.shadow.bias = -0.0008;
  scene.add(key, key.target);
  const rim = new THREE.PointLight(0xffd9d9, 30, 30, 2);
  rim.position.set(-5, 4, -6);
  scene.add(rim);

  // Floor with a soft glossy sheen.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 140),
    new THREE.MeshStandardMaterial({ color: 0xb10f16, roughness: 0.42, metalness: 0.08 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -40;
  floor.receiveShadow = !lite;
  scene.add(floor);

  // Back wall arches, a nod to a storefront corridor.
  const archMat = new THREE.MeshStandardMaterial({ color: 0xd3171f, roughness: 0.8 });
  for (let i = 0; i < 9; i++) {
    const z = -6 - i * 7;
    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9, 0.5), archMat);
      col.position.set(s * 7.5, 4.5, z);
      scene.add(col);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.5, 0.5), archMat);
    beam.position.set(0, 9, z);
    scene.add(beam);
  }

  // Plinths + products.
  const loader = new THREE.TextureLoader();
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xf6f2f2, roughness: 0.55 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  type Item = { group: THREE.Group; sprite: THREE.Mesh; p: Product; baseY: number; phase: number; hover: number; appear: number };
  const items: Item[] = [];
  const pickables: THREE.Object3D[] = [];
  const list = products.slice(0, lite ? 9 : 16);
  list.forEach((p, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const x = side * (1.8 + (row % 3) * 0.9) + (i === 0 ? 0.4 : 0);
    const z = 2 - row * 4.2 - (side > 0 ? 1.6 : 0);
    const h = 0.55 + ((i * 37) % 5) * 0.18;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.35, h, 1.35), plinthMat);
    plinth.position.y = h / 2;
    plinth.castShadow = plinth.receiveShadow = !lite;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.41, 0.06, 1.41), topMat);
    top.position.y = h + 0.03;
    group.add(plinth, top);

    const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, toneMapped: false, opacity: 0 });
    const sprite = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    sprite.castShadow = !lite;
    sprite.userData.item = i;
    group.add(sprite);
    loader.load(p.cut!, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat.map = tex;
      mat.needsUpdate = true;
      const img = tex.image as HTMLImageElement;
      const ar = img.width / img.height;
      const size = 2.5;
      const w = ar >= 1 ? size : size * ar, hh = ar >= 1 ? size / ar : size;
      sprite.scale.set(w, hh, 1);
      sprite.position.y = h + 0.06 + hh / 2;
      items[i].baseY = sprite.position.y;
    });
    scene.add(group);
    items.push({ group, sprite, p, baseY: h + 1, phase: i * 0.7, hover: 0, appear: 0 });
    pickables.push(sprite);
  });

  // Dust motes catching the light.
  let dust: THREE.Points | null = null;
  if (!lite) {
    const n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 16; pos[i * 3 + 1] = Math.random() * 8; pos[i * 3 + 2] = 6 - Math.random() * 50; }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe3e3, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
    scene.add(dust);
  }

  // State
  let progress = 0, smooth = 0, started = false, introT = 0;
  const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let hovered = -1, pointerIn = false;
  let raf = 0, visible = true, running = true;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 58 : 42;
    // shift the frame so the showroom sits to the right of the headline on wide screens
    if (w >= 900) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointerIn = e.pointerType === "mouse";
  };
  const onLeave = () => { pointerIn = false; };
  const onClick = () => { if (hovered >= 0) onPick(items[hovered].p); };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible && hovered >= 0) { hovered = -1; onHover(null); }
  }, { threshold: 0 });
  io.observe(canvas);
  const onVis = () => { running = !document.hidden; };
  document.addEventListener("visibilitychange", onVis);

  const clock = new THREE.Clock();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || !running) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    smooth += (progress - smooth) * Math.min(1, dt * 4);
    mouseS.lerp(mouse, Math.min(1, dt * 3));
    if (started) introT = Math.min(1, introT + dt * 0.55);
    const ease = 1 - Math.pow(1 - introT, 4);

    // Camera: starts high and far during the intro, then dollies down the aisle with scroll.
    const z = camBase.z + (1 - ease) * 7 - smooth * 26;
    camera.position.set(camBase.x + mouseS.x * 0.9 + Math.sin(smooth * Math.PI) * 1.2, camBase.y + (1 - ease) * 3.2 + mouseS.y * 0.4 + smooth * 0.6, z);
    camera.lookAt(mouseS.x * 0.6, 1.3 + smooth * 0.3, z - 8);
    camera.rotation.z += Math.sin(smooth * Math.PI) * -0.03;

    // Hover pick
    ray.setFromCamera(mouseS.clone().lerp(mouse, 0.85), camera);
    const hit = pointerIn ? ray.intersectObjects(pickables, false)[0] : undefined;
    const idx = hit ? (hit.object.userData.item as number) : -1;
    if (idx !== hovered) { hovered = idx; onHover(idx >= 0 ? items[idx].p : null); canvas.style.cursor = idx >= 0 ? "pointer" : ""; }

    items.forEach((it, i) => {
      const delay = i * 0.045;
      it.appear = Math.max(0, Math.min(1, (introT - delay) / 0.5));
      const a = 1 - Math.pow(1 - it.appear, 3);
      it.hover += ((hovered === i ? 1 : 0) - it.hover) * Math.min(1, dt * 8);
      const m = it.sprite.material as THREE.MeshBasicMaterial;
      m.opacity = a;
      const s = 0.4 + a * 0.6 + it.hover * 0.12;
      it.group.scale.setScalar(0.001 + s);
      it.group.position.y = (1 - a) * -2.5;
      it.sprite.position.y = it.baseY + Math.sin(t * 1.1 + it.phase) * 0.06 + it.hover * 0.18;
      // turn to face the camera, with a slow idle sway
      const look = Math.atan2(camera.position.x - it.group.position.x, camera.position.z - it.group.position.z);
      it.sprite.rotation.y = look + Math.sin(t * 0.6 + it.phase) * 0.12 + (1 - a) * 2.4;
    });
    if (dust) { dust.rotation.y = t * 0.01; dust.position.y = Math.sin(t * 0.3) * 0.2; }
    renderer.render(scene, camera);
  };
  tick();

  return {
    setProgress: (p) => { progress = p; },
    intro: () => { started = true; },
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); });
      });
      renderer.dispose();
    },
  };
}
