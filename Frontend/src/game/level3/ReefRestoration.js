
const RESTORATION_STAGES = [
  {
    product: 'metalTools',
    label: 'Metal Tool',
    icon: '🔧',
    description: 'The seabed has been prepared!'
  },
  {
    product: 'plasticPots',
    label: 'Recycled Plant Pot',
    icon: '🪴',
    description: 'The coral has been planted!'
  },
  {
    product: 'compostPackets',
    label: 'Organic Compost',
    icon: '🌱',
    description: 'Nutrients have been added!'
  }
];

export default class ReefRestoration {
  constructor(products, totalSpots = 3, onChange = () => {}) {
    this.products = products;
    this.totalSpots = totalSpots;
    this.onChange = onChange;

    this.spots = Array.from(
      { length: totalSpots },
      (_, index) => ({
        id: index + 1,
        puzzleSolved: false,
        suitabilityChecked: false,
        suitable: null,
        stage: 0,
        restored: false
      })
    );
  }

  getSpot(spotId) {
    return this.spots.find((spot) => spot.id === spotId);
  }

  unlockSpot(spotId) {
    const spot = this.getSpot(spotId);

    if (!spot || spot.restored) {
      return false;
    }

    spot.puzzleSolved = true;
    this.onChange();

    return true;
  }

  checkSuitability(spotId, answer) {
    const spot = this.getSpot(spotId);

    if (!spot || !spot.puzzleSolved || spot.restored) {
      return {
        success: false,
        message: 'Complete the fish puzzle first.'
      };
    }

    const correctAnswer = true;

    if (answer !== correctAnswer) {
      return {
        success: false,
        message: 'Not quite! Check the location and try again.'
      };
    }

    spot.suitabilityChecked = true;
    spot.suitable = true;

    this.onChange();

    return {
      success: true,
      message: 'Correct! This location is suitable for coral planting.'
    };
  }

  getRequiredProduct(spotId) {
    const spot = this.getSpot(spotId);

    if (
      !spot ||
      !spot.puzzleSolved ||
      !spot.suitabilityChecked ||
      !spot.suitable ||
      spot.restored
    ) {
      return null;
    }

    return RESTORATION_STAGES[spot.stage] || null;
  }

  restoreStep(spotId) {
    const spot = this.getSpot(spotId);

    if (!spot) {
      return {
        success: false,
        message: 'Restoration location not found.'
      };
    }

    if (!spot.puzzleSolved) {
      return {
        success: false,
        message: 'Solve the fish puzzle first!'
      };
    }

    if (!spot.suitabilityChecked || !spot.suitable) {
      return {
        success: false,
        message: 'Check the location suitability first!'
      };
    }

    if (spot.restored) {
      return {
        success: false,
        message: 'This reef area is already restored.'
      };
    }

    const stage = RESTORATION_STAGES[spot.stage];

    if (!stage) {
      return {
        success: false,
        message: 'This restoration is already complete.'
      };
    }

    if (!this.products || (this.products[stage.product] || 0) <= 0) {
      return {
        success: false,
        message: `You need a ${stage.label}.`
      };
    }

    this.products[stage.product]--;
    spot.stage++;

    if (spot.stage === RESTORATION_STAGES.length) {
      spot.restored = true;
    }

    this.onChange();

    return {
      success: true,
      message: stage.description,
      stage: spot.stage,
      restored: spot.restored,
      product: stage.product,
      icon: stage.icon,
      label: stage.label
    };
  }

  getProgress() {
    const completedStages = this.spots.reduce(
      (total, spot) => total + spot.stage,
      0
    );

    const totalStages =
      this.totalSpots * RESTORATION_STAGES.length;

    return Math.round((completedStages / totalStages) * 100);
  }

  getRestoredSpots() {
    return this.spots.filter((spot) => spot.restored).length;
  }

  isComplete() {
    return this.spots.every((spot) => spot.restored);
  }
}
