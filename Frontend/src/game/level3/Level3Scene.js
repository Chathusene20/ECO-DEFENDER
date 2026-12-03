
import Phaser from 'phaser';
import diverImage from '../../assets/diver/diver-swim.svg';
import gameData from '../gameData';


import DiverController from './DiverController';
import { fetchFishPuzzle } from './FishApiService';
import ReefRestoration from './ReefRestoration';

export default class Level3Scene extends Phaser.Scene {
  constructor() {
    super('Level3Scene');

    this.worldWidth = 2200;
    this.worldHeight = 1400;

    this.diver = null;
    this.diverController = null;
    this.restoration = null;

    this.reefSpots = [];
    this.nearbySpot = null;

    this.scoreText = null;
    this.progressText = null;
    this.inventoryText = null;
    this.promptText = null;

    this.actionButton = null;
    this.actionButtonText = null;

    this.puzzleOpen = false;
    this.puzzleData = null;
    this.puzzleObjects = [];
    this.puzzleImageKey = 'fishPuzzleImage';

    this.score = 0;
    this.completed = false;
    this.returningToMissions = false;
  }

  preload() {
    this.load.image('diver', diverImage);
   
  }

  create() {
    this.physics.world.setBounds(
      0,
      0,
      this.worldWidth,
      this.worldHeight
    );

    this.createOcean();
    this.createReefSpots();
    this.createDiver();
    this.createHUD();

    this.restoration = new ReefRestoration(
      gameData.products,
      3,
      () => this.updateHUD()
    );

    this.diverController = new DiverController(
      this,
      this.diver,
      450
    );

    this.cameras.main.setBounds(
      0,
      0,
      this.worldWidth,
      this.worldHeight
    );

    this.cameras.main.startFollow(
      this.diver,
      true,
      0.08,
      0.08
    );

    // Players use the on-screen INTERACT button.

    this.events.once('shutdown', this.cleanup, this);

    this.updateHUD();

  }

  // OCEAN ENVIRONMENT

  createOcean() {
    const background = this.add.graphics();

    background.fillGradientStyle(
      0x063b58,
      0x063b58,
      0x087b91,
      0x087b91,
      1
    );

    background.fillRect(
      0,
      0,
      this.worldWidth,
      this.worldHeight
    );

    background.setDepth(-10);

    // Underwater bubbles
    for (let i = 0; i < 75; i++) {
      const x = Phaser.Math.Between(
        30,
        this.worldWidth - 30
      );

      const y = Phaser.Math.Between(
        30,
        this.worldHeight - 30
      );

      const radius = Phaser.Math.Between(3, 10);

      const bubble = this.add.circle(
        x,
        y,
        radius,
        0xb8f4f5,
        0.25
      );

      bubble.setDepth(-5);

      this.tweens.add({
        targets: bubble,
        y: y - Phaser.Math.Between(25, 90),
        alpha: 0.05,
        duration: Phaser.Math.Between(2500, 5000),
        repeat: -1,
        yoyo: true
      });
    }

    // Ocean floor
    const seabed = this.add.rectangle(
      this.worldWidth / 2,
      this.worldHeight - 35,
      this.worldWidth,
      70,
      0x123f42
    );

    seabed.setDepth(-2);

    // Decorative rocks
    for (let i = 0; i < 35; i++) {
      const rock = this.add.ellipse(
        Phaser.Math.Between(50, this.worldWidth - 50),
        Phaser.Math.Between(100, this.worldHeight - 90),
        Phaser.Math.Between(25, 65),
        Phaser.Math.Between(15, 35),
        0x17616a,
        0.75
      );

      rock.setDepth(-3);
    }

    // Sea plants
    for (let i = 0; i < 22; i++) {
      const x = Phaser.Math.Between(
        70,
        this.worldWidth - 70
      );

      const y =
        this.worldHeight - Phaser.Math.Between(100, 180);

      this.add.text(x, y, '🌿', {
        fontSize: '38px'
      }).setDepth(-1);
    }
  }

