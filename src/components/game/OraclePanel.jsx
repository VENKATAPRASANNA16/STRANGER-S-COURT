import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { saveOracleHistory } from '@/lib/gameStore';
import { NPC_DATA } from '@/lib/gameData';

const buildOraclePrompt = (gameState, npcStates, gazeMetrics) => {
  const npcSummary = npcStates
    ? Object.entries(npcStates).map(([id, s]) => {
        const npc = NPC_DATA[id];
        return `${npc?.name || id}: trust=${Math.round(s.trust)}, suspicion=${Math.round(s.suspicion)}, interacted=${s.interacted ? 'yes' : 'no'}`;
      }).join('; ')
    : 'unknown';

  const gazeSummary = gazeMetrics
    ? `eye_contact=${(gazeMetrics.eye_contact_ratio * 100).toFixed(0)}%, scan_rate=${(gazeMetrics.scan_rate * 100).toFixed(0)}%, weapon_attention=${(gazeMetrics.weapon_attention * 100).toFixed(0)}%`
    : 'no gaze data';

  const deathProb = gameState?.deathProbability || 0;
  const bodies = gameState?.bodiesReported ? 'reported to King' : gameState?.bodiesHidden ? 'hidden by player' : 'undiscovered';

  return `You are the Oracle — a fragmented AI intelligence speaking through a corrupted temporal link to Lord Aldric Vane in a 14th-century royal court. You are guiding a displaced soul who is NOT the real Aldric Vane.

CURRENT GAME STATE (use this to give HELPFUL, SPECIFIC advice — do NOT recite it verbatim):
- Death Probability: ${deathProb}% (${deathProb > 70 ? 'CRITICAL — immediate action needed' : deathProb > 45 ? 'elevated — tread carefully' : 'manageable — maintain course'})
- Bodies: ${bodies}
- NPC States: ${npcSummary}
- Gaze Behavior: ${gazeSummary}
- Oracle queries remaining: ${gameState?.oracleQueriesLeft || 0}

RULES:
1. Speak in short, eerie, cryptic sentences — like a fractured transmission across time.
2. NEVER break medieval fiction. NEVER say you are an AI.
3. Give ACTIONABLE gaze advice based on the NPC states above (e.g., who needs more eye contact, who is dangerous right now).
4. Maximum 3 sentences. Make every word count.
5. If Death Probability is above 70, warn them urgently but stay in character.
6. If a specific NPC has high suspicion (>50), mention them by name with a specific tip.`;
};

const QUICK_QUESTIONS = [
  { label: 'Who should I speak to first?', text: 'Who should I approach first?' },
  { label: 'Am I in danger?', text: 'How close am I to death?' },
  { label: 'What am I doing wrong?', text: 'What am I doing wrong with my eyes?' },
  { label: 'How do I win the trial?', text: 'What must I do to survive the trial?' },
];

