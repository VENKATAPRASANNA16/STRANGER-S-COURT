import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NPCPortrait from '@/components/game/NPCPortrait';
import DeathMeter from '@/components/game/DeathMeter';
import OracleBar from '@/components/game/OracleBar';
import OraclePanel from '@/components/game/OraclePanel';
import { NPC_DATA, NPC_IDS, ORACLE_MESSAGES, computeDeathProbability } from '@/lib/gameData';
import { saveNPCStates, saveGameState, loadOracleHistory } from '@/lib/gameStore';

const VISIBLE_NPCS = [NPC_IDS.KING, NPC_IDS.SERAPHINE, NPC_IDS.QUEEN, NPC_IDS.MAREN];

export default function MainCourtScreen({
  gameState,
  npcStates,
  onNPCClick,
  onOpenJournal,
  onProceedToTrial,
  onNPCStatesChange,
  onGameStateChange,
  isMouseMode,
  gazeMetrics,
  currentZone,
  setAOIRects,
}) {
  const [oracleMessage, setOracleMessage] = useState(ORACLE_MESSAGES.WELCOME);
  const [oraclePanelOpen, setOraclePanelOpen] = useState(false);
  const [oracleHistory, setOracleHistory] = useState(() => loadOracleHistory());
  const [showActMessage, setShowActMessage] = useState(true);
  const [activeNPC, setActiveNPC] = useState(null);
  const courtRef = useRef(null);
  const npcPortraitRefs = useRef({});
  const lastMetricsRef = useRef(gazeMetrics);
  const gazeIntervalRef = useRef(null);
  const oracleQueueRef = useRef([]);
  const oracleTimerRef = useRef(null);

  const deathProbability = computeDeathProbability(npcStates);

  // Show oracle messages in sequence
  const queueOracleMessage = useCallback((msg) => {
    if (msg === oracleMessage) return;
    oracleQueueRef.current.push(msg);
    if (!oracleTimerRef.current) {
      const showNext = () => {
        const next = oracleQueueRef.current.shift();
        if (next) {
          setOracleMessage(next);
          oracleTimerRef.current = setTimeout(showNext, 6000);
        } else {
          oracleTimerRef.current = null;
        }
      };
      oracleTimerRef.current = setTimeout(showNext, 500);
    }
  }, [oracleMessage]);

  // Set AOI rectangles for gaze tracking
  useEffect(() => {
    if (!courtRef.current) return;

    const updateAOI = () => {
      const rects = [];
      Object.entries(npcPortraitRefs.current).forEach(([npcId, el]) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        rects.push({ zone: 'face', npcId, x: r.left, y: r.top, width: r.width, height: r.height * 0.6 });
        rects.push({ zone: 'weapon', npcId, x: r.left, y: r.top + r.height * 0.6, width: r.width, height: r.height * 0.4 });
      });

      // Exit door AOI (right side)
      rects.push({ zone: 'exit', x: window.innerWidth * 0.8, y: 0, width: window.innerWidth * 0.2, height: window.innerHeight });

      setAOIRects(rects);
    };

    updateAOI();
    window.addEventListener('resize', updateAOI);
    return () => window.removeEventListener('resize', updateAOI);
  }, [setAOIRects]);

  // Process gaze metrics every 5s → update NPC states using per-NPC gaze effects
  useEffect(() => {
    if (!gazeMetrics) return;
    const { scan_rate, weapon_attention, avoidance_score, npcGazeEffects = {} } = gazeMetrics;

    const newStates = { ...npcStates };
    let changed = false;

    // Apply per-NPC gaze effects computed in the tracker
    Object.entries(npcGazeEffects).forEach(([npcId, { trustDelta, suspicionDelta }]) => {
      if (!newStates[npcId]) return;
      if (trustDelta !== 0 || suspicionDelta !== 0) {
        newStates[npcId] = {
          ...newStates[npcId],
          trust: Math.min(100, Math.max(0, (newStates[npcId].trust || 0) + trustDelta)),
          suspicion: Math.min(100, Math.max(0, (newStates[npcId].suspicion || 0) + suspicionDelta)),
        };
        changed = true;
      }
    });

    // Global high-scan-rate penalty (nervous energy affects everyone)
    if (scan_rate > 0.3) {
      Object.values(NPC_IDS).forEach(id => {
        newStates[id] = { ...newStates[id], suspicion: Math.min(100, (newStates[id].suspicion || 0) + 1) };
      });
      queueOracleMessage(ORACLE_MESSAGES.HIGH_SCAN_RATE);
      changed = true;
    }

    // Weapon attention oracle warning
    if (weapon_attention > 0.2) {
      queueOracleMessage(ORACLE_MESSAGES.WEAPON_ATTENTION);
    }

    // Maren avoidance oracle warning
    if (avoidance_score > 0.5 && currentZone !== 'face') {
      queueOracleMessage(ORACLE_MESSAGES.MAREN_AVOIDANCE);
    }

    if (changed) {
      onNPCStatesChange(newStates);
      saveNPCStates(newStates);
    }

    // Update DPM
    const newDP = computeDeathProbability(newStates);
    if (newDP !== gameState.deathProbability) {
      const newGS = { ...gameState, deathProbability: newDP };
      onGameStateChange(newGS);
      saveGameState(newGS);
    }
  }, [gazeMetrics]);

  // Oracle messages by game state
  useEffect(() => {
    if (deathProbability > 70) queueOracleMessage(ORACLE_MESSAGES.HIGH_SUSPICION);
    if (deathProbability > 85) queueOracleMessage(ORACLE_MESSAGES.APPROACHING_TRIAL);
  }, [deathProbability]);

  // Key bindings
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'o' || e.key === 'O') setOraclePanelOpen(prev => !prev);
      if (e.key === 'j' || e.key === 'J') onOpenJournal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onOpenJournal]);

  const handleNPCClick = (npcId) => {
    if (npcId === NPC_IDS.KING) queueOracleMessage(ORACLE_MESSAGES.ENTER_KING_ROOM);
    setActiveNPC(npcId);
    onNPCClick(npcId);
  };

  // Auto-hide act message
  useEffect(() => {
    const t = setTimeout(() => setShowActMessage(false), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div ref={courtRef} className="fixed inset-0 flex flex-col" style={{ background: '#080812' }}>
      {/* === WALKING PATH BACKGROUND === */}
      <svg
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="skyGrad" cx="50%" cy="0%" r="80%">
            <stop offset="0%" stopColor="#0d0820" />
            <stop offset="100%" stopColor="#080812" />
          </radialGradient>
          <radialGradient id="torchLeft" cx="0%" cy="30%" r="40%">
            <stop offset="0%" stopColor="rgba(220,140,30,0.18)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="torchRight" cx="100%" cy="30%" r="40%">
            <stop offset="0%" stopColor="rgba(200,120,30,0.14)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="pathGlow" cx="50%" cy="100%" r="60%">
            <stop offset="0%" stopColor="rgba(180,140,60,0.12)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <linearGradient id="wallLeft" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0f0c18" />
            <stop offset="100%" stopColor="#1a1528" />
          </linearGradient>
          <linearGradient id="wallRight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a1528" />
            <stop offset="100%" stopColor="#0f0c18" />
          </linearGradient>
        </defs>

        {/* Sky / ceiling */}
        <rect width="1200" height="800" fill="url(#skyGrad)" />

        {/* Torch glows */}
        <rect width="1200" height="800" fill="url(#torchLeft)" />
        <rect width="1200" height="800" fill="url(#torchRight)" />
        <rect width="1200" height="800" fill="url(#pathGlow)" />

        {/* Left stone wall */}
        <polygon points="0,0 340,0 200,800 0,800" fill="url(#wallLeft)" />
        {/* Left wall stone blocks */}
        {[0,1,2,3,4,5,6,7].map(row => (
          [0,1,2].map(col => (
            <rect key={`lw-${row}-${col}`}
              x={col * 115 - 20 + (row%2===0?0:55)}
              y={row * 100}
              width={108} height={92}
              fill="none" stroke="rgba(60,50,80,0.5)" strokeWidth="1.5"
              rx="1"
            />
          ))
        ))}

        {/* Right stone wall */}
        <polygon points="1200,0 860,0 1000,800 1200,800" fill="url(#wallRight)" />
        {/* Right wall stone blocks */}
        {[0,1,2,3,4,5,6,7].map(row => (
          [0,1,2].map(col => (
            <rect key={`rw-${row}-${col}`}
              x={860 + col * 115 + (row%2===0?0:55)}
              y={row * 100}
              width={108} height={92}
              fill="none" stroke="rgba(60,50,80,0.5)" strokeWidth="1.5"
              rx="1"
            />
          ))
        ))}

        {/* Cobblestone path — perspective converging to vanishing point */}
        {/* Path boundary */}
        <polygon points="340,0 860,0 1000,800 200,800" fill="#100e1a" />

        {/* Cobblestones — rows with perspective scaling */}
        {[0,1,2,3,4,5,6,7,8,9,10,11].map(row => {
          const t = row / 11;
          const yTop = t * 800;
          const yBot = Math.min(800, (row+1)/11 * 800);
          const xLeft = 340 - t * 140;
          const xRight = 860 + t * 140;
          const rowW = xRight - xLeft;
          const stoneCount = Math.max(3, Math.round(3 + t * 9));
          return Array.from({length: stoneCount}).map((_, col) => {
            const cx = xLeft + (col + 0.5) * rowW / stoneCount;
            const w = rowW / stoneCount - 4;
            const h = yBot - yTop - 3;
            const offset = (col % 2 === 0 ? 0 : w * 0.5);
            return (
              <rect key={`stone-${row}-${col}`}
                x={cx - w/2 + (row%2===0?0:w*0.25)}
                y={yTop + 1}
                width={w - 2} height={h}
                fill={`rgba(${25+row*2},${20+row*2},${35+row},${0.6+t*0.3})`}
                stroke={`rgba(${50+row*3},${40+row*3},${70+row*2},0.7)`}
                strokeWidth="1"
                rx="2"
              />
            );
          });
        })}

        {/* Left torch bracket */}
        <rect x="195" y="160" width="12" height="60" fill="#3a2a10" />
        <rect x="183" y="155" width="36" height="10" fill="#4a3a18" />
        <ellipse cx="201" cy="155" rx="14" ry="6" fill="#5a4a20" />
        {/* Flame left */}
        <ellipse cx="201" cy="148" rx="8" ry="12" fill="rgba(255,160,30,0.7)" className="candle-flicker" />
        <ellipse cx="201" cy="145" rx="4" ry="7" fill="rgba(255,220,100,0.9)" className="candle-flicker" />
        <ellipse cx="201" cy="148" rx="16" ry="20" fill="rgba(220,130,20,0.15)" className="candle-flicker" />

        {/* Right torch bracket */}
        <rect x="993" y="160" width="12" height="60" fill="#3a2a10" />
        <rect x="981" y="155" width="36" height="10" fill="#4a3a18" />
        <ellipse cx="999" cy="155" rx="14" ry="6" fill="#5a4a20" />
        {/* Flame right */}
        <ellipse cx="999" cy="148" rx="8" ry="12" fill="rgba(255,160,30,0.7)" className="candle-flicker-slow" />
        <ellipse cx="999" cy="145" rx="4" ry="7" fill="rgba(255,220,100,0.9)" className="candle-flicker-slow" />
        <ellipse cx="999" cy="148" rx="16" ry="20" fill="rgba(220,130,20,0.15)" className="candle-flicker-slow" />

        {/* Arch at vanishing point (top center) */}
        <path d="M 340,0 Q 600,-40 860,0" fill="none" stroke="rgba(60,50,80,0.8)" strokeWidth="3" />
        <path d="M 350,0 Q 600,-30 850,0" fill="none" stroke="rgba(80,70,100,0.4)" strokeWidth="1" />

        {/* Distant glow at end of hall */}
        <ellipse cx="600" cy="60" rx="80" ry="40" fill="rgba(200,120,30,0.06)" />

        {/* Floor edge shadows */}
        <polygon points="200,800 340,0 360,0 220,800" fill="rgba(0,0,0,0.4)" />
        <polygon points="1000,800 860,0 840,0 980,800" fill="rgba(0,0,0,0.4)" />
      </svg>



      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-2 flex-shrink-0 z-10"
        style={{ borderBottom: '1px solid rgba(30,30,64,0.6)', background: 'rgba(8,8,18,0.8)' }}
      >
        <div>
          <div className="font-title" style={{ fontSize: '0.75rem', letterSpacing: '0.2em', color: '#EEECff' }}>
            THE STRANGER'S COURT
          </div>
          <div className="font-mono-game" style={{ fontSize: '0.55rem', color: '#7070A0' }}>
            {gameState.bodiesReported ? `ACT I · DAY ${gameState.daysRemaining} REMAINING` : 'ACT I · BODIES CONCEALED'}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setOraclePanelOpen(true)}
            className="font-mono-game"
            style={{ fontSize: '0.6rem', color: '#6600aa', background: 'rgba(102,0,170,0.1)', border: '1px solid rgba(102,0,170,0.3)', borderRadius: 4, padding: '4px 10px', cursor: 'pointer', letterSpacing: '0.15em' }}
          >
            [O] ORACLE
          </button>
          <button
            onClick={onOpenJournal}
            className="font-mono-game"
            style={{ fontSize: '0.6rem', color: '#00C8C8', background: 'rgba(0,200,200,0.05)', border: '1px solid rgba(0,200,200,0.2)', borderRadius: 4, padding: '4px 10px', cursor: 'pointer', letterSpacing: '0.15em' }}
          >
            [J] JOURNAL
          </button>
          <button
            onClick={onProceedToTrial}
            className="font-mono-game"
            style={{ fontSize: '0.6rem', color: '#C0392B', background: 'rgba(192,57,43,0.05)', border: '1px solid rgba(192,57,43,0.2)', borderRadius: 4, padding: '4px 10px', cursor: 'pointer', letterSpacing: '0.15em' }}
          >
            → TRIAL
          </button>

          <DeathMeter probability={deathProbability} />
        </div>
      </div>

      {/* Act message */}
      <AnimatePresence>
        {showActMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
          >
            <div className="text-center">
              <div className="font-title" style={{ fontSize: '2rem', letterSpacing: '0.3em', color: '#EEECff', textShadow: '0 0 40px rgba(192,57,43,0.5)' }}>
                ACT I
              </div>
              <div className="font-serif-game italic mt-2" style={{ color: '#7070A0' }}>The Court Awakens</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NPC portrait grid */}
      <div className="flex-1 flex items-center justify-center px-4 py-4 z-10 overflow-hidden">
        <div className="grid grid-cols-4 gap-4 w-full" style={{ maxWidth: 900, maxHeight: 'calc(100vh - 180px)' }}>
          {VISIBLE_NPCS.map((npcId) => (
            <div
              key={npcId}
              ref={el => npcPortraitRefs.current[npcId] = el}
              style={{ height: '100%' }}
            >
              <NPCPortrait
                npc={NPC_DATA[npcId]}
                state={npcStates[npcId]}
                onClick={() => handleNPCClick(npcId)}
                isActive={activeNPC === npcId}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Secondary NPCs row (Priest + Tam) */}
      <div className="flex justify-center gap-6 px-4 pb-2 z-10">
        {[NPC_IDS.PRIEST, NPC_IDS.TAM].map(npcId => (
          <div
            key={npcId}
            ref={el => npcPortraitRefs.current[npcId] = el}
            style={{ width: 120 }}
          >
            <NPCPortrait
              npc={NPC_DATA[npcId]}
              state={npcStates[npcId]}
              onClick={() => handleNPCClick(npcId)}
              isActive={activeNPC === npcId}
            />
          </div>
        ))}
      </div>

      {/* Oracle bottom bar */}
      <OracleBar message={oracleMessage} />

      {/* Oracle panel — now receives game state for smart advice */}
      <OraclePanel
        isOpen={oraclePanelOpen}
        onClose={() => setOraclePanelOpen(false)}
        history={oracleHistory}
        onHistoryUpdate={setOracleHistory}
        queriesLeft={gameState.oracleQueriesLeft}
        gameState={gameState}
        npcStates={npcStates}
        gazeMetrics={gazeMetrics}
        onQueryUsed={() => {
          const newGS = { ...gameState, oracleQueriesLeft: gameState.oracleQueriesLeft - 1 };
          onGameStateChange(newGS);
          saveGameState(newGS);
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-5"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)',
        }}
      />
    </div>
  );
}