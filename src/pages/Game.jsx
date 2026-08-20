import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGazeTracker } from '@/hooks/useGazeTracker';
import { loadGameState, loadNPCStates, loadEvidence, saveGameState } from '@/lib/gameStore';
import { computeDeathProbability, DEFAULT_NPC_STATES, DEFAULT_GAME_STATE } from '@/lib/gameData';

import TitleScreen from '@/pages/TitleScreen';
import CalibrationScreen from '@/pages/CalibrationScreen';
import CharacterBriefing from '@/pages/CharacterBriefing';
import MurderRoom from '@/pages/MurderRoom';
import MainCourtScreen from '@/pages/MainCourtScreen';
import NPCInteractionScreen from '@/pages/NPCInteractionScreen';
import JournalScreen from '@/pages/JournalScreen';
import TrialScreen from '@/pages/TrialScreen';
import EndingScreen from '@/pages/EndingScreen';
import GameOverScreen from '@/pages/GameOverScreen';
import GazeHUD from '@/components/game/GazeHUD';
import PlayerFacecam from '@/components/game/PlayerFacecam';

// Game screens
const SCREENS = {
  TITLE: 'title',
  CALIBRATION: 'calibration',
  BRIEFING: 'briefing',
  MURDER_ROOM: 'murder_room',
  COURT: 'court',
  NPC_INTERACTION: 'npc_interaction',
  JOURNAL: 'journal',
  TRIAL: 'trial',
  ENDING: 'ending',
  GAME_OVER: 'game_over',
};

