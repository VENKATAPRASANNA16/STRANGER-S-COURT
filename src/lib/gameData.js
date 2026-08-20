// ============================================================
//  GAME CONSTANTS & NPC DATA
// ============================================================

export const STORAGE_KEYS = {
  NPC_STATES: 'tsc_npc_states',
  GAZE_HISTORY: 'tsc_gaze_history',
  ORACLE_HISTORY: 'tsc_oracle_history',
  EVIDENCE: 'tsc_evidence',
  GAME_STATE: 'tsc_game_state',
};

export const NPC_IDS = {
  KING: 'king',
  SERAPHINE: 'seraphine',
  QUEEN: 'queen',
  MAREN: 'maren',
  PRIEST: 'priest',
  TAM: 'tam',
};

export const NPC_DATA = {
  [NPC_IDS.KING]: {
    id: NPC_IDS.KING,
    name: 'King Aldrath IV',
    title: 'The Sovereign',
    weight: 0.35,
    description: 'The aging king whose gaze cuts like a blade. He has seen a thousand men try to deceive him.',
    eyeContactMin: 3000,  // ms
    eyeContactMax: 4000,  // ms
    dialogues: [
      {
        id: 'king_greet',
        text: 'Lord Vane. You look... different this morning. Tell me — what do you know of these events?',
        choices: [
          { id: 'k1', text: 'I found the bodies myself, Your Majesty. I would not rest until justice was done.', trust: 5, suspicion: -2, evidence: null },
          { id: 'k2', text: 'I know nothing. I was summoned like the rest.', trust: -3, suspicion: 5, evidence: null },
          { id: 'k3', text: 'I believe Lord Maren had motive. He was seen near the east wing last night.', trust: 2, suspicion: 2, evidence: 'maren_alibi' },
        ],
      },
      {
        id: 'king_second',
        text: 'The court grows restless. A man without conviction is a dead man in this place. Speak your mind, Vane.',
        choices: [
          { id: 'k4', text: 'My conviction is unshakeable. I stand with the crown, always.', trust: 8, suspicion: -3, evidence: null },
          { id: 'k5', text: 'I... need more time to gather information.', trust: -5, suspicion: 8, evidence: null },
        ],
      },
    ],
    initialTrust: 30,
    initialSuspicion: 40,
  },

  [NPC_IDS.SERAPHINE]: {
    id: NPC_IDS.SERAPHINE,
    name: 'Seraphine Voss',
    title: 'Spymaster',
    weight: 0.25,
    description: 'She knows everything and reveals nothing. Every word she speaks is a test.',
    eyeInstructionEnabled: true,
    dialogues: [
      {
        id: 'ser_greet',
        text: 'The real Lord Vane always greeted me first. I wonder... what keeps you distracted today? Look at the east door when I say his name — Dorvath.',
        choices: [
          { id: 's1', text: 'Dorvath was an agent of the northern provinces. I traced his movements last week.', trust: 8, suspicion: -5, evidence: 'dorvath_intel' },
          { id: 's2', text: 'I don\'t recognize that name.', trust: -8, suspicion: 12, evidence: null },
          { id: 's3', text: 'Why do you test me, Seraphine?', trust: 5, suspicion: -2, evidence: null },
        ],
      },
      {
        id: 'ser_second',
        text: 'I have evidence that could save you or condemn you. Help me understand who you truly are.',
        choices: [
          { id: 's4', text: 'I am who I have always been. Ask me anything.', trust: 10, suspicion: -8, evidence: 'seraphine_favor' },
          { id: 's5', text: 'Your games tire me, Seraphine.', trust: -5, suspicion: 10, evidence: null },
        ],
      },
    ],
    initialTrust: 20,
    initialSuspicion: 50,
  },

  [NPC_IDS.QUEEN]: {
    id: NPC_IDS.QUEEN,
    name: 'Queen Isolde',
    title: 'The Silenced',
    weight: 0.15,
    description: 'She mourns something deeper than the dead. She watched Aldric for years and knows his eyes.',
    softGazeThreshold: 2000, // ms - soft eye contact for trust
    dialogues: [
      {
        id: 'queen_greet',
        text: 'You look at me differently than you used to, Lord Vane. Something has changed in you. I am not certain I dislike it.',
        choices: [
          { id: 'q1', text: 'My lady, the events of this morning weigh on all of us.', trust: 5, suspicion: -3, evidence: null },
          { id: 'q2', text: 'I don\'t know what you mean.', trust: -2, suspicion: 5, evidence: null },
          { id: 'q3', text: 'Perhaps some changes are long overdue.', trust: 12, suspicion: -5, evidence: 'queen_secret' },
        ],
      },
      {
        id: 'queen_second',
        text: 'The Aldric I knew would never have looked at me like that — with such... openness. Who are you, really?',
        choices: [
          { id: 'q4', text: 'Someone who sees you more clearly than you know.', trust: 15, suspicion: -8, evidence: 'true_ending_key' },
          { id: 'q5', text: 'I am Lord Vane. What else would I be?', trust: -5, suspicion: 8, evidence: null },
        ],
      },
    ],
    initialTrust: 25,
    initialSuspicion: 30,
  },

  [NPC_IDS.MAREN]: {
    id: NPC_IDS.MAREN,
    name: 'Lord Maren',
    title: 'The Rival',
    weight: 0.15,
    description: 'He built his position on crushing Aldric. He expects dominance, not diplomacy.',
    lookAwayPenalty: true,
    dialogues: [
      {
        id: 'maren_greet',
        text: 'Lord Vane. I expected you to run by now. Or perhaps you\'re smarter than I gave you credit for. Either way — I\'m watching you.',
        choices: [
          { id: 'm1', text: 'I have nothing to hide, Maren. Unlike some here.', trust: 8, suspicion: -5, evidence: null },
          { id: 'm2', text: 'And I you.', trust: 3, suspicion: -2, evidence: null },
          { id: 'm3', text: 'I didn\'t come here to fight.', trust: -5, suspicion: 12, evidence: null },
        ],
      },
      {
        id: 'maren_second',
        text: 'The bodies were found near your chambers. A coincidence? In this court, there are none.',
        choices: [
          { id: 'm4', text: 'Then perhaps your chambers bear closer scrutiny, Maren.', trust: 10, suspicion: -8, evidence: 'maren_alibi' },
          { id: 'm5', text: 'I will not dignify that with an answer.', trust: -8, suspicion: 15, evidence: null },
        ],
      },
    ],
    initialTrust: 15,
    initialSuspicion: 60,
  },

  [NPC_IDS.PRIEST]: {
    id: NPC_IDS.PRIEST,
    name: 'Father Peyne',
    title: 'The Confessor',
    weight: 0.08,
    description: 'He performs a ritual of cleansing. Where your eyes wander during the rite reveals your soul.',
    dialogues: [
      {
        id: 'priest_greet',
        text: 'Lord Vane. I must perform the rite of inquiry. Stand before the altar and let the divine judge your soul. Look only where conscience guides you.',
        choices: [
          { id: 'p1', text: 'I submit myself to the rite willingly.', trust: 8, suspicion: -5, evidence: null },
          { id: 'p2', text: 'Is this truly necessary, Father?', trust: -3, suspicion: 8, evidence: null },
        ],
      },
    ],
    altarInstruction: true,
    initialTrust: 40,
    initialSuspicion: 20,
  },

  [NPC_IDS.TAM]: {
    id: NPC_IDS.TAM,
    name: 'Tam',
    title: 'The Servant',
    weight: 0.02,
    description: 'A boy of perhaps twelve, pressed against the wall. No one looks at him. He has seen everything.',
    fixationThreshold: 1000, // ms
    dialogues: [
      {
        id: 'tam_greet',
        text: '...',
        choices: [
          { id: 't1', text: '(kneel down) Are you alright, boy?', trust: 20, suspicion: -10, evidence: 'tam_witness', unlocksGhostEnding: false },
          { id: 't2', text: '(move past without speaking)', trust: 0, suspicion: 0, evidence: null },
        ],
      },
    ],
    initialTrust: 50,
    initialSuspicion: 0,
  },
};

