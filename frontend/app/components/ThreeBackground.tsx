import { useEffect, useRef } from "react";
import { useThemePreferences } from "../lib/theme.ts";

/**
 * SSR-safe interactive Three.js 3D ambient backdrop.
 * Dynamically imports `three` only inside `useEffect`, adapts dynamically to
 * `data-theme` / `data-accent` CSS custom properties, pauses on hidden tabs,
 * halts completely under `prefers-reduced-motion` or `data-ambient="off"`,
 * and disposes all WebGL geometries, materials, textures, and listeners.
 */
export function ThreeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { motion, ambient } = useThemePreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof globalThis.window === "undefined") return;

    const mediaQuery = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const shouldDisable = () => {
      const root = document.documentElement;
      return (
        mediaQuery.matches ||
        root.getAttribute("data-motion") === "reduced" ||
        root.getAttribute("data-ambient") === "off"
      );
    };

    if (shouldDisable()) return;

    let isDisposed = false;
    let rafId = 0;
    let isContextLost = false;
    let cleanupFn: (() => void) | null = null;

    const initThree = async () => {
      try {
        const THREE = await import("three");
        if (isDisposed || shouldDisable() || !canvasRef.current) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas: canvasRef.current,
            alpha: true,
            antialias: false,
            powerPreference: "low-power",
          });
        } catch {
          // Graceful fallback to CSS radial gradient when WebGL is unavailable
          return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          55,
          globalThis.innerWidth / Math.max(globalThis.innerHeight, 1),
          0.1,
          100,
        );
        camera.position.set(0, 0.5, 11);

        renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
        renderer.setSize(globalThis.innerWidth, globalThis.innerHeight, false);

        // Procedural 32x32 radial sprite texture (zero network requests)
        const spriteCanvas = document.createElement("canvas");
        spriteCanvas.width = 32;
        spriteCanvas.height = 32;
        const ctx = spriteCanvas.getContext("2d");
        if (ctx) {
          const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.45, "rgba(255,255,255,0.45)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
        }
        const particleTexture = new THREE.CanvasTexture(spriteCanvas);

        const isMobile = globalThis.innerWidth < 768;
        const particleCount = isMobile ? 220 : 550;
        const positions = new Float32Array(particleCount * 3);
        const phases = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 34;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
          positions[i * 3 + 2] = Math.random() * 20 - 16;
          phases[i] = Math.random() * Math.PI * 2;
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3),
        );

        const particleMaterial = new THREE.PointsMaterial({
          size: isMobile ? 0.22 : 0.18,
          map: particleTexture,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });

        const particles = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particles);

        const waveGeometry = new THREE.PlaneGeometry(36, 22, 32, 20);
        const waveMaterial = new THREE.MeshBasicMaterial({
          wireframe: true,
          transparent: true,
        });
        const waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
        waveMesh.rotation.x = -Math.PI * 0.34;
        waveMesh.position.set(0, -4.5, -6);
        scene.add(waveMesh);

        const syncColorsFromCss = () => {
          const root = document.documentElement;
          const styles = getComputedStyle(root);
          const primary = styles.getPropertyValue("--accent-primary").trim() ||
            "#6366F1";
          const secondary =
            styles.getPropertyValue("--accent-secondary").trim() || "#06B6D4";
          const isLight = root.getAttribute("data-theme") === "light";

          particleMaterial.color.set(secondary);
          particleMaterial.opacity = isLight ? 0.30 : 0.48;
          waveMaterial.color.set(primary);
          waveMaterial.opacity = isLight ? 0.07 : 0.11;
        };

        syncColorsFromCss();

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;
        let scrollOffset = 0;

        const handlePointerMove = (e: PointerEvent) => {
          targetX = (e.clientX / Math.max(globalThis.innerWidth, 1)) * 2 - 1;
          targetY =
            -((e.clientY / Math.max(globalThis.innerHeight, 1)) * 2 - 1);
        };

        const handleScroll = () => {
          scrollOffset = Math.min(globalThis.scrollY / 2000, 1.5);
        };

        const handleResize = () => {
          if (isDisposed) return;
          const width = globalThis.innerWidth;
          const height = Math.max(globalThis.innerHeight, 1);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
          renderer.setSize(width, height, false);
        };

        let elapsed = 0;
        let lastTime = performance.now();

        const animate = (now: number) => {
          if (isDisposed || document.hidden || isContextLost) return;
          const dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;
          elapsed += dt;

          currentX += (targetX - currentX) * 0.04;
          currentY += (targetY - currentY) * 0.04;

          camera.position.x = currentX * 0.9;
          camera.position.y = 0.5 + currentY * 0.5 - scrollOffset * 1.1;
          camera.lookAt(0, -scrollOffset * 0.6, -4);

          const posAttr = particleGeometry.getAttribute(
            "position",
          ) as InstanceType<typeof THREE.BufferAttribute>;
          for (let i = 0; i < particleCount; i++) {
            const baseY = posAttr.getY(i);
            posAttr.setY(
              i,
              baseY + Math.sin(elapsed * 0.6 + phases[i]) * 0.003,
            );
          }
          posAttr.needsUpdate = true;

          const wavePos = waveGeometry.getAttribute(
            "position",
          ) as InstanceType<typeof THREE.BufferAttribute>;
          for (let i = 0; i < wavePos.count; i++) {
            const wx = wavePos.getX(i);
            const wy = wavePos.getY(i);
            wavePos.setZ(
              i,
              Math.sin(wx * 0.35 + elapsed * 0.65) *
                Math.cos(wy * 0.35 + elapsed * 0.5) * 0.45,
            );
          }
          wavePos.needsUpdate = true;

          renderer.render(scene, camera);
          rafId = globalThis.requestAnimationFrame(animate);
        };

        const startLoop = () => {
          if (
            isDisposed || document.hidden || isContextLost || shouldDisable()
          ) {
            return;
          }
          lastTime = performance.now();
          globalThis.cancelAnimationFrame(rafId);
          rafId = globalThis.requestAnimationFrame(animate);
        };

        const handleVisibilityChange = () => {
          if (document.hidden) {
            globalThis.cancelAnimationFrame(rafId);
          } else {
            startLoop();
          }
        };

        const handleContextLost = (event: Event) => {
          event.preventDefault();
          isContextLost = true;
          globalThis.cancelAnimationFrame(rafId);
        };

        const handleContextRestored = () => {
          isContextLost = false;
          startLoop();
        };

        const observer = new MutationObserver(() => {
          if (shouldDisable()) {
            cleanupFn?.();
            return;
          }
          syncColorsFromCss();
        });

        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: [
            "data-theme",
            "data-accent",
            "data-motion",
            "data-ambient",
          ],
        });

        const handleMediaChange = () => {
          if (shouldDisable()) {
            cleanupFn?.();
          }
        };

        globalThis.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });
        globalThis.addEventListener("scroll", handleScroll, { passive: true });
        globalThis.addEventListener("resize", handleResize);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        canvas.addEventListener("webglcontextlost", handleContextLost);
        canvas.addEventListener("webglcontextrestored", handleContextRestored);
        mediaQuery.addEventListener("change", handleMediaChange);

        cleanupFn = () => {
          if (isDisposed) return;
          isDisposed = true;
          globalThis.cancelAnimationFrame(rafId);
          observer.disconnect();
          globalThis.removeEventListener("pointermove", handlePointerMove);
          globalThis.removeEventListener("scroll", handleScroll);
          globalThis.removeEventListener("resize", handleResize);
          document.removeEventListener(
            "visibilitychange",
            handleVisibilityChange,
          );
          canvas.removeEventListener("webglcontextlost", handleContextLost);
          canvas.removeEventListener(
            "webglcontextrestored",
            handleContextRestored,
          );
          mediaQuery.removeEventListener("change", handleMediaChange);

          particleGeometry.dispose();
          particleMaterial.dispose();
          particleTexture.dispose();
          waveGeometry.dispose();
          waveMaterial.dispose();
          renderer.dispose();
        };

        startLoop();
      } catch {
        // Fallback silently to CSS ambient backdrop
      }
    };

    void initThree();

    return () => {
      isDisposed = true;
      cleanupFn?.();
    };
  }, [motion, ambient]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-65 dark:opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, var(--accent-glow), transparent 70%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
      />
    </div>
  );
}
