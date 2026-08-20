import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NPC_DATA, NPC_IDS } from '@/lib/gameData';

const BRIEFING_LINES = [
  { delay: 0, text: "LORD VANE — listen carefully. I don't have much time on this channel.", color: '#9040c0' },
  { delay: 3200, text: "You are not who they think you are. But they don't know that yet.", color: '#EEECff' },
  { delay: 6400, text: "Every person in that court is watching your eyes. Where you look tells them everything.", color: '#00C8C8' },
  { delay: 9800, text: "I will guide you. But I need you to understand who these people are first.", color: '#9040c0' },
];

const NPC_BRIEFINGS = [
  {
    id: NPC_IDS.KING,
    name: 'KING ALDRATH IV',
    title: 'The Sovereign',
    color: '#c0a020',
    glyph: '\u265C',
    instruction: "Hold his gaze for exactly 3 to 4 seconds. Break it before 2 seconds and he thinks you are hiding something. Stare past 5 seconds and he will call it aggression.",
    warning: "Never look at his weapon. Never.",
    skin: '#d4a870',
  },
  {
    id: NPC_IDS.SERAPHINE,
    name: 'SERAPHINE VOSS',
    title: 'The Spymaster',
    color: '#9040c0',
    glyph: '\u25C8',
    instruction: "Keep your eyes steady on her face. She reads nervous scanning as guilt. She will test you — when she says 'Dorvath', look at the east door.",
    warning: "If you scan the room while she speaks, she marks you.",
    skin: '#c8a878',
  },
  {
    id: NPC_IDS.QUEEN,
    name: 'QUEEN ISOLDE',
    title: 'The Silenced',
    color: '#7080c0',
    glyph: '\u265B',
    instruction: "A soft, sustained gaze of 2 full seconds tells her you see her. She has watched Lord Vane for years. If your eyes feel different from his, she will know.",
    warning: "She is more perceptive than she appears. Do not look away too quickly.",
    skin: '#dab898',
  },
  {
    id: NPC_IDS.MAREN,
    name: 'LORD MAREN',
    title: 'The Rival',
    color: '#C0392B',
    glyph: '\u2694',
    instruction: "Maren respects strength. Hold his gaze and do not flinch. He expects dominance, not diplomacy. Looking at his weapon actually signals awareness — he respects it.",
    warning: "Look away for more than 1.5 seconds and he smells fear.",
    skin: '#b08860',
  },
  {
    id: NPC_IDS.PRIEST,
    name: 'FATHER PEYNE',
    title: 'The Confessor',
    color: '#c0a020',
    glyph: '\u271D',
    instruction: "During his rite, keep your gaze on his face. Looking toward exits during prayer marks you as someone planning to flee.",
    warning: "He reports everything to the King.",
    skin: '#d0c0a0',
  },
  {
    id: NPC_IDS.TAM,
    name: 'TAM',
    title: 'The Servant',
    color: '#4a7a40',
    glyph: '\u25C9',
    instruction: "A boy in the corner. No one looks at him. He has seen everything. If you look at him — really look, for 1 full second — he sees you too. That matters.",
    warning: "Ignore him and something is lost. Something you cannot get back.",
    skin: '#c8aa78',
  },
];

