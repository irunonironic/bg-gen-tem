import { useEffect, useRef } from 'react';
import { useBackgroundStore } from '../hooks/useBackgroundStore';

const CanvasRenderer = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { colors, colorCount } = useBackgroundStore();
  const animationFrameRef = useRef<number | null>(null);

  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);

    // Use only active colors
    const activeColors = colors.slice(0, colorCount);
    if (activeColors.length === 0) return;

    const gradient = ctx.createLinearGradient(0, 0, width, height);

    activeColors.forEach((color, i) => {
      const stop = activeColors.length === 1 ? 0 : i / (activeColors.length - 1);
      gradient.addColorStop(stop, color);
    });

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initial render
    render();

    // Resize handler with debounce via requestAnimationFrame
    const handleResize = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(render);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [colors, colorCount]); // Re-render when colors or count change

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-screen h-screen -z-10 pointer-events-none"
    />
  );
};

export default CanvasRenderer;