  // DIVER

  createDiver() {
    this.diver = this.physics.add.sprite(
      220,
      650,
      'diver'
    );

    this.diver.setDisplaySize(85, 85);
    this.diver.setDepth(5);
    this.diver.setCollideWorldBounds(true);
  }

  // DAMAGED REEF LOCATIONS

  createReefSpots() {
    const positions = [
      { x: 650, y: 400 },
      { x: 1250, y: 850 },
      { x: 1850, y: 450 }
    ];

    positions.forEach((position, index) => {
      const marker = this.add.circle(
        position.x,
        position.y,
        55,
        0xffb45c,
        0.25
      );

      marker.setStrokeStyle(4, 0xffd166, 0.9);
      marker.setDepth(2);

      this.tweens.add({
        targets: marker,
        scale: 1.2,
        alpha: 0.55,
        duration: 900,
        yoyo: true,
        repeat: -1
      });

      const label = this.add.text(
        position.x,
        position.y + 75,
        `DAMAGED REEF ${index + 1}`,
        {
          fontFamily: 'Nunito',
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#063b58',
          padding: { x: 9, y: 6 }
        }
      );

      label.setOrigin(0.5);
      label.setDepth(3);

      this.reefSpots.push({
        id: index + 1,
        x: position.x,
        y: position.y,
        marker,
        label,
        growthItems: []
      });
    });
  }

  // GAME HUD

  createHUD() {
    this.scoreText = this.add.text(
      25,
      20,
      '',
      this.hudStyle()
    ).setScrollFactor(0).setDepth(100);

    this.progressText = this.add.text(
      25,
      55,
      '',
      this.hudStyle()
    ).setScrollFactor(0).setDepth(100);

    this.inventoryText = this.add.text(
      25,
      90,
      '',
      this.hudStyle()
    ).setScrollFactor(0).setDepth(100);

    this.promptText = this.add.text(
      this.scale.width / 2,
      this.scale.height - 65,
      'Explore the reef and find a damaged area.',
      {
        fontFamily: 'Nunito',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#063b58',
        padding: { x: 16, y: 10 },
        align: 'center'
      }
    );

    this.promptText
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);

