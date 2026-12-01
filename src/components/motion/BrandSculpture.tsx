import { useEffect, useRef, useState } from "react";

/** A closed, twisted ribbon with physical materials. All geometry is original. */
export default function BrandSculpture({ moving }: { moving: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const enabled = useRef(moving);
  const controller = useRef<{ sync: () => void } | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    enabled.current = moving;
    controller.current?.sync();
  }, [moving]);
  useEffect(() => {
    let disposed = false;
    let teardown = () => {};
    async function start() {
      const element = host.current;
      if (
        !element ||
        (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData
      )
        return;
      const [T, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;
      const renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setClearColor(0, 0);
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.85;
      renderer.outputColorSpace = T.SRGBColorSpace;
      element.appendChild(renderer.domElement);
      teardown = () => {
        renderer.dispose();
        renderer.domElement.remove();
      };
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(37, 1, 0.1, 100);
      camera.position.set(0, 0.15, 13.2);
      const room = new RoomEnvironment();
      const generator = new T.PMREMGenerator(renderer);
      const environment = generator.fromScene(room, 0.025);
      scene.environment = environment.texture;
      scene.environmentIntensity = 1.3;
      room.dispose();
      generator.dispose();
      const key = new T.DirectionalLight(0xffffff, 3);
      key.position.set(-3, 5, 5);
      scene.add(key);
      const blueLight = new T.DirectionalLight(0x5b8eff, 5);
      blueLight.position.set(4, -1, -4);
      scene.add(blueLight);
      const warm = new T.DirectionalLight(0xff9a59, 2);
      warm.position.set(-4, -3, 2);
      scene.add(warm);
      const chrome = new T.MeshPhysicalMaterial({
        color: 0xdde4ed,
        metalness: 1,
        roughness: 0.13,
        clearcoat: 1,
      });
      const cobalt = new T.MeshPhysicalMaterial({
        color: 0x063de8,
        metalness: 0.72,
        roughness: 0.2,
        clearcoat: 1,
      });
      const orange = new T.MeshPhysicalMaterial({
        color: 0xff5c16,
        metalness: 0.15,
        roughness: 0.23,
        clearcoat: 1,
      });
      const flowTime = { value: 0 };
      for (const material of [chrome, cobalt, orange]) {
        material.onBeforeCompile = (shader) => {
          shader.uniforms.uRibbonTime = flowTime;
          shader.vertexShader =
            `uniform float uRibbonTime;\n${shader.vertexShader}`
              .replace(
                "#include <beginnormal_vertex>",
                `#include <beginnormal_vertex>
              float fy = .066 * cos(position.x * 1.2 + uRibbonTime * .65);
              float fz = .126 * cos(position.y * 1.4 - uRibbonTime * .5);
              objectNormal = normalize(vec3(objectNormal.x - fy * objectNormal.y + fy * fz * objectNormal.z, objectNormal.y - fz * objectNormal.z, objectNormal.z));`,
              )
              .replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
              transformed.y += .055 * sin(position.x * 1.2 + uRibbonTime * .65);
              transformed.z += .09 * sin(position.y * 1.4 - uRibbonTime * .5);`,
              );
        };
        material.customProgramCacheKey = () => "auraflow-ribbon-v1";
      }
      const points = Array.from({ length: 160 }, (_, i) => {
        const t = (i / 160) * Math.PI * 2;
        return new T.Vector3(
          2.65 * Math.sin(t),
          1.55 * Math.sin(2 * t),
          0.9 * Math.cos(t),
        );
      });
      const curve = new T.CatmullRomCurve3(points, true, "centripetal");
      const segments = 280,
        sides = 24;
      const frames = curve.computeFrenetFrames(segments, true);
      const positions: number[] = [],
        uv: number[] = [],
        indices: number[] = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const centre = curve.getPointAt(t);
        const twist = Math.sin(t * Math.PI * 4) * 0.55 + t * Math.PI * 2;
        const normal = frames.normals[i]
          .clone()
          .applyAxisAngle(frames.tangents[i], twist);
        const binormal = new T.Vector3().crossVectors(
          frames.tangents[i],
          normal,
        );
        for (let j = 0; j <= sides; j++) {
          const angle = (j / sides) * Math.PI * 2;
          // A broad, gently rounded tape rather than a circular tube.
          const n =
            Math.sign(Math.cos(angle)) *
            Math.pow(Math.abs(Math.cos(angle)), 0.48) *
            0.55;
          const b =
            Math.sign(Math.sin(angle)) *
            Math.pow(Math.abs(Math.sin(angle)), 0.48) *
            0.12;
          const position = centre
            .clone()
            .addScaledVector(normal, n)
            .addScaledVector(binormal, b);
          positions.push(position.x, position.y, position.z);
          uv.push(t, j / sides);
        }
      }
      const geometry = new T.BufferGeometry();
      for (let i = 0; i < segments; i++)
        for (let j = 0; j < sides; j++) {
          const a = i * (sides + 1) + j,
            b = a + sides + 1;
          const start = indices.length;
          indices.push(a, a + 1, b, b, a + 1, b + 1);
          const accent = i > segments * 0.5 && i < segments * 0.68;
          geometry.addGroup(start, 6, accent ? 2 : j < sides / 2 ? 0 : 1);
        }
      // Merge adjacent material groups to avoid one draw call per quad.
      const merged: { start: number; count: number; materialIndex: number }[] =
        [];
      geometry.groups.forEach((group) => {
        const last = merged[merged.length - 1];
        if (
          last &&
          last.materialIndex === group.materialIndex &&
          last.start + last.count === group.start
        )
          last.count += group.count;
        else
          merged.push({
            start: group.start,
            count: group.count,
            materialIndex: group.materialIndex ?? 0,
          });
      });
      geometry.clearGroups();
      // Regroup triangles by material; the surface does not rely on draw order.
      const grouped: number[] = [];
      for (let material = 0; material < 3; material++) {
        const start = grouped.length;
        merged
          .filter((group) => group.materialIndex === material)
          .forEach((group) =>
            grouped.push(
              ...indices.slice(group.start, group.start + group.count),
            ),
          );
        geometry.addGroup(start, grouped.length - start, material);
      }
      geometry.setAttribute(
        "position",
        new T.Float32BufferAttribute(positions, 3),
      );
      geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geometry.setIndex(grouped);
      geometry.computeVertexNormals();
      const sculpture = new T.Mesh(geometry, [chrome, cobalt, orange]);
      sculpture.rotation.set(0.2, -0.42, -0.46);
      scene.add(sculpture);
      let frame = 0,
        visible = true,
        lost = false,
        time = 0,
        previous = performance.now(),
        pointerX = 0,
        pointerY = 0,
        scroll = 0;
      const render = () => {
        if (!lost) renderer.render(scene, camera);
      };
      function tick(now: number) {
        frame = 0;
        if (disposed || !enabled.current || !visible || document.hidden || lost)
          return;
        time += Math.max(0, Math.min((now - previous) / 1000, 0.04));
        previous = now;
        flowTime.value = time;
        const entrance = 1 - Math.pow(1 - Math.min(time / 2.4, 1), 3);
        camera.position.z = 15.3 - entrance * 2.1;
        key.position.x = -3 + Math.sin(time * 0.35) * 1.3;
        sculpture.rotation.y +=
          (-0.42 +
            Math.sin(time * 0.35) * 0.4 +
            pointerX * 0.45 +
            scroll * 0.55 -
            (1 - entrance) * 0.7 -
            sculpture.rotation.y) *
          0.045;
        sculpture.rotation.x +=
          (0.2 +
            Math.sin(time * 0.42) * 0.15 +
            pointerY * 0.22 -
            sculpture.rotation.x) *
          0.045;
        sculpture.rotation.z =
          -0.46 + Math.sin(time * 0.25) * 0.12 + scroll * 0.2;
        sculpture.position.y = Math.sin(time * 0.7) * 0.12;
        render();
        frame = requestAnimationFrame(tick);
      }
      function sync() {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = performance.now();
        if (enabled.current && visible && !document.hidden && !lost)
          frame = requestAnimationFrame(tick);
        else render();
      }
      function resize() {
        if (!element) return;
        const { width, height } = element.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        render();
      }
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(element);
      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      intersection.observe(element);
      const point = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !enabled.current) return;
        const box = element.getBoundingClientRect();
        pointerX = (event.clientX - box.left) / box.width - 0.5;
        pointerY = (event.clientY - box.top) / box.height - 0.5;
      };
      const reset = () => {
        pointerX = 0;
        pointerY = 0;
      };
      const onScroll = () => {
        scroll = Math.min(scrollY / innerHeight, 1);
      };
      const lose = () => {
        lost = true;
        setReady(false);
        cancelAnimationFrame(frame);
      };
      const restore = () => {
        lost = false;
        setReady(true);
        resize();
        sync();
      };
      renderer.domElement.addEventListener("webglcontextlost", lose);
      renderer.domElement.addEventListener("webglcontextrestored", restore);
      element.addEventListener("pointermove", point);
      element.addEventListener("pointerleave", reset);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", sync);
      controller.current = { sync };
      resize();
      sync();
      setReady(true);
      teardown = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        intersection.disconnect();
        element.removeEventListener("pointermove", point);
        element.removeEventListener("pointerleave", reset);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", sync);
        renderer.domElement.removeEventListener("webglcontextlost", lose);
        renderer.domElement.removeEventListener(
          "webglcontextrestored",
          restore,
        );
        geometry.dispose();
        chrome.dispose();
        cobalt.dispose();
        orange.dispose();
        environment.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        controller.current = null;
      };
    }
    start().catch(() => {
      teardown();
      if (!disposed) setReady(false);
    });
    return () => {
      disposed = true;
      teardown();
    };
  }, []);
  return (
    <div
      ref={host}
      className={`ax-sculpture ${ready ? "is-ready" : ""}`}
      aria-hidden="true"
    >
      <svg className="ax-sculpture-fallback" viewBox="0 0 600 500">
        <path
          d="M285 250C120 40 20 180 85 320S310 380 340 250 510 100 540 230 400 430 285 250Z"
          fill="none"
          stroke="#084cff"
          strokeWidth="65"
        />
        <path
          d="M340 250C380 70 510 100 540 230"
          fill="none"
          stroke="#ff7838"
          strokeWidth="65"
        />
      </svg>
    </div>
  );
}
