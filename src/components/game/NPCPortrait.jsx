import { motion } from 'framer-motion';
import { computeNPCMood } from '@/lib/gameData';
import { NPC_IMAGES } from '@/lib/npcImages';

// NPC avatar configs — flat/cute style matching the screenshot
const NPC_CONFIGS = {
  king: {
    skinTone: '#d4a870', hairColor: '#8a8080', eyeColor: '#3a2a10',
    hasCrown: true, hasBeard: true, beardColor: '#8a8080',
    robe: '#8a1520', robeAccent: '#c0a030', bodyWidth: 54,
  },
  seraphine: {
    skinTone: '#c8a878', hairColor: '#2a1a08', eyeColor: '#302040',
    hasCrown: false, hasBeard: false,
    robe: '#2a0a3a', robeAccent: '#9040c0', bodyWidth: 48,
  },
  queen: {
    skinTone: '#dab898', hairColor: '#c09050', eyeColor: '#304828',
    hasCrown: true, hasBeard: false,
    robe: '#0a1a50', robeAccent: '#7080c0', bodyWidth: 50,
  },
  maren: {
    skinTone: '#b08860', hairColor: '#3a2010', eyeColor: '#3a2010',
    hasBeard: true, beardColor: '#3a2010', hasCrown: false,
    robe: '#201820', robeAccent: '#604040', bodyWidth: 52,
  },
  priest: {
    skinTone: '#d0c0a0', hairColor: '#d8d8d0', eyeColor: '#505060',
    hasBeard: false, hasCrown: false,
    robe: '#e8e8d8', robeAccent: '#c0a020', bodyWidth: 46,
  },
  tam: {
    skinTone: '#c8aa78', hairColor: '#5a3810', eyeColor: '#3a4a20',
    hasBeard: false, hasCrown: false,
    robe: '#3a2010', robeAccent: '#5a4020', bodyWidth: 36, isChild: true,
  },
};

