import { useMemo } from 'react';

interface Shape {
  x: number;
  y: number;
  size: number;
  rotation: number;
  type: 'circle' | 'square' | 'triangle' | 'ring';
  color: string;
  delay: number;
  duration: number;
}

const colors = [
  'rgba(139, 92, 246, 0.3)',
  'rgba(59, 130, 246, 0.3)',
  'rgba(236, 72, 153, 0.3)',
  'rgba(16, 185, 129, 0.3)',
  'rgba(245, 158, 11, 0.3)',
  'rgba(99, 102, 241, 0.25)',
];

export default function FloatingShapes({ count = 15, scrollOffset = 0 }: { count?: number; scrollOffset?: number }) {
  const shapes = useMemo<Shape[]>(() => {
    const types: Shape['type'][] = ['circle', 'square', 'triangle', 'ring'];
    return Array.from({ length: count }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 60 + 20,
      rotation: Math.random() * 360,
      type: types[Math.floor(Math.random() * types.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 8,
      duration: Math.random() * 10 + 15,
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {shapes.map((shape, i) => {
        const parallaxFactor = (i % 3 + 1) * 0.15;
        const yOffset = scrollOffset * parallaxFactor;

        return (
          <div
            key={i}
            className="absolute shape-float"
            style={{
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              transform: `translateY(${yOffset}px) rotate(${shape.rotation + scrollOffset * 0.02}deg)`,
              animationDelay: `${shape.delay}s`,
              animationDuration: `${shape.duration}s`,
            }}
          >
            {shape.type === 'circle' && (
              <div
                className="rounded-full backdrop-blur-sm"
                style={{
                  width: shape.size,
                  height: shape.size,
                  background: shape.color,
                  border: `1px solid ${shape.color.replace('0.3', '0.5')}`,
                }}
              />
            )}
            {shape.type === 'square' && (
              <div
                className="rounded-lg backdrop-blur-sm"
                style={{
                  width: shape.size,
                  height: shape.size,
                  background: shape.color,
                  border: `1px solid ${shape.color.replace('0.3', '0.5')}`,
                  transform: `rotate(45deg)`,
                }}
              />
            )}
            {shape.type === 'ring' && (
              <div
                className="rounded-full"
                style={{
                  width: shape.size,
                  height: shape.size,
                  border: `2px solid ${shape.color.replace('0.3', '0.6')}`,
                }}
              />
            )}
            {shape.type === 'triangle' && (
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: `${shape.size / 2}px solid transparent`,
                  borderRight: `${shape.size / 2}px solid transparent`,
                  borderBottom: `${shape.size}px solid ${shape.color}`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
