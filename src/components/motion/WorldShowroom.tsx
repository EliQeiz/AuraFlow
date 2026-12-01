import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { motionDesigns } from "../../data/motionDesigns";

/** Progressive enhancement: the semantic, linked gallery remains the fallback. */
export default function WorldShowroom({
  progress,
  onReady,
  items = motionDesigns,
  aspect = 1.6,
}: {
  progress: RefObject<number>;
  onReady: (ready: boolean) => void;
  items?: { poster: string; film?: string; signals?: number[][] }[];
  aspect?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false,
      started = false;
    let destroy = () => {};
    const element = host.current;
    if (
      !element ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    const loader = new IntersectionObserver(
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
            antialias: true,
            alpha: true,
            powerPreference: "low-power",
          });
          renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
          renderer.setClearColor(0, 0);
          renderer.outputColorSpace = T.SRGBColorSpace;
          renderer.toneMapping = T.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1;
          element.appendChild(renderer.domElement);
          destroy = () => {
            renderer.dispose();
            renderer.domElement.remove();
          };
          const scene = new T.Scene(),
            camera = new T.PerspectiveCamera(41, 1, 0.1, 80);
          camera.position.set(0, 0.15, 10.6);
          const room = new RoomEnvironment(),
            pmrem = new T.PMREMGenerator(renderer),
            env = pmrem.fromScene(room, 0.04);
          scene.environment = env.texture;
          room.dispose();
          pmrem.dispose();
          const light = new T.DirectionalLight(0xffffff, 4);
          light.position.set(-3, 5, 5);
          scene.add(light);
          const rim = new T.DirectionalLight(0x7ea5ff, 3);
          rim.position.set(5, -3, 0);
          scene.add(rim);
          const frameGeometry = new RoundedBoxGeometry(
            7.65,
            7.45 / aspect + 0.224,
            0.2,
            3,
            0.08,
          );
          const surfaceGeometry = new T.PlaneGeometry(7.45, 7.45 / aspect);
          const frameMaterial = new T.MeshPhysicalMaterial({
            color: 0x9aacc6,
            metalness: 0.9,
            roughness: 0.2,
            clearcoat: 1,
          });
          const groups: InstanceType<typeof T.Group>[] = [];
          const surfaces: InstanceType<typeof T.MeshBasicMaterial>[] = [];
          const textures: InstanceType<typeof T.Texture>[] = [];
          const videos: HTMLVideoElement[] = [];
          const videoMaps: (InstanceType<typeof T.VideoTexture> | undefined)[] =
            [];
          const textureLoader = new T.TextureLoader();
          const signalGeometry = new T.SphereGeometry(0.033, 10, 8);
          const signalMaterial = new T.MeshBasicMaterial({ color: 0x7ee4ff });
          const signals: {
            curve: InstanceType<typeof T.CatmullRomCurve3>;
            particles: InstanceType<typeof T.Mesh>[];
          }[] = [];
          for (let i = 0; i < items.length; i++) {
            const group = new T.Group();
            const frame = new T.Mesh(frameGeometry, frameMaterial);
            group.add(frame);
            const texture = textureLoader.load(items[i].poster);
            texture.colorSpace = T.SRGBColorSpace;
            texture.anisotropy = Math.min(
              renderer.capabilities.getMaxAnisotropy(),
              4,
            );
            textures.push(texture);
            const material = new T.MeshBasicMaterial({
              map: texture,
              toneMapped: false,
            });
            surfaces.push(material);
            const surface = new T.Mesh(surfaceGeometry, material);
            surface.position.z = 0.112;
            group.add(surface);
            if (items[i].signals) {
              const curve = new T.CatmullRomCurve3(
                items[i].signals!.map(
                  ([x, y]) =>
                    new T.Vector3(
                      (x - 0.5) * 7.45,
                      ((0.5 - y) * 7.45) / aspect,
                      0.15,
                    ),
                ),
              );
              const particles = Array.from({ length: 3 }, () => {
                const dot = new T.Mesh(signalGeometry, signalMaterial);
                group.add(dot);
                return dot;
              });
              signals.push({ curve, particles });
            }
            scene.add(group);
            groups.push(group);
            const video = document.createElement("video");
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.preload = "none";
            videos.push(video);
          }
          let frame = 0,
            visible = true,
            lost = false,
            current = progress.current * 2,
            lastVideo = -1,
            lastTime = performance.now(),
            time = 0;
          const activeVideo = () => {
            const next = Math.round(progress.current * 2);
            if (!visible || document.hidden || lost) {
              videos.forEach((video) => video.pause());
              lastVideo = -1;
              return;
            }
            if (next === lastVideo) return;
            lastVideo = next;
            videos.forEach((video, i) => {
              if (i !== next) {
                video.pause();
                return;
              }
              if (!items[i].film) return;
              if (!video.src) video.src = items[i].film!;
              video
                .play()
                .then(() => {
                  if (
                    cancelled ||
                    document.hidden ||
                    !visible ||
                    Math.round(progress.current * 2) !== i
                  ) {
                    video.pause();
                    return;
                  }
                  if (!videoMaps[i]) {
                    const map = new T.VideoTexture(video);
                    map.colorSpace = T.SRGBColorSpace;
                    videoMaps[i] = map;
                    surfaces[i].map = map;
                    surfaces[i].needsUpdate = true;
                  }
                })
                .catch(() => {
                  /* The static poster remains visible. */
                });
            });
          };
          const render = (now: number) => {
            frame = 0;
            if (cancelled || !visible || document.hidden || lost) return;
            const delta = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
            lastTime = now;
            time += delta;
            current +=
              (progress.current * 2 - current) * Math.min(delta * 8, 1);
            groups.forEach((group, i) => {
              const distance = i - current;
              group.position.set(
                distance * 7.4,
                Math.sin(time * 0.6 + i) * 0.06,
                -Math.abs(distance) * 3.5,
              );
              group.rotation.set(
                -0.025 + Math.sin(time * 0.25) * 0.012,
                -distance * 0.48,
                -0.025 + distance * 0.07,
              );
              group.scale.setScalar(
                1 - Math.min(Math.abs(distance) * 0.08, 0.15),
              );
            });
            camera.position.x = Math.sin(current * Math.PI) * 0.2;
            camera.lookAt(0, 0, 0);
            signals.forEach((signal) =>
              signal.particles.forEach((particle, i) =>
                particle.position.copy(
                  signal.curve.getPoint((time * 0.16 + i / 3) % 1),
                ),
              ),
            );
            activeVideo();
            renderer.render(scene, camera);
            frame = requestAnimationFrame(render);
          };
          const sync = () => {
            cancelAnimationFrame(frame);
            activeVideo();
            lastTime = performance.now();
            if (visible && !document.hidden && !lost)
              frame = requestAnimationFrame(render);
          };
          const resize = () => {
            const box = element.getBoundingClientRect();
            if (!box.width || !box.height) return;
            renderer.setSize(box.width, box.height);
            camera.aspect = box.width / box.height;
            camera.updateProjectionMatrix();
          };
          const observer = new ResizeObserver(resize);
          observer.observe(element);
          const viewport = new IntersectionObserver(([item]) => {
            visible = item.isIntersecting;
            sync();
          });
          viewport.observe(element);
          const lose = () => {
            lost = true;
            cancelAnimationFrame(frame);
            videos.forEach((video) => video.pause());
            onReady(false);
          };
          renderer.domElement.addEventListener("webglcontextlost", lose);
          document.addEventListener("visibilitychange", sync);
          resize();
          sync();
          onReady(true);
          destroy = () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            viewport.disconnect();
            document.removeEventListener("visibilitychange", sync);
            renderer.domElement.removeEventListener("webglcontextlost", lose);
            videos.forEach((video) => {
              video.pause();
              video.removeAttribute("src");
              video.load();
            });
            videoMaps.forEach((map) => map?.dispose());
            textures.forEach((texture) => texture.dispose());
            surfaces.forEach((material) => material.dispose());
            frameGeometry.dispose();
            surfaceGeometry.dispose();
            frameMaterial.dispose();
            signalGeometry.dispose();
            signalMaterial.dispose();
            env.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            onReady(false);
          };
        } catch {
          destroy();
          if (!cancelled) onReady(false);
        }
      },
      { rootMargin: "150px" },
    );
    loader.observe(element);
    return () => {
      cancelled = true;
      loader.disconnect();
      destroy();
    };
  }, [progress, onReady, items, aspect]);
  return <div className="ax-showroom-layer" ref={host} aria-hidden="true" />;
}
