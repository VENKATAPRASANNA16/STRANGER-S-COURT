import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function PlayerFacecam({ isMouseMode }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [hasStream, setHasStream] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const attach = () => {
      // First try to share a stream already open on the page
      const existing = document.querySelectorAll('video');
      for (const v of existing) {
        if (v !== videoRef.current && v.srcObject) {
          try {
            if (videoRef.current) {
              videoRef.current.srcObject = v.srcObject;
              videoRef.current.play().catch(() => {});
              setHasStream(true);
              return;
            }
          } catch (_) {}
        }
      }

      // Fall back: open our own stream
      navigator.mediaDevices
        ?.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' } })
        .then(stream => {
          if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
            setHasStream(true);
          }
        })
        .catch(() => setHasStream(false));
    };

    const t = setTimeout(attach, 2500);
    return () => {
      cancelled = true;
      clearTimeout(t);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 160 }}
      style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        zIndex: 8500,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 6,
      }}
    >
      {/* Outer glow ring */}
      <div style={{
        position: 'relative',
        borderRadius: 14,
        padding: 2,
        background: 'linear-gradient(135deg, rgba(192,160,60,0.8) 0%, rgba(100,60,20,0.4) 40%, rgba(192,57,43,0.6) 100%)',
        boxShadow: '0 0 24px rgba(192,150,40,0.35), 0 0 48px rgba(192,57,43,0.15), 0 8px 32px rgba(0,0,0,0.7)',
      }}>
        {/* Inner frame */}
        <div style={{
          borderRadius: 12,
          overflow: 'hidden',
          width: isMinimized ? 'auto' : 148,
          background: '#08080f',
          border: '1px solid rgba(180,140,40,0.25)',
        }}>

          {!isMinimized && (
            <>
              {/* Video area */}
              <div style={{
                width: 148,
                height: 110,
                position: 'relative',
                background: '#050508',
                overflow: 'hidden',
              }}>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    opacity: hasStream ? 1 : 0,
                    filter: 'contrast(1.05) brightness(0.95) sepia(0.15)',
                  }}
                />

                {/* No-feed placeholder */}
                {!hasStream && (
                  <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    gap: 6,
                    background: 'radial-gradient(ellipse at center, #12101a 0%, #08080f 100%)',
                  }}>
                    {/* Silhouette illustration */}
                    <svg width="44" height="52" viewBox="0 0 44 52" fill="none">
                      <ellipse cx="22" cy="18" rx="13" ry="15" fill="rgba(180,140,50,0.15)" stroke="rgba(180,140,50,0.3)" strokeWidth="1"/>
                      <path d="M4 52 Q4 34 22 34 Q40 34 40 52" fill="rgba(180,140,50,0.1)" stroke="rgba(180,140,50,0.25)" strokeWidth="1"/>
                      <circle cx="22" cy="18" r="5" fill="rgba(180,140,50,0.2)"/>
                    </svg>
                    <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.38rem', color: 'rgba(150,120,40,0.7)', letterSpacing: '0.15em' }}>
                      AWAITING FEED
                    </span>
                  </div>
                )}

                {/* Scanline overlay */}
                <div style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)',
                }} />

                {/* Vignette */}
                <div style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)',
                }} />

                {/* Gold corner brackets */}
                {[
                  { top: 5, left: 5, borderTop: '1.5px solid rgba(192,160,60,0.7)', borderLeft: '1.5px solid rgba(192,160,60,0.7)' },
                  { top: 5, right: 5, borderTop: '1.5px solid rgba(192,160,60,0.7)', borderRight: '1.5px solid rgba(192,160,60,0.7)' },
                  { bottom: 5, left: 5, borderBottom: '1.5px solid rgba(192,160,60,0.7)', borderLeft: '1.5px solid rgba(192,160,60,0.7)' },
                  { bottom: 5, right: 5, borderBottom: '1.5px solid rgba(192,160,60,0.7)', borderRight: '1.5px solid rgba(192,160,60,0.7)' },
                ].map((style, i) => (
                  <div key={i} style={{ position: 'absolute', width: 10, height: 10, ...style }} />
                ))}

                {/* "Analyzing" pulsing status badge */}
                <motion.div
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  style={{
                    position: 'absolute', top: 5, right: 5,
                    background: 'rgba(8,8,15,0.85)',
                    border: '1px solid rgba(192,160,60,0.4)',
                    borderRadius: 3,
                    padding: '2px 5px',
                    display: 'flex', alignItems: 'center', gap: 3,
                  }}
                >
                  <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#c0a030', boxShadow: '0 0 4px #c0a030' }} />
                  <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.32rem', color: 'rgba(192,160,60,0.9)', letterSpacing: '0.12em' }}>
                    ANALYZING
                  </span>
                </motion.div>
              </div>

              {/* Name plate */}
              <div style={{
                padding: '5px 8px 6px',
                borderTop: '1px solid rgba(180,140,40,0.18)',
                background: 'linear-gradient(180deg, #0d0c14 0%, #09090f 100%)',
                textAlign: 'center',
              }}>
                <div style={{ fontFamily: 'Cinzel, serif', fontSize: '0.5rem', letterSpacing: '0.2em', color: 'rgba(220,190,80,0.9)', marginBottom: 1 }}>
                  LORD ALDRIC VANE
                </div>
                <div style={{ fontFamily: 'IM Fell English, serif', fontStyle: 'italic', fontSize: '0.42rem', color: 'rgba(120,100,60,0.8)' }}>
                  The Stranger
                </div>
              </div>
            </>
          )}

          {/* Minimize toggle */}
          <button
            onClick={() => setIsMinimized(m => !m)}
            style={{
              width: '100%',
              padding: '3px 0',
              background: 'rgba(12,10,18,0.95)',
              border: 'none',
              borderTop: '1px solid rgba(180,140,40,0.15)',
              cursor: 'pointer',
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: '0.32rem',
              color: 'rgba(140,110,40,0.6)',
              letterSpacing: '0.15em',
            }}
          >
            {isMinimized ? '▲ SHOW' : '▼ HIDE'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}