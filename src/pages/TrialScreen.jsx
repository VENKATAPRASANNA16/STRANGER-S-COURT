import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NPC_DATA, NPC_IDS, computeNPCMood } from '@/lib/gameData';
import { saveGameState } from '@/lib/gameStore';

const TRIAL_NPCS = [NPC_IDS.KING, NPC_IDS.SERAPHINE, NPC_IDS.QUEEN, NPC_IDS.MAREN, NPC_IDS.PRIEST, NPC_IDS.TAM];

function getTestimony(npcId, trust, suspicion, evidence) {
  const mood = computeNPCMood(trust, suspicion);
  const hasEvidence = (evidenceId) => evidence.some(e => e.id === evidenceId);

  const testimonies = {
    [NPC_IDS.KING]: {
      for: 'Lord Vane stood before me without flinching. In my years, I have learned to read men. What I see in those eyes — it is not guilt. It is something stranger, and perhaps more honest.',
      against: 'Lord Vane was erratic. Inconsistent. A man who cannot hold my gaze cannot hold my trust. I recommend the court weigh this heavily.',
      neutral: 'The evidence is... inconclusive. Lord Vane performed his duties adequately. I reserve judgment.',
    },
    [NPC_IDS.SERAPHINE]: {
      for: 'I have spent my life reading people for the crown. Lord Vane passed every test I set — including ones he did not know were tests. He is not who he was. He is, perhaps, who we needed him to become.',
      against: 'He failed to recognize the name Dorvath. He could not look me in the eye when I named the east door. A spy who has turned, perhaps. Or something more unsettling.',
      neutral: 'My assessment remains classified. But I will say: I found him... unexpected.',
    },
    [NPC_IDS.QUEEN]: {
      for: 'He looked at me. Not through me. Not past me. For the first time in years, someone in this court actually saw me. Whatever he is now — I trust that.',
      against: 'Something is wrong with Lord Vane. He does not look at me the way he used to. The familiar contempt is gone, replaced by something I cannot name. This court should be afraid of what it cannot name.',
      neutral: 'I have no evidence to offer. Only a feeling. And feelings are not admissible in this court.',
    },
    [NPC_IDS.MAREN]: {
      for: 'I hate to say this. Lord Vane stood his ground against me in a way I have not seen from him in years. Whatever changed — it made him more of a man than I remembered. Innocent.',
      against: 'He couldn\'t look me in the eye. The real Aldric Vane never broke contact. Something is wrong with him. Something is very wrong.',
      neutral: 'I have nothing to say about Lord Vane that would not implicate myself.',
    },
    [NPC_IDS.PRIEST]: {
      for: 'During the rite, his eyes sought the altar. His heart, whatever else may be said of it, sought the divine. I speak in his favor.',
      against: 'His eyes sought the door during the rite. In my years as confessor, only the guilty flee the sight of God. I cannot speak for him.',
      neutral: 'The divine is silent on this matter. As am I.',
    },
    [NPC_IDS.TAM]: {
      for: 'He saw me. When no one else did. That\'s all. That\'s enough.',
      against: '... (The boy says nothing. He stares at the floor.)',
      neutral: '... (The boy says nothing.)',
    },
  };

  const texts = testimonies[npcId] || { for: '...', against: '...', neutral: '...' };
  if (mood === 'calm' && trust > 60) return { verdict: 'for', text: texts.for };
  if (mood === 'hostile' || suspicion > 60) return { verdict: 'against', text: texts.against };
  return { verdict: 'neutral', text: texts.neutral };
}

