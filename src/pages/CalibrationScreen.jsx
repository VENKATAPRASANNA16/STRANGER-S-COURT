import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DOT_POSITIONS = [
  { x: 10, y: 15 }, { x: 50, y: 15 }, { x: 90, y: 15 },
  { x: 10, y: 50 }, { x: 50, y: 50 }, { x: 90, y: 50 },
  { x: 10, y: 85 }, { x: 50, y: 85 }, { x: 90, y: 85 },
];

const INSTRUCTIONS = [
  'Look at each glowing dot, then click it.',
  'Keep your head still and move only your eyes.',
  'The more accurately you click, the better the tracking.',
];

export default function CalibrationScreen({ onComplete, onMouseMode }) {
  const [currentDot, setCurrentDot] = useState(0);
  const [clickedDots, setClickedDots] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const [webgazerStatus, setWebgazerStatus] = useState('loading');
  const [instrIdx, setInstrIdx] = useState(0);
  const videoRef = useRef(null);
  const loadAttemptedRef = useRef(false);
  const streamRef = useRef(null);

  // Rotate instructions
  useEffect(() => {
    const t = setInterval(() => setInstrIdx(i => (i + 1) % INSTRUCTIONS.length), 3500);
    return () => clearInterval(t);
  }, []);

  // Load WebGazer
  useEffect(() => {
    if (loadAttemptedRef.current) return;
    loadAttemptedRef.current = true;

    const load = async () => {
      try {
        if (!window.webgazer) {
          const script = document.createElement('script');
          script.src = 'https://webgazer.cs.brown.edu/webgazer.js';
          script.async = true;
          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
            setTimeout(reject, 10000);
          });
        }
        if (window.webgazer) {
          await window.webgazer.setTracker('TFFaceMesh').begin();
          window.webgazer.showVideoPreview(false);
          window.webgazer.showFaceOverlay(false);
          window.webgazer.showFaceFeedbackBox(false);
          setWebgazerStatus('ready');
          // Attach camera to our preview
          setTimeout(() => {
            const wgVid = document.querySelector('#webgazerVideoContainer video');
            if (wgVid?.srcObject && videoRef.current) {
              videoRef.current.srcObject = wgVid.srcObject;
            }
          }, 1000);
        } else {
          throw new Error('WebGazer unavailable');
        }
      } catch (err) {
        console.warn('WebGazer failed:', err);
        setWebgazerStatus('failed');
        // Try own camera for preview
        navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' } })
          .then(s => { streamRef.current = s; if (videoRef.current) videoRef.current.srcObject = s; })
          .catch(() => {});
      }
    };
    load();

    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  const handleDotClick = useCallback((index) => {
    if (index !== currentDot) return;
    if (window.webgazer && webgazerStatus === 'ready') {
      const el = document.getElementById(`calib-dot-${index}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        window.webgazer.recordScreenPosition(rect.left + rect.width / 2, rect.top + rect.height / 2, 'click');
      }
    }
    const newClicked = [...clickedDots, index];
    setClickedDots(newClicked);
    if (index < DOT_POSITIONS.length - 1) {
      setCurrentDot(index + 1);
    } else {
      setTimeout(() => setIsComplete(true), 400);
    }
  }, [currentDot, clickedDots, webgazerStatus]);

  const handleMouseMode = () => {
    if (window.webgazer) try { window.webgazer.end(); } catch(e) {}
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    onMouseMode();
  };

  const progress = Math.round((clickedDots.length / DOT_POSITIONS.length) * 100);

  return (
    <div className="fixed inset-0 flex" style={{ background: '#080812' }}>
      {/* Left — camera preview panel */}
      <div
        className="flex-shrink-0 flex flex-col items-center justify-center"
        style={{
          width: 220,
          background: 'rgba(8,8,22,0.95)',
          borderRight: '1px solid rgba(30,30,64,0.6)',
          padding: '24px 16px',
          gap: 16,
        }}
      >
        {/* Camera box */}
        <div
          style={{
            width: 180,
            height: 135,
            borderRadius: 10,
            overflow: 'hidden',
            background: '#0a0a1c',
            border: `1.5px solid ${webgazerStatus === 'ready' ? 'rgba(0,200,200,0.4)' : 'rgba(60,50,80,0.5)'}`,
            boxShadow: webgazerStatus === 'ready' ? '0 0 16px rgba(0,200,200,0.2)' : 'none',
            position: 'relative',
            transition: 'border-color 0.4s, box-shadow 0.4s',
          }}
        >
          <video
            ref={videoRef}
            autoPlay muted playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', opacity: 0.88 }}
          />
          {/* Corner brackets */}
          {['tl','tr','bl','br'].map(pos => (
            <div key={pos} className="absolute" style={{
              top: pos.startsWith('t') ? 6 : undefined,
              bottom: pos.startsWith('b') ? 6 : undefined,
              left: pos.endsWith('l') ? 6 : undefined,
              right: pos.endsWith('r') ? 6 : undefined,
              width: 14, height: 14,
              borderTop: pos.startsWith('t') ? '2px solid rgba(0,200,200,0.6)' : undefined,
              borderBottom: pos.startsWith('b') ? '2px solid rgba(0,200,200,0.6)' : undefined,
              borderLeft: pos.endsWith('l') ? '2px solid rgba(0,200,200,0.6)' : undefined,
              borderRight: pos.endsWith('r') ? '2px solid rgba(0,200,200,0.6)' : undefined,
            }} />
          ))}
          {/* Rec dot */}
          <div className="absolute" style={{ top: 8, left: 8, width: 7, height: 7, borderRadius: '50%', background: '#C0392B', boxShadow: '0 0 8px #C0392B', animation: 'death-pulse 1.2s infinite' }} />
          {/* Status label */}
          <div className="absolute bottom-0 left-0 right-0 text-center font-mono-game" style={{ fontSize: '0.42rem', color: webgazerStatus === 'ready' ? 'rgba(0,200,200,0.8)' : 'rgba(112,112,160,0.6)', background: 'rgba(8,8,18,0.85)', padding: '3px 0', letterSpacing: '0.12em' }}>
            {webgazerStatus === 'loading' ? 'INITIALIZING...' : webgazerStatus === 'ready' ? '⬤ EYE TRACKING' : 'CAMERA STANDBY'}
          </div>
        </div>

        {/* Status text */}
        <div className="text-center">
          <div className="font-title mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.15em', color: '#EEECff' }}>
            {webgazerStatus === 'loading' ? 'LOADING...' : webgazerStatus === 'ready' ? 'READY' : 'MOUSE MODE'}
          </div>
          <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.65rem', lineHeight: 1.6 }}>
            {webgazerStatus === 'loading' && 'Connecting to webcam...'}
            {webgazerStatus === 'ready' && 'Eye tracking active. Position your face in the frame.'}
            {webgazerStatus === 'failed' && 'Webcam unavailable. Click dots to continue.'}
          </div>
        </div>

        {/* Instruction rotation */}
        <div style={{ background: '#111128', border: '1px solid rgba(30,30,64,0.6)', borderRadius: 6, padding: '10px 12px', minHeight: 60, display: 'flex', alignItems: 'center' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={instrIdx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="font-serif-game italic text-center"
              style={{ color: '#9a9ab8', fontSize: '0.7rem', lineHeight: 1.7 }}
            >
              {INSTRUCTIONS[instrIdx]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress */}
        <div style={{ width: '100%' }}>
          <div className="flex justify-between mb-1">
            <span className="font-mono-game" style={{ fontSize: '0.55rem', color: '#7070A0' }}>CALIBRATION</span>
            <span className="font-mono-game" style={{ fontSize: '0.55rem', color: '#00C8C8' }}>{progress}%</span>
          </div>
          <div style={{ height: 4, background: '#111128', border: '1px solid #1e1e40', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              style={{ height: '100%', background: 'linear-gradient(90deg, #C0392B, #00C8C8)', borderRadius: 2 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Mouse mode skip */}
        <button onClick={handleMouseMode} className="font-mono-game" style={{ color: '#4a4a70', fontSize: '0.6rem', textDecoration: 'underline', cursor: 'pointer', background: 'none', border: 'none', marginTop: 4 }}>
          Skip — use mouse mode
        </button>
      </div>

      {/* Right — dot grid */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="text-center pt-8 pb-4 flex-shrink-0">
          <div className="font-title mb-1" style={{ fontSize: '1.4rem', letterSpacing: '0.25em', color: '#EEECff', textShadow: '0 0 30px rgba(0,200,200,0.3)' }}>
            GAZE CALIBRATION
          </div>
          <div className="font-serif-game italic" style={{ color: '#7070A0', fontSize: '0.8rem' }}>
            Dot {Math.min(currentDot + 1, DOT_POSITIONS.length)} of {DOT_POSITIONS.length} —{' '}
            {isComplete ? 'complete' : 'look at the glowing dot, then click it'}
          </div>
        </div>

        {/* Dot field */}
        <div className="relative flex-1" style={{ margin: '0 4%', marginBottom: 24 }}>
          {/* Grid guide lines */}
          <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%', opacity: 0.06 }}>
            {[10, 50, 90].map(x => (
              <line key={`vg-${x}`} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="#00C8C8" strokeWidth="1" strokeDasharray="4,6" />
            ))}
            {[15, 50, 85].map(y => (
              <line key={`hg-${y}`} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="#00C8C8" strokeWidth="1" strokeDasharray="4,6" />
            ))}
          </svg>

          {DOT_POSITIONS.map((pos, i) => {
            const isActive = i === currentDot && !isComplete;
            const isClicked = clickedDots.includes(i);

            return (
              <motion.button
                key={i}
                id={`calib-dot-${i}`}
                onClick={() => handleDotClick(i)}
                className="absolute rounded-full"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: isActive ? 34 : 22,
                  height: isActive ? 34 : 22,
                  background: isClicked ? '#00aa44' : isActive ? '#00C8C8' : '#1a1a40',
                  border: isActive ? '2px solid #00C8C8' : isClicked ? '2px solid #00aa44' : '1px solid #2a2a60',
                  cursor: isActive ? 'crosshair' : 'default',
                  boxShadow: isActive
                    ? '0 0 24px rgba(0,200,200,0.9), 0 0 48px rgba(0,200,200,0.4)'
                    : isClicked ? '0 0 10px rgba(0,170,68,0.5)' : 'none',
                  transition: 'all 0.25s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                animate={isActive ? { scale: [1, 1.15, 1], boxShadow: ['0 0 24px rgba(0,200,200,0.9)', '0 0 40px rgba(0,200,200,1)', '0 0 24px rgba(0,200,200,0.9)'] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {isClicked && <span style={{ color: '#fff', fontSize: 12, lineHeight: 1 }}>✓</span>}
                {isActive && (
                  <div className="absolute inset-0 rounded-full" style={{ background: 'rgba(0,200,200,0.15)', animation: 'ping 1s ease-in-out infinite' }} />
                )}
                {/* Dot index label */}
                {!isClicked && !isActive && (
                  <span style={{ color: '#3a3a70', fontSize: 9 }}>{i + 1}</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Completion overlay */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 flex flex-col items-center justify-center z-50"
            style={{ background: 'rgba(8,8,18,0.96)' }}
          >
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
              <div className="font-title text-center mb-3" style={{ fontSize: '2rem', color: '#00C8C8', letterSpacing: '0.2em', textShadow: '0 0 40px rgba(0,200,200,0.5)' }}>
                CALIBRATION COMPLETE
              </div>
              <div className="font-serif-game italic text-center mb-8" style={{ color: '#7070A0' }}>
                The court awaits your presence.
              </div>
              <div style={{ width: 80, height: 1, background: 'linear-gradient(90deg, transparent, #C0392B, transparent)', margin: '0 auto 32px' }} />
              <div className="flex justify-center">
                <button className="btn-game font-title" style={{ letterSpacing: '0.25em' }} onClick={() => onComplete(webgazerStatus === 'failed')}>
                  ENTER THE COURT
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}