export const ORACLE_MESSAGES = {
  ENTER_KING_ROOM: "He expects exactly 3 seconds. No more.",
  HIGH_SCAN_RATE: "You are scanning too fast. You look frightened.",
  WEAPON_ATTENTION: "He noticed you looking at his sword.",
  MAREN_AVOIDANCE: "Aldric never looked away from Maren. He notices.",
  HIGH_SUSPICION: "The court watches. Every breath is evidence.",
  BODIES_FOUND: "Someone else knows. The clock turns against you.",
  APPROACHING_TRIAL: "Dawn comes. What you built here stands or falls tonight.",
  LOW_TRUST: "You are failing. Not as Aldric — as yourself.",
  WELCOME: "You are not who they think you are. Neither am I.",
};

export const ENDINGS = {
  TRUE_RETURN: {
    id: 'true_return',
    title: 'The True Return',
    condition: 'NOT_GUILTY + Queen trust >= 70 + Seraphine trust >= 60',
    text: 'The court erupts. Not in anger, but something stranger — recognition. Queen Isolde rises first. She walks to you and says nothing. She does not need to. The King declares you innocent. In the days that follow, people speak of Lord Vane differently. Something changed in him, they say. Something became real. The Oracle\'s voice fades at last, warm with something like pride. The soul that arrived by accident became the man the court had always needed.',
  },
  CONDEMNED_HERO: {
    id: 'condemned_hero',
    title: 'The Condemned Hero',
    condition: 'NOT_GUILTY + reported bodies + overall trust >= 50',
    text: 'They find you guilty — but the sentence is exile, not death. You reported the bodies at great cost to yourself. Even Lord Maren, in the end, could not call that cowardice. You leave the court in chains that feel lighter than they should. The Oracle speaks one final time as the gates close behind you: "You did the right thing. Even here. Even as someone else. That matters more than you know."',
  },
  DISAPPEARED: {
    id: 'disappeared',
    title: 'The Disappeared',
    condition: 'BANISHED + hid bodies',
    text: 'The verdict is neither innocent nor guilty. Banished. The word falls like a stone into water. You walk out of the throne room into fog, and somewhere between the court steps and the forest road, Lord Aldric Vane simply ceases to exist. No one finds you. No one looks. The Oracle goes silent three days later. Whatever you were, you became nothing — and perhaps that was its own kind of freedom.',
  },
  FUGITIVE: {
    id: 'fugitive',
    title: 'The Fugitive',
    condition: 'GUILTY + low DPM + fled',
    text: 'Before the verdict finishes, you run. You shouldn\'t have — but instinct, primal and unmapped, takes over. The court shouts. The guards give chase. Somehow you reach the river. The Oracle\'s last message arrives breathless and half-formed: "Run. But know this — running never ends." You surface somewhere north, in a village with no name for you. You invent one.',
  },
  GHOST: {
    id: 'ghost',
    title: 'The Ghost',
    condition: 'SECRET — Tam never interacted with OR fixated on for >1s',
    secret: true,
    text: 'The trial ends. The verdict is read. And then something impossible happens — no one can remember you were there. Not the King. Not Seraphine. Not even Maren. The guards check the logs and find Lord Vane\'s name conspicuously absent. There is a boy in the corner of the throne room — a servant, no one important — who watches you go. He does not call out. He has always known. The Oracle speaks for the last time in a whisper: "Some souls pass through history without touching it. You are one of them. That is not failure. It is mercy."',
  },
};