    this.createActionButton();
  }

  hudStyle() {
    return {
      fontFamily: 'Nunito',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffffff',
      backgroundColor: '#063b58',
      padding: { x: 12, y: 8 }
    };
  }

  // ON-SCREEN INTERACTION BUTTON

  createActionButton() {
    const centerX = this.scale.width / 2;
    const buttonY = this.scale.height - 125;

    this.actionButton = this.add.rectangle(
      centerX,
      buttonY,
      280,
      58,
      0x12a982
    );

    this.actionButton
      .setStrokeStyle(3, 0xbaf4df)
      .setScrollFactor(0)
      .setDepth(110)
      .setInteractive({ useHandCursor: true })
      .setVisible(false);

    this.actionButtonText = this.add.text(
      centerX,
      buttonY,
      '🌱 INTERACT',
      {
        fontFamily: 'Nunito',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#ffffff'
      }
    );

    this.actionButtonText
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(111)
      .setVisible(false);

    // Hover effect
    this.actionButton.on('pointerover', () => {
      this.actionButton.setFillStyle(0x087b75);
      this.actionButton.setScale(1.04);
    });

    this.actionButton.on('pointerout', () => {
      this.actionButton.setFillStyle(0x12a982);
      this.actionButton.setScale(1);
    });

    // Mouse click or touchscreen tap
    this.actionButton.on('pointerdown', () => {
      this.handleInteraction();
    });
  }

  updateHUD() {
    if (!this.scoreText || !this.restoration) {
      return;
    }

    this.scoreText.setText(
      `⭐ Score: ${this.score}`
    );

    this.progressText.setText(
      `🌱 Reef Restoration: ${this.restoration.getProgress()}%`
    );

    const products = gameData.products;

    this.inventoryText.setText(
      `🔧 Tools: ${products.metalTools || 0}   ` +
      `🪴 Pots: ${products.plasticPots || 0}   ` +
      `🌿 Compost: ${products.compostPackets || 0}`
    );
  }

  // PLAYER MOVEMENT AND INTERACTION

  update() {
    if (
      !this.diver ||
      this.completed ||
      this.puzzleOpen
    ) {
      return;
    }

    this.diverController.update();

    this.checkNearbySpot();
  }

  checkNearbySpot() {
    let closestSpot = null;
    let closestDistance = Infinity;

    this.reefSpots.forEach((spot) => {
      const distance = Phaser.Math.Distance.Between(
        this.diver.x,
        this.diver.y,
        spot.x,
        spot.y
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestSpot = spot;
      }
    });

    if (closestDistance <= 125) {
      this.nearbySpot = closestSpot;

      const state = this.restoration.getSpot(
        closestSpot.id
      );

      if (state.restored) {
        this.promptText.setText(
          '🌸 This reef has been restored!'
        );

        this.actionButton.setVisible(false);
        this.actionButtonText.setVisible(false);

        return;
      }

      let buttonLabel = '🌱 INTERACT';

      if (!state.puzzleSolved) {
        this.promptText.setText(
          '🐠 Damaged reef found! Tap the button to solve its puzzle.'
        );

        buttonLabel = '🐠 SOLVE FISH PUZZLE';

      } else if (!state.suitabilityChecked) {
        this.promptText.setText(
          '🌊 Check whether this location is suitable for coral.'
        );

        buttonLabel = '🪸 CHECK SUITABILITY';

      } else {
        const stage = this.restoration.getRequiredProduct(
          closestSpot.id
        );

        if (stage) {
          this.promptText.setText(
            `🌱 Rescue task: ${stage.label}`
          );

          // Show the correct product emoji inside the button only.
          const productEmojis = {
            metalTools: '🔧',
            plasticPots: '🪴',
            compostPackets: '🌱'
          };

          const productEmoji =
            productEmojis[stage.product] ||
            stage.icon ||
            '🌱';

          buttonLabel =
            `${productEmoji} ${stage.label.toUpperCase()}`;
        }
      }

      this.actionButtonText.setText(buttonLabel);

      this.actionButton.setVisible(!this.puzzleOpen);
      this.actionButtonText.setVisible(!this.puzzleOpen);

    } else {
      this.nearbySpot = null;

      this.promptText.setText(
        '🌊 Explore the reef and find a damaged area.'
      );

      this.actionButton.setVisible(false);
      this.actionButtonText.setVisible(false);
    }
  }

  handleInteraction() {
    if (
      this.completed ||
      this.puzzleOpen ||
      !this.nearbySpot
    ) {
      return;
    }

    const spotState = this.restoration.getSpot(
      this.nearbySpot.id
    );

    if (spotState.restored) {
      return;
    }

    if (!spotState.puzzleSolved) {
      this.openPuzzle();
      return;
    }

    if (!spotState.suitabilityChecked) {
      this.showSuitabilityPopup();
      return;
    }

    this.restoreReefStage();
  }

  // FISH GAME API PUZZLE

  async openPuzzle() {
    if (this.puzzleOpen) {
      return;
    }

    this.puzzleOpen = true;

    this.actionButton.setVisible(false);
    this.actionButtonText.setVisible(false);

    this.promptText.setText(
      'Loading Fish Game puzzle...'
    );

    try {
      const puzzle = await fetchFishPuzzle();

      if (!this.scene.isActive()) {
        return;
      }

      this.puzzleData = puzzle;

      await this.loadPuzzleImage(puzzle.imageUrl);

      if (!this.scene.isActive()) {
        return;
      }

      this.showPuzzlePopup();

    } catch (error) {
      console.error(error);

      this.puzzleOpen = false;

      this.promptText.setText(
        'Could not load the puzzle. Tap the button to try again.'
      );

      this.checkNearbySpot();
    }
  }

  loadPuzzleImage(imageUrl) {
    return new Promise((resolve, reject) => {
      if (!imageUrl) {
        reject(new Error('Puzzle image URL is missing.'));
        return;
      }

      if (this.textures.exists(this.puzzleImageKey)) {
        this.textures.remove(this.puzzleImageKey);
      }

      const onComplete = () => {
        this.load.off(
          Phaser.Loader.Events.FILE_LOAD_ERROR,
          onError
        );

        resolve();
      };

      const onError = (file) => {
        if (file.key === this.puzzleImageKey) {
          this.load.off(
            Phaser.Loader.Events.COMPLETE,
            onComplete
          );

          reject(
            new Error('Puzzle image could not be loaded.')
          );
        }
      };

      this.load.once(
        Phaser.Loader.Events.COMPLETE,
        onComplete
      );

      this.load.on(
        Phaser.Loader.Events.FILE_LOAD_ERROR,
        onError
      );

      this.load.image(
        this.puzzleImageKey,
        imageUrl
      );

      this.load.start();
    });
  }

  showPuzzlePopup() {
    this.clearPuzzlePopup();

    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    const overlay = this.add.rectangle(
      centerX,
      centerY,
      this.scale.width,
      this.scale.height,
      0x001b2b,
      0.88
    );

    overlay.setScrollFactor(0).setDepth(200);

    const panel = this.add.rectangle(
      centerX,
      centerY,
      560,
      470,
      0xf0ffff,
      1
    );

    panel.setStrokeStyle(5, 0x31c6c5);
    panel.setScrollFactor(0).setDepth(201);

    const title = this.add.text(
      centerX,
      centerY - 195,
      '🐠 FISH GAME CHALLENGE',
      {
        fontFamily: 'Nunito',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#063b58'
      }
    );

    title
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    const instruction = this.add.text(
      centerX,
      centerY - 158,
      'Look at the puzzle and choose the value of the fish.',
      {
        fontFamily: 'Nunito',
        fontSize: '15px',
        color: '#063b58',
        align: 'center'
      }
    );

    instruction
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    const puzzleImage = this.add.image(
      centerX,
      centerY - 45,
      this.puzzleImageKey
    );

    puzzleImage.setDisplaySize(390, 190);
    puzzleImage.setScrollFactor(0).setDepth(202);

    const answerTitle = this.add.text(
      centerX,
      centerY + 75,
      'Choose your answer:',
      {
        fontFamily: 'Nunito',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#063b58'
      }
    );

    answerTitle
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    this.puzzleObjects.push(
      overlay,
      panel,
      title,
      instruction,
      puzzleImage,
      answerTitle
    );

    // Clickable puzzle answers
    for (let answer = 0; answer <= 9; answer++) {
      const x = centerX - 180 + answer * 40;
      const y = centerY + 130;

      const button = this.add.rectangle(
        x,
        y,
        34,
        38,
        0x087b91
      );

      button.setStrokeStyle(2, 0x31c6c5);
      button.setInteractive({ useHandCursor: true });
      button.setScrollFactor(0).setDepth(203);

      const number = this.add.text(
        x,
        y,
        String(answer),
        {
          fontFamily: 'Nunito',
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#ffffff'
        }
      );

      number
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(204);

      button.on('pointerdown', () => {
        this.checkPuzzleAnswer(answer);
      });

      this.puzzleObjects.push(button, number);
    }

    const closeText = this.add.text(
      centerX,
      centerY + 190,
      '✕ Close',
      {
        fontFamily: 'Nunito',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#d94a4a'
      }
    );

    closeText
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .setDepth(204);

    closeText.on('pointerdown', () => {
      this.closePuzzle();
    });

    this.puzzleObjects.push(closeText);
  }

  checkPuzzleAnswer(answer) {
    if (!this.puzzleData || !this.nearbySpot) {
      return;
    }

    const correctAnswer = Number(
      this.puzzleData.answerData?.fish
    );

    if (
      !Number.isFinite(correctAnswer) ||
      correctAnswer !== answer
    ) {
      this.showPuzzleFeedback(
        '❌ Incorrect! Try again.'
      );

      return;
    }

    this.restoration.unlockSpot(
      this.nearbySpot.id
    );

    this.showPuzzleFeedback(
      '✅ Correct! Now check the reef location.'
    );

    this.time.delayedCall(1100, () => {
      this.clearPuzzlePopup();
      this.showSuitabilityPopup();
    });
  }

  // CORAL SUITABILITY QUESTION

  showSuitabilityPopup() {
    this.puzzleOpen = true;

    this.actionButton.setVisible(false);
    this.actionButtonText.setVisible(false);

    this.clearPuzzlePopup();

    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    const overlay = this.add.rectangle(
      centerX,
      centerY,
      this.scale.width,
      this.scale.height,
      0x001b2b,
      0.88
    );

    overlay.setScrollFactor(0).setDepth(200);

    const panel = this.add.rectangle(
      centerX,
      centerY,
      540,
      340,
      0xf0ffff
    );

    panel.setStrokeStyle(5, 0x31c6c5);
    panel.setScrollFactor(0).setDepth(201);

    const title = this.add.text(
      centerX,
      centerY - 115,
      '🪸 CORAL SUITABILITY CHECK',
      {
        fontFamily: 'Nunito',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#063b58',
        align: 'center'
      }
    );

    title
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    const question = this.add.text(
      centerX,
      centerY - 35,
      'Is this location suitable for planting coral?',
      {
        fontFamily: 'Nunito',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#063b58',
        align: 'center',
        wordWrap: { width: 440 }
      }
    );

    question
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    const hint = this.add.text(
      centerX,
      centerY + 15,
      'Consider water clarity, sunlight and a stable surface.',
      {
        fontFamily: 'Nunito',
        fontSize: '14px',
        color: '#286477',
        align: 'center',
        wordWrap: { width: 440 }
      }
    );

    hint
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    this.puzzleObjects.push(
      overlay,
      panel,
      title,
      question,
      hint
    );

    this.createSuitabilityButton(
      centerX - 90,
      centerY + 90,
      'YES',
      0x12a982,
      true
    );

    this.createSuitabilityButton(
      centerX + 90,
      centerY + 90,
      'NO',
      0xd94a4a,
      false
    );
  }

  createSuitabilityButton(x, y, label, colour, answer) {
    const button = this.add.rectangle(
      x,
      y,
      135,
      55,
      colour
    );

    button.setStrokeStyle(3, 0xffffff);
    button.setInteractive({ useHandCursor: true });
    button.setScrollFactor(0).setDepth(203);

    const buttonText = this.add.text(
      x,
      y,
      label,
      {
        fontFamily: 'Nunito',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff'
      }
    );

    buttonText
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(204);

    button.on('pointerdown', () => {
      this.checkSuitabilityAnswer(answer);
    });

    this.puzzleObjects.push(button, buttonText);
  }

  checkSuitabilityAnswer(answer) {
    if (!this.nearbySpot) {
      return;
    }

    const result = this.restoration.checkSuitability(
      this.nearbySpot.id,
      answer
    );

    if (!result.success) {
      this.showSuitabilityFeedback(
        '❌ Not quite! Please try again.'
      );

      return;
    }

    this.showSuitabilityFeedback(
      '✅ Correct! This location is suitable for coral planting.'
    );

    this.time.delayedCall(1400, () => {
      this.clearPuzzlePopup();
      this.puzzleOpen = false;

      this.updateHUD();
      this.checkNearbySpot();
    });
  }

  // POPUP FEEDBACK

  showPuzzleFeedback(message) {
    const feedback = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 + 165,
      message,
      {
        fontFamily: 'Nunito',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#063b58',
        backgroundColor: '#baf4df',
        padding: { x: 10, y: 6 }
      }
    );

    feedback
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(210);

    this.puzzleObjects.push(feedback);
  }

  showSuitabilityFeedback(message) {
    const feedback = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 + 145,
      message,
      {
        fontFamily: 'Nunito',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#063b58',
        backgroundColor: '#baf4df',
        padding: { x: 10, y: 7 },
        align: 'center',
        wordWrap: { width: 440 }
      }
    );

    feedback
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(210);

    this.puzzleObjects.push(feedback);
  }

  closePuzzle() {
    this.clearPuzzlePopup();
    this.puzzleOpen = false;

    this.promptText.setText(
      'Puzzle closed. Tap the button when you are ready to try again.'
    );

    this.checkNearbySpot();
  }

  clearPuzzlePopup() {
    this.puzzleObjects.forEach((object) => {
      if (object && object.destroy) {
        object.destroy();
      }
    });

    this.puzzleObjects = [];
  }

  // REEF RESTORATION

  restoreReefStage() {
    const spot = this.nearbySpot;

    if (!spot) {
      return;
    }

    const result = this.restoration.restoreStep(
      spot.id
    );

    if (!result.success) {
      this.promptText.setText(
        `⚠️ ${result.message}`
      );

      return;
    }

    this.score += 20;
    gameData.score += 20;

    this.showRestorationEffect(spot, result);

    this.updateHUD();

    if (result.restored) {
      this.promptText.setText(
        '🌸 Beautiful! This reef area has been restored.'
      );
    } else {
      const nextStage = this.restoration.getRequiredProduct(
        spot.id
      );

      if (nextStage) {
        this.promptText.setText(
          `✅ ${result.message} Next: ${nextStage.label}. Tap the button.`
        );
      }
    }

    if (this.restoration.isComplete()) {
      this.finishLevel();
    }
  }

  showRestorationEffect(spot, result) {
    // Keep the damaged reef unchanged during the three stages.
    // Show the restored coral and fish only after all stages
    // for this reef have been completed.

    if (result.restored) {
      spot.marker.setFillStyle(0x42d392, 0.4);
      spot.marker.setStrokeStyle(4, 0x42d392);

      spot.label.setText('RESTORED REEF');

      // Final coral planting visual.
      const coral = this.add.text(
        spot.x,
        spot.y,
        '🪸',
        {
          fontFamily: 'Nunito',
          fontSize: '65px'
        }
      );

      coral.setOrigin(0.5);
      coral.setDepth(6);
      coral.setScale(0.2);

      // Coral grows into place.
      this.tweens.add({
        targets: coral,
        scale: 1,
        duration: 700,
        ease: 'Back.Out'
      });

      // Two fish appear after the coral is planted.
      const fish = this.add.text(
        spot.x + 55,
        spot.y - 55,
        '🐠 🐟',
        {
          fontFamily: 'Nunito',
          fontSize: '28px'
        }
      );

      fish.setOrigin(0.5);
      fish.setDepth(7);
      fish.setAlpha(0);

      this.tweens.add({
        targets: fish,
        alpha: 1,
        y: spot.y - 75,
        duration: 800,
        delay: 350,
        ease: 'Sine.Out'
      });
    }
  }

  // LEVEL COMPLETION

  finishLevel() {
    if (this.completed) {
      return;
    }

    this.completed = true;

    // SAVE LEVEL 3 SCORE FOR THE FINAL LEADERBOARD.
    gameData.levelScores.level3 = this.score;

    this.nearbySpot = null;

    if (this.actionButton) {
      this.actionButton.setVisible(false);
    }

    if (this.actionButtonText) {
      this.actionButtonText.setVisible(false);
    }

    if (this.promptText) {
      this.promptText.setText(
        '🎉 Mission complete! All damaged reef areas have been restored!'
      );
    }

    // Return to the mission map after completion.
    this.time.delayedCall(2200, () => {
      if (this.game && this.game.events) {
        this.game.events.emit('returnToMissions');
      }
    });
  }

  // SCENE CLEANUP

  cleanup() {
    this.clearPuzzlePopup();

    if (this.textures.exists(this.puzzleImageKey)) {
      this.textures.remove(this.puzzleImageKey);
    }

    this.nearbySpot = null;
    this.puzzleOpen = false;
  }
}
