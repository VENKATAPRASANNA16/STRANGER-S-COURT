import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Configuration per NPC — art-directed illustrated portrait style
const NPC_CONFIGS = {
  king: {
    skinTone: '#c8956a',
    skinShadow: '#a0714a',
    skinHighlight: '#e8b88a',
    hairColor: '#1a1008',
    hairHighlight: '#3a2818',
    eyeColor: '#2a1a30',
    robeColor: '#5a0818',
    robeShadow: '#3a0410',
    robeHighlight: '#8a1828',
    robeAccent: '#c0a020',
    robeAccent2: '#e8c840',
    bgGradient: ['#2a1040', '#4a1828'],
    hasCrown: true,
    crownColor: '#c0a020',
    crownGem: '#C0392B',
    crownGem2: '#00C8C8',
    hasBeard: true,
    beardColor: '#151008',
    beardHighlight: '#2a2010',
    collarColor: '#e8e0d0',
    collarGem: '#C0392B',
    label: 'KING ALDRATH IV',
    neckJewel: true,
  },
  seraphine: {
    skinTone: '#c8a882',
    skinShadow: '#a0845a',
    skinHighlight: '#e8c8a0',
    hairColor: '#100804',
    hairHighlight: '#281808',
    eyeColor: '#200828',
    robeColor: '#1a0828',
    robeShadow: '#0e0418',
    robeHighlight: '#2a1040',
    robeAccent: '#8040b0',
    robeAccent2: '#c060e0',
    bgGradient: ['#1a0830', '#300850'],
    hasCrown: false,
    hasBeard: false,
    collarColor: '#2a1040',
    collarGem: '#9040c0',
    label: 'SERAPHINE VOSS',
    neckJewel: true,
  },
  queen: {
    skinTone: '#d4b898',
    skinShadow: '#b09070',
    skinHighlight: '#f0d8b8',
    hairColor: '#a87030',
    hairHighlight: '#d09848',
    eyeColor: '#183050',
    robeColor: '#0a1848',
    robeShadow: '#060e30',
    robeHighlight: '#1828680',
    robeAccent: '#7080c0',
    robeAccent2: '#a0b0e0',
    bgGradient: ['#0a1830', '#182848'],
    hasCrown: true,
    crownColor: '#a0a8b0',
    crownGem: '#7080c0',
    crownGem2: '#e8d0a0',
    hasBeard: false,
    collarColor: '#d8d0c0',
    collarGem: '#7080c0',
    label: 'QUEEN ISOLDE',
    neckJewel: true,
  },
  maren: {
    skinTone: '#a88060',
    skinShadow: '#806040',
    skinHighlight: '#c8a080',
    hairColor: '#301808',
    hairHighlight: '#502818',
    eyeColor: '#1a0808',
    robeColor: '#181010',
    robeShadow: '#0c0808',
    robeHighlight: '#281818',
    robeAccent: '#603838',
    robeAccent2: '#804848',
    bgGradient: ['#0c0808', '#201010'],
    hasCrown: false,
    hasBeard: true,
    beardColor: '#301808',
    beardHighlight: '#50280',
    collarColor: '#281818',
    collarGem: '#803030',
    label: 'LORD MAREN',
    neckJewel: false,
    hasScar: true,
  },
  priest: {
    skinTone: '#d0b898',
    skinShadow: '#a89070',
    skinHighlight: '#eed8b8',
    hairColor: '#c8c8c0',
    hairHighlight: '#e8e8e0',
    eyeColor: '#183010',
    robeColor: '#e0dcd0',
    robeShadow: '#c0bca8',
    robeHighlight: '#f8f4ec',
    robeAccent: '#c0a020',
    robeAccent2: '#e0c040',
    bgGradient: ['#101820', '#182030'],
    hasCrown: false,
    hasBeard: false,
    collarColor: '#f0eee8',
    collarGem: '#c0a020',
    label: 'FATHER PEYNE',
    neckJewel: false,
    isElderly: true,
  },
  tam: {
    skinTone: '#c8a870',
    skinShadow: '#a08050',
    skinHighlight: '#e8c890',
    hairColor: '#402808',
    hairHighlight: '#604020',
    eyeColor: '#201008',
    robeColor: '#181008',
    robeShadow: '#0c0804',
    robeHighlight: '#281808',
    robeAccent: '#403020',
    robeAccent2: '#604030',
    bgGradient: ['#0a0808', '#181010'],
    hasCrown: false,
    hasBeard: false,
    collarColor: '#201808',
    collarGem: '#403020',
    label: 'TAM',
    neckJewel: false,
    isChild: true,
  },
};

