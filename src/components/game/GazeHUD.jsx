import { motion } from 'framer-motion';

export default function DeathMeter({ probability }) {
  const isPulsing = probability >= 70;
  const color = probability < 40
    ? '#00aa44'
    : probability < 65
      ? '#c0a020'
      : '#C0392B';

  return (
    <div
      style={{
        background: 'rgba(8,8,18,0.92)',
        border: '1px solid rgba(30,30,64,0.8)',
        borderRadius: 6,
        padding: '8px 12px',
        minWidth: 180,
      }}
    >
      <div className="flex justify-between items-center mb-1">
        <div className="font-mono-game" style={{ fontSize: '0.6rem', color: '#7070A0', letterSpacing: '0.15em' }}>
          DEATH PROBABILITY
        </div>
        <motion.div
          className="font-mono-game"
          style={{ fontSize: '1rem', color, fontWeight: 'bold' }}
          animate={isPulsing ? { opacity: [1, 0.5, 1] } : { opacity: 1 }}
          transition={{ duration: 0.8, repeat: isPulsing ? Infinity : 0 }}
        >
          {probability}%
        </motion.div>
      </div>

      {/* Gauge */}
      <div
        style={{
          height: 8,
          background: '#111128',
          borderRadius: 4,
          border: '1px solid rgba(30,30,64,0.6)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <motion.div
          style={{
            height: '100%',
            background: `linear-gradient(90deg, #2a0000, ${color})`,
            borderRadius: 4,
          }}
          animate={{ width: `${probability}%` }}
          transition={{ duration: 1, ease: 'easeInOut' }}
        />
        {isPulsing && (
          <motion.div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, transparent, rgba(192,57,43,0.3))`,
              borderRadius: 4,
            }}
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}
      </div>

      {/* Threshold markers */}
      <div className="relative mt-0.5" style={{ height: 6 }}>
        <div className="absolute" style={{ left: '40%', fontSize: '0.5rem', color: '#3a3a60' }}>▲</div>
        <div className="absolute" style={{ left: '65%', fontSize: '0.5rem', color: '#4a2020' }}>▲</div>
      </div>
    </div>
  );
}