import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MurderRoom({ onChoice }) {
  const [chosen, setChosen] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleChoice = (choice) => {
    setChosen(choice);
    setTimeout(() => {
      setIsTransitioning(true);
      setTimeout(() => onChoice(choice), 1200);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: '#080812' }}>
      {/* Dark room background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(80,40,20,0.15) 0%, rgba(8,8,18,1) 60%)',
        }}
      />

      {/* Floor stones */}
      <svg className="absolute bottom-0 left-0 right-0 opacity-20" viewBox="0 0 800 200" preserveAspectRatio="none" style={{ height: 200 }}>
        {[...Array(6)].map((_, row) =>
          [...Array(8)].map((_, col) => (
            <rect
              key={`${row}-${col}`}
              x={col * 100 + (row % 2 === 0 ? 0 : 50)}
              y={row * 35}
              width={95}
              height={32}
              fill="none"
              stroke="#2a1a0a"
              strokeWidth="1"
            />
          ))
        )}
      </svg>

      {/* Bodies illustration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <svg width="600" height="300" viewBox="0 0 600 300" className="opacity-60">
          {/* Body 1 - left */}
          <g transform="translate(120, 120) rotate(-20)">
            <ellipse cx="0" cy="0" rx="18" ry="25" fill="#2a1a0a" stroke="#1a0a00" strokeWidth="1" />
            <ellipse cx="0" cy="-30" rx="12" ry="15" fill="#2a1a0a" stroke="#1a0a00" strokeWidth="1" />
            <rect x="-25" y="-5" width="20" height="8" rx="4" fill="#2a1a0a" transform="rotate(15)" />
            <rect x="5" y="-5" width="20" height="8" rx="4" fill="#2a1a0a" transform="rotate(-10)" />
            <rect x="-12" y="20" width="10" height="30" rx="5" fill="#2a1a0a" transform="rotate(5)" />
            <rect x="2" y="22" width="10" height="28" rx="5" fill="#2a1a0a" transform="rotate(-3)" />
            {/* Blood pool */}
            <ellipse cx="5" cy="10" rx="30" ry="15" fill="rgba(120,0,0,0.4)" />
          </g>

          {/* Body 2 - right */}
          <g transform="translate(440, 160) rotate(15)">
            <ellipse cx="0" cy="0" rx="18" ry="25" fill="#2a1a0a" stroke="#1a0a00" strokeWidth="1" />
            <ellipse cx="0" cy="-30" rx="12" ry="15" fill="#2a1a0a" stroke="#1a0a00" strokeWidth="1" />
            <rect x="-25" y="-5" width="20" height="8" rx="4" fill="#2a1a0a" transform="rotate(-20)" />
            <rect x="5" y="-5" width="20" height="8" rx="4" fill="#2a1a0a" transform="rotate(5)" />
            <rect x="-12" y="20" width="10" height="30" rx="5" fill="#2a1a0a" transform="rotate(-8)" />
            <rect x="2" y="22" width="10" height="28" rx="5" fill="#2a1a0a" transform="rotate(10)" />
            {/* Blood pool */}
            <ellipse cx="-5" cy="8" rx="28" ry="18" fill="rgba(120,0,0,0.35)" />
          </g>

          {/* Dagger on floor */}
          <g transform="translate(280, 200) rotate(-30)">
            <rect x="-2" y="-25" width="4" height="50" fill="#6a6a8a" rx="1" />
            <polygon points="0,-25 -4,-5 4,-5" fill="#9a9ab0" />
            <rect x="-6" y="25" width="12" height="8" rx="2" fill="#4a3a20" />
          </g>
        </svg>
      </div>

      {/* Torch light effect top corners */}
      <div className="absolute top-0 left-0 w-32 h-32 opacity-30" style={{
        background: 'radial-gradient(circle at top left, rgba(200,120,30,0.6), transparent 70%)'
      }} />
      <div className="absolute top-0 right-0 w-32 h-32 opacity-30" style={{
        background: 'radial-gradient(circle at top right, rgba(200,120,30,0.6), transparent 70%)'
      }} />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        {/* Oracle intro */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
          className="mb-8 text-center"
        >
          <div
            className="font-serif-game italic mb-2"
            style={{ color: '#7070A0', fontSize: '0.75rem', letterSpacing: '0.3em' }}
          >
            — THE ORACLE —
          </div>
          <div
            className="font-serif-game italic"
            style={{ color: '#9a9ab8', fontSize: '1rem', lineHeight: 1.8, maxWidth: 480 }}
          >
            "You are not who they think you are. You are in Lord Aldric Vane's body. Two men lie dead on the stone floor. The court will wake within the hour. You have moments to decide."
          </div>
        </motion.div>

        {/* Scene description */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mb-10 text-center"
          style={{ maxWidth: 540 }}
        >
          <div className="font-title mb-3" style={{ fontSize: '1.3rem', color: '#EEECff', letterSpacing: '0.1em' }}>
            THE CHAMBER OF ALDRIC VANE
          </div>
          <div className="font-serif-game" style={{ color: '#9a9ab8', fontSize: '0.95rem', lineHeight: 1.9 }}>
            Two bodies. Stone cold. You don't know how they got here — but you know how this court works.
            Someone will come. Someone always does. The question is what they find when they arrive.
          </div>
        </motion.div>

        {/* Divider */}
        <div style={{ width: 1, height: 40, background: 'linear-gradient(180deg, transparent, #C0392B, transparent)', marginBottom: 32 }} />

        {/* Choices */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 1 }}
          className="flex flex-col sm:flex-row gap-6 items-center"
        >
          {/* REPORT */}
          <div className="text-center">
            <button
              className="btn-game font-title"
              style={{ fontSize: '0.9rem', letterSpacing: '0.2em', minWidth: 200 }}
              onClick={() => handleChoice('report')}
              disabled={!!chosen}
            >
              REPORT THE BODIES
            </button>
            <div className="mt-3 font-mono-game" style={{ color: '#7070A0', fontSize: '0.7rem' }}>
              10-DAY SURVIVAL COUNTDOWN BEGINS
            </div>
            <div className="mt-1 font-mono-game" style={{ color: '#C0392B', fontSize: '0.7rem' }}>
              DEATH PROBABILITY: 65%
            </div>
          </div>

          <div className="font-serif-game italic" style={{ color: '#3a3a60', fontSize: '1.2rem' }}>—or—</div>

          {/* HIDE */}
          <div className="text-center">
            <button
              className="btn-game btn-game-crimson font-title"
              style={{ fontSize: '0.9rem', letterSpacing: '0.2em', minWidth: 200 }}
              onClick={() => handleChoice('hide')}
              disabled={!!chosen}
            >
              HIDE THE BODIES
            </button>
            <div className="mt-3 font-mono-game" style={{ color: '#7070A0', fontSize: '0.7rem' }}>
              NO COUNTDOWN — DISCOVERY ENDS EVERYTHING
            </div>
            <div className="mt-1 font-mono-game" style={{ color: '#C0392B', fontSize: '0.7rem' }}>
              DEATH PROBABILITY: 25%
            </div>
          </div>
        </motion.div>

        {/* Choice response */}
        <AnimatePresence>
          {chosen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-10 text-center"
            >
              <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.9rem' }}>
                {chosen === 'report'
                  ? '"Courage, then. Or foolishness. We shall see."'
                  : '"So. We keep secrets. Aldric would have done the same."'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transition overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50"
            style={{ background: '#080812' }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}