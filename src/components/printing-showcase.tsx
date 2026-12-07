import { Link } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactPhones, whatsappUrl } from "@/lib/whatsapp";
import { printingPose, printRadius, PRINT_LAYERS, PRINT_SEGMENTS } from "@/lib/printing-motion";

export function PrintingShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const host = canvasRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;
    let stopped = false;
    let dispose: (() => void) | undefined;
    void Promise.all([import("three"), import("three/addons/geometries/RoundedBoxGeometry.js"), import("three/addons/environments/RoomEnvironment.js"), import("three/addons/utils/BufferGeometryUtils.js")]).then(([THREE, { RoundedBoxGeometry }, { RoomEnvironment }, { mergeGeometries }]) => {
      if (stopped) return;
      const css = getComputedStyle(host);
      const color = (token: string) => {
        const swatch = document.createElement("canvas").getContext("2d");
        if (!swatch) return new THREE.Color();
        swatch.fillStyle = css.getPropertyValue(token).trim();
        swatch.fillRect(0, 0, 1, 1);
        const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data;
        return new THREE.Color(`rgb(${r},${g},${b})`);
      };
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        setUnavailable(true);
        return;
      }
      const sharpPixelRatio = () => Math.min(window.devicePixelRatio, host.clientWidth < 640 ? 1.5 : 2);
      let pixelRatio = sharpPixelRatio();
      renderer.setPixelRatio(pixelRatio);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.95;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.setClearColor(0, 0);
      renderer.domElement.setAttribute("aria-label", "Impresora 3D creando un jarrón capa por capa");
      renderer.domElement.setAttribute("role", "img");
      host.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const environment = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const environmentMap = environment.fromScene(room, 0.04);
      scene.environment = environmentMap.texture;
      scene.environmentIntensity = 0.65;
      room.dispose();
      environment.dispose();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      const graphite = new THREE.MeshStandardMaterial({ color: color("--printer-graphite"), metalness: 0.6, roughness: 0.32 });
      const metal = new THREE.MeshStandardMaterial({ color: color("--printer-metal"), metalness: 0.85, roughness: 0.24 });
      const bedMaterial = new THREE.MeshStandardMaterial({ color: color("--printer-bed"), roughness: 0.8, metalness: 0.25 });
      const shell = new THREE.MeshStandardMaterial({ color: color("--printer-shell"), roughness: 0.46, metalness: 0.35 });
      const brass = new THREE.MeshStandardMaterial({ color: color("--printer-brass"), roughness: 0.28, metalness: 0.85 });
      const filament = new THREE.MeshStandardMaterial({ color: color("--brand-coral"), roughness: 0.52, metalness: 0.02 });
      const led = new THREE.MeshStandardMaterial({ color: color("--brand-green"), emissive: color("--brand-green"), emissiveIntensity: 0.65 });
      const machine = new THREE.Group();
      scene.add(machine);
      const box = (w: number, h: number, d: number, x: number, y: number, z: number, material = graphite, parent = machine) => {
        const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.16), material);
        mesh.position.set(x, y, z);
        // Tiny fasteners, LEDs and glass do not need a second shadow draw.
        mesh.castShadow = material !== glassMaterial && material !== led && w * h * d > 0.008;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      };
      let glassMaterial: InstanceType<typeof THREE.MeshStandardMaterial> | undefined;
      box(3.25, 0.3, 2.8, 0, 0.08, 0);
      box(3.25, 0.2, 2.8, 0, 3.3, 0);
      // Powder-coated enclosure panels and a raised base fascia.
      box(3.25, 0.45, 0.13, 0, 0.19, 1.37, shell);
      box(3.25, 0.18, 0.13, 0, 3.3, 1.37, shell);
      for (const x of [-1.51, 1.51]) {
        box(0.19, 2.9, 0.17, x, 1.78, 1.29, shell);
        box(0.07, 0.63, 2.55, x, 0.59, 0, shell);
        box(0.07, 0.37, 2.55, x, 3.02, 0, shell);
      }
      for (let i = 0; i < 12; i++) box(0.012, 0.24, 0.085, 1.56, 0.63, -0.8 + i * 0.115, bedMaterial);
      for (const x of [-1.5, 1.5]) {
        for (const z of [-1.26, 1.26]) box(0.13, 3.05, 0.13, x, 1.68, z);
        box(0.045, 2.8, 0.035, x * 0.92, 1.65, -1.23, led);
      }
      box(2.9, 2.85, 0.065, 0, 1.67, -1.31, bedMaterial);
      const glass = new THREE.MeshStandardMaterial({ color: color("--printer-glass"), transparent: true, opacity: 0.08, roughness: 0.08, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
      glassMaterial = glass;
      box(0.015, 2.92, 2.5, -1.5, 1.68, 0, glass);
      box(0.015, 2.92, 2.5, 1.5, 1.68, 0, glass);
      box(2.82, 2.73, 0.015, 0, 1.79, 1.35, glass);
      box(0.055, 0.64, 0.085, 1.26, 1.77, 1.42, graphite);
      for (const y of [0.85, 2.69]) box(0.095, 0.15, 0.1, -1.38, y, 1.4, metal);
      const screwGeometry = new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24);
      for (const x of [-1.48, 1.48]) for (const y of [0.28, 3.3]) {
        const screw = new THREE.Mesh(screwGeometry, metal);
        screw.rotation.x = Math.PI / 2;
        screw.position.set(x, y, 1.335);
        machine.add(screw);
      }
      for (const x of [-1.12, 1.12]) {
        box(0.045, 2.8, 0.045, x, 1.68, -1.12, metal);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.55, 16), metal);
        screw.position.set(x * 0.78, 1.63, -1.11);
        machine.add(screw);
        const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 161 }, (_, i) => new THREE.Vector3(x * 0.78 + Math.cos(i * Math.PI / 2) * 0.043, 0.35 + i / 160 * 2.55, -1.11 + Math.sin(i * Math.PI / 2) * 0.043))), 160, 0.008, 6, false), metal);
        machine.add(thread);
      }
      for (const x of [-1.25, 1.25]) {
        box(0.08, 0.08, 2.5, x, 2.75, 0, metal);
        box(0.024, 0.028, 2.5, x + 0.07, 2.69, 0, bedMaterial);
        for (const z of [-1.13, 1.13]) {
          const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), metal);
          pulley.position.set(x, 2.72, z);
          machine.add(pulley);
        }
      }
      box(2.9, 0.12, 0.16, 0, 2.75, -1.1, metal);
      box(0.35, 0.09, 0.025, -0.95, 0.09, 1.411, led);
      for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) box(0.3, 0.16, 0.3, x, -0.12, z);
      const bed = new THREE.Group();
      machine.add(bed);
      box(2.65, 0.1, 2.25, 0, 0, 0, bedMaterial, bed);
      for (const x of [-0.88, 0.88]) box(0.18, 0.13, 0.35, x, -0.08, -1, graphite, bed);
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = textureCanvas.height = 256;
      const textureContext = textureCanvas.getContext("2d");
      if (textureContext) {
        const metalStyle = color("--printer-metal").getStyle();
        const graphiteStyle = color("--printer-graphite").getStyle();
        textureContext.fillStyle = color("--printer-bed").getStyle();
        textureContext.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 12000; i++) {
          textureContext.fillStyle = i % 2 ? metalStyle : graphiteStyle;
          textureContext.globalAlpha = 0.14;
          textureContext.fillRect((i * 71) % 256, (i * 97 + Math.floor(i / 256) * 19) % 256, 1, 1);
        }
      }
      const bedTexture = new THREE.CanvasTexture(textureCanvas);
      bedTexture.colorSpace = THREE.SRGBColorSpace;
      bedTexture.wrapS = bedTexture.wrapT = THREE.RepeatWrapping;
      bedTexture.repeat.set(3, 3);
      const texturedBed = new THREE.MeshStandardMaterial({ map: bedTexture, roughness: 0.8, metalness: 0.25 });
      shell.bumpMap = bedTexture;
      shell.bumpScale = 0.006;
      box(2.6, 0.025, 2.2, 0, 0.062, 0, texturedBed, bed);
      const layerCount = PRINT_LAYERS;
      const segments = PRINT_SEGMENTS;
      const vertices: number[] = [];
      const point = (p: number, angle: number, inner = false) => {
        const r = printRadius(p, angle) - (inner ? 0.045 : 0);
        return [Math.cos(angle) * r, p * 1.65, Math.sin(angle) * r];
      };
      for (let i = 0; i < layerCount; i++) {
        const bottom = i / layerCount;
        const top = (i + 1) / layerCount;
        for (let j = 0; j < segments; j++) {
          const a = j / segments * Math.PI * 2;
          const b = (j + 1) / segments * Math.PI * 2;
          const lowA = point(bottom, a), lowB = point(bottom, b);
          const highA = point(top - 0.0004, a), highB = point(top - 0.0004, b);
          const innerA = point(top - 0.0004, a, true), innerB = point(top - 0.0004, b, true);
          const innerLowA = point(bottom, a, true), innerLowB = point(bottom, b, true);
          vertices.push(...lowA, ...highA, ...lowB, ...lowB, ...highA, ...highB);
          vertices.push(...highA, ...innerA, ...highB, ...highB, ...innerA, ...innerB);
          vertices.push(...innerLowA, ...innerLowB, ...innerA, ...innerLowB, ...innerB, ...innerA);
        }
      }
      const vaseGeometry = new THREE.BufferGeometry();
      vaseGeometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      vaseGeometry.computeVertexNormals();
      vaseGeometry.setDrawRange(0, 0);
      const vase = new THREE.Mesh(vaseGeometry, filament);
      vase.position.y = 0.085;
      vase.castShadow = vase.receiveShadow = true;
      bed.add(vase);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.009, 80), filament);
      base.position.y = 0.0895;
      bed.add(base);
      const gantry = box(2.85, 0.1, 0.12, 0, 2.72, 0, metal);
      const belt = box(2.7, 0.027, 0.022, 0, 2.66, 0.095, bedMaterial);
      const head = new THREE.Group();
      machine.add(head);
      box(0.4, 0.39, 0.35, 0, 0.2, 0, shell, head);
      box(0.23, 0.085, 0.26, 0, -0.005, 0, graphite, head);
      box(0.19, 0.055, 0.02, 0, 0.22, 0.182, led, head);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.008, 0.15, 24), brass);
      nozzle.position.y = -0.07;
      head.add(nozzle);
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.025, 24), bedMaterial);
      fan.rotation.x = Math.PI / 2;
      fan.position.set(0, 0.16, 0.19);
      head.add(fan);
      for (let i = 0; i < 5; i++) box(0.32, 0.012, 0.012, 0, 0.05 + i * 0.035, 0.214, graphite, head);
      for (let i = 0; i < 6; i++) {
        const spoke = box(0.018, 0.18, 0.014, 0, 0.16, 0.21, metal, head);
        spoke.rotation.z = i * Math.PI / 3;
      }
      const filamentPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 3.8, 0), new THREE.Vector3(0.1, 3.65, 0.2), new THREE.Vector3(0.25, 3.1, 0.2), new THREE.Vector3(0, 2.65, 0)]);
      const feed = new THREE.Mesh(new THREE.TubeGeometry(filamentPath, 24, 0.014, 6, false), filament);
      machine.add(feed);
      const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 48), filament);
      spool.rotation.z = Math.PI / 2;
      spool.position.set(0, 3.8, -0.2);
      machine.add(spool);
      for (const x of [-0.16, 0.16]) {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.035, 48), graphite);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(x, 3.8, -0.2);
        machine.add(rim);
      }
      box(0.07, 0.4, 0.07, 0, 3.48, -0.2, metal);
      // Merge fixed opaque parts per material; retain separate moving assemblies
      // and transparent panels so their animation and sorting stay intact.
      const moving = new Set([vase, base, gantry, belt, feed, spool]);
      for (const parent of [machine, bed, head]) {
        const batches = new Map<string, InstanceType<typeof THREE.Mesh>[]>();
        for (const child of parent.children) {
          if (!(child instanceof THREE.Mesh) || moving.has(child) || Array.isArray(child.material) || child.material.transparent) continue;
          const id = `${child.material.uuid}:${child.castShadow}:${child.receiveShadow}`;
          const batch = batches.get(id) ?? [];
          batch.push(child);
          batches.set(id, batch);
        }
        for (const batch of batches.values()) {
          const first = batch[0];
          if (!first || batch.length < 2) continue;
          const geometries = batch.map((mesh) => {
            mesh.updateMatrix();
            const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
            return geometry.applyMatrix4(mesh.matrix);
          });
          const merged = mergeGeometries(geometries);
          geometries.forEach((geometry) => geometry.dispose());
          if (!merged) continue;
          const mesh = new THREE.Mesh(merged, first.material);
          mesh.castShadow = first.castShadow;
          mesh.receiveShadow = first.receiveShadow;
          parent.add(mesh);
          batch.forEach((part) => { parent.remove(part); part.geometry.dispose(); });
        }
      }
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.28 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.205;
      floor.receiveShadow = true;
      scene.add(floor);
      scene.add(new THREE.HemisphereLight(color("--printer-light"), color("--printer-graphite"), 0.85));
      const key = new THREE.DirectionalLight(color("--printer-light"), 2.5);
      key.position.set(2, 6, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(512, 512);
      key.shadow.camera.left = -3;
      key.shadow.camera.right = 3;
      key.shadow.camera.top = 4.5;
      key.shadow.camera.bottom = -2;
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 15;
      key.shadow.normalBias = 0.02;
      scene.add(key);
      const interiorLight = new THREE.PointLight(color("--printer-light"), 4, 5);
      interiorLight.position.set(0, 3, 0.6);
      scene.add(interiorLight);
      const cyanLight = new THREE.PointLight(color("--brand-green"), 0.8, 10);
      cyanLight.position.set(-2, 2.5, 1);
      scene.add(cyanLight);
      const warmLight = new THREE.PointLight(color("--brand-coral"), 0.6, 10);
      warmLight.position.set(3, 3, -2);
      scene.add(warmLight);
      const resize = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect();
        pixelRatio = sharpPixelRatio();
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height);
        camera.aspect = width / height;
        const mobile = width < 640;
        const distance = mobile ? 1.08 : Math.max(1, 1.05 / camera.aspect);
        camera.position.set((mobile ? 3.9 : 3.2) * distance, 1.85 + (mobile ? 1.8 : 1.55) * distance, (mobile ? 9.1 : 8) * distance);
        camera.lookAt(0, 1.85, 0);
        camera.updateProjectionMatrix();
        dirty = true;
        requestRender();
      });
      resize.observe(host);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      let dirty = true;
      let target = 0;
      let current = 0;
      let lastPercent = -1;
      let lastCurrent = -1;
      let frame = 0;
      let visible = true;
      let lastTime = performance.now();
      let lastRenderTime = 0;
      let lastShadowTime = -Infinity;
      let lastShadowProgress = -1;
      let slowFrames = 0;
      const requestRender = () => {
        if (!stopped && !frame) frame = requestAnimationFrame(render);
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) requestRender();
      });
      observer.observe(section);
      const updateScroll = () => {
        const rect = section.getBoundingClientRect();
        target = reduced.matches ? 1 : Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
        requestRender();
      };
      window.addEventListener("scroll", updateScroll, { passive: true });
      window.addEventListener("resize", updateScroll);
      reduced.addEventListener("change", updateScroll);
      const render = () => {
        frame = 0;
        if (stopped) return;
        if (!visible && !reduced.matches) return;
        const now = performance.now();
        // A steady 30 fps ceiling leaves time for the rest of the page.
        if (!dirty && now - lastRenderTime < 1000 / 30) { requestRender(); return; }
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        current = reduced.matches ? 1 : current + (target - current) * (1 - Math.exp(-12 * dt));
        if (Math.abs(target - current) < 0.002) current = target;
        // Restore a crisp final image once motion stops; the extra pixels
        // cost only one demand-driven frame, not a continuous high-res loop.
        if (current === target && pixelRatio !== sharpPixelRatio()) {
          pixelRatio = sharpPixelRatio();
          renderer.setPixelRatio(pixelRatio);
          dirty = true;
          slowFrames = 0;
        }
        if (!dirty && current === lastCurrent) return;
        const resized = dirty;
        dirty = false;
        lastCurrent = current;
        lastRenderTime = now;
        // Cache the shadow between updates; always refresh the final pose.
        if (resized || (current !== lastShadowProgress && (now - lastShadowTime >= 100 || current === target))) {
          renderer.shadowMap.needsUpdate = true;
          lastShadowTime = now;
          lastShadowProgress = current;
        }
        const pose = printingPose(current);
        vaseGeometry.setDrawRange(0, pose.vertices);
        base.visible = current > 0;
        bed.position.y = pose.bedY;
        head.position.set(pose.headX, pose.headY, pose.headZ);
        const feedPositions = feed.geometry.getAttribute('position');
        // Keep the feed tube's lower end attached to the moving extruder.
        if (feedPositions && !feed.geometry.userData['rest']) feed.geometry.userData['rest'] = Array.from(feedPositions.array);
        const rest = feed.geometry.userData['rest'] as number[] | undefined;
        if (rest) {
          for (let i = 0; i < feedPositions.count; i++) {
            const base = i * 3;
            const weight = Math.max(0, Math.min(1, (3.8 - (rest[base + 1] ?? 3.8)) / 1.15));
            feedPositions.setXYZ(i, (rest[base] ?? 0) + head.position.x * weight, rest[base + 1] ?? 0, (rest[base + 2] ?? 0) + head.position.z * weight);
          }
          feedPositions.needsUpdate = true;
        }
        gantry.position.z = head.position.z;
        belt.position.z = head.position.z + 0.095;
        spool.rotation.x = current * Math.PI * 5;
        const percent = Math.round(current * 100);
        if (percent !== lastPercent) {
          lastPercent = percent;
          host.dataset['progress'] = String(percent);
          setProgress(percent);
        }
        const drawStart = performance.now();
        renderer.render(scene, camera);
        const drawMs = performance.now() - drawStart;
        slowFrames = current !== target && drawMs > 28 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        const minimumRatio = Math.min(sharpPixelRatio(), 1.25);
        if (slowFrames >= 16 && pixelRatio > minimumRatio) {
          pixelRatio = Math.max(minimumRatio, pixelRatio * 0.85);
          renderer.setPixelRatio(pixelRatio);
          dirty = true;
          slowFrames = 0;
        }
        if (import.meta.env.DEV) {
          host.dataset['drawCalls'] = String(renderer.info.render.calls);
          host.dataset['triangles'] = String(renderer.info.render.triangles);
          host.dataset['pixelRatio'] = String(pixelRatio);
          host.dataset['shadowUpdates'] = String(lastShadowTime);
        }
        host.dataset['sceneReady'] = 'true';
        if (current !== target || dirty) requestRender();
      };
      updateScroll();
      dispose = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        observer.disconnect();
        window.removeEventListener("scroll", updateScroll);
        window.removeEventListener("resize", updateScroll);
        reduced.removeEventListener("change", updateScroll);
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        renderer.dispose();
        environmentMap.dispose();
        bedTexture.dispose();
        renderer.domElement.remove();
      };
    }).catch(() => { if (!stopped) setUnavailable(true); });
    return () => { stopped = true; dispose?.(); };
  }, []);

  return (
    <section ref={sectionRef} id="impresiones-3d" className="printing-scroll border-y border-brand-green/20 bg-surface" aria-labelledby="printing-title">
      <div className="printing-stage">
        <div className="printing-heading">
          <p className="mb-3 text-sm font-bold uppercase text-brand-coral">Lumen Lab</p>
          <h2 id="printing-title" className="text-4xl font-extrabold leading-tight sm:text-5xl">Impresiones <span className="text-brand-green">3D.</span></h2>
          <Button asChild variant="outline" className="mt-6 gap-3 border-brand-coral text-brand-coral hover:bg-brand-coral hover:text-background">
            <a href={whatsappUrl(contactPhones[0])} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> WhatsApp</a>
          </Button>
          <Button asChild className="ml-3 mt-6 gap-3 bg-brand-coral text-primary-foreground hover:bg-brand-coral/90">
            <Link to="/catalogo"><LayoutGrid className="size-4" /> Ver catálogo de modelos</Link>
          </Button>
        </div>
        <div ref={canvasRef} className="printing-canvas">{unavailable && <p className="p-6 text-muted-foreground">La vista 3D no está disponible en este dispositivo.</p>}</div>
        <div className="printing-status" role="status" aria-label={`Impresión ${progress}%`}>
          <span className="text-sm text-muted-foreground">{progress === 100 ? "Pieza terminada" : "Impresión 3D"}</span>
          <span className="font-mono text-2xl text-brand-coral">{String(progress).padStart(2, "0")}%</span>
          <progress value={progress} max={100} aria-label="Progreso de impresión" />
        </div>
      </div>
    </section>
  );
}