export default function CharacterBriefing({ onComplete }) {
  const [phase, setPhase] = useState('intro'); // intro | characters | ready
  const [visibleLines, setVisibleLines] = useState([]);
  const [currentNPC, setCurrentNPC] = useState(0);
  const [showNPCDetail, setShowNPCDetail] = useState(false);
  const [npcSeen, setNPCSeen] = useState(0);

  // Show intro lines one by one
  useEffect(() => {
    if (phase !== 'intro') return;
    const timers = [];
    BRIEFING_LINES.forEach((line, i) => {
      const t = setTimeout(() => {
        setVisibleLines(prev => [...prev, line]);
        if (i === BRIEFING_LINES.length - 1) {
          const t2 = setTimeout(() => setPhase('characters'), 2000);
          timers.push(t2);
        }
      }, line.delay);
      timers.push(t);
    });
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  // NPC auto-reveal
  useEffect(() => {
    if (phase !== 'characters') return;
    setShowNPCDetail(false);
    const t1 = setTimeout(() => setShowNPCDetail(true), 400);
    return () => clearTimeout(t1);
  }, [phase, currentNPC]);

  const handleNextNPC = () => {
    if (currentNPC < NPC_BRIEFINGS.length - 1) {
      setCurrentNPC(n => n + 1);
      setNPCSeen(n => Math.max(n, currentNPC + 1));
    } else {
      setPhase('ready');
    }
  };

  const handlePrevNPC = () => {
    if (currentNPC > 0) setCurrentNPC(n => n - 1);
  };

  const npc = NPC_BRIEFINGS[currentNPC];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 flex flex-col items-center justify-center"
      style={{ background: '#050510', zIndex: 100 }}
    >
      {/* Scanline */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)',
        zIndex: 1,
      }} />

      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #6600aa, transparent)' }} />

      <AnimatePresence mode="wait">
        {/* INTRO */}
        {phase === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-2xl px-8 z-10">
            <div className="text-center mb-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                style={{ width: 64, height: 64, border: '1px solid rgba(102,0,170,0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: '0 0 30px rgba(102,0,170,0.4)' }}
              >
                <div className="font-mono-game" style={{ color: '#6600aa', fontSize: '1.5rem' }}>\u25C8</div>
              </motion.div>
              <div className="font-mono-game mt-3" style={{ fontSize: '0.55rem', color: '#4a2a70', letterSpacing: '0.4em' }}>
                ORACLE \u00B7 TEMPORAL TRANSMISSION
              </div>
            </div>
            <div className="space-y-5">
              {visibleLines.map((line, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                  className="font-serif-game"
                  style={{ fontSize: '1.05rem', lineHeight: 1.8, color: line.color, borderLeft: `2px solid ${line.color}40`, paddingLeft: 16 }}>
                  {line.text}
                </motion.div>
              ))}
            </div>
            {visibleLines.length === BRIEFING_LINES.length && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="text-center mt-10">
                <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#4a2a70', letterSpacing: '0.3em' }}>
                  PREPARING SUBJECT FILES...
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* CHARACTERS */}
        {phase === 'characters' && (
          <motion.div key="characters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-3xl px-6 z-10">
            <div className="text-center mb-5">
              <div className="font-mono-game" style={{ fontSize: '0.5rem', color: '#4a2a70', letterSpacing: '0.4em', marginBottom: 6 }}>
                SUBJECT {currentNPC + 1} OF {NPC_BRIEFINGS.length}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                {NPC_BRIEFINGS.map((n, i) => (
                  <button key={i} onClick={() => setCurrentNPC(i)} style={{
                    width: 28, height: 4, borderRadius: 2,
                    background: i === currentNPC ? npc.color : i <= npcSeen ? 'rgba(102,0,170,0.4)' : 'rgba(30,30,60,0.6)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.3s',
                  }} />
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {showNPCDetail && (
                <motion.div key={currentNPC} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  style={{ background: '#0a0a1c', border: `1px solid ${npc.color}40`, borderRadius: 12, overflow: 'hidden', boxShadow: `0 0 30px ${npc.color}20` }}>
                  <div className="flex">
                    {/* Portrait */}
                    <div style={{
                      width: 160, flexShrink: 0,
                      background: `linear-gradient(180deg, ${npc.color}15 0%, #080812 100%)`,
                      borderRight: `1px solid ${npc.color}30`,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      padding: '24px 16px',
                    }}>
                      <div style={{
                        width: 80, height: 80, borderRadius: '50%', background: npc.skin,
                        border: `2px solid ${npc.color}60`, boxShadow: `0 0 20px ${npc.color}30`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2rem', marginBottom: 12,
                      }}>{npc.glyph}</div>
                      <div className="font-title text-center" style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#EEECff', marginBottom: 4 }}>
                        {npc.name}
                      </div>
                      <div className="font-serif-game italic text-center" style={{ fontSize: '0.6rem', color: npc.color }}>
                        {npc.title}
                      </div>
                      <div style={{ marginTop: 16, width: '100%' }}>
                        <div className="font-mono-game text-center" style={{ fontSize: '0.38rem', color: '#4a4a70', marginBottom: 4, letterSpacing: '0.1em' }}>
                          VERDICT WEIGHT
                        </div>
                        <div style={{ height: 3, background: '#0d0d20', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${(NPC_DATA[npc.id]?.weight || 0.1) * 100}%`, background: npc.color, borderRadius: 2 }} />
                        </div>
                        <div className="font-mono-game text-center" style={{ fontSize: '0.38rem', color: npc.color, marginTop: 2 }}>
                          {Math.round((NPC_DATA[npc.id]?.weight || 0.1) * 100)}%
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, padding: '24px' }}>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="font-mono-game" style={{ fontSize: '0.45rem', color: '#6600aa', letterSpacing: '0.2em' }}>\u25C8 ORACLE INTEL</div>
                        <div style={{ flex: 1, height: 1, background: 'rgba(102,0,170,0.2)' }} />
                      </div>
                      <div style={{ background: `${npc.color}0d`, border: `1px solid ${npc.color}30`, borderRadius: 8, padding: '14px 16px', marginBottom: 12 }}>
                        <div className="font-mono-game mb-2" style={{ fontSize: '0.45rem', color: npc.color, letterSpacing: '0.2em' }}>
                          EYE-CONTACT PROTOCOL
                        </div>
                        <div className="font-dialogue" style={{ fontSize: '0.85rem', color: '#EEECff', lineHeight: 1.7 }}>
                          {npc.instruction}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(192,57,43,0.08)', border: '1px solid rgba(192,57,43,0.25)', borderRadius: 8, padding: '10px 14px' }}>
                        <div className="font-mono-game mb-1" style={{ fontSize: '0.42rem', color: '#C0392B', letterSpacing: '0.2em' }}>
                          WARNING
                        </div>
                        <div className="font-dialogue" style={{ fontSize: '0.8rem', color: '#c08080', lineHeight: 1.6 }}>
                          {npc.warning}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between mt-5">
              <button onClick={handlePrevNPC} disabled={currentNPC === 0} className="font-mono-game"
                style={{ fontSize: '0.6rem', letterSpacing: '0.15em', color: currentNPC === 0 ? '#2a2a40' : '#7070A0', background: 'none', border: `1px solid ${currentNPC === 0 ? '#1a1a30' : '#3a3a60'}`, borderRadius: 4, padding: '8px 16px', cursor: currentNPC === 0 ? 'default' : 'pointer' }}>
                \u2190 PREV
              </button>
              <div className="font-mono-game text-center" style={{ fontSize: '0.42rem', color: '#4a2a70' }}>
                YOUR EYES WILL DETERMINE YOUR FATE
              </div>
              <button onClick={handleNextNPC} className="font-title"
                style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: currentNPC === NPC_BRIEFINGS.length - 1 ? '#00C8C8' : npc.color, background: 'none', border: `1px solid ${currentNPC === NPC_BRIEFINGS.length - 1 ? 'rgba(0,200,200,0.4)' : npc.color + '50'}`, borderRadius: 4, padding: '8px 20px', cursor: 'pointer' }}>
                {currentNPC === NPC_BRIEFINGS.length - 1 ? 'ENTER COURT \u2192' : 'NEXT \u2192'}
              </button>
            </div>
          </motion.div>
        )}

        {/* READY */}
        {phase === 'ready' && (
          <motion.div key="ready" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="w-full max-w-lg px-8 z-10 text-center">
            <motion.div animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 80, height: 80, border: '1px solid rgba(0,200,200,0.4)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 30px rgba(0,200,200,0.2)' }}>
              <div style={{ fontSize: '2rem' }}>\u25C8</div>
            </motion.div>
            <div className="font-title mb-3" style={{ fontSize: '1.6rem', letterSpacing: '0.2em', color: '#EEECff', textShadow: '0 0 30px rgba(0,200,200,0.3)' }}>
              YOU ARE READY
            </div>
            <div className="font-serif-game italic mb-8" style={{ color: '#7070A0', fontSize: '1rem', lineHeight: 1.8 }}>
              "Remember — every glance is a confession.<br />
              Every averted gaze is a lie they can read.<br />
              I will watch with you."
            </div>
            <div style={{ background: 'rgba(102,0,170,0.08)', border: '1px solid rgba(102,0,170,0.3)', borderRadius: 8, padding: '16px 20px', marginBottom: 24 }}>
              <div className="font-mono-game mb-2" style={{ fontSize: '0.5rem', color: '#6600aa', letterSpacing: '0.2em' }}>REMEMBER</div>
              <div className="font-dialogue" style={{ fontSize: '0.82rem', color: '#9090b8', lineHeight: 1.7 }}>
                Press <span style={{ color: '#00C8C8' }}>[O]</span> to ask the Oracle for help at any time.<br />
                Press <span style={{ color: '#00C8C8' }}>[J]</span> to open your journal.<br />
                Watch the Death Meter in the corner — it updates live with your gaze.
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}
              onClick={onComplete} className="btn-game font-title"
              style={{ fontSize: '1rem', letterSpacing: '0.3em', padding: '14px 48px' }}>
              ENTER THE COURT
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #6600aa, transparent)' }} />
    </motion.div>
  );
}