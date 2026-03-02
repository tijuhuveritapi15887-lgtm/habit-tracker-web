import React from 'react';
import { cn } from '../../shared/utils/cn';

interface ConfettiEffectProps {
  active: boolean;
  onComplete: () => void;
}

const CONFETTI_COLORS = [
  '#667eea', '#764ba2', '#f093fb', '#f5576c', 
  '#4facfe', '#00f2fe', '#fa709a', '#fee140',
  '#22c55e', '#eab308'
];

function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function ConfettiEffect({ active, onComplete }: ConfettiEffectProps) {
  React.useEffect(() => {
    if (active) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [active, onComplete]);

  if (!active) return null;

  const confettiPieces = Array.from({ length: 100 }, (_, i) => ({
    id: i,
    left: randomBetween(0, 100),
    delay: randomBetween(0, 0.5),
    duration: randomBetween(2, 3),
    size: randomBetween(8, 16),
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    rotation: randomBetween(0, 360)
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confettiPieces.map(piece => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.left}%`,
            top: -20,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            transform: `rotate(${piece.rotation}deg)`,
            animation: `confetti ${piece.duration}s ease-out forwards`,
            animationDelay: `${piece.delay}s`
          }}
        />
      ))}
    </div>
  );
}
