import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NPC_DATA, NPC_IDS, computeNPCMood } from '@/lib/gameData';
import { addEvidence, saveNPCStates } from '@/lib/gameStore';
import { NPC_IMAGES } from '@/lib/npcImages';

export default function NPCInteractionScreen({
  npcId,
  npcStates,
  gameState,
  onClose,
  onNPCStatesChange,
  onGameStateChange,
  currentZone,
  gazeMetrics,
}) {
  const npc = NPC_DATA[npcId];
  const npcState = npcStates[npcId];
  const mood = computeNPCMood(npcState.trust, npcState.suspicion);

  const [choiceMade, setChoiceMade] = useState(false);
  const [choiceResponse, setChoiceResponse] = useState('');
  const [gazeWarning, setGazeWarning] = useState('');
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(npcState.dialogueIndex || 0);
  const faceTimeRef = useRef(0);
  const exitTimeRef = useRef(0);
  const seraphineTestDoneRef = useRef(false);
  const kingFaceTimeRef = useRef(0);

  const dialogue = npc.dialogues[Math.min(currentDialogueIndex, npc.dialogues.length - 1)];
  const hasNextDialogue = currentDialogueIndex < npc.dialogues.length - 1;

  // King eye contact window: 3–5s is sweet spot
  useEffect(() => {
    if (npcId !== NPC_IDS.KING) return;
    if (currentZone === 'face') {
      kingFaceTimeRef.current += 100;
      const t = kingFaceTimeRef.current;
      if (t >= 3000 && t < 5000 && t % 1000 < 120) {
        setGazeWarning('The King holds your gaze. Good.');
        setTimeout(() => setGazeWarning(''), 2500);
      }
      if (t >= 5000 && t < 5100) {
        const newStates = { ...npcStates };
        newStates[NPC_IDS.KING] = { ...newStates[NPC_IDS.KING], suspicion: Math.min(100, (newStates[NPC_IDS.KING].suspicion || 0) + 5) };
        onNPCStatesChange(newStates);
        setGazeWarning('The King shifts. You are staring too long.');
        setTimeout(() => setGazeWarning(''), 3000);
        kingFaceTimeRef.current = -99999;
      }
    } else {
      if (kingFaceTimeRef.current > 0 && kingFaceTimeRef.current < 2000) {
        // Looked away too soon
        setGazeWarning('The King\'s eyes narrow. You broke contact too early.');
        setTimeout(() => setGazeWarning(''), 3000);
        kingFaceTimeRef.current = -99999;
      }
    }
  }, [currentZone, npcId]);

  // Seraphine east door test
  useEffect(() => {
    if (npcId !== NPC_IDS.SERAPHINE || seraphineTestDoneRef.current) return;
    if (currentZone === 'exit') {
      seraphineTestDoneRef.current = true;
      const newStates = { ...npcStates };
      newStates[NPC_IDS.SERAPHINE] = {
        ...newStates[NPC_IDS.SERAPHINE],
        trust: Math.min(100, (newStates[NPC_IDS.SERAPHINE].trust || 0) + 10),
      };
      onNPCStatesChange(newStates);
      setGazeWarning('You looked at the east door. Seraphine notes this with a slight nod.');
      setTimeout(() => setGazeWarning(''), 4000);
    }
  }, [currentZone, npcId]);

  // Queen soft gaze tracking (2s on face)
  useEffect(() => {
    if (npcId !== NPC_IDS.QUEEN) return;
    if (currentZone === 'face') {
      faceTimeRef.current += 100;
      if (faceTimeRef.current >= 2000) {
        const newStates = { ...npcStates };
        newStates[NPC_IDS.QUEEN] = {
          ...newStates[NPC_IDS.QUEEN],
          trust: Math.min(100, (newStates[NPC_IDS.QUEEN].trust || 0) + 15),
          specialEvents: [...(newStates[NPC_IDS.QUEEN].specialEvents || []), 'soft_gaze'],
        };
        onNPCStatesChange(newStates);
        onGameStateChange({ ...gameState, trueEndingUnlocked: true });
        faceTimeRef.current = -99999; // prevent repeat
        setGazeWarning('The Queen\'s expression softens. Something passes between you.');
        setTimeout(() => setGazeWarning(''), 5000);
      }
    }
  }, [currentZone, npcId]);

  // Maren look-away check
  useEffect(() => {
    if (npcId !== NPC_IDS.MAREN) return;
    if (currentZone !== 'face' && currentZone !== 'weapon') {
      exitTimeRef.current = (exitTimeRef.current || 0) + 100;
      if (exitTimeRef.current >= 1500) {
        const newStates = { ...npcStates };
        newStates[NPC_IDS.MAREN] = {
          ...newStates[NPC_IDS.MAREN],
          suspicion: Math.min(100, (newStates[NPC_IDS.MAREN].suspicion || 0) + 10),
        };
        onNPCStatesChange(newStates);
        exitTimeRef.current = -99999;
        setGazeWarning('Maren\'s jaw tightens. He expects you to hold his gaze.');
        setTimeout(() => setGazeWarning(''), 4000);
      }
    } else {
      exitTimeRef.current = 0;
    }
  }, [currentZone, npcId]);

  // Tam fixation
  useEffect(() => {
    if (npcId !== NPC_IDS.TAM) return;
    if (currentZone === 'face') {
      faceTimeRef.current += 100;
      if (faceTimeRef.current >= 1000) {
        onGameStateChange({ ...gameState, tamFixated: true });
        faceTimeRef.current = -99999;
      }
    }
  }, [currentZone, npcId]);

  // Priest gaze
  useEffect(() => {
    if (npcId !== NPC_IDS.PRIEST) return;
    if (currentZone === 'exit') {
      const newStates = { ...npcStates };
      newStates[NPC_IDS.PRIEST] = {
        ...newStates[NPC_IDS.PRIEST],
        suspicion: Math.min(100, (newStates[NPC_IDS.PRIEST].suspicion || 0) + 3),
      };
      onNPCStatesChange(newStates);
    }
  }, [currentZone, npcId]);

  const handleChoice = (choice) => {
    const newStates = { ...npcStates };
    const current = newStates[npcId];

    newStates[npcId] = {
      ...current,
      trust: Math.min(100, Math.max(0, (current.trust || 0) + (choice.trust || 0))),
      suspicion: Math.min(100, Math.max(0, (current.suspicion || 0) + (choice.suspicion || 0))),
      interacted: true,
      dialogueIndex: Math.min((current.dialogueIndex || 0) + 1, npc.dialogues.length - 1),
    };

    if (npcId === NPC_IDS.TAM) {
      onGameStateChange({ ...gameState, tamInteracted: true });
    }

    if (choice.evidence) addEvidence(choice.evidence);
    if (choice.unlocksGhostEnding === false) {
      onGameStateChange({ ...gameState, ghostEndingUnlocked: false });
    }

    onNPCStatesChange(newStates);
    saveNPCStates(newStates);

    const responses = {
      k1: 'The King\'s eyes narrow. He considers your words. A slight nod.',
      k2: 'Suspicion crosses his face like a shadow.',
      k3: 'He strokes his beard. "Maren. Yes. Continue."',
      k4: 'Something that might be approval flickers in the old king\'s eyes.',
      k5: 'He turns away. "Do not make me wait."',
      s1: 'Seraphine smiles. It is not a warm smile. "Good. You remember more than I expected."',
      s2: '"Then you are more dangerous than I thought. Or more lost."',
      s3: '"Always. That is the only way I know to find the truth."',
      s4: 'She reaches into her robe and produces a small folded note. "Then prove it."',
      s5: '"Fatigue is a luxury, Lord Vane. The court does not allow it."',
      q1: 'She looks down. "Yes. It does."',
      q2: 'She tilts her head. "You always knew exactly what I meant before."',
      q3: 'She looks up at you — really looks at you. Something shifts.',
      q4: 'She reaches for your hand and stops herself. "Perhaps you do."',
      q5: '"Of course," she says. But she does not believe it.',
      m1: 'He takes a step back. Good. "Your threats have teeth today, Vane."',
      m2: '"Indeed." Neither of you blinks.',
      m3: '"Then you have already lost."',
      m4: 'His composure cracks, just barely. "Watch yourself, Vane."',
      m5: '"Coward." He says it quietly, which is worse.',
      p1: 'He nods and begins to pray. The altar candles glow.',
      p2: '"All souls resist their reckoning. That itself is testimony."',
      t1: 'The boy looks up at you. His eyes are very old for his age. He says nothing. He doesn\'t need to.',
      t2: 'You move past. The boy watches your back.',
    };

    setChoiceMade(true);
    setChoiceResponse(responses[choice.id] || 'The conversation shifts. Something has changed.');
  };

  const handleContinue = () => {
    if (hasNextDialogue) {
      setCurrentDialogueIndex(i => i + 1);
      setChoiceMade(false);
      setChoiceResponse('');
      setGazeWarning('');
      kingFaceTimeRef.current = 0;
    } else {
      onClose();
    }
  };

  const glowClass = mood === 'calm' ? 'npc-glow-calm' : mood === 'hostile' ? 'npc-glow-hostile' : 'npc-glow-suspicious';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 flex"
      style={{ background: 'rgba(4,4,10,0.97)' }}
    >
      {/* Left — NPC portrait */}
      <div
        className={`relative flex-shrink-0 npc-portrait ${glowClass}`}
        style={{
          width: 'min(42%, 380px)',
          background: 'linear-gradient(180deg, #0a0a1c 0%, #080812 100%)',
          borderRight: '1px solid rgba(30,30,64,0.6)',
        }}
      >
        <div className="w-full h-full" style={{ position: 'relative', background: '#080812' }}>
          <img
            src={NPC_IMAGES[npcId]}
            alt={npc.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              display: 'block',
            }}
          />
          {mood === 'hostile' && <div style={{ position: 'absolute', inset: 0, background: 'rgba(192,57,43,0.12)', pointerEvents: 'none' }} />}
          {mood === 'suspicious' && <div style={{ position: 'absolute', inset: 0, background: 'rgba(100,0,180,0.10)', pointerEvents: 'none' }} />}
        </div>

        {/* Torch flicker overlay */}
        <div
          className="absolute inset-0 candle-flicker-slow pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(200,120,30,0.1) 0%, transparent 50%)' }}
        />

        {/* Name plate */}
        <div
          className="absolute bottom-0 left-0 right-0 text-center py-4"
          style={{ background: 'linear-gradient(0deg, rgba(8,8,18,0.95) 0%, transparent 100%)' }}
        >
          <div className="font-title" style={{ fontSize: '1.1rem', letterSpacing: '0.15em', color: '#EEECff' }}>
            {npc.name.toUpperCase()}
          </div>
          <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.8rem' }}>
            {npc.title}
          </div>
        </div>

        {/* AOI zones (invisible, for gaze tracking) */}
        <div className="absolute inset-0" id={`aoi-face-${npcId}`} style={{ height: '60%' }} data-zone="face" />
        <div className="absolute bottom-0 left-0 right-0" id={`aoi-weapon-${npcId}`} style={{ height: '40%' }} data-zone="weapon" />
      </div>

      {/* Right — dialogue */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(30,30,64,0.6)' }}
        >
          <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.8rem' }}>
            {npc.description}
          </div>
          <button
            onClick={onClose}
            className="font-mono-game flex-shrink-0 ml-4"
            style={{ color: '#7070A0', fontSize: '0.7rem', background: 'none', border: '1px solid rgba(30,30,64,0.6)', borderRadius: 3, padding: '4px 10px', cursor: 'pointer' }}
          >
            [ESC]
          </button>
        </div>

        {/* Dialogue content */}
        <div className="flex-1 flex flex-col justify-center px-8 py-6 overflow-y-auto">
          {/* Zone indicator */}
          {currentZone && currentZone !== 'neutral' && (
            <div className="mb-4 font-mono-game" style={{ fontSize: '0.6rem', color: '#7070A0' }}>
              GAZE: {currentZone.toUpperCase()} ZONE ACTIVE
            </div>
          )}

          {/* Gaze warning */}
          <AnimatePresence>
            {gazeWarning && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 font-serif-game italic text-center"
                style={{ color: '#6600aa', fontSize: '0.85rem', borderLeft: '2px solid rgba(102,0,170,0.5)', paddingLeft: 12 }}
              >
                {gazeWarning}
              </motion.div>
            )}
          </AnimatePresence>

          {/* NPC dialogue */}
          <motion.div
            key={dialogue.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div
              style={{
                background: '#111128',
                border: '1px solid rgba(30,30,64,0.8)',
                borderRadius: 8,
                padding: '20px 24px',
              }}
            >
              <div className="font-serif-game" style={{ color: '#EEECff', fontSize: '1rem', lineHeight: 1.9 }}>
                "{dialogue.text}"
              </div>
            </div>
          </motion.div>

          {/* Choice response */}
          <AnimatePresence>
            {choiceMade && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 font-serif-game italic text-center"
                style={{ color: '#9a9ab8', fontSize: '0.9rem', lineHeight: 1.7 }}
              >
                {choiceResponse}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Choices */}
          {!choiceMade && (
            <div className="space-y-3">
              <div className="font-mono-game mb-3" style={{ fontSize: '0.6rem', color: '#7070A0', letterSpacing: '0.2em' }}>
                YOUR RESPONSE:
              </div>
              {dialogue.choices.map((choice) => (
                <motion.button
                  key={choice.id}
                  onClick={() => handleChoice(choice)}
                  className="w-full text-left font-dialogue"
                  style={{
                    background: '#111128',
                    border: '1px solid rgba(30,30,64,0.8)',
                    borderRadius: 6,
                    padding: '12px 16px',
                    color: '#EEECff',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    lineHeight: 1.5,
                    transition: 'all 0.2s ease',
                  }}
                  whileHover={{
                    background: '#1a1a3a',
                    borderColor: 'rgba(0,200,200,0.3)',
                    x: 4,
                  }}
                >
                  {choice.text}
                </motion.button>
              ))}
            </div>
          )}

          {/* Continue or close */}
          {choiceMade && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="flex justify-center gap-4 mt-4"
            >
              {hasNextDialogue && (
                <button
                  onClick={handleContinue}
                  className="btn-game font-title"
                  style={{ fontSize: '0.8rem', letterSpacing: '0.2em' }}
                >
                  CONTINUE
                </button>
              )}
              <button
                onClick={onClose}
                className="font-title"
                style={{
                  fontSize: '0.8rem',
                  letterSpacing: '0.2em',
                  color: '#7070A0',
                  background: 'none',
                  border: '1px solid rgba(112,112,160,0.3)',
                  padding: '12px 24px',
                  cursor: 'pointer',
                }}
              >
                WITHDRAW
              </button>
            </motion.div>
          )}
        </div>

        {/* Exit zone indicator (right side) */}
        <div
          className="absolute right-0 top-0 bottom-0 pointer-events-none"
          style={{ width: '15%', background: 'linear-gradient(270deg, rgba(8,8,18,0.8), transparent)' }}
          data-zone="exit"
        />
      </div>
    </motion.div>
  );
}