function NPCAvatar({ npcId, mood }) {
  const c = NPC_CONFIGS[npcId] || NPC_CONFIGS.maren;
  const isChild = c.isChild;

  // Dimensions
  const headCY = isChild ? 62 : 58;
  const headRX = isChild ? 22 : 28;
  const headRY = isChild ? 26 : 32;
  const eyeY = isChild ? 60 : 56;
  const noseY1 = isChild ? 68 : 65;
  const noseY2 = isChild ? 74 : 72;
  const mouthY = isChild ? 80 : 77;
  const bodyY = isChild ? 88 : 86;
  const bodyH = isChild ? 72 : 74;

  // Mood colors
  const bgTint = mood === 'hostile' ? 'rgba(120,20,20,0.25)' : mood === 'suspicious' ? 'rgba(80,0,120,0.2)' : 'rgba(30,20,60,0.3)';
  const wallColor = mood === 'hostile' ? '#1a0808' : mood === 'suspicious' ? '#100818' : '#0e0a18';

  return (
    <svg viewBox="0 0 120 160" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <radialGradient id={`nbg-${npcId}`} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor={bgTint} />
          <stop offset="100%" stopColor={wallColor} />
        </radialGradient>
        <radialGradient id={`ngl-${npcId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200,120,30,0.1)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        {/* Stone wall lines */}
      </defs>

      {/* Dark room background with stone blocks */}
      <rect width="120" height="160" fill={`url(#nbg-${npcId})`} />

      {/* Subtle stone wall blocks */}
      {[0,1,2,3].map(row => [0,1].map(col => (
        <rect key={`b${row}${col}`} x={col*62-2} y={row*42} width={58} height={38}
          fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
      )))}

      {/* Torch glow from above */}
      <rect width="120" height="160" fill={`url(#ngl-${npcId})`} />
      <ellipse cx="60" cy="5" rx="55" ry="18" fill="rgba(200,130,30,0.07)" />

      {/* BODY */}
      <rect
        x={(120 - c.bodyWidth) / 2}
        y={bodyY}
        width={c.bodyWidth}
        height={bodyH}
        rx={8}
        fill={c.robe}
      />
      {/* Collar/robe trim */}
      <rect x={60 - 2} y={bodyY} width={4} height={bodyH * 0.85} fill={c.robeAccent} opacity="0.5" rx="1" />
      <rect x={(120 - c.bodyWidth) / 2} y={bodyY + 8} width={c.bodyWidth} height={3} fill={c.robeAccent} opacity="0.25" />

      {/* NECK */}
      <rect x={54} y={bodyY - 10} width={12} height={15} rx={4} fill={c.skinTone} />

      {/* HEAD — round, cartoon style */}
      <ellipse cx="60" cy={headCY} rx={headRX} ry={headRY} fill={c.skinTone} />

      {/* HAIR */}
      {!c.hasCrown && (
        <ellipse cx="60" cy={headCY - headRY + 4} rx={headRX + 2} ry={isChild ? 10 : 13} fill={c.hairColor} />
      )}
      {c.hairColor === '#c09050' /* queen updo */ && (
        <ellipse cx="60" cy={headCY - headRY - 2} rx={12} ry={9} fill={c.hairColor} />
      )}
      {/* Seraphine long side hair */}
      {npcId === 'seraphine' && (
        <>
          <rect x={30} y={headCY - 10} width={8} height={36} rx={4} fill={c.hairColor} />
          <rect x={82} y={headCY - 10} width={8} height={36} rx={4} fill={c.hairColor} />
        </>
      )}
      {/* Priest tonsure */}
      {npcId === 'priest' && (
        <ellipse cx="60" cy={headCY - headRY + 6} rx={14} ry={9} fill={c.skinTone} />
      )}

      {/* CROWN */}
      {c.hasCrown && (
        <g>
          <rect x={60 - headRX + 2} y={headCY - headRY - 4} width={(headRX - 2) * 2} height={10} rx={3} fill="#c8a820" />
          {[0, 1, 2].map(i => (
            <polygon key={i}
              points={`${60 - headRX + 6 + i * 16},${headCY - headRY - 4} ${60 - headRX + 14 + i * 16},${headCY - headRY - 18} ${60 - headRX + 22 + i * 16},${headCY - headRY - 4}`}
              fill="#c8a820"
            />
          ))}
          <circle cx="60" cy={headCY - headRY - 14} r={3.5} fill="#C0392B" />
          <circle cx={60 - headRX + 10} cy={headCY - headRY - 8} r={2} fill="#00C8C8" opacity="0.8" />
          <circle cx={60 + headRX - 10} cy={headCY - headRY - 8} r={2} fill="#00C8C8" opacity="0.8" />
        </g>
      )}

      {/* EYES — large, expressive */}
      <ellipse cx="47" cy={eyeY} rx={6} ry={isChild ? 6.5 : 6} fill="white" />
      <ellipse cx="73" cy={eyeY} rx={6} ry={isChild ? 6.5 : 6} fill="white" />
      {/* Iris */}
      <ellipse cx="47" cy={eyeY} rx={4} ry={4.5} fill={c.eyeColor} />
      <ellipse cx="73" cy={eyeY} rx={4} ry={4.5} fill={c.eyeColor} />
      {/* Pupil */}
      <ellipse cx="47" cy={eyeY} rx={2} ry={2.5} fill="#0a0810" />
      <ellipse cx="73" cy={eyeY} rx={2} ry={2.5} fill="#0a0810" />
      {/* Highlight */}
      <ellipse cx="48.5" cy={eyeY - 1.5} rx={1.2} ry={1.2} fill="white" opacity="0.8" />
      <ellipse cx="74.5" cy={eyeY - 1.5} rx={1.2} ry={1.2} fill="white" opacity="0.8" />
      {/* Eyebrows */}
      <path d={`M 42 ${eyeY - 8} Q 47 ${eyeY - 10} 52 ${eyeY - 8}`} fill="none" stroke={c.hairColor} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M 68 ${eyeY - 8} Q 73 ${eyeY - 10} 78 ${eyeY - 8}`} fill="none" stroke={c.hairColor} strokeWidth="1.5" strokeLinecap="round" />

      {/* NOSE — small dot/line */}
      <ellipse cx="60" cy={noseY1 + 2} rx="2" ry="1.5" fill="rgba(0,0,0,0.12)" />

      {/* MOUTH */}
      <path
        d={mood === 'hostile'
          ? `M 54 ${mouthY + 2} Q 60 ${mouthY - 2} 66 ${mouthY + 2}`
          : mood === 'suspicious'
            ? `M 54 ${mouthY} Q 60 ${mouthY + 1} 66 ${mouthY}`
            : `M 54 ${mouthY} Q 60 ${mouthY + 4} 66 ${mouthY}`}
        fill="none"
        stroke={mood === 'hostile' ? '#7a2010' : '#8a6050'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* BEARD */}
      {c.hasBeard && (
        <ellipse cx="60" cy={headCY + headRY - 6} rx={headRX - 4} ry={10} fill={c.beardColor} opacity="0.65" />
      )}

      {/* Hostile mood tint */}
      {mood === 'hostile' && <rect width="120" height="160" fill="rgba(192,57,43,0.06)" />}
      {mood === 'suspicious' && <rect width="120" height="160" fill="rgba(100,0,180,0.06)" />}
    </svg>
  );
}

export default function NPCPortrait({ npc, state, onClick, isActive }) {
  const mood = computeNPCMood(state.trust, state.suspicion);
  const glowClass = mood === 'calm' ? 'npc-glow-calm' : mood === 'hostile' ? 'npc-glow-hostile' : 'npc-glow-suspicious';

  return (
    <motion.div
      onClick={onClick}
      className={`npc-portrait cursor-pointer select-none ${glowClass}`}
      style={{
        borderRadius: 10,
        border: `1px solid ${mood === 'hostile' ? 'rgba(192,57,43,0.4)' : mood === 'suspicious' ? 'rgba(136,0,204,0.4)' : 'rgba(30,30,64,0.8)'}`,
        background: '#0a0a1c',
        overflow: 'hidden',
        width: '100%',
        transition: 'border-color 0.5s',
      }}
      whileHover={{ scale: 1.04, transition: { duration: 0.18 } }}
      animate={isActive ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {/* Portrait area */}
      <div style={{ aspectRatio: '3/4', position: 'relative', overflow: 'hidden', background: '#080812' }}>
        <img
          src={NPC_IMAGES[npc.id]}
          alt={npc.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            display: 'block',
          }}
        />
        {/* Mood tint overlay */}
        {mood === 'hostile' && <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(192,57,43,0.12)' }} />}
        {mood === 'suspicious' && <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(100,0,180,0.10)' }} />}
        {/* Torch flicker overlay */}
        <div
          className="absolute inset-0 candle-flicker-slow pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(200,120,30,0.08) 0%, transparent 55%)' }}
        />
        {/* Active indicator */}
        {isActive && (
          <div className="absolute inset-0 pointer-events-none" style={{ border: '2px solid rgba(0,200,200,0.5)', borderRadius: 'inherit' }} />
        )}
      </div>

      {/* Name plate */}
      <div style={{ background: 'rgba(6,6,16,0.95)', borderTop: '1px solid rgba(30,30,64,0.7)', padding: '6px 8px 7px' }}>
        <div className="font-title text-center" style={{ fontSize: '0.65rem', letterSpacing: '0.12em', color: '#EEECff', marginBottom: 1 }}>
          {npc.name.toUpperCase()}
        </div>
        <div className="font-serif-game italic text-center" style={{ fontSize: '0.58rem', color: '#7070A0', marginBottom: 6 }}>
          {npc.title}
        </div>

        {/* Trust bar */}
        <div className="mb-1.5">
          <div className="flex justify-between" style={{ marginBottom: 2 }}>
            <span className="font-mono-game" style={{ fontSize: '0.5rem', color: '#00aa44', letterSpacing: '0.1em' }}>TRUST</span>
            <span className="font-mono-game" style={{ fontSize: '0.5rem', color: '#00aa44' }}>{Math.round(state.trust)}</span>
          </div>
          <div style={{ height: 3, background: '#111128', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              style={{ height: '100%', background: 'linear-gradient(90deg, #004a1a, #00cc55)', borderRadius: 2 }}
              animate={{ width: `${Math.min(100, state.trust)}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
        </div>

        {/* Suspicion bar */}
        <div>
          <div className="flex justify-between" style={{ marginBottom: 2 }}>
            <span className="font-mono-game" style={{ fontSize: '0.5rem', color: '#C0392B', letterSpacing: '0.1em' }}>SUSPICION</span>
            <span className="font-mono-game" style={{ fontSize: '0.5rem', color: '#C0392B' }}>{Math.round(state.suspicion)}</span>
          </div>
          <div style={{ height: 3, background: '#111128', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              style={{ height: '100%', background: 'linear-gradient(90deg, #5a0808, #C0392B)', borderRadius: 2 }}
              animate={{ width: `${Math.min(100, state.suspicion)}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}