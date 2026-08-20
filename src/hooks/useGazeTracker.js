import { useState, useEffect, useRef, useCallback } from 'react';

// Gaze tracker hook — supports WebGazer (webcam) and mouse fallback
export function useGazeTracker() {
  const [isReady, setIsReady] = useState(false);
  const [isMouseMode, setIsMouseMode] = useState(false);
  const [gazePoint, setGazePoint] = useState({ x: 0, y: 0 });
  const [currentZone, setCurrentZone] = useState('neutral');
  const [gazeHistory, setGazeHistory] = useState([]); // array of {x,y} for heatmap
  const [gazeMetrics, setGazeMetrics] = useState({
    eye_contact_ratio: 0,
    avoidance_score: 0,
    scan_rate: 0,
    weapon_attention: 0,
  });

  const aoiRectsRef = useRef([]);
  const zoneTimersRef = useRef({});
  const npcZoneTimersRef = useRef({}); // { npcId: { face: ms, weapon: ms } }
  const zoneChangesRef = useRef(0);
  const lastZoneRef = useRef('neutral');
  const totalFixationsRef = useRef(0);
  const sessionStartRef = useRef(Date.now());
  const animFrameRef = useRef(null);
  const gazePointRef = useRef({ x: 0, y: 0 });
  const webgazerLoadedRef = useRef(false);

  const setAOIRects = useCallback((rects) => {
    aoiRectsRef.current = rects;
  }, []);

  const processGazePoint = useCallback((x, y) => {
    if (x == null || y == null) return;
    gazePointRef.current = { x, y };
    setGazePoint({ x, y });
    // Sample gaze for heatmap (every ~200ms — skip most frames for perf)
    if (totalFixationsRef.current % 12 === 0) {
      setGazeHistory(prev => {
        const next = [...prev, { x, y }];
        return next.length > 1000 ? next.slice(-1000) : next; // cap at 1000 points
      });
    }

    // Find matching AOI rect (includes npcId)
    const rects = aoiRectsRef.current;
    let zone = 'neutral';
    let activeNpcId = null;
    for (const rect of rects) {
      if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
        zone = rect.zone;
        activeNpcId = rect.npcId || null;
        break;
      }
    }
    setCurrentZone(zone);

    // Track global zone time
    if (!zoneTimersRef.current[zone]) zoneTimersRef.current[zone] = 0;
    zoneTimersRef.current[zone] += 16;

    // Track per-NPC zone time
    if (activeNpcId) {
      if (!npcZoneTimersRef.current[activeNpcId]) npcZoneTimersRef.current[activeNpcId] = {};
      if (!npcZoneTimersRef.current[activeNpcId][zone]) npcZoneTimersRef.current[activeNpcId][zone] = 0;
      npcZoneTimersRef.current[activeNpcId][zone] += 16;
    }

    // Track zone changes (scan rate)
    if (zone !== lastZoneRef.current) {
      zoneChangesRef.current += 1;
      lastZoneRef.current = zone;
    }
    totalFixationsRef.current += 1;
  }, []);

  // Compute metrics every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const timers = zoneTimersRef.current;
      const totalTime = Object.values(timers).reduce((a, b) => a + b, 0) || 1;
      const faceTime = timers['face'] || 0;
      const weaponTime = timers['weapon'] || 0;
      const exitTime = timers['exit'] || 0;

      const eye_contact_ratio = faceTime / totalTime;
      const avoidance_score = (totalTime - faceTime) / totalTime;
      const scan_rate = totalFixationsRef.current > 0
        ? zoneChangesRef.current / totalFixationsRef.current
        : 0;
      const weapon_attention = weaponTime / totalTime;
      const exit_attention = exitTime / totalTime;

      // Per-NPC trust deltas based on gaze behavior
      // These are keyed by npcId and computed from zone dwell times per NPC
      const npcTimers = npcZoneTimersRef.current;
      const npcGazeEffects = {};

      Object.entries(npcTimers).forEach(([npcId, zones]) => {
        const npcTotal = Object.values(zones).reduce((a, b) => a + b, 0) || 1;
        const npcFace = zones['face'] || 0;
        const npcWeapon = zones['weapon'] || 0;
        const faceRatio = npcFace / npcTotal;
        const weaponRatio = npcWeapon / npcTotal;

        let trustDelta = 0;
        let suspicionDelta = 0;

        // King: needs steady 3-4s eye contact; weapon gaze = big suspicion
        if (npcId === 'king') {
          if (npcFace >= 3000 && npcFace <= 5000) trustDelta += 3;
          else if (npcFace > 5000) { trustDelta -= 1; suspicionDelta += 2; } // staring
          else if (npcFace < 1000) suspicionDelta += 3; // avoiding
          if (weaponRatio > 0.15) suspicionDelta += 4;
        }
        // Seraphine: scanning = suspicious, steady face = trust
        if (npcId === 'seraphine') {
          if (faceRatio > 0.5) trustDelta += 4;
          else suspicionDelta += 3;
          if (scan_rate > 0.25) suspicionDelta += 3; // she detects nervous scanning
        }
        // Queen: prolonged soft gaze = trust
        if (npcId === 'queen') {
          if (npcFace >= 2000) trustDelta += 5;
          else if (npcFace < 500) suspicionDelta += 1;
        }
        // Maren: must hold gaze; looking away = suspicion
        if (npcId === 'maren') {
          if (faceRatio > 0.4) trustDelta += 3;
          else suspicionDelta += 5;
          if (weaponRatio > 0.2) { trustDelta += 2; } // Maren respects weapon awareness
        }
        // Priest: looking at exit = suspicious
        if (npcId === 'priest') {
          if (exit_attention > 0.2) suspicionDelta += 3;
          if (faceRatio > 0.5) trustDelta += 2;
        }
        // Tam: fixation (any gaze) = connection
        if (npcId === 'tam') {
          if (npcFace >= 1000) trustDelta += 8;
        }

        npcGazeEffects[npcId] = { trustDelta, suspicionDelta };
      });

      setGazeMetrics({
        eye_contact_ratio,
        avoidance_score,
        scan_rate,
        weapon_attention,
        exit_attention,
        npcGazeEffects,
      });

      // Reset for next window
      zoneTimersRef.current = {};
      npcZoneTimersRef.current = {};
      zoneChangesRef.current = 0;
      totalFixationsRef.current = 0;
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Mouse fallback
  const initMouseFallback = useCallback(() => {
    setIsMouseMode(true);
    setIsReady(true);
    const handler = (e) => processGazePoint(e.clientX, e.clientY);
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, [processGazePoint]);

  // WebGazer init
  const initWebGazer = useCallback(async () => {
    if (webgazerLoadedRef.current) return;

    try {
      if (!window.webgazer) {
        // Try loading from CDN
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://webgazer.cs.brown.edu/webgazer.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
          setTimeout(reject, 8000); // timeout
        });
      }

      if (!window.webgazer) throw new Error('WebGazer not available');

      await window.webgazer
        .setGazeListener((data) => {
          if (data) processGazePoint(data.x, data.y);
        })
        .setTracker('TFFaceMesh')
        .begin();

      window.webgazer.showVideoPreview(false);
      window.webgazer.showFaceOverlay(false);
      window.webgazer.showFaceFeedbackBox(false);

      webgazerLoadedRef.current = true;
      setIsMouseMode(false);
      setIsReady(true);
    } catch (err) {
      console.warn('WebGazer failed, using mouse fallback:', err);
      initMouseFallback();
    }
  }, [processGazePoint, initMouseFallback]);

  // Calibration
  const calibrate = useCallback(() => {
    return new Promise((resolve) => {
      // WebGazer handles calibration via clicks — resolve after dots are clicked
      setTimeout(resolve, 100);
    });
  }, []);

  const startTracking = useCallback(() => {
    initWebGazer();
  }, [initWebGazer]);

  const startMouseMode = useCallback(() => {
    initMouseFallback();
  }, [initMouseFallback]);

  const pauseTracking = useCallback(() => {
    if (window.webgazer && !isMouseMode) {
      try { window.webgazer.pause(); } catch(e) {}
    }
  }, [isMouseMode]);

  const resumeTracking = useCallback(() => {
    if (window.webgazer && !isMouseMode) {
      try { window.webgazer.resume(); } catch(e) {}
    }
  }, [isMouseMode]);

  const stopTracking = useCallback(() => {
    if (window.webgazer && !isMouseMode) {
      try { window.webgazer.end(); } catch(e) {}
    }
  }, [isMouseMode]);

  return {
    isReady,
    isMouseMode,
    gazePoint,
    currentZone,
    gazeMetrics,
    gazeHistory,
    setAOIRects,
    startTracking,
    startMouseMode,
    pauseTracking,
    resumeTracking,
    stopTracking,
    calibrate,
  };
}