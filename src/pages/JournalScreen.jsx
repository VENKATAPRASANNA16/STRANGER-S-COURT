import { motion } from 'framer-motion';
import { loadEvidence } from '@/lib/gameStore';

const NPC_COLORS = {
  'Lord Maren': '#C0392B',
  'Seraphine Voss': '#9040c0',
  'Queen Isolde': '#8080c0',
  'King Aldrath IV': '#c0a020',
  'Tam': '#00aa44',
  'Father Peyne': '#c8b898',
};

export default function JournalScreen({ onClose, evidence }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex flex-col"
      style={{ background: 'rgba(6,6,16,0.98)' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-8 py-5 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(30,30,64,0.6)' }}
      >
        <div>
          <div className="font-title" style={{ fontSize: '1.4rem', letterSpacing: '0.2em', color: '#EEECff' }}>
            EVIDENCE JOURNAL
          </div>
          <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.8rem', marginTop: 4 }}>
            Clues gathered within the Court of Aldrath IV
          </div>
        </div>
        <button
          onClick={onClose}
          className="font-mono-game"
          style={{ color: '#7070A0', fontSize: '0.75rem', background: 'none', border: '1px solid rgba(30,30,64,0.6)', borderRadius: 4, padding: '6px 14px', cursor: 'pointer', letterSpacing: '0.15em' }}
        >
          [J] CLOSE
        </button>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #C0392B, transparent)', margin: '0 8px' }} />

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {evidence.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="font-serif-game italic text-center" style={{ color: '#4a4a70', fontSize: '1rem', lineHeight: 2 }}>
              The pages are bare.<br />
              Speak to the court. Discover what they know.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {evidence.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                style={{
                  background: '#111128',
                  border: '1px solid rgba(30,30,64,0.8)',
                  borderRadius: 8,
                  padding: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Accent corner */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: 4,
                    height: '100%',
                    background: NPC_COLORS[card.connectedTo] || '#C0392B',
                    opacity: 0.6,
                  }}
                />

                {/* Number */}
                <div className="font-mono-game mb-3" style={{ fontSize: '0.6rem', color: '#3a3a60', letterSpacing: '0.2em' }}>
                  EXHIBIT {String(i + 1).padStart(2, '0')}
                </div>

                {/* Title */}
                <div className="font-title mb-3" style={{ fontSize: '0.95rem', color: '#EEECff', letterSpacing: '0.08em', lineHeight: 1.4 }}>
                  {card.title.toUpperCase()}
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: 'rgba(30,30,64,0.8)', marginBottom: 12 }} />

                {/* Description */}
                <div className="font-serif-game" style={{ color: '#9a9ab8', fontSize: '0.85rem', lineHeight: 1.8, marginBottom: 16 }}>
                  {card.description}
                </div>

                {/* Connected to */}
                <div className="flex items-center gap-2">
                  <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#4a4a70', letterSpacing: '0.15em' }}>CONNECTED TO:</div>
                  <div
                    className="font-mono-game"
                    style={{
                      fontSize: '0.6rem',
                      color: NPC_COLORS[card.connectedTo] || '#C0392B',
                      letterSpacing: '0.1em',
                    }}
                  >
                    {card.connectedTo.toUpperCase()}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="px-8 py-4 flex-shrink-0 text-center font-mono-game"
        style={{ borderTop: '1px solid rgba(30,30,64,0.4)', fontSize: '0.6rem', color: '#3a3a60', letterSpacing: '0.2em' }}
      >
        {evidence.length} PIECES OF EVIDENCE COLLECTED · PRESS J TO CLOSE
      </div>
    </motion.div>
  );
}