export default function TrialScreen({ npcStates, gameState, evidence, onVerdict, onGameStateChange }) {
  const [currentTestimonyIndex, setCurrentTestimonyIndex] = useState(-1);
  const [testimonies, setTestimonies] = useState([]);
  const [verdictValue, setVerdictValue] = useState(null);
  const [verdictBarWidth, setVerdictBarWidth] = useState(0);
  const [phase, setPhase] = useState('intro'); // intro | testimony | verdict

  useEffect(() => {
    const t = setTimeout(() => setPhase('testimony'), 3000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== 'testimony') return;

    // Build testimonies list
    const built = TRIAL_NPCS.map(npcId => {
      const state = npcStates[npcId];
      const t = getTestimony(npcId, state.trust, state.suspicion, evidence);
      return { npcId, ...t };
    });
    setTestimonies(built);

    // Play testimonies sequentially
    let i = 0;
    let timers = [];

    const playNext = () => {
      if (i >= built.length) {
        const forCount = built.filter(t => t.verdict === 'for').length;
        const againstCount = built.filter(t => t.verdict === 'against').length;
        const trustPercent = Math.round((forCount / built.length) * 100);
        setVerdictBarWidth(trustPercent);

        let finalVerdict;
        if (forCount >= 4) finalVerdict = 'NOT_GUILTY';
        else if (againstCount >= 4) finalVerdict = 'GUILTY';
        else finalVerdict = 'BANISHED';

        const t = setTimeout(() => {
          setVerdictValue(finalVerdict);
          setPhase('verdict');
          const newGS = { ...gameState, verdict: finalVerdict };
          onGameStateChange(newGS);
          saveGameState(newGS);
        }, 2000);
        timers.push(t);
        return;
      }
      setCurrentTestimonyIndex(i);
      i++;
      const t = setTimeout(playNext, 5500);
      timers.push(t);
    };

    playNext();
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  const currentTestimony = testimonies[currentTestimonyIndex];

  const verdictColors = {
    NOT_GUILTY: '#00aa44',
    GUILTY: '#C0392B',
    BANISHED: '#7070A0',
  };
  const verdictText = {
    NOT_GUILTY: 'NOT GUILTY',
    GUILTY: 'GUILTY',
    BANISHED: 'BANISHED',
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col" style={{ background: '#080812' }}>
      {/* Throne room background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 50% 0%, rgba(180,140,30,0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 20% 50%, rgba(200,120,30,0.06) 0%, transparent 40%),
            radial-gradient(ellipse at 80% 50%, rgba(200,120,30,0.06) 0%, transparent 40%),
            radial-gradient(ellipse at 50% 100%, rgba(80,0,40,0.15) 0%, transparent 50%)
          `,
        }}
      />

      {/* Intro */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center z-30"
          >
            <div className="font-title text-center" style={{ fontSize: '2rem', letterSpacing: '0.3em', color: '#EEECff', textShadow: '0 0 40px rgba(192,57,43,0.5)' }}>
              THE TRIAL BEGINS
            </div>
            <div className="font-serif-game italic mt-4" style={{ color: '#7070A0', fontSize: '1rem' }}>
              The court will hear the testimony of all who bear witness.
            </div>
            <div style={{ width: 100, height: 1, background: 'linear-gradient(90deg, transparent, #C0392B, transparent)', margin: '24px auto' }} />
            <div className="font-mono-game" style={{ fontSize: '0.7rem', color: '#4a4a70', letterSpacing: '0.2em' }}>
              ACT III · DAWN APPROACHES
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Testimony phase */}
      {phase === 'testimony' && (
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          {/* King on throne (top) */}
          <div className="mb-8 text-center">
            <div className="font-title" style={{ fontSize: '0.8rem', letterSpacing: '0.2em', color: '#c0a020' }}>
              KING ALDRATH IV
            </div>
            <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.7rem' }}>
              presides
            </div>
          </div>

          {/* Verdict bar */}
          <div className="w-full mb-8" style={{ maxWidth: 600 }}>
            <div className="flex justify-between mb-2">
              <span className="font-mono-game" style={{ fontSize: '0.6rem', color: '#C0392B', letterSpacing: '0.15em' }}>GUILTY</span>
              <span className="font-mono-game" style={{ fontSize: '0.6rem', color: '#7070A0', letterSpacing: '0.15em' }}>VERDICT</span>
              <span className="font-mono-game" style={{ fontSize: '0.6rem', color: '#00aa44', letterSpacing: '0.15em' }}>INNOCENT</span>
            </div>
            <div style={{ height: 8, background: '#111128', border: '1px solid rgba(30,30,64,0.6)', borderRadius: 4, overflow: 'hidden' }}>
              <motion.div
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #6a0000, #C0392B 30%, #c0a020 50%, #00aa44 100%)',
                  borderRadius: 4,
                }}
                animate={{ width: `${verdictBarWidth}%` }}
                transition={{ duration: 2, ease: 'easeInOut' }}
              />
            </div>
          </div>

          {/* Current testimony */}
          <AnimatePresence mode="wait">
            {currentTestimony && (
              <motion.div
                key={currentTestimonyIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                style={{
                  maxWidth: 640,
                  width: '100%',
                  background: '#111128',
                  border: `1px solid ${currentTestimony.verdict === 'for' ? 'rgba(0,170,68,0.3)' : currentTestimony.verdict === 'against' ? 'rgba(192,57,43,0.3)' : 'rgba(30,30,64,0.6)'}`,
                  borderRadius: 8,
                  padding: '24px 28px',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="font-title"
                    style={{ fontSize: '0.8rem', letterSpacing: '0.15em', color: '#EEECff' }}
                  >
                    {NPC_DATA[currentTestimony.npcId]?.name.toUpperCase()}
                  </div>
                  <div
                    className="font-mono-game"
                    style={{
                      fontSize: '0.6rem',
                      color: currentTestimony.verdict === 'for' ? '#00aa44' : currentTestimony.verdict === 'against' ? '#C0392B' : '#7070A0',
                      border: `1px solid ${currentTestimony.verdict === 'for' ? 'rgba(0,170,68,0.4)' : currentTestimony.verdict === 'against' ? 'rgba(192,57,43,0.4)' : 'rgba(30,30,64,0.5)'}`,
                      borderRadius: 3,
                      padding: '2px 8px',
                      letterSpacing: '0.15em',
                    }}
                  >
                    {currentTestimony.verdict === 'for' ? 'IN FAVOR' : currentTestimony.verdict === 'against' ? 'AGAINST' : 'NEUTRAL'}
                  </div>
                </div>
                <div className="font-serif-game italic" style={{ color: '#9a9ab8', fontSize: '0.95rem', lineHeight: 1.9 }}>
                  "{currentTestimony.text}"
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Verdict */}
      <AnimatePresence>
        {phase === 'verdict' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center z-30"
            style={{ background: 'rgba(8,8,18,0.97)' }}
          >
            <div className="font-mono-game mb-4" style={{ fontSize: '0.7rem', color: '#7070A0', letterSpacing: '0.3em' }}>
              THE COURT FINDS LORD ALDRIC VANE...
            </div>

            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="font-title text-center mb-8"
              style={{
                fontSize: 'clamp(2.5rem, 8vw, 5rem)',
                letterSpacing: '0.2em',
                color: verdictColors[verdictValue],
                textShadow: `0 0 60px ${verdictColors[verdictValue]}`,
              }}
            >
              {verdictText[verdictValue]}
            </motion.div>

            <div style={{ width: 200, height: 1, background: 'linear-gradient(90deg, transparent, #C0392B, transparent)', marginBottom: 40 }} />

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="btn-game font-title"
              style={{ fontSize: '0.85rem', letterSpacing: '0.2em' }}
              onClick={onVerdict}
            >
              THE RECKONING
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}