export const DEFAULT_NPC_STATES = () => {
  const states = {};
  Object.values(NPC_DATA).forEach(npc => {
    states[npc.id] = {
      trust: npc.initialTrust,
      suspicion: npc.initialSuspicion,
      mood: 'calm', // calm | hostile | suspicious
      interacted: false,
      dialogueIndex: 0,
      gazeTime: {
        face: 0,
        weapon: 0,
        exit: 0,
        neutral: 0,
      },
      specialEvents: [],
    };
  });
  return states;
};

export const DEFAULT_GAME_STATE = {
  screen: 'title',
  act: 1,
  bodiesHidden: false,
  bodiesReported: false,
  deathProbability: 25,
  daysRemaining: 10,
  oracleQueriesLeft: 3,
  tamFixated: false,
  tamInteracted: false,
  trueEndingUnlocked: false,
  ghostEndingUnlocked: false,
  calibrationComplete: false,
  isMouseMode: false,
  verdict: null, // GUILTY | NOT_GUILTY | BANISHED
};

export function computeDeathProbability(npcStates) {
  const weights = Object.values(NPC_DATA).map(npc => ({
    id: npc.id,
    weight: npc.weight,
    suspicion: npcStates[npc.id]?.suspicion || 0,
  }));

  const weightedSum = weights.reduce((sum, { weight, suspicion }) => {
    return sum + weight * suspicion;
  }, 0);

  return Math.min(99, Math.max(1, Math.round(weightedSum)));
}

export function computeNPCMood(trust, suspicion) {
  if (suspicion > 60) return 'hostile';
  if (suspicion > 35 || trust < 30) return 'suspicious';
  return 'calm';
}

export function computeEnding(gameState, npcStates) {
  const { verdict, tamFixated, tamInteracted, trueEndingUnlocked, bodiesReported } = gameState;
  const queenTrust = npcStates[NPC_IDS.QUEEN]?.trust || 0;
  const seraphTrust = npcStates[NPC_IDS.SERAPHINE]?.trust || 0;
  const avgTrust = Object.values(npcStates).reduce((sum, s) => sum + (s.trust || 0), 0) / Object.keys(npcStates).length;

  if (!tamFixated && !tamInteracted) {
    return ENDINGS.GHOST;
  }

  if (verdict === 'NOT_GUILTY' && trueEndingUnlocked && queenTrust >= 70 && seraphTrust >= 60) {
    return ENDINGS.TRUE_RETURN;
  }

  if (verdict === 'NOT_GUILTY' && bodiesReported && avgTrust >= 50) {
    return ENDINGS.CONDEMNED_HERO;
  }

  if (verdict === 'BANISHED') {
    return ENDINGS.DISAPPEARED;
  }

  return ENDINGS.FUGITIVE;
}