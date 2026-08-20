import { STORAGE_KEYS, DEFAULT_NPC_STATES, DEFAULT_GAME_STATE } from './gameData';

export function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
    return raw ? { ...DEFAULT_GAME_STATE, ...JSON.parse(raw) } : { ...DEFAULT_GAME_STATE };
  } catch {
    return { ...DEFAULT_GAME_STATE };
  }
}

export function saveGameState(state) {
  localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(state));
}

export function loadNPCStates() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NPC_STATES);
    return raw ? JSON.parse(raw) : DEFAULT_NPC_STATES();
  } catch {
    return DEFAULT_NPC_STATES();
  }
}

export function saveNPCStates(states) {
  localStorage.setItem(STORAGE_KEYS.NPC_STATES, JSON.stringify(states));
}

export function loadOracleHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORACLE_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveOracleHistory(history) {
  localStorage.setItem(STORAGE_KEYS.ORACLE_HISTORY, JSON.stringify(history.slice(-20)));
}

export function loadEvidence() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVIDENCE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEvidence(evidence) {
  localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(evidence));
}

export function addEvidence(evidenceId) {
  const EVIDENCE_DEFINITIONS = {
    maren_alibi: {
      id: 'maren_alibi',
      title: 'Maren\'s Alibi',
      description: 'Lord Maren was reported near the east wing the night of the murders. His alibi holds inconsistencies.',
      connectedTo: 'Lord Maren',
    },
    dorvath_intel: {
      id: 'dorvath_intel',
      title: 'The Dorvath Connection',
      description: 'A northern agent named Dorvath operated within the palace. Seraphine believes he is connected to both deaths.',
      connectedTo: 'Seraphine Voss',
    },
    seraphine_favor: {
      id: 'seraphine_favor',
      title: 'Spymaster\'s Favor',
      description: 'Seraphine has indicated she holds evidence that could exonerate you at trial. She owes you now.',
      connectedTo: 'Seraphine Voss',
    },
    queen_secret: {
      id: 'queen_secret',
      title: 'The Queen\'s Burden',
      description: 'The Queen carries a secret she has told no one. She whispered it to you: the dead men were agents of the King himself.',
      connectedTo: 'Queen Isolde',
    },
    true_ending_key: {
      id: 'true_ending_key',
      title: 'A Path Home',
      description: 'Something passed between you and the Queen — a recognition neither of you can explain. A door has opened.',
      connectedTo: 'Queen Isolde',
    },
    tam_witness: {
      id: 'tam_witness',
      title: 'The Boy Who Saw',
      description: 'Tam was there. He saw the bodies before anyone else. He said only: "They were not sleeping."',
      connectedTo: 'Tam',
    },
  };

  const current = loadEvidence();
  if (current.find(e => e.id === evidenceId)) return; // already have it
  const def = EVIDENCE_DEFINITIONS[evidenceId];
  if (def) {
    saveEvidence([...current, def]);
  }
}

export function resetGame() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}s