export default function Game() {
  const [screen, setScreen] = useState(SCREENS.TITLE);
  const [prevScreen, setPrevScreen] = useState(null);
  const [gameState, setGameState] = useState(() => loadGameState());
  const [npcStates, setNPCStates] = useState(() => loadNPCStates());
  const [evidence, setEvidence] = useState(() => loadEvidence());
  const [activeNPCId, setActiveNPCId] = useState(null);

  const {
    isReady,
    isMouseMode,
    gazePoint,
    currentZone,
    gazeMetrics,
    gazeHistory,
    setAOIRects,
    startTracking,
    startMouseMode,
  } = useGazeTracker();

  // Sync evidence from localStorage on change
  const refreshEvidence = useCallback(() => {
    setEvidence(loadEvidence());
  }, []);

  // --- Screen transitions ---

  const goTo = useCallback((newScreen, save = true) => {
    setPrevScreen(screen);
    setScreen(newScreen);
    if (save) {
      const newGS = { ...gameState, screen: newScreen };
      setGameState(newGS);
      saveGameState(newGS);
    }
  }, [screen, gameState]);

  const handleBegin = () => {
    goTo(SCREENS.CALIBRATION);
  };

  const handleCalibrationComplete = (isMouseFallback) => {
    if (isMouseFallback) {
      startMouseMode();
      const newGS = { ...gameState, isMouseMode: true, calibrationComplete: true };
      setGameState(newGS);
      saveGameState(newGS);
    } else {
      startTracking();
      const newGS = { ...gameState, calibrationComplete: true };
      setGameState(newGS);
      saveGameState(newGS);
    }
    goTo(SCREENS.BRIEFING);
  };

  const handleMouseMode = () => {
    startMouseMode();
    const newGS = { ...gameState, isMouseMode: true, calibrationComplete: true };
    setGameState(newGS);
    saveGameState(newGS);
    goTo(SCREENS.BRIEFING);
  };

  const handleBriefingComplete = () => {
    goTo(SCREENS.MURDER_ROOM);
  };

  const handleMurderChoice = (choice) => {
    const bodiesReported = choice === 'report';
    const dp = bodiesReported ? 65 : 25;
    const newGS = {
      ...gameState,
      bodiesHidden: !bodiesReported,
      bodiesReported,
      deathProbability: dp,
    };
    setGameState(newGS);
    saveGameState(newGS);
    goTo(SCREENS.COURT);
  };

  const handleNPCClick = (npcId) => {
    setActiveNPCId(npcId);
    setPrevScreen(screen);
    setScreen(SCREENS.NPC_INTERACTION);
  };

  const handleCloseNPC = () => {
    refreshEvidence();
    setScreen(SCREENS.COURT);
  };

  const handleOpenJournal = () => {
    refreshEvidence();
    setPrevScreen(screen);
    setScreen(SCREENS.JOURNAL);
  };

  const handleCloseJournal = () => {
    setScreen(prevScreen || SCREENS.COURT);
  };

  const handleProceedToTrial = () => {
    goTo(SCREENS.TRIAL);
  };

  const handleVerdict = () => {
    goTo(SCREENS.ENDING);
  };

  const handleNewGame = () => {
    // Reset all state
    setGameState({ ...DEFAULT_GAME_STATE });
    setNPCStates(DEFAULT_NPC_STATES());
    setEvidence([]);
    setActiveNPCId(null);
    setScreen(SCREENS.TITLE);
  };

  const handleNPCStatesChange = useCallback((newStates) => {
    setNPCStates(newStates);
  }, []);

  const handleGameStateChange = useCallback((newGS) => {
    setGameState(newGS);
  }, []);

  // Update DPM when NPC states change
  useEffect(() => {
    const dp = computeDeathProbability(npcStates);
    if (dp !== gameState.deathProbability) {
      const newGS = { ...gameState, deathProbability: dp };
      setGameState(newGS);
      saveGameState(newGS);
    }
  }, [npcStates]);

  // Passive DP increase when player avoids looking at NPCs during court/interaction
  useEffect(() => {
    const activeScreens = [SCREENS.COURT, SCREENS.NPC_INTERACTION];
    if (!activeScreens.includes(screen)) return;

    const interval = setInterval(() => {
      const zone = currentZone || 'neutral';
      const avoidingGaze = zone === 'neutral' || zone === 'exit';

      if (avoidingGaze) {
        setGameState(prev => {
          const newDP = Math.min(100, (prev.deathProbability || 0) + 1);
          const newGS = { ...prev, deathProbability: newDP };
          if (newDP !== prev.deathProbability) saveGameState(newGS);
          return newGS;
        });
      }
    }, 4000); // +1% every 4s of gaze avoidance

    return () => clearInterval(interval);
  }, [screen, currentZone]);

  // Trigger game over when DP hits 100
  useEffect(() => {
    if (
      gameState.deathProbability >= 100 &&
      screen !== SCREENS.GAME_OVER &&
      screen !== SCREENS.TITLE &&
      screen !== SCREENS.CALIBRATION &&
      screen !== SCREENS.BRIEFING &&
      screen !== SCREENS.ENDING
    ) {
      setScreen(SCREENS.GAME_OVER);
    }
  }, [gameState.deathProbability, screen]);

  const effectiveMouseMode = isMouseMode || gameState.isMouseMode;

  const showHUD = [SCREENS.COURT, SCREENS.NPC_INTERACTION, SCREENS.TRIAL].includes(screen);

  return (
    <div className="fixed inset-0 scanlines vignette" style={{ background: '#080812', overflow: 'hidden' }}>
      <AnimatePresence mode="wait">
        {screen === SCREENS.TITLE && (
          <TitleScreen key="title" onBegin={handleBegin} />
        )}

        {screen === SCREENS.CALIBRATION && (
          <CalibrationScreen
            key="calibration"
            onComplete={handleCalibrationComplete}
            onMouseMode={handleMouseMode}
          />
        )}

        {screen === SCREENS.BRIEFING && (
          <CharacterBriefing key="briefing" onComplete={handleBriefingComplete} />
        )}

        {screen === SCREENS.MURDER_ROOM && (
          <MurderRoom key="murder" onChoice={handleMurderChoice} />
        )}

        {screen === SCREENS.COURT && (
          <MainCourtScreen
            key="court"
            gameState={gameState}
            npcStates={npcStates}
            onNPCClick={handleNPCClick}
            onOpenJournal={handleOpenJournal}
            onProceedToTrial={handleProceedToTrial}
            onNPCStatesChange={handleNPCStatesChange}
            onGameStateChange={handleGameStateChange}
            isMouseMode={effectiveMouseMode}
            gazeMetrics={gazeMetrics}
            currentZone={currentZone}
            setAOIRects={setAOIRects}
            npcStatesProp={npcStates}
          />
        )}

        {screen === SCREENS.NPC_INTERACTION && activeNPCId && (
          <NPCInteractionScreen
            key={`npc-${activeNPCId}`}
            npcId={activeNPCId}
            npcStates={npcStates}
            gameState={gameState}
            onClose={handleCloseNPC}
            onNPCStatesChange={handleNPCStatesChange}
            onGameStateChange={handleGameStateChange}
            currentZone={currentZone}
            gazeMetrics={gazeMetrics}
          />
        )}

        {screen === SCREENS.JOURNAL && (
          <JournalScreen
            key="journal"
            onClose={handleCloseJournal}
            evidence={evidence}
          />
        )}

        {screen === SCREENS.TRIAL && (
          <TrialScreen
            key="trial"
            npcStates={npcStates}
            gameState={gameState}
            evidence={evidence}
            onVerdict={handleVerdict}
            onGameStateChange={handleGameStateChange}
          />
        )}

        {screen === SCREENS.ENDING && (
          <EndingScreen
            key="ending"
            gameState={gameState}
            npcStates={npcStates}
            onNewGame={handleNewGame}
          />
        )}

        {screen === SCREENS.GAME_OVER && (
          <GameOverScreen
            key="game_over"
            deathProbability={gameState.deathProbability}
            onNewGame={handleNewGame}
          />
        )}
      </AnimatePresence>

      {/* Player facecam — bottom-left during gameplay */}
      {showHUD && (
        <PlayerFacecam isMouseMode={effectiveMouseMode} />
      )}

      {/* Always-visible Gaze HUD — shows on gameplay screens */}
      {showHUD && (
        <GazeHUD
          isMouseMode={effectiveMouseMode}
          gazePoint={gazePoint}
          gazeMetrics={gazeMetrics}
          gazeHistory={gazeHistory}
          deathProbability={gameState.deathProbability || 0}
          currentZone={currentZone}
        />
      )}
    </div>
  );
}