// Animated eye component — follows gaze / blinks
function AnimatedEye({ cx, cy, rx, ry, color, highlight, blinkPhase }) {
  return (
    <g>
      {/* Sclera */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="white" opacity="0.92" />
      {/* Iris */}
      <ellipse cx={cx} cy={cy} rx={rx * 0.62} ry={ry * 0.7} fill={color} />
      {/* Pupil */}
      <ellipse cx={cx} cy={cy} rx={rx * 0.3} ry={ry * 0.38} fill="#080408" />
      {/* Primary highlight */}
      <ellipse cx={cx - rx * 0.2} cy={cy - ry * 0.25} rx={rx * 0.2} ry={ry * 0.22} fill="white" opacity="0.85" />
      {/* Secondary highlight */}
      <ellipse cx={cx + rx * 0.18} cy={cy + ry * 0.15} rx={rx * 0.08} ry={ry * 0.08} fill="white" opacity="0.4" />
    </g>
  );
}

export default function NPCAvatar3D({ npcId, mood, size = 280 }) {
  const c = NPC_CONFIGS[npcId] || NPC_CONFIGS.maren;
  const [blinkPhase, setBlinkPhase] = useState(0);
  const [breathPhase, setBreathPhase] = useState(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  // Blink animation
  useEffect(() => {
    let timeout;
    const schedBlink = () => {
      timeout = setTimeout(() => {
        setBlinkPhase(1);
        setTimeout(() => setBlinkPhase(0), 110);
        schedBlink();
      }, 2500 + Math.random() * 3000);
    };
    schedBlink();
    return () => clearTimeout(timeout);
  }, []);

  // Breathing animation
  useEffect(() => {
    let frame;
    let t = Math.random() * Math.PI * 2;
    const anim = () => {
      t += 0.012;
      setBreathPhase(Math.sin(t) * 2);
      frame = requestAnimationFrame(anim);
    };
    frame = requestAnimationFrame(anim);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Subtle eye wander
  useEffect(() => {
    let frame;
    let tx = 0, ty = 0;
    let cx = 0, cy = 0;
    const wander = () => {
      if (Math.random() < 0.003) {
        tx = (Math.random() - 0.5) * 2.5;
        ty = (Math.random() - 0.5) * 1.5;
      }
      cx += (tx - cx) * 0.04;
      cy += (ty - cy) * 0.04;
      setEyeOffset({ x: cx, y: cy });
      frame = requestAnimationFrame(wander);
    };
    frame = requestAnimationFrame(wander);
    return () => cancelAnimationFrame(frame);
  }, []);

  const W = size;
  const H = Math.round(size * 1.4);
  const cx = W / 2;

  // Mood-based glow
  const glowColor = mood === 'calm'
    ? 'rgba(0,170,68,0.5)'
    : mood === 'hostile'
      ? 'rgba(192,57,43,0.7)'
      : 'rgba(136,0,204,0.55)';

  const glowSize = mood === 'hostile' ? 30 : 18;

  // Geometry (all relative to W=280, H=392)
  const scale = W / 280;
  const S = (v) => v * scale;

  // Proportions
  const headCX = S(140) + breathPhase * 0.3;
  const headCY = S(c.isChild ? 160 : 152) + breathPhase * 0.5;
  const headRX = S(c.isChild ? 56 : 62);
  const headRY = S(c.isChild ? 65 : 72);

  const eyeY = S(c.isChild ? 153 : 144);
  const leftEyeCX = S(c.isChild ? 114 : 112) + eyeOffset.x;
  const rightEyeCX = S(c.isChild ? 166 : 168) + eyeOffset.x;
  const eyeRX = S(c.isChild ? 10 : 11.5);
  const eyeRY = S(c.isChild ? 10.5 : 12.5);
  const blinkScaleY = blinkPhase === 1 ? 0.05 : 1;

  const noseY1 = S(c.isChild ? 166 : 160);
  const noseY2 = S(c.isChild ? 182 : 178);
  const mouthY = S(c.isChild ? 195 : 192) + breathPhase * 0.3;

  const shoulderY = S(c.isChild ? 230 : 225) + breathPhase;
  const bodyH = H - shoulderY + S(10);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ display: 'block', position: 'absolute', top: 0, left: 0 }}
      >
        <defs>
          {/* Background gradient */}
          <radialGradient id={`bg-${npcId}`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor={c.bgGradient[0]} />
            <stop offset="100%" stopColor={c.bgGradient[1]} />
          </radialGradient>

          {/* Mood glow */}
          <radialGradient id={`mg-${npcId}`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          {/* Curtain gradients for royal background */}
          <linearGradient id={`curtL-${npcId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={c.robeAccent} stopOpacity="0.6" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`curtR-${npcId}`} x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={c.robeAccent} stopOpacity="0.6" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>

          {/* Skin gradient for 3D roundness */}
          <radialGradient id={`skin-${npcId}`} cx="40%" cy="38%" r="60%">
            <stop offset="0%" stopColor={c.skinHighlight} />
            <stop offset="45%" stopColor={c.skinTone} />
            <stop offset="100%" stopColor={c.skinShadow} />
          </radialGradient>

          {/* Hair gradient */}
          <radialGradient id={`hair-${npcId}`} cx="45%" cy="25%" r="60%">
            <stop offset="0%" stopColor={c.hairHighlight} />
            <stop offset="100%" stopColor={c.hairColor} />
          </radialGradient>

          {/* Robe gradient */}
          <linearGradient id={`robe-${npcId}`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={c.robeHighlight} />
            <stop offset="40%" stopColor={c.robeColor} />
            <stop offset="100%" stopColor={c.robeShadow} />
          </linearGradient>

          {/* Rim light effect on face (from side) */}
          <radialGradient id={`rim-${npcId}`} cx="85%" cy="40%" r="50%">
            <stop offset="0%" stopColor="rgba(255,220,160,0.18)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>

          {/* Under-chin shadow */}
          <radialGradient id={`chin-${npcId}`} cx="50%" cy="0%" r="80%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.35)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>

          {/* Clip mask for head */}
          <clipPath id={`headclip-${npcId}`}>
            <ellipse cx={headCX} cy={headCY} rx={headRX + S(2)} ry={headRY + S(2)} />
          </clipPath>
        </defs>

        {/* === BACKGROUND === */}
        <rect width={W} height={H} fill={`url(#bg-${npcId})`} />
        <rect width={W} height={H} fill={`url(#mg-${npcId})`} />

        {/* Dramatic curtains for royal NPCs */}
        {(npcId === 'king' || npcId === 'queen' || npcId === 'seraphine') && (
          <>
            <path d={`M 0 0 Q ${S(35)} ${S(80)}, ${S(20)} ${H}`} fill={`url(#curtL-${npcId})`} opacity="0.55" />
            <path d={`M ${W} 0 Q ${W - S(35)} ${S(80)}, ${W - S(20)} ${H}`} fill={`url(#curtR-${npcId})`} opacity="0.55" />
            {/* Curtain fabric folds */}
            <path d={`M 0 ${S(30)} Q ${S(12)} ${S(100)}, ${S(8)} ${H}`} fill="none" stroke={c.robeAccent} strokeWidth={S(1)} opacity="0.3" />
            <path d={`M ${W} ${S(30)} Q ${W - S(12)} ${S(100)}, ${W - S(8)} ${H}`} fill="none" stroke={c.robeAccent} strokeWidth={S(1)} opacity="0.3" />
          </>
        )}

        {/* === BODY / ROBE === */}
        {/* Shoulder base */}
        <ellipse
          cx={headCX}
          cy={H + S(15)}
          rx={c.isChild ? S(80) : S(105)}
          ry={c.isChild ? S(55) : S(65)}
          fill={`url(#robe-${npcId})`}
        />
        {/* Robe body */}
        <rect
          x={headCX - (c.isChild ? S(78) : S(102))}
          y={shoulderY}
          width={c.isChild ? S(156) : S(204)}
          height={bodyH}
          rx={S(15)}
          fill={`url(#robe-${npcId})`}
        />

        {/* Robe accent center line */}
        <rect
          x={headCX - S(3)}
          y={shoulderY + S(5)}
          width={S(6)}
          height={bodyH - S(5)}
          fill={c.robeAccent}
          opacity={0.5}
        />

        {/* Shoulder edge seam detail */}
        <path
          d={`M ${headCX - S(c.isChild ? 60 : 80)} ${shoulderY + S(8)} Q ${headCX} ${shoulderY - S(8)} ${headCX + S(c.isChild ? 60 : 80)} ${shoulderY + S(8)}`}
          fill="none"
          stroke={c.robeAccent}
          strokeWidth={S(1.5)}
          opacity="0.55"
        />

        {/* Collar */}
        <ellipse
          cx={headCX}
          cy={shoulderY - S(8) + breathPhase * 0.3}
          rx={S(c.isChild ? 35 : 44)}
          ry={S(c.isChild ? 18 : 22)}
          fill={c.collarColor}
          opacity="0.9"
        />
        {/* Collar gem row */}
        {c.neckJewel && [0, 1, 2].map(i => (
          <circle
            key={i}
            cx={headCX + (i - 1) * S(14)}
            cy={shoulderY - S(8) + breathPhase * 0.3}
            r={S(3.5)}
            fill={c.collarGem}
            opacity="0.9"
          />
        ))}

        {/* === NECK === */}
        <rect
          x={headCX - S(c.isChild ? 18 : 22)}
          y={headCY + headRY - S(c.isChild ? 10 : 12)}
          width={S(c.isChild ? 36 : 44)}
          height={S(c.isChild ? 32 : 40)}
          rx={S(8)}
          fill={`url(#skin-${npcId})`}
        />
        {/* Under-chin shadow */}
        <ellipse
          cx={headCX}
          cy={headCY + headRY + S(5)}
          rx={S(c.isChild ? 28 : 34)}
          ry={S(10)}
          fill={`url(#chin-${npcId})`}
          opacity="0.5"
        />

        {/* === HAIR (back layer) === */}
        {/* Back hair volume */}
        <ellipse
          cx={headCX}
          cy={headCY - headRY * 0.35}
          rx={headRX + S(c.isChild ? 8 : 10)}
          ry={headRY * 0.55}
          fill={`url(#hair-${npcId})`}
        />
        {/* Side hair sweeps */}
        <ellipse
          cx={headCX - headRX * 0.85}
          cy={headCY + S(20)}
          rx={S(c.isChild ? 16 : 20)}
          ry={S(c.isChild ? 32 : 42)}
          fill={`url(#hair-${npcId})`}
        />
        <ellipse
          cx={headCX + headRX * 0.85}
          cy={headCY + S(20)}
          rx={S(c.isChild ? 16 : 20)}
          ry={S(c.isChild ? 32 : 42)}
          fill={`url(#hair-${npcId})`}
        />

        {/* === HEAD SHAPE === */}
        {/* Main head */}
        <ellipse
          cx={headCX}
          cy={headCY + breathPhase * 0.5}
          rx={headRX}
          ry={headRY}
          fill={`url(#skin-${npcId})`}
        />
        {/* Rim light */}
        <ellipse
          cx={headCX}
          cy={headCY + breathPhase * 0.5}
          rx={headRX}
          ry={headRY}
          fill={`url(#rim-${npcId})`}
        />
        {/* Cheek blush subtle */}
        <ellipse cx={headCX - S(34)} cy={headCY + S(20)} rx={S(16)} ry={S(10)} fill={c.skinTone} opacity="0.3" />
        <ellipse cx={headCX + S(34)} cy={headCY + S(20)} rx={S(16)} ry={S(10)} fill={c.skinTone} opacity="0.3" />

        {/* === HAIR (top layer) === */}
        <ellipse
          cx={headCX}
          cy={headCY - headRY * 0.55}
          rx={headRX + S(c.isChild ? 4 : 6)}
          ry={headRY * 0.45}
          fill={`url(#hair-${npcId})`}
        />
        {/* Hair part / highlight */}
        <path
          d={`M ${headCX - S(8)} ${headCY - headRY + S(4)} Q ${headCX} ${headCY - headRY * 1.1}, ${headCX + S(8)} ${headCY - headRY + S(4)}`}
          fill="none"
          stroke={c.hairHighlight}
          strokeWidth={S(1.5)}
          opacity="0.6"
        />

        {/* === CROWN === */}
        {c.hasCrown && (
          <g transform={`translate(0, ${breathPhase * 0.5})`}>
            {/* Crown base band */}
            <rect
              x={headCX - S(44)}
              y={headCY - headRY * 0.82}
              width={S(88)}
              height={S(16)}
              rx={S(4)}
              fill={c.crownColor}
            />
            {/* Crown band top line */}
            <rect
              x={headCX - S(44)}
              y={headCY - headRY * 0.82}
              width={S(88)}
              height={S(2.5)}
              rx={S(1)}
              fill={c.crownAccent || c.crownGem2 || c.crownColor}
              opacity="0.7"
            />
            {/* Crown points (5) */}
            {[-2, -1, 0, 1, 2].map((i) => {
              const px = headCX + i * S(18);
              const py = headCY - headRY * 0.82;
              const tipH = i === 0 ? S(32) : Math.abs(i) === 1 ? S(26) : S(20);
              return (
                <polygon
                  key={i}
                  points={`${px - S(7)},${py} ${px},${py - tipH} ${px + S(7)},${py}`}
                  fill={c.crownColor}
                />
              );
            })}
            {/* Crown gems */}
            <circle cx={headCX} cy={headCY - headRY * 0.82 - S(12)} r={S(6.5)} fill={c.crownGem} />
            <circle cx={headCX - S(18)} cy={headCY - headRY * 0.82 - S(6)} r={S(4.5)} fill={c.crownGem2} opacity="0.85" />
            <circle cx={headCX + S(18)} cy={headCY - headRY * 0.82 - S(6)} r={S(4.5)} fill={c.crownGem2} opacity="0.85" />
            {/* Gem highlights */}
            <circle cx={headCX - S(1.5)} cy={headCY - headRY * 0.82 - S(14)} r={S(2)} fill="white" opacity="0.45" />
          </g>
        )}

        {/* === EYEBROWS === */}
        {/* Left brow */}
        <path
          d={`M ${S(c.isChild ? 102 : 98)} ${headCY + S(c.isChild ? -24 : -30) + breathPhase * 0.3} Q ${leftEyeCX} ${headCY + S(c.isChild ? -30 : -38) + breathPhase * 0.3}, ${S(c.isChild ? 126 : 126)} ${headCY + S(c.isChild ? -26 : -32) + breathPhase * 0.3}`}
          fill="none"
          stroke={c.hairColor}
          strokeWidth={S(mood === 'hostile' ? 3.5 : 2.8)}
          strokeLinecap="round"
          transform={mood === 'hostile' ? `rotate(-8, ${leftEyeCX}, ${eyeY})` : ''}
        />
        {/* Right brow */}
        <path
          d={`M ${S(c.isChild ? 154 : 154)} ${headCY + S(c.isChild ? -26 : -32) + breathPhase * 0.3} Q ${rightEyeCX} ${headCY + S(c.isChild ? -30 : -38) + breathPhase * 0.3}, ${S(c.isChild ? 178 : 182)} ${headCY + S(c.isChild ? -24 : -30) + breathPhase * 0.3}`}
          fill="none"
          stroke={c.hairColor}
          strokeWidth={S(mood === 'hostile' ? 3.5 : 2.8)}
          strokeLinecap="round"
          transform={mood === 'hostile' ? `rotate(8, ${rightEyeCX}, ${eyeY})` : ''}
        />

        {/* === EYES === */}
        {/* Eye shadow / lid */}
        <ellipse
          cx={leftEyeCX}
          cy={eyeY + eyeOffset.y - S(1)}
          rx={eyeRX + S(2)}
          ry={(eyeRY + S(2)) * blinkScaleY}
          fill={c.skinShadow}
          opacity="0.25"
        />
        <ellipse
          cx={rightEyeCX}
          cy={eyeY + eyeOffset.y - S(1)}
          rx={eyeRX + S(2)}
          ry={(eyeRY + S(2)) * blinkScaleY}
          fill={c.skinShadow}
          opacity="0.25"
        />

        {/* Left eye */}
        <g style={{ transform: `scaleY(${blinkScaleY})`, transformOrigin: `${leftEyeCX}px ${eyeY + eyeOffset.y}px` }}>
          <AnimatedEye
            cx={leftEyeCX}
            cy={eyeY + eyeOffset.y}
            rx={eyeRX}
            ry={eyeRY}
            color={c.eyeColor}
            highlight="white"
            blinkPhase={blinkPhase}
          />
        </g>
        {/* Right eye */}
        <g style={{ transform: `scaleY(${blinkScaleY})`, transformOrigin: `${rightEyeCX}px ${eyeY + eyeOffset.y}px` }}>
          <AnimatedEye
            cx={rightEyeCX}
            cy={eyeY + eyeOffset.y}
            rx={eyeRX}
            ry={eyeRY}
            color={c.eyeColor}
            highlight="white"
            blinkPhase={blinkPhase}
          />
        </g>
        {/* Eyelash upper line */}
        <path
          d={`M ${leftEyeCX - eyeRX} ${eyeY + eyeOffset.y - eyeRY * 0.7} Q ${leftEyeCX} ${eyeY + eyeOffset.y - eyeRY * 1.1}, ${leftEyeCX + eyeRX} ${eyeY + eyeOffset.y - eyeRY * 0.7}`}
          fill="none"
          stroke={c.hairColor}
          strokeWidth={S(1.8)}
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d={`M ${rightEyeCX - eyeRX} ${eyeY + eyeOffset.y - eyeRY * 0.7} Q ${rightEyeCX} ${eyeY + eyeOffset.y - eyeRY * 1.1}, ${rightEyeCX + eyeRX} ${eyeY + eyeOffset.y - eyeRY * 0.7}`}
          fill="none"
          stroke={c.hairColor}
          strokeWidth={S(1.8)}
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* === NOSE === */}
        <path
          d={`M ${headCX - S(c.isChild ? 8 : 10)} ${noseY1 + breathPhase * 0.4} L ${headCX - S(c.isChild ? 12 : 14)} ${noseY2 + breathPhase * 0.4} Q ${headCX} ${noseY2 + S(c.isChild ? 6 : 8) + breathPhase * 0.4} ${headCX + S(c.isChild ? 12 : 14)} ${noseY2 + breathPhase * 0.4} L ${headCX + S(c.isChild ? 8 : 10)} ${noseY1 + breathPhase * 0.4}`}
          fill="none"
          stroke={c.skinShadow}
          strokeWidth={S(1.8)}
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Nose tip shadow */}
        <ellipse
          cx={headCX}
          cy={noseY2 + S(c.isChild ? 4 : 5) + breathPhase * 0.4}
          rx={S(c.isChild ? 10 : 12)}
          ry={S(c.isChild ? 5 : 6)}
          fill={c.skinShadow}
          opacity="0.18"
        />

        {/* === MOUTH === */}
        {/* Upper lip */}
        <path
          d={`M ${headCX - S(c.isChild ? 16 : 20)} ${mouthY} Q ${headCX - S(c.isChild ? 6 : 8)} ${mouthY - S(c.isChild ? 5 : 6)}, ${headCX} ${mouthY - S(c.isChild ? 3 : 4)} Q ${headCX + S(c.isChild ? 6 : 8)} ${mouthY - S(c.isChild ? 5 : 6)}, ${headCX + S(c.isChild ? 16 : 20)} ${mouthY}`}
          fill={c.skinShadow}
          opacity="0.6"
        />
        {/* Mouth line */}
        <path
          d={`M ${headCX - S(c.isChild ? 18 : 22)} ${mouthY + S(2)} Q ${headCX} ${mood === 'calm' ? mouthY + S(c.isChild ? 8 : 10) : mood === 'hostile' ? mouthY - S(2) : mouthY + S(3)}, ${headCX + S(c.isChild ? 18 : 22)} ${mouthY + S(2)}`}
          fill="none"
          stroke="#7a4838"
          strokeWidth={S(2)}
          strokeLinecap="round"
        />
        {/* Lower lip highlight */}
        <ellipse
          cx={headCX}
          cy={mouthY + S(c.isChild ? 10 : 12)}
          rx={S(c.isChild ? 10 : 13)}
          ry={S(c.isChild ? 4 : 5)}
          fill={c.skinTone}
          opacity="0.35"
        />

        {/* === BEARD === */}
        {c.hasBeard && (
          <>
            <ellipse
              cx={headCX}
              cy={headCY + headRY * 0.6 + breathPhase * 0.3}
              rx={S(34)}
              ry={S(28)}
              fill={c.beardColor || c.hairColor}
            />
            {/* Beard highlight / texture */}
            <path
              d={`M ${headCX - S(20)} ${headCY + headRY * 0.35 + breathPhase * 0.3} Q ${headCX} ${headCY + headRY * 0.75 + breathPhase * 0.3}, ${headCX + S(20)} ${headCY + headRY * 0.35 + breathPhase * 0.3}`}
              fill="none"
              stroke={c.beardHighlight || c.hairHighlight}
              strokeWidth={S(1.2)}
              opacity="0.45"
            />
            <path
              d={`M ${headCX - S(12)} ${headCY + headRY * 0.45 + breathPhase * 0.3} Q ${headCX} ${headCY + headRY * 0.85 + breathPhase * 0.3}, ${headCX + S(12)} ${headCY + headRY * 0.45 + breathPhase * 0.3}`}
              fill="none"
              stroke={c.beardHighlight || c.hairHighlight}
              strokeWidth={S(1)}
              opacity="0.3"
            />
          </>
        )}

        {/* === SCAR (Maren) === */}
        {c.hasScar && (
          <path
            d={`M ${headCX + S(22)} ${headCY - S(20)} L ${headCX + S(18)} ${headCY + S(8)}`}
            fill="none"
            stroke={c.skinShadow}
            strokeWidth={S(2)}
            strokeLinecap="round"
            opacity="0.7"
          />
        )}

        {/* === ELDERLY wrinkles (Father Peyne) === */}
        {c.isElderly && (
          <>
            <path d={`M ${leftEyeCX + eyeRX} ${eyeY + S(5)} Q ${leftEyeCX + S(20)} ${eyeY + S(14)}, ${leftEyeCX + S(16)} ${eyeY + S(24)}`}
              fill="none" stroke={c.skinShadow} strokeWidth={S(1)} opacity="0.45" strokeLinecap="round" />
            <path d={`M ${rightEyeCX - eyeRX} ${eyeY + S(5)} Q ${rightEyeCX - S(20)} ${eyeY + S(14)}, ${rightEyeCX - S(16)} ${eyeY + S(24)}`}
              fill="none" stroke={c.skinShadow} strokeWidth={S(1)} opacity="0.45" strokeLinecap="round" />
            {/* Forehead lines */}
            <path d={`M ${headCX - S(28)} ${headCY - S(28)} Q ${headCX} ${headCY - S(32)}, ${headCX + S(28)} ${headCY - S(28)}`}
              fill="none" stroke={c.skinShadow} strokeWidth={S(0.8)} opacity="0.3" />
          </>
        )}

        {/* === MOOD OVERLAY (hostile flare) === */}
        {mood === 'hostile' && (
          <ellipse
            cx={headCX}
            cy={headCY}
            rx={headRX + S(15)}
            ry={headRY + S(15)}
            fill="none"
            stroke="rgba(192,57,43,0.35)"
            strokeWidth={S(3)}
          />
        )}

        {/* Bottom vignette fade */}
        <defs>
          <linearGradient id={`fade-${npcId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="60%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(8,8,18,0.95)" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill={`url(#fade-${npcId})`} />
      </svg>
    </div>
  );
}