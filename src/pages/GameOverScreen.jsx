import { motion } from 'framer-motion';

export default function GameOverScreen({ onNewGame, deathProbability }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center" style={{ background: '#030308' }}>
      {/* Blood-red radial wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(192,10,10,0.22) 0%, transparent 65%)',
        }}
      />

      {/* Flickering scanlines */}
      <div className="scanlines absolute inset-0 pointer-events-none" />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.92) 100%)' }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="relative z-10 flex flex-col items-center text-center px-8"
        style={{ maxWidth: 600 }}
      >
        {/* Skull symbol */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
          style={{ marginBottom: 24 }}
        >
          <svg width="80" height="80" viewBox="0 0 80 80">
            <defs>
              <radialGradient id="skullGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(192,57,43,0.3)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>
            <ellipse cx="40" cy="40" rx="38" ry="38" fill="url(#skullGlow)" />
            {/* Skull outline */}
            <ellipse cx="40" cy="34" rx="24" ry="26" fill="none" stroke="rgba(192,57,43,0.7)" strokeWidth="1.5" />
            {/* Eyes */}
            <ellipse cx="30" cy="32" rx="6" ry="7" fill="rgba(192,57,43,0.8)" />
            <ellipse cx="50" cy="32" rx="6" ry="7" fill="rgba(192,57,43,0.8)" />
            {/* Nose */}
            <path d="M 37 42 L 40 46 L 43 42" fill="none" stroke="rgba(192,57,43,0.5)" strokeWidth="1.5" />
            {/* Jaw */}
            <rect x="24" y="54" width="32" height="12" rx="4" fill="none" stroke="rgba(192,57,43,0.5)" strokeWidth="1.5" />
            <line x1="32" y1="54" x2="32" y2="66" stroke="rgba(192,57,43,0.3)" strokeWidth="1" />
            <line x1="40" y1="54" x2="40" y2="66" stroke="rgba(192,57,43,0.3)" strokeWidth="1" />
            <line x1="48" y1="54" x2="48" y2="66" stroke="rgba(192,57,43,0.3)" strokeWidth="1" />
          </svg>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="font-title"
          style={{
            fontSize: 'clamp(2.2rem, 7vw, 4.5rem)',
            letterSpacing: '0.2em',
            color: '#C0392B',
            textShadow: '0 0 60px rgba(192,57,43,0.9), 0 0 120px rgba(192,57,43,0.4)',
            marginBottom: 12,
            lineHeight: 1.1,
          }}
        >
          YOU HAVE FALLEN
        </motion.div>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="font-serif-game italic"
          style={{ color: '#7070A0', fontSize: '1.05rem', marginBottom: 32, lineHeight: 1.7 }}
        >
          The court saw through you.<br />
          Your gaze betrayed what words could not conceal.
        </motion.div>

        {/* DP stat */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          style={{
            background: 'rgba(192,57,43,0.08)',
            border: '1px solid rgba(192,57,43,0.3)',
            borderRadius: 8,
            padding: '16px 32px',
            marginBottom: 40,
          }}
        >
          <div className="font-mono-game" style={{ fontSize: '2rem', color: '#C0392B', letterSpacing: '0.2em', fontWeight: 'bold' }}>
            {deathProbability}%
          </div>
          <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#7070A0', letterSpacing: '0.25em', marginTop: 4 }}>
            DEATH PROBABILITY — MAXIMUM
          </div>
        </motion.div>

        {/* Oracle last words */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="font-serif-game italic"
          style={{
            color: '#4a2a70',
            fontSize: '0.85rem',
            borderLeft: '2px solid rgba(102,0,170,0.4)',
            paddingLeft: 16,
            marginBottom: 48,
            textAlign: 'left',
            lineHeight: 1.8,
          }}
        >
          "Every look is a confession. Yours spoke your guilt before you could deny it."<br />
          <span style={{ color: '#3a1a50', fontSize: '0.7rem', letterSpacing: '0.1em' }}>— THE ORACLE</span>
        </motion.div>

        {/* Try Again */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="btn-game-crimson btn-game font-title"
          style={{ fontSize: '0.9rem', letterSpacing: '0.3em' }}
          onClick={onNewGame}
        >
          TRY AGAIN
        </motion.button>
      </motion.div>
    </div>
  );
}