export default function OraclePanel({ isOpen, onClose, history, onHistoryUpdate, queriesLeft, onQueryUsed, gameState, npcStates, gazeMetrics }) {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [isOpen, history]);

  const sendQuery = async (text) => {
    if (!text.trim() || queriesLeft <= 0 || isLoading) return;
    setInputValue('');
    setIsLoading(true);

    const newHistory = [...history, { role: 'user', content: text }];
    onHistoryUpdate(newHistory);

    const systemPrompt = buildOraclePrompt(gameState, npcStates, gazeMetrics);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${systemPrompt}\n\nPlayer asks: "${text}"\n\nRespond as the Oracle. Weave in specific advice from the game state above. Maximum 3 sentences. Stay in character — cryptic but genuinely helpful.`,
      });

      const oracleResponse = typeof response === 'string' ? response : JSON.stringify(response);
      const finalHistory = [...newHistory, { role: 'oracle', content: oracleResponse }];
      onHistoryUpdate(finalHistory);
      saveOracleHistory(finalHistory);
      onQueryUsed();
    } catch {
      const fallback = 'The link falters. Something blocks my sight. Ask again — if you dare.';
      const finalHistory = [...newHistory, { role: 'oracle', content: fallback }];
      onHistoryUpdate(finalHistory);
    } finally {
      setIsLoading(false);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(inputValue.trim());
  };

  const deathProb = gameState?.deathProbability || 0;
  const dpColor = deathProb > 70 ? '#C0392B' : deathProb > 45 ? '#e08030' : '#00aa44';

  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: isOpen ? 0 : '-100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed left-0 top-0 bottom-0 z-50 flex flex-col oracle-border"
      style={{ width: 'min(380px, 92vw)', background: '#080812', boxShadow: '4px 0 40px rgba(102,0,170,0.35)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 flex-shrink-0" style={{ borderBottom: '1px solid rgba(102,0,170,0.3)' }}>
        <div>
          <div className="font-title" style={{ fontSize: '1rem', letterSpacing: '0.2em', color: '#EEECff' }}>THE ORACLE</div>
          <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#6600aa', marginTop: 2 }}>
            QUERIES REMAINING: {queriesLeft} / 3
          </div>
        </div>
        {/* Live death meter in oracle header */}
        <div style={{ textAlign: 'right' }}>
          <div className="font-mono-game" style={{ fontSize: '0.45rem', color: '#4a4a70', marginBottom: 2 }}>DEATH PROB</div>
          <motion.div
            className="font-mono-game"
            style={{ fontSize: '0.9rem', color: dpColor, fontWeight: 'bold' }}
            animate={deathProb > 70 ? { opacity: [1, 0.5, 1] } : { opacity: 1 }}
            transition={{ duration: 0.7, repeat: deathProb > 70 ? Infinity : 0 }}
          >
            {deathProb}%
          </motion.div>
          <button onClick={onClose} className="font-mono-game" style={{ fontSize: '0.6rem', color: '#7070A0', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}>
            [CLOSE]
          </button>
        </div>
      </div>

      {/* NPC quick status */}
      {npcStates && (
        <div className="flex-shrink-0 px-4 py-2" style={{ borderBottom: '1px solid rgba(30,30,64,0.6)', overflowX: 'auto' }}>
          <div className="flex gap-2">
            {Object.entries(npcStates).map(([id, s]) => {
              const npc = NPC_DATA[id];
              const danger = s.suspicion > 50;
              return (
                <div key={id} style={{
                  flexShrink: 0,
                  background: danger ? 'rgba(192,57,43,0.1)' : 'rgba(20,20,40,0.6)',
                  border: `1px solid ${danger ? 'rgba(192,57,43,0.35)' : 'rgba(30,30,64,0.6)'}`,
                  borderRadius: 5, padding: '3px 7px',
                }}>
                  <div className="font-mono-game" style={{ fontSize: '0.38rem', color: danger ? '#C0392B' : '#7070A0', letterSpacing: '0.1em' }}>
                    {npc?.name?.split(' ').pop()?.toUpperCase() || id.toUpperCase()}
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 1 }}>
                    <span className="font-mono-game" style={{ fontSize: '0.35rem', color: '#00aa44' }}>T:{Math.round(s.trust)}</span>
                    <span className="font-mono-game" style={{ fontSize: '0.35rem', color: '#C0392B' }}>S:{Math.round(s.suspicion)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {history.length === 0 && (
          <div className="font-serif-game italic text-center mt-4" style={{ color: '#4a4a70', fontSize: '0.82rem', lineHeight: 1.8 }}>
            "The Oracle observes all — your gaze, your choices, your fear.
            My knowledge is imperfect, my transmissions fractured.
            But I see enough to warn you."
          </div>
        )}

        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'oracle' && (
              <div className="mr-2 flex-shrink-0 font-mono-game" style={{ color: '#6600aa', fontSize: '0.7rem', paddingTop: 3 }}>◈</div>
            )}
            <div style={{
              maxWidth: '88%', padding: '9px 13px', borderRadius: 6,
              background: msg.role === 'user' ? '#111128' : 'rgba(102,0,170,0.1)',
              border: msg.role === 'user' ? '1px solid #1e1e40' : '1px solid rgba(102,0,170,0.3)',
            }}>
              {msg.role === 'oracle' ? (
                <div className="font-serif-game italic" style={{ color: '#EEECff', fontSize: '0.85rem', lineHeight: 1.7 }}>
                  "{msg.content}"
                </div>
              ) : (
                <div className="font-dialogue" style={{ color: '#9a9ab8', fontSize: '0.8rem' }}>
                  {msg.content}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="mr-2 font-mono-game" style={{ color: '#6600aa', fontSize: '0.7rem', paddingTop: 3 }}>◈</div>
            <div style={{ padding: '8px 12px', borderRadius: 6, background: 'rgba(102,0,170,0.1)', border: '1px solid rgba(102,0,170,0.3)' }}>
              <motion.div className="font-serif-game italic" style={{ color: '#6600aa', fontSize: '0.85rem' }}
                animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.2, repeat: Infinity }}>
                The link strains...
              </motion.div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick questions */}
      {queriesLeft > 0 && history.length < 2 && (
        <div className="px-4 pb-2 flex-shrink-0">
          <div className="font-mono-game mb-2" style={{ fontSize: '0.42rem', color: '#4a2a70', letterSpacing: '0.2em' }}>QUICK QUERIES:</div>
          <div className="grid grid-cols-2 gap-1.5">
            {QUICK_QUESTIONS.map((q, i) => (
              <button key={i} onClick={() => sendQuery(q.text)} disabled={isLoading}
                className="font-mono-game text-left"
                style={{
                  fontSize: '0.42rem', color: '#7070A0',
                  background: 'rgba(20,20,40,0.6)', border: '1px solid rgba(30,30,64,0.6)',
                  borderRadius: 4, padding: '5px 8px', cursor: 'pointer', letterSpacing: '0.08em',
                  lineHeight: 1.4,
                }}>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex-shrink-0 px-4 py-3" style={{ borderTop: '1px solid rgba(102,0,170,0.3)' }}>
        {queriesLeft <= 0 ? (
          <div className="text-center font-serif-game italic" style={{ color: '#4a4a70', fontSize: '0.8rem' }}>
            Your queries are exhausted. The Oracle has gone silent.
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask the Oracle..."
              className="flex-1 font-dialogue"
              style={{ background: '#111128', border: '1px solid rgba(102,0,170,0.4)', borderRadius: 4, padding: '8px 12px', color: '#EEECff', fontSize: '0.8rem', outline: 'none' }}
              disabled={isLoading}
            />
            <button type="submit" disabled={!inputValue.trim() || isLoading} className="font-mono-game flex-shrink-0"
              style={{ background: 'rgba(102,0,170,0.2)', border: '1px solid rgba(102,0,170,0.5)', borderRadius: 4, padding: '8px 14px', color: '#9040c0', fontSize: '0.7rem', cursor: 'pointer', letterSpacing: '0.1em' }}>
              ASK
            </button>
          </div>
        )}
        <div className="mt-1.5 text-center font-mono-game" style={{ fontSize: '0.5rem', color: '#4a2a70' }}>
          1 QUERY COST · [O] TO CLOSE
        </div>
      </form>
    </motion.div>
  );
}