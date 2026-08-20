import { motion, AnimatePresence } from 'framer-motion';

export default function OracleBar({ message }) {
  return (
    <div
      style={{
        background: 'rgba(8,8,18,0.95)',
        borderTop: '1px solid rgba(102,0,170,0.3)',
        padding: '8px 20px',
        minHeight: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div className="font-mono-game flex-shrink-0" style={{ fontSize: '0.6rem', color: '#6600aa', letterSpacing: '0.2em' }}>
        ◈ ORACLE
      </div>
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.5 }}
            className="font-serif-game italic"
            style={{ color: '#EEECff', fontSize: '0.85rem' }}
          >
            "{message}"
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}