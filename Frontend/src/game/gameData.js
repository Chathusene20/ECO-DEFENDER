
const gameData = {
  inventory: {
    plastic: 0,
    metal: 0,
    organic: 0
  },

  products: {
    plasticPots: 0,
    compostPackets: 0,
    metalTools: 0
  },

  score: 0,

  levelScores: {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0,
    level5: 0
  },

  unlockedLevels: {
    level1: true,
    level2: false,
    level3: false,
    level4: false,
    level5: false
  },

  completedLevels: {
    level1: false,
    level2: false,
    level3: false,
    level4: false,
    level5: false
  }
};

export default gameData;
