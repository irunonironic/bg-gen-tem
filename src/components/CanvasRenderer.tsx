import { useEffect, useRef, useCallback } from "react";
import { useBackgroundStore } from "../hooks/useBackgroundStore";

interface Blob {
  x: number;
  y: number;
  radius: number;
  color: string;
  vx: number;
  vy: number;
}

const CanvasRenderer = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const blobsRef = useRef<Blob[]>([]);
  const timeRef = useRef(0);
  const mouseRef = useRef({ x: 0.5, y: 0.5 }); // 0-1 normalized

  const { 
    colors, 
    colorCount, 
    gradientType, 
    position, 
    mouseFollow 
  } = useBackgroundStore();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX / window.innerWidth;
      mouseRef.current.y = e.clientY / window.innerHeight;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const initBlobs = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const activeColors = colors.slice(0, colorCount);
    if (activeColors.length === 0) return;

    const blobCount = Math.min(activeColors.length, 6);
    blobsRef.current = activeColors.slice(0, blobCount).map((color) => {

      const targetX = mouseFollow ? mouseRef.current.x : position.x;
      const targetY = mouseFollow ? mouseRef.current.y : position.y;
      
      return {
        x: width * targetX + (Math.random() - 0.5) * width * 0.3, // ±15% spread
        y: height * targetY + (Math.random() - 0.5) * height * 0.3,
        radius: Math.random() * (width * 0.4) + width * 0.15,
        color,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      };
    });
  }, [colors, colorCount, position, mouseFollow]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    // Resize canvas
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      initBlobs(); // Re-init blobs on resize
    }

    const activeColors = colors.slice(0, colorCount);
    if (activeColors.length === 0) return;

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    canvas.style.filter = "none";

    const targetX = mouseFollow ? mouseRef.current.x : position.x;
    const targetY = mouseFollow ? mouseRef.current.y : position.y;
    const focalX = width * targetX;
    const focalY = height * targetY;


    const isMeshLike = ["mesh", "blurredMesh", "holographic"].includes(gradientType);
    const isBlurred = gradientType === "blurredMesh";
    const isHolo = gradientType === "holographic";

    if (isMeshLike) {
      if (blobsRef.current.length === 0) initBlobs();

      // Apply filters
      if (isBlurred) canvas.style.filter = "blur(80px)";
      if (isHolo) canvas.style.filter = "blur(50px) saturate(1.3)";

      ctx.globalAlpha = 0.6;
      blobsRef.current.forEach((blob) => {
        const dx = focalX - blob.x;
        const dy = focalY - blob.y;
        blob.vx += dx * 0.0008;
        blob.vy += dy * 0.0008;
        blob.vx *= 0.95; // Friction
        blob.vy *= 0.95;

        // Animate
        blob.x += blob.vx + Math.sin(timeRef.current * 0.001) * 2;
        blob.y += blob.vy + Math.cos(timeRef.current * 0.001) * 2;

        // Bounds
        blob.x = Math.max(0, Math.min(width, blob.x));
        blob.y = Math.max(0, Math.min(height, blob.y));

        // Draw blob
        const g = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
        g.addColorStop(0, blob.color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      });
      ctx.globalAlpha = 1;

      // Holographic shine
      if (isHolo) {
        ctx.globalAlpha = 0.3;
        ctx.globalCompositeOperation = "overlay";
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
    }

    else if (gradientType === "lightLeak") {
      // Base gradient
      const gBase = ctx.createLinearGradient(0, 0, width, height);
      activeColors.forEach((c, i) => {
        gBase.addColorStop(i / Math.max(activeColors.length - 1, 1), c);
      });
      ctx.fillStyle = gBase;
      ctx.fillRect(0, 0, width, height);

      const pulse = 0.3 + 0.1 * Math.sin(timeRef.current * 0.002);
      const leak = ctx.createRadialGradient(
        focalX, focalY, 0,
        focalX, focalY,
        Math.max(width, height) * 1.2
      );
      leak.addColorStop(0, `rgba(255, 220, 160, ${pulse})`);
      leak.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = leak;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    }

    else {
      switch (gradientType) {
        case "linear": {
          const g = ctx.createLinearGradient(0, 0, width, height);
          activeColors.forEach((c, i) => {
            g.addColorStop(i / Math.max(activeColors.length - 1, 1), c);
          });
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
          break;
        }

        case "radial": {
          // 🔥 RADIAL FROM FOCAL POINT
          const g = ctx.createRadialGradient(
            focalX, focalY, 0,
            focalX, focalY,
            Math.max(width, height) / 1.5
          );
          activeColors.forEach((c, i) => {
            g.addColorStop(i / Math.max(activeColors.length - 1, 1), c);
          });
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
          break;
        }

        case "noiseGradient": {
          const g = ctx.createLinearGradient(0, 0, width, height);
          activeColors.forEach((c, i) => {
            g.addColorStop(i / Math.max(activeColors.length - 1, 1), c);
          });
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);

          const imageData = ctx.getImageData(0, 0, width, height);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * 20;
            data[i] = Math.min(255, Math.max(0, data[i] + noise));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
          }
          ctx.putImageData(imageData, 0, 0);
          break;
        }

        case "conic": {
          const cx = focalX;
          const cy = focalY;
          const radius = Math.max(width, height) / 1.4;
          for (let i = 0; i < 120; i++) {
            const angle1 = (i / 120) * Math.PI * 2;
            const angle2 = ((i + 1) / 120) * Math.PI * 2;
            const color = activeColors[Math.floor((i / 120) * activeColors.length) % activeColors.length];
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, angle1, angle2);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
          }
          break;
        }

        case "diamond": {
          const g = ctx.createLinearGradient(0, height / 2, width, height / 2);
          activeColors.forEach((c, i) => {
            g.addColorStop(i / Math.max(activeColors.length - 1, 1), c);
          });
          ctx.save();
          ctx.translate(width / 2, height / 2);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = g;
          ctx.fillRect(-width, -height, width * 2, height * 2);
          ctx.restore();
          break;
        }

        default:
          console.warn("Unknown gradient:", gradientType);
      }
    }

    timeRef.current += 16;
  }, [colors, colorCount, gradientType, position, mouseFollow, initBlobs]);

  // Animation loop
  useEffect(() => {
    initBlobs();
    let lastTime = 0;

    const animate = (time: number) => {
      if (time - lastTime >= 16) {
        render();
        lastTime = time;
      }
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      requestAnimationFrame(() => {
        initBlobs();
        render();
      });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [render, initBlobs]);

 return (
  <div className="fixed inset-0 -z-10 flex items-center justify-center pointer-events-none">
    <canvas
      ref={canvasRef}
      className="block"
      style={{
        width: 'min(90vw, 90vh)',
        height: 'min(90vw, 90vh)',
        maxWidth: '1000px',
        maxHeight: '1000px',
        imageRendering: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        borderRadius: '16px',
      }}
    />
  </div>
);
};

export default CanvasRenderer;