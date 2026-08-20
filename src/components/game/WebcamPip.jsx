import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Floating webcam PiP — Zoom-style, top-right corner
export default function WebcamPip({ isMouseMode }) {
  const videoRef = useRef(null);
  const [hasStream, setHasStream] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const streamRef = useRef(null);

  useEffect(() => {
    if (isMouseMode) return;

    const attachStream = () => {
      // Try WebGazer's video first
      const wgVideo = document.querySelector('#webgazerVideoContainer video');
      if (wgVideo?.srcObject && videoRef.current) {
        videoRef.current.srcObject = wgVideo.srcObject;
        setHasStream(true);
        return;
      }
      // Fallback: own getUserMedia
      navigator.mediaDevices?.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' } })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasStream(true);
          }
        })
        .catch(() => setHasStream(false));
    };

    // Delay slightly to let WebGazer init
    const t = setTimeout(attachStream, 1500);
    return () => {
      clearTimeout(t);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [isMouseMode]);

  // Pulse "face detected" from WebGazer face mesh events
  useEffect(() => {
    if (isMouseMode) return;
    const interval = setInterval(() => {
      const overlay = document.querySelector('#webgazerFaceOverlay');
      setFaceDetected(!!overlay && overlay.style.display !== 'none');
    }, 1000);
    return () => clearInterval(interval);
  }, [isMouseMode]);

  if (isMouseMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
      style={{
        position: 'fixed',
        top: 52,
        right: 16,
        zIndex: 50,
        width: 140,
        height: 105,
        borderRadius: 10,
        overflow: 'hidden',
        background: '#080812',
        border: `1.5px solid ${faceDetected ? 'rgba(0,200,200,0.5)' : 'rgba(60,50,80,0.7)'}`,
        boxShadow: faceDetected
          ? '0 0 16px rgba(0,200,200,0.25), 0 4px 20px rgba(0,0,0,0.6)'
          : '0 4px 20px rgba(0,0,0,0.6)',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      {/* Video feed */}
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
          opacity: hasStream ? 0.88 : 0,
        }}
      />

      {/* No stream placeholder */}
      {!hasStream && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1a1a2e', border: '1px solid #2a2a50', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4a4a70" strokeWidth="2">
              <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
          </div>
          <div className="font-mono-game mt-1" style={{ fontSize: '0.5rem', color: '#4a4a70' }}>NO FEED</div>
        </div>
      )}

      {/* Recording dot */}
      <div
        className="absolute"
        style={{
          top: 7,
          left: 8,
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: '#C0392B',
          boxShadow: '0 0 8px #C0392B',
          animation: 'death-pulse 1.2s ease-in-out infinite',
        }}
      />

      {/* Label */}
      <div
        className="absolute bottom-0 left-0 right-0 text-center font-mono-game"
        style={{
          fontSize: '0.42rem',
          color: faceDetected ? 'rgba(0,200,200,0.8)' : 'rgba(112,112,160,0.7)',
          background: 'linear-gradient(0deg, rgba(8,8,18,0.9) 0%, transparent 100%)',
          padding: '4px 0 3px',
          letterSpacing: '0.12em',
          transition: 'color 0.3s',
        }}
      >
        {faceDetected ? '⬤ TRACKING' : 'STANDBY'}
      </div>

      {/* Corner accent lines */}
      <div className="absolute top-0 left-0" style={{ width: 12, height: 12, borderTop: '1.5px solid rgba(0,200,200,0.5)', borderLeft: '1.5px solid rgba(0,200,200,0.5)' }} />
      <div className="absolute top-0 right-0" style={{ width: 12, height: 12, borderTop: '1.5px solid rgba(0,200,200,0.5)', borderRight: '1.5px solid rgba(0,200,200,0.5)' }} />
      <div className="absolute bottom-0 left-0" style={{ width: 12, height: 12, borderBottom: '1.5px solid rgba(0,200,200,0.5)', borderLeft: '1.5px solid rgba(0,200,200,0.5)' }} />
      <div className="absolute bottom-0 right-0" style={{ width: 12, height: 12, borderBottom: '1.5px solid rgba(0,200,200,0.5)', borderRight: '1.5px solid rgba(0,200,200,0.5)' }} />
    </motion.div>
  );
}