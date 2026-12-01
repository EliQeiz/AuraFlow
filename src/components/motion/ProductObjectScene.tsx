import { useEffect, useRef, useState } from "react";

type Props = {
  mode: "intelligence" | "devices";
  moving: boolean;
  active?: number;
};

export default function ProductObjectScene({
  mode,
  moving,
  active = 0,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    enabled = useRef(moving),
    selected = useRef(active),
    control = useRef<{ sync: () => void } | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    enabled.current = moving;
    selected.current = active;
    control.current?.sync();
  }, [moving, active]);
  useEffect(() => {
    const element = host.current;
    let cancelled = false,
      started = false,
      cleanup = () => {};
    if (
      !element ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    const startObserver = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        try {
          const [T, { RoomEnvironment }, { RoundedBoxGeometry }] =
            await Promise.all([
              import("three"),
              import("three/addons/environments/RoomEnvironment.js"),
              import("three/addons/geometries/RoundedBoxGeometry.js"),
            ]);
          if (cancelled) return;
          const renderer = new T.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          });
          renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
          renderer.setClearColor(0, 0);
          renderer.outputColorSpace = T.SRGBColorSpace;
          renderer.toneMapping = T.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1;
          element.appendChild(renderer.domElement);
          cleanup = () => {
            renderer.dispose();
            renderer.domElement.remove();
          };
          const scene = new T.Scene(),
            camera = new T.PerspectiveCamera(39, 1, 0.1, 100);
          camera.position.set(0, 0, mode === "devices" ? 10.5 : 10.2);
          const room = new RoomEnvironment(),
            pmrem = new T.PMREMGenerator(renderer),
            environment = pmrem.fromScene(room, 0.04);
          scene.environment = environment.texture;
          room.dispose();
          pmrem.dispose();
          const key = new T.DirectionalLight(0xffffff, 4);
          key.position.set(-4, 6, 6);
          scene.add(key);
          const rim = new T.DirectionalLight(0x3478ff, 5);
          rim.position.set(5, -1, -3);
          scene.add(rim);
          const root = new T.Group();
          scene.add(root);
          const silver = new T.MeshPhysicalMaterial({
            color: 0xc6d6eb,
            metalness: 1,
            roughness: 0.17,
            clearcoat: 1,
          });
          const cobalt = new T.MeshPhysicalMaterial({
            color: 0x084cff,
            metalness: 0.5,
            roughness: 0.19,
            clearcoat: 1,
            emissive: 0x021b72,
            emissiveIntensity: 0.25,
          });
          const textures: InstanceType<typeof T.Texture>[] = [];
          const objects: InstanceType<typeof T.Group>[] = [];
          const routes: InstanceType<typeof T.CatmullRomCurve3>[] = [];
          const packets: InstanceType<typeof T.Mesh>[] = [];
          const lines: InstanceType<typeof T.MeshBasicMaterial>[] = [];
          const rounded = (
            ctx: CanvasRenderingContext2D,
            x: number,
            y: number,
            w: number,
            h: number,
            r: number,
            colour: string,
          ) => {
            ctx.fillStyle = colour;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, r);
            ctx.fill();
          };
          const text = (
            ctx: CanvasRenderingContext2D,
            label: string,
            x: number,
            y: number,
            size: number,
            colour: string,
            weight = 500,
          ) => {
            ctx.font = `${weight} ${size}px "DM Sans Variable",sans-serif`;
            ctx.fillStyle = colour;
            ctx.fillText(label, x, y);
          };
          const textureFor = (device: boolean, index: number) => {
            const canvas = document.createElement("canvas");
            canvas.width = device ? 512 : 640;
            canvas.height = device ? 1050 : 400;
            const ctx = canvas.getContext("2d")!;
            if (device) {
              rounded(
                ctx,
                0,
                0,
                512,
                1050,
                45,
                index === 0 ? "#f5f7fc" : "#e8efff",
              );
              text(ctx, "9:41", 42, 46, 18, "#071b3f", 700);
              rounded(ctx, 191, 22, 130, 35, 18, "#071b3f");
              text(
                ctx,
                index === 0 ? "Good morning, Ama." : "Your next great day.",
                38,
                140,
                23,
                "#65748d",
              );
              text(
                ctx,
                index === 0 ? "Make time" : "Everything,",
                38,
                201,
                45,
                "#071b3f",
                700,
              );
              text(
                ctx,
                index === 0 ? "for yourself." : "in its place.",
                38,
                253,
                45,
                "#071b3f",
                700,
              );
              rounded(
                ctx,
                34,
                294,
                444,
                360,
                30,
                index === 0 ? "#084cff" : "#ff7838",
              );
              ctx.strokeStyle = index === 0 ? "#7ca4ff" : "#ffc39e";
              ctx.lineWidth = 38;
              ctx.beginPath();
              ctx.moveTo(400, 320);
              ctx.bezierCurveTo(190, 285, 460, 480, 270, 480);
              ctx.bezierCurveTo(80, 460, 210, 590, 40, 590);
              ctx.stroke();
              text(
                ctx,
                index === 0 ? "A fresh perspective." : "A little more you.",
                62,
                366,
                26,
                index === 0 ? "#ffffff" : "#071b3f",
                600,
              );
              text(
                ctx,
                "Dayflow / Made for your day",
                62,
                610,
                18,
                index === 0 ? "#dae5ff" : "#663614",
              );
              text(ctx, "Your upcoming moments", 38, 720, 25, "#071b3f", 600);
              for (let i = 0; i < 2; i++) {
                rounded(ctx, 35, 750 + i * 96, 442, 80, 15, "#ffffff");
                rounded(
                  ctx,
                  50,
                  765 + i * 96,
                  50,
                  50,
                  12,
                  i ? "#ffe4d4" : "#dce7ff",
                );
                text(
                  ctx,
                  i ? "Studio visit" : "Wellness session",
                  120,
                  781 + i * 96,
                  22,
                  "#071b3f",
                  600,
                );
                text(
                  ctx,
                  i ? "Friday · 2:00 PM" : "Tomorrow · 10:30 AM",
                  120,
                  808 + i * 96,
                  16,
                  "#697892",
                );
              }
              rounded(ctx, 190, 1015, 132, 6, 3, "#071b3f");
            } else {
              rounded(ctx, 0, 0, 640, 400, 30, "#142f51");
              rounded(
                ctx,
                30,
                30,
                74,
                74,
                16,
                index === 0 ? "#084cff" : index === 1 ? "#ff7838" : "#3c73b3",
              );
              text(ctx, ["01", "02", "03"][index], 46, 79, 29, "#ffffff", 700);
              text(
                ctx,
                ["KNOWLEDGE", "CONTEXT", "REVIEW"][index],
                127,
                75,
                27,
                "#e8f1ff",
                600,
              );
              text(
                ctx,
                ["Policy documents", "Customer context", "Human oversight"][
                  index
                ],
                35,
                160,
                37,
                "#ffffff",
                600,
              );
              for (let i = 0; i < 3; i++)
                rounded(
                  ctx,
                  35,
                  210 + i * 45,
                  480 - i * 73,
                  13,
                  5,
                  i === 0 ? "#87b0ed" : "#42638b",
                );
            }
            const texture = new T.CanvasTexture(canvas);
            texture.colorSpace = T.SRGBColorSpace;
            texture.anisotropy = Math.min(
              renderer.capabilities.getMaxAnisotropy(),
              4,
            );
            textures.push(texture);
            return texture;
          };
          let core: InstanceType<typeof T.Mesh> | null = null;
          if (mode === "devices") {
            for (let i = 0; i < 2; i++) {
              const phone = new T.Group();
              const body = new T.Mesh(
                new RoundedBoxGeometry(2.45, 5.05, 0.24, 5, 0.21),
                silver,
              );
              phone.add(body);
              const screen = new T.Mesh(
                new T.PlaneGeometry(2.27, 4.66),
                new T.MeshBasicMaterial({
                  map: textureFor(true, i),
                  toneMapped: false,
                }),
              );
              screen.position.z = 0.133;
              phone.add(screen);
              phone.position.set(
                i === 0 ? -2.0 : 1.65,
                i === 0 ? 0.45 : -0.25,
                -0.8 - i * 0.4,
              );
              phone.rotation.set(
                0.06,
                i === 0 ? 0.5 : -0.42,
                i === 0 ? -0.16 : 0.16,
              );
              root.add(phone);
              objects.push(phone);
            }
          } else {
            core = new T.Mesh(
              new T.TorusKnotGeometry(0.75, 0.24, 140, 18, 2, 3),
              silver,
            );
            root.add(core);
            const ring = new T.Mesh(
              new T.TorusGeometry(1.18, 0.022, 8, 100),
              cobalt,
            );
            ring.rotation.x = 1.05;
            root.add(ring);
            const positions = [
              new T.Vector3(-1.75, 1.4, 0.35),
              new T.Vector3(1.65, 1.1, -0.1),
              new T.Vector3(0.1, -1.65, 0.5),
            ];
            positions.forEach((position, i) => {
              const card = new T.Group();
              const backing = new T.Mesh(
                new RoundedBoxGeometry(1.9, 1.22, 0.075, 3, 0.08),
                cobalt,
              );
              card.add(backing);
              const front = new T.Mesh(
                new T.PlaneGeometry(1.8, 1.125),
                new T.MeshBasicMaterial({
                  map: textureFor(false, i),
                  toneMapped: false,
                }),
              );
              front.position.z = 0.045;
              card.add(front);
              card.position.copy(position);
              card.rotation.set(
                0.08,
                i === 0 ? 0.28 : -0.22,
                i === 0 ? -0.12 : 0.08,
              );
              root.add(card);
              objects.push(card);
              const route = new T.CatmullRomCurve3([
                position.clone(),
                position
                  .clone()
                  .multiplyScalar(0.65)
                  .add(new T.Vector3(0, 0, 0.65)),
                new T.Vector3(0, 0, 0),
              ]);
              routes.push(route);
              const material = new T.MeshBasicMaterial({
                color: 0x528bff,
                transparent: true,
                opacity: 0.35,
              });
              lines.push(material);
              root.add(
                new T.Mesh(
                  new T.TubeGeometry(route, 40, 0.012, 6, false),
                  material,
                ),
              );
              const packet = new T.Mesh(
                new T.SphereGeometry(0.045, 12, 10),
                new T.MeshBasicMaterial({ color: 0xffa16c }),
              );
              root.add(packet);
              packets.push(packet);
            });
          }
          let frame = 0,
            visible = true,
            lost = false,
            last = performance.now(),
            time = 0,
            px = 0,
            py = 0;
          const render = () => {
            if (!lost) renderer.render(scene, camera);
          };
          function tick(now: number) {
            frame = 0;
            if (
              cancelled ||
              !enabled.current ||
              !visible ||
              document.hidden ||
              lost
            )
              return;
            time += Math.max(0, Math.min((now - last) / 1000, 0.04));
            last = now;
            root.rotation.y += (px * 0.12 - root.rotation.y) * 0.035;
            root.rotation.x += (py * 0.08 - root.rotation.x) * 0.035;
            if (core) {
              core.rotation.set(time * 0.2, time * 0.32, 0.3);
              core.position.y = Math.sin(time * 0.8) * 0.08;
              objects.forEach((object, i) => {
                object.rotation.z = Math.sin(time * 0.4 + i) * 0.055;
                object.position.z = 0.3 + Math.sin(time * 0.5 + i) * 0.15;
                lines[i].opacity = selected.current === i ? 0.8 : 0.2;
                lines[i].color.set(
                  selected.current === i ? 0xff8d4e : 0x528bff,
                );
                packets[i].position.copy(
                  routes[i].getPoint((time * 0.22 + i * 0.3) % 1),
                );
                packets[i].scale.setScalar(selected.current === i ? 1.7 : 1);
              });
            } else {
              objects.forEach((object, i) => {
                object.rotation.y =
                  (i === 0 ? 0.5 : -0.42) + Math.sin(time * 0.3 + i) * 0.15;
                object.position.y =
                  (i === 0 ? 0.45 : -0.25) + Math.sin(time * 0.5 + i) * 0.16;
              });
            }
            render();
            frame = requestAnimationFrame(tick);
          }
          const sync = () => {
            cancelAnimationFrame(frame);
            last = performance.now();
            if (enabled.current && visible && !document.hidden && !lost)
              frame = requestAnimationFrame(tick);
            else render();
          };
          const resize = () => {
            const box = element.getBoundingClientRect();
            if (!box.width || !box.height) return;
            renderer.setSize(box.width, box.height);
            camera.aspect = box.width / box.height;
            camera.updateProjectionMatrix();
            render();
          };
          const resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(element);
          const visibility = new IntersectionObserver(([event]) => {
            visible = event.isIntersecting;
            sync();
          });
          visibility.observe(element);
          const pointer = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const box = element.getBoundingClientRect();
            px = (event.clientX - box.left) / box.width - 0.5;
            py = (event.clientY - box.top) / box.height - 0.5;
          };
          const lose = () => {
            lost = true;
            cancelAnimationFrame(frame);
            setReady(false);
          };
          element.addEventListener("pointermove", pointer);
          document.addEventListener("visibilitychange", sync);
          renderer.domElement.addEventListener("webglcontextlost", lose);
          control.current = { sync };
          resize();
          sync();
          setReady(true);
          cleanup = () => {
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            visibility.disconnect();
            element.removeEventListener("pointermove", pointer);
            document.removeEventListener("visibilitychange", sync);
            renderer.domElement.removeEventListener("webglcontextlost", lose);
            const geometries = new Set<InstanceType<typeof T.BufferGeometry>>(),
              materials = new Set<InstanceType<typeof T.Material>>();
            scene.traverse((object) => {
              if (object instanceof T.Mesh) {
                geometries.add(object.geometry);
                (Array.isArray(object.material)
                  ? object.material
                  : [object.material]
                ).forEach((material) => materials.add(material));
              }
            });
            geometries.forEach((geometry) => geometry.dispose());
            materials.forEach((material) => material.dispose());
            textures.forEach((texture) => texture.dispose());
            environment.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            control.current = null;
          };
        } catch {
          cleanup();
          if (!cancelled) setReady(false);
        }
      },
      { rootMargin: "100px" },
    );
    startObserver.observe(element);
    return () => {
      cancelled = true;
      startObserver.disconnect();
      cleanup();
    };
  }, [mode]);
  return (
    <div
      className={`ax-object-scene ${ready ? "is-ready" : ""}`}
      ref={host}
      aria-hidden="true"
    >
      <svg className="ax-engine-fallback" viewBox="0 0 300 300" fill="none">
        <path
          d="m60 75 90 75 90-75M150 150v95"
          stroke="currentColor"
          strokeWidth="2"
        />
        <rect
          x="25"
          y="35"
          width="70"
          height="45"
          rx="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <rect
          x="205"
          y="35"
          width="70"
          height="45"
          rx="10"
          stroke="#ff7838"
          strokeWidth="3"
        />
        <rect
          x="115"
          y="230"
          width="70"
          height="45"
          rx="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle cx="150" cy="150" r="32" stroke="#ff7838" strokeWidth="12" />
      </svg>
    </div>
  );
}
