import { motion } from 'framer-motion';
import { ENDINGS, computeEnding } from '@/lib/gameData';
import { resetGame } from '@/lib/gameStore';

const ENDING_COLORS = {
  true_return: '#00aa44',
  condemned_hero: '#c0a020',
  disappeared: '#7070A0',
  fugitive: '#C0392B',
  ghost: '#6600aa',
};

const ENDING_EPIGRAPHS = {
  true_return: '"Some strangers find their way home by becoming more than who they were."',
  condemned_hero: '"There is a kind of honor that only exile can prove."',
  disappeared: '"Between belonging and oblivion, there is a third country. Some souls choose it."',
  fugitive: '"The road does not end. It only changes names."',
  ghost: '"To be unseen is not the same as not being there."',
};

export default function EndingScreen({ gameState, npcStates, onNewGame }) {
  const ending = computeEnding(gameState, npcStates);
  const color = ENDING_COLORS[ending.id] || '#7070A0';
  const epigraph = ENDING_EPIGRAPHS[ending.id] || '';

  const handleNewGame = () => {
    resetGame();
    onNewGame();
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center px-8" style={{ background: '#080812' }}>
      {/* Ambient color wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${color}18 0%, transparent 70%)`,
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        className="relative z-10 text-center max-w-2xl"
      >
        {/* Ending label */}
        {ending.secret && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="font-mono-game mb-4"
            style={{ fontSize: '0.65rem', color, letterSpacing: '0.4em' }}
          >
            ◈ SECRET ENDING DISCOVERED ◈
          </motion.div>
        )}

        {/* Ending title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="font-title mb-6"
          style={{
            fontSize: 'clamp(1.8rem, 5vw, 3rem)',
            letterSpacing: '0.15em',
            color,
            textShadow: `0 0 40px ${color}88`,
            lineHeight: 1.3,
          }}
        >
          {ending.title.toUpperCase()}
        </motion.div>

        {/* Decorative line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          style={{
            height: 1,
            background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
            marginBottom: 32,
          }}
        />

        {/* Ending text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 1 }}
          className="font-serif-game mb-8"
          style={{ color: '#9a9ab8', fontSize: '1rem', lineHeight: 2, textAlign: 'left' }}
        >
          {ending.text}
        </motion.div>

        {/* Epigraph */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="font-serif-game italic mb-10 text-center"
          style={{ color: '#4a4a70', fontSize: '0.85rem', lineHeight: 1.8 }}
        >
          {epigraph}
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          className="flex justify-center gap-8 mb-10"
        >
          {[
            { label: 'DEATH PROBABILITY', value: `${gameState.deathProbability}%` },
            { label: 'ORACLE QUERIES USED', value: `${3 - gameState.oracleQueriesLeft}` },
            { label: 'VERDICT', value: gameState.verdict || 'BANISHED' },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <div className="font-mono-game" style={{ fontSize: '1rem', color: '#EEECff', marginBottom: 4 }}>
                {stat.value}
              </div>
              <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#4a4a70', letterSpacing: '0.2em' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Endings list */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3.5 }}
          className="mb-8"
          style={{
            background: '#111128',
            border: '1px solid rgba(30,30,64,0.6)',
            borderRadius: 8,
            padding: '16px 20px',
          }}
        >
          <div className="font-mono-game mb-4" style={{ fontSize: '0.6rem', color: '#4a4a70', letterSpacing: '0.2em' }}>
            ALL POSSIBLE FATES
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.values(ENDINGS).map(e => {
              const isUnlocked = e.id === ending.id;
              return (
                <div
                  key={e.id}
                  className="flex items-center gap-3"
                  style={{ opacity: isUnlocked ? 1 : 0.35 }}
                >
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: isUnlocked ? ENDING_COLORS[e.id] : '#3a3a60', flexShrink: 0 }} />
                  <div className="font-title" style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: isUnlocked ? ENDING_COLORS[e.id] : '#3a3a60' }}>
                    {e.secret && !isUnlocked ? '???????????' : e.title.toUpperCase()}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* New Game */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 4 }}
          className="btn-game font-title"
          style={{ fontSize: '0.85rem', letterSpacing: '0.3em' }}
          onClick={handleNewGame}
        >
          NEW GAME
        </motion.button>
      </motion.div>
    </div>
  );
}