import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

export default function TitleScreen({ onBegin }) {
  const [flameY, setFlameY] = useState(0);

  const particles = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    id: i,
    size: 1 + (((i * 17 + 7) % 3) + 1),
    color: i % 3 === 0 ? '#C0392B' : i % 3 === 1 ? '#00C8C8' : '#7070A0',
    left: `${((i * 743 + 131) % 97) + 1}%`,
    top: `${((i * 571 + 89) % 90) + 5}%`,
    duration: 3 + (i % 5),
    delay: (i % 4) * 0.75,
  })), []);

  useEffect(() => {
    let frame;
    let t = 0;
    const animate = () => {
      t += 0.04;
      setFlameY(Math.sin(t) * 3 + Math.sin(t * 2.3) * 1.5);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden" style={{ background: '#080812' }}>
      {/* Ambient particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, background: p.color, left: p.left, top: p.top, opacity: 0.4 }}
          animate={{ y: [0, -20, 0], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay }}
        />
      ))}

      {/* Top crimson line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #C0392B, transparent)' }} />

      {/* Candle assembly */}
      <div className="mb-16 flex flex-col items-center">
        {/* Flame */}
        <motion.div
          className="relative"
          style={{ transform: `translateY(${flameY}px)` }}
        >
          {/* Outer glow */}
          <div
            className="absolute rounded-full blur-xl"
            style={{
              width: 60,
              height: 80,
              background: 'radial-gradient(ellipse, rgba(255,180,50,0.3) 0%, transparent 70%)',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
          {/* Flame SVG */}
          <svg width="30" height="50" viewBox="0 0 30 50" className="candle-flicker relative z-10">
            <defs>
              <radialGradient id="flameGrad" cx="50%" cy="80%" r="60%">
                <stop offset="0%" stopColor="#fff8e0" />
                <stop offset="30%" stopColor="#ffb830" />
                <stop offset="70%" stopColor="#ff6600" />
                <stop offset="100%" stopColor="#C0392B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M15 2 C15 2, 28 15, 27 28 C26 38, 20 46, 15 48 C10 46, 4 38, 3 28 C2 15, 15 2, 15 2Z"
              fill="url(#flameGrad)"
            />
            <ellipse cx="15" cy="44" rx="5" ry="2" fill="rgba(255,180,50,0.6)" />
          </svg>
        </motion.div>

        {/* Candle body */}
        <div
          className="relative"
          style={{
            width: 20,
            height: 80,
            background: 'linear-gradient(180deg, #d4c5a0 0%, #c4b080 50%, #a89060 100%)',
            borderRadius: '2px 2px 4px 4px',
          }}
        >
          <div
            className="absolute inset-y-0 left-1 w-1 rounded"
            style={{ background: 'rgba(255,255,255,0.2)' }}
          />
          {/* Wax drips */}
          <div className="absolute -left-1 top-8" style={{ width: 6, height: 12, background: '#d4c5a0', borderRadius: '0 0 3px 3px' }} />
          <div className="absolute -right-2 top-12" style={{ width: 8, height: 16, background: '#c4b080', borderRadius: '0 0 4px 4px' }} />
        </div>

        {/* Candle holder */}
        <div
          style={{
            width: 40,
            height: 8,
            background: 'linear-gradient(180deg, #8a7a60 0%, #6a5a40 100%)',
            borderRadius: '4px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.5)',
          }}
        />
        <div
          style={{
            width: 60,
            height: 4,
            background: '#5a4a30',
            borderRadius: '2px',
            marginTop: 2,
          }}
        />
      </div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, delay: 0.3 }}
        className="text-center mb-6"
      >
        <div
          className="font-title mb-2"
          style={{
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            letterSpacing: '0.15em',
            color: '#EEECff',
            textShadow: '0 0 40px rgba(192,57,43,0.5), 0 0 80px rgba(192,57,43,0.2)',
          }}
        >
          THE STRANGER'S COURT
        </div>
        <div
          className="font-serif-game italic"
          style={{ color: '#7070A0', fontSize: '1.1rem', letterSpacing: '0.2em' }}
        >
          Every look is a confession.
        </div>
      </motion.div>

      {/* Decorative line */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="mb-12"
        style={{
          width: 200,
          height: 1,
          background: 'linear-gradient(90deg, transparent, #C0392B, transparent)',
        }}
      />

      {/* Begin button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="btn-game font-title"
        style={{ fontSize: '1rem', letterSpacing: '0.3em' }}
        onClick={onBegin}
      >
        BEGIN
      </motion.button>

      {/* Flavor text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-0 right-0 text-center font-serif-game italic"
        style={{ color: '#7070A0', fontSize: '0.75rem' }}
      >
        A psychological thriller where your eyes speak louder than words.
      </motion.div>

      {/* Bottom crimson line */}
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #C0392B, transparent)' }} />
    </div>
  );
}