import Phaser from 'phaser';
import gameData from '../gameData';

export default class Level5Scene extends Phaser.Scene {

  constructor(options = {}) {
    super('Level5Scene');

    // Callbacks received from level5.js
    this.onReturnToHome = options.onReturnToHome || (() => {});
    this.onPlayAgain = options.onPlayAgain || (() => {});
    this.onLevelCompleted = options.onLevelCompleted || (() => {});

    this.levelCompletionReported = false;

    this.score = 0;
    this.energy = 0;
    this.energyOrbsCollected = 0;

    this.worldHeight = 6500;
    this.swimmingSpeed = 360;
    this.horizontalSpeed = 360;

    this.explorationActive = false;
    this.heartActivated = false;
    this.isRestarting = false;
    this.dashboardShown = false;
    this.fishQuestionActive = false;

    this.orbs = [];
    this.obstacles = [];
    this.collectedOrbPositions = [];

    this.fishAnswerButtons = [];
    this.fishPointerHandler = null;
  }

  // Reset Level 5

  init() {
    this.score = 0;
    this.energy = 0;
    this.energyOrbsCollected = 0;

    this.explorationActive = false;
    this.heartActivated = false;
    this.isRestarting = false;
    this.dashboardShown = false;
    this.fishQuestionActive = false;

    this.levelCompletionReported = false;

    this.orbs = [];
    this.obstacles = [];
    this.collectedOrbPositions = [];

    this.fishAnswerButtons = [];
    this.fishPointerHandler = null;

    this.fishCorrectAnswer = null;
    this.fishQuestionPanel = null;
    this.fishQuestionStatus = null;
    this.fishRetryButton = null;
    this.dashboard = null;
  }

  // Create scene

  create() {
    this.createOceanWorld();
    this.createOceanScenery();
    this.createDiver();
    this.createEnergyOrbs();
    this.createRockObstacles();
    this.createHeartOfOcean();
    this.createKeyboardControls();
    this.createHUD();
    this.createWelcomeMessage();

    const width = this.scale.width;

    this.cameras.main.setBounds(
      0,
      0,
      width,
      this.worldHeight
    );

    this.cameras.main.scrollX = 0;
    this.cameras.main.scrollY = 0;

    this.physics.world.setBounds(
      0,
      0,
      width,
      this.worldHeight
    );

    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      () => {
        this.removeFishPointerHandler();
      }
    );
  }

  // Ocean background

  createOceanWorld() {
    const width = this.scale.width;

    const ocean = this.add.graphics();

    ocean.fillGradientStyle(
      0x075477,
      0x075477,
      0x002b49,
      0x002b49,
      1
    );

    ocean.fillRect(
      0,
      0,
      width,
      this.worldHeight
    );

    ocean.setDepth(-10);

    this.surfaceLight = this.add.rectangle(
      width / 2,
      100,
      width,
      350,
      0x72f3ff,
      0.10
    );

    this.surfaceLight.setDepth(-9);

    this.oceanRestorationOverlay = this.add.rectangle(
      width / 2,
      this.worldHeight / 2,
      width,
      this.worldHeight,
      0x70eaff,
      0
    );

    this.oceanRestorationOverlay.setDepth(12);

    this.add.text(
      25,
      350,
      'THE BLUE OCEAN',
      {
        fontSize: '22px',
        color: '#a5f3fc',
        fontStyle: 'bold'
      }
    ).setDepth(3);
  }

  // Ocean scenery

  createOceanScenery() {
    const width = this.scale.width;

    for (let i = 0; i < 110; i++) {
      const x = Phaser.Math.Between(20, width - 20);

      const y = Phaser.Math.Between(
        100,
        this.worldHeight - 100
      );

      const size = Phaser.Math.Between(3, 9);

      const bubble = this.add.circle(
        x,
        y,
        size,
        0xb8f5ff,
        0.25
      );

      bubble.setDepth(11);

      this.tweens.add({
        targets: bubble,
        y: y - Phaser.Math.Between(80, 180),
        alpha: 0,
        duration: Phaser.Math.Between(5000, 9000),
        repeat: -1,
        yoyo: true
      });
    }

    for (let i = 0; i < 40; i++) {
      const side = i % 2 === 0 ? 35 : width - 35;
      const y = 400 + i * 150;

      const plant = this.add.ellipse(
        side,
        y,
        18,
        75,
        0x078b83,
        0.65
      );

      plant.setDepth(4);

      this.tweens.add({
        targets: plant,
        angle: i % 2 === 0 ? 12 : -12,
        duration: 2200,
        yoyo: true,
        repeat: -1
      });
    }

    const depthLabels = [
      { y: 1200, text: '🌊 SHALLOW OCEAN' },
      { y: 2700, text: '🐠 DEEP OCEAN' },
      { y: 4300, text: '🌑 DARK OCEAN' },
      { y: 5500, text: '💎 THE DEEPEST POINT' }
    ];

    depthLabels.forEach((item) => {
      this.add.text(
        25,
        item.y,
        item.text,
        {
          fontSize: '19px',
          color: '#a5f3fc',
          fontStyle: 'bold'
        }
      ).setDepth(3);
    });
  }

  // Diver

  createDiver() {
    const width = this.scale.width;

    this.diver = this.add.container(
      width / 2,
      180
    );

    const body = this.add.ellipse(
      0, 0, 38, 65, 0xff8b35
    );

    const face = this.add.circle(
      0, -36, 19, 0xffd5ad
    );

    const mask = this.add.rectangle(
      0, -38, 27, 12, 0x67e8f9
    );

    const tank = this.add.rectangle(
      -25, 0, 12, 48, 0xd1d5db
    );

    const leftFin = this.add.triangle(
      -12, 39,
      0, 0, 20, 0, 10, 24,
      0xf97316
    );

    const rightFin = this.add.triangle(
      12, 39,
      0, 0, 20, 0, 10, 24,
      0xf97316
    );

    this.diver.add([
      body,
      face,
      mask,
      tank,
      leftFin,
      rightFin
    ]);

    this.diver.setDepth(20);

    this.tweens.add({
      targets: this.diver,
      angle: 4,
      duration: 1000,
      yoyo: true,
      repeat: -1
    });
  }

  // Magical energy orbs

  createEnergyOrbs() {
    const width = this.scale.width;

    const positions = [
      { x: width * 0.25, y: 1050 },
      { x: width * 0.75, y: 2050 },
      { x: width * 0.30, y: 3050 },
      { x: width * 0.72, y: 4050 },
      { x: width * 0.50, y: 5050 }
    ];

    positions.forEach((position, index) => {
      const orb = this.add.container(
        position.x,
        position.y
      );

      const outerGlow = this.add.circle(
        0, 0, 42, 0x67e8f9, 0.15
      );

      const middleGlow = this.add.circle(
        0, 0, 30, 0x22d3ee, 0.3
      );

      const ball = this.add.circle(
        0, 0, 19, 0xa5f3fc, 1
      );

      const shine = this.add.circle(
        -6, -7, 6, 0xffffff, 0.9
      );

      orb.add([
        outerGlow,
        middleGlow,
        ball,
        shine
      ]);

      orb.setDepth(15);

      this.tweens.add({
        targets: orb,
        scale: 1.18,
        duration: 1200,
        yoyo: true,
        repeat: -1
      });

      this.orbs.push({
        sprite: orb,
        collected: false,
        number: index + 1
      });
    });
  }

  // Rock obstacles

  createRockObstacles() {
    const width = this.scale.width;

    const positions = [
      { x: width * 0.55, y: 700 },
      { x: width * 0.15, y: 1500 },
      { x: width * 0.80, y: 1750 },
      { x: width * 0.45, y: 2500 },
      { x: width * 0.20, y: 3400 },
      { x: width * 0.75, y: 3650 },
      { x: width * 0.50, y: 4450 },
      { x: width * 0.18, y: 4850 },
      { x: width * 0.82, y: 5350 }
    ];

    positions.forEach((position, index) => {
      const rock = this.add.container(
        position.x,
        position.y
      );

      const stone = this.add.ellipse(
        0, 0, 125, 90, 0x526777
      );

      stone.setStrokeStyle(3, 0x263b4a);

      const detail = this.add.ellipse(
        -15, -12, 35, 20, 0x718493, 0.7
      );

      rock.add([stone, detail]);

      rock.setDepth(16);

      this.obstacles.push({
        sprite: rock,
        radius: 65,
        number: index + 1
      });
    });
  }

  // Heart of the ocean

  createHeartOfOcean() {
    const width = this.scale.width;

    this.heart = this.add.container(
      width / 2,
      5900
    );

    const outerGlow = this.add.circle(
      0, 0, 100, 0x22d3ee, 0.12
    );

    const middleGlow = this.add.circle(
      0, 0, 75, 0x67e8f9, 0.25
    );

    const crystal = this.add.star(
      0, 0, 6, 25, 55, 0x67e8f9
    );

    crystal.setStrokeStyle(3, 0xffffff);

    const innerCrystal = this.add.star(
      0, 0, 6, 12, 29, 0xffffff
    );

    this.heart.add([
      outerGlow,
      middleGlow,
      crystal,
      innerCrystal
    ]);

    this.heart.setDepth(25);

    this.tweens.add({
      targets: this.heart,
      scale: 1.15,
      duration: 1500,
      yoyo: true,
      repeat: -1
    });

    this.add.text(
      width / 2,
      6020,
      'HEART OF THE OCEAN',
      {
        fontSize: '22px',
        color: '#a5f3fc',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5).setDepth(25);
  }

  // Keyboard controls

  createKeyboardControls() {
    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = this.input.keyboard.addKeys({
      A: Phaser.Input.Keyboard.KeyCodes.A,
      D: Phaser.Input.Keyboard.KeyCodes.D
    });
  }

  // HUD

  createHUD() {
    const width = this.scale.width;

    this.hud = this.add.container(0, 0);
    this.hud.setScrollFactor(0);
    this.hud.setDepth(100);

    const background = this.add.rectangle(
      width / 2,
      35,
      width,
      70,
      0x022b42,
      0.85
    );

    this.energyText = this.add.text(
      20,
      17,
      '⚡ Energy: 0 / 100',
      {
        fontSize: '17px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    );

    this.orbText = this.add.text(
      width - 20,
      17,
      '💎 Orbs: 0 / 5',
      {
        fontSize: '17px',
        color: '#67e8f9',
        fontStyle: 'bold'
      }
    ).setOrigin(1, 0);

    this.hud.add([
      background,
      this.energyText,
      this.orbText
    ]);
  }

  updateHUD() {
    this.energyText.setText(
      `⚡ Energy: ${this.energy} / 100`
    );

    this.orbText.setText(
      `💎 Orbs: ${this.energyOrbsCollected} / 5`
    );
  }

  // Welcome message

  createWelcomeMessage() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.welcomePanel = this.add.container(
      width / 2,
      height / 2
    );

    this.welcomePanel.setScrollFactor(0);
    this.welcomePanel.setDepth(150);

    const panelWidth = Math.min(440, width - 30);
    const panelHeight = 330;

    const background = this.add.rectangle(
      0, 0, panelWidth, panelHeight,
      0x043b55, 0.97
    );

    background.setStrokeStyle(3, 0x67e8f9);

    const heading = this.add.text(
      0, -115,
      '🌊 THE FINAL DIVE',
      {
        fontSize: '25px',
        color: '#67e8f9',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const instructions = this.add.text(
      0,
      -25,
      'Dive into the deepest ocean.\n\n' +
      'Collect all five magical energy orbs.\n' +
      'Avoid the dangerous rocks.\n' +
      'Reach the Heart of the Ocean.\n\n' +
      'Answer the final Fish Game puzzle!',
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
        wordWrap: {
          width: panelWidth - 40
        }
      }
    ).setOrigin(0.5);

    const startButton = this.add.text(
      0, 115,
      'START DIVING  ▶',
      {
        fontSize: '18px',
        color: '#ffffff',
        backgroundColor: '#0891b2',
        padding: {
          x: 25,
          y: 14
        },
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startButton.on('pointerdown', () => {
      this.welcomePanel.destroy();
      this.explorationActive = true;
    });

    this.welcomePanel.add([
      background,
      heading,
      instructions,
      startButton
    ]);
  }

  // Update game

  update(time, delta) {
    if (
      !this.explorationActive ||
      this.heartActivated ||
      this.isRestarting
    ) {
      return;
    }

    const movement =
      this.swimmingSpeed * (delta / 1000);

    this.diver.y += movement;

    const horizontalMovement =
      this.horizontalSpeed * (delta / 1000);

    if (
      this.cursors.left.isDown ||
      this.keys.A.isDown
    ) {
      this.diver.x -= horizontalMovement;
    }

    if (
      this.cursors.right.isDown ||
      this.keys.D.isDown
    ) {
      this.diver.x += horizontalMovement;
    }

    const width = this.scale.width;

    this.diver.x = Phaser.Math.Clamp(
      this.diver.x,
      35,
      width - 35
    );

    this.cameras.main.scrollY = Phaser.Math.Clamp(
      this.diver.y - 250,
      0,
      this.worldHeight - this.scale.height
    );

    this.checkRockCollisions();

    if (this.isRestarting) return;

    this.checkOrbCollection();

    const distanceToHeart = Phaser.Math.Distance.Between(
      this.diver.x,
      this.diver.y,
      this.heart.x,
      this.heart.y
    );

    if (distanceToHeart < 115) {
      this.activateHeart();
    }
  }

  // Collect energy orbs

  checkOrbCollection() {
    this.orbs.forEach((orb) => {
      if (orb.collected) return;

      const distance = Phaser.Math.Distance.Between(
        this.diver.x,
        this.diver.y,
        orb.sprite.x,
        orb.sprite.y
      );

      if (distance < 65) {
        orb.collected = true;

        this.energyOrbsCollected += 1;
        this.energy += 20;
        this.score += 20;

        this.collectedOrbPositions.push({
          x: orb.sprite.x,
          y: orb.sprite.y
        });

        this.updateHUD();

        const sparkle = this.add.circle(
          orb.sprite.x,
          orb.sprite.y,
          25,
          0xffffff,
          0.9
        );

        sparkle.setDepth(30);

        this.tweens.add({
          targets: sparkle,
          scale: 4,
          alpha: 0,
          duration: 600,
          onComplete: () => sparkle.destroy()
        });

        orb.sprite.destroy();

        this.showFloatingMessage(
          `✨ MAGICAL ORB ${this.energyOrbsCollected}/5 COLLECTED!`
        );
      }
    });
  }

  // Rock collisions

  checkRockCollisions() {
    this.obstacles.forEach((obstacle) => {
      if (this.isRestarting) return;

      const distance = Phaser.Math.Distance.Between(
        this.diver.x,
        this.diver.y,
        obstacle.sprite.x,
        obstacle.sprite.y
      );

      if (distance < obstacle.radius) {
        this.handleRockCollision();
      }
    });
  }

  handleRockCollision() {
    if (this.isRestarting) return;

    this.isRestarting = true;
    this.explorationActive = false;

    this.showFloatingMessage(
      '💥 You hit a dangerous rock! Restarting your dive...'
    );

    this.time.delayedCall(2600, () => {
      this.scene.restart();
    });
  }

  // Floating message

  showFloatingMessage(message) {
    const width = this.scale.width;
    const height = this.scale.height;

    const messageText = this.add.text(
      width / 2,
      height * 0.22,
      message,
      {
        fontSize: width < 500 ? '15px' : '19px',
        color: '#ffffff',
        backgroundColor: '#075477',
        padding: {
          x: 18,
          y: 13
        },
        align: 'center',
        wordWrap: {
          width: width - 35
        }
      }
    );

    messageText.setOrigin(0.5);
    messageText.setScrollFactor(0);
    messageText.setDepth(300);

    this.tweens.add({
      targets: messageText,
      alpha: 0,
      y: messageText.y - 45,
      duration: 2200,
      delay: 500,
      onComplete: () => messageText.destroy()
    });
  }

  // Reach Heart of the Ocean

  activateHeart() {
    if (this.heartActivated) return;

    this.heartActivated = true;
    this.explorationActive = false;

    if (this.energy < 20) {
      this.isRestarting = true;

      this.showFloatingMessage(
        'Collect at least one magical orb before reaching the Heart!'
      );

      this.time.delayedCall(2500, () => {
        this.scene.restart();
      });

      return;
    }

    this.diver.setVisible(false);
    this.showFishQuestion();
  }

  // Full-screen Fish Game question

  async showFishQuestion() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.fishQuestionActive = true;
    this.fishAnswerButtons = [];

    this.fishQuestionPanel = this.add.container(0, 0);

    this.fishQuestionPanel
      .setScrollFactor(0)
      .setDepth(400);

    const background = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x022b42,
      0.98
    );

    background.setStrokeStyle(3, 0x67e8f9);

    const heading = this.add.text(
      width / 2,
      height * 0.08,
      '🐠 THE HEART’S FINAL CHALLENGE',
      {
        fontSize: width < 500 ? '20px' : '29px',
        color: '#67e8f9',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);

    const instruction = this.add.text(
      width / 2,
      height * 0.16,
      'Count the fish in the picture and choose the correct answer!',
      {
        fontSize: width < 500 ? '14px' : '19px',
        color: '#ffffff',
        align: 'center',
        wordWrap: {
          width: width - 35
        }
      }
    ).setOrigin(0.5);

    this.fishQuestionStatus = this.add.text(
      width / 2,
      height * 0.94,
      'Loading your puzzle...',
      {
        fontSize: width < 500 ? '14px' : '18px',
        color: '#a5f3fc',
        align: 'center',
        wordWrap: {
          width: width - 35
        }
      }
    ).setOrigin(0.5);

    this.fishQuestionPanel.add([
      background,
      heading,
      instruction,
      this.fishQuestionStatus
    ]);

    try {
      const response = await fetch(
        'https://marcconrad.com/uob/fish/api.php?out=json'
      );

      if (!response.ok) {
        throw new Error('Fish Game API request failed.');
      }

      const data = await response.json();

      if (
        !data.question ||
        !Number.isInteger(Number(data.fish))
      ) {
        throw new Error('Invalid puzzle response.');
      }

      this.fishCorrectAnswer = Number(data.fish);

      const imageKey = 'fish-question-' + Date.now();

      const questionUrl = new URL(data.question);

      const proxiedImageUrl =
        '/fish-images' +
        questionUrl.pathname +
        questionUrl.search;

      this.load.image(
        imageKey,
        proxiedImageUrl
      );

      this.load.once(
        'filecomplete-image-' + imageKey,
        () => {
          if (!this.fishQuestionActive) return;

          if (!this.textures.exists(imageKey)) {
            this.showFishRetryMessage();
            return;
          }

          const puzzleImage = this.add.image(
            width / 2,
            height * 0.39,
            imageKey
          );

          const maxImageWidth = width * 0.86;
          const maxImageHeight = height * 0.34;

          const imageScale = Math.min(
            maxImageWidth / puzzleImage.width,
            maxImageHeight / puzzleImage.height
          );

          puzzleImage.setScale(imageScale);

          this.fishQuestionPanel.add(puzzleImage);

          this.fishQuestionStatus.setText(
            'Choose the number of fish you can count.'
          );

          this.createFishAnswerButtons(width, height);
        }
      );

      this.load.once('loaderror', (file) => {
        if (!this.fishQuestionActive) return;

        if (file && file.key && file.key !== imageKey) return;

        this.showFishRetryMessage();
      });

      this.load.start();

    } catch (error) {
      console.error('Fish Game API error:', error);

      if (this.fishQuestionActive) {
        this.showFishRetryMessage();
      }
    }
  }

  // Fish question retry

  showFishRetryMessage() {
    if (!this.fishQuestionPanel) return;

    this.fishQuestionStatus.setText(
      'Unable to load the puzzle. Please try again.'
    );

    this.fishQuestionStatus.setColor('#ffaaaa');

    if (this.fishRetryButton) {
      this.fishRetryButton.destroy();
    }

    const retryButton = this.add.text(
      this.scale.width / 2,
      this.scale.height * 0.72,
      '↻ TRY AGAIN',
      {
        fontSize: '20px',
        color: '#ffffff',
        backgroundColor: '#0891b2',
        padding: {
          x: 25,
          y: 15
        },
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(410)
      .setInteractive({ useHandCursor: true });

    this.fishRetryButton = retryButton;

    retryButton.on('pointerdown', () => {
      if (!this.fishQuestionActive) return;

      this.removeFishPointerHandler();

      retryButton.destroy();
      this.fishRetryButton = null;

      this.fishQuestionPanel.destroy();
      this.fishQuestionPanel = null;

      this.showFishQuestion();
    });

    this.fishQuestionPanel.add(retryButton);
  }

  // Fish answer buttons

  createFishAnswerButtons(width, height) {
    this.removeFishPointerHandler();

    this.fishAnswerButtons = [];

    const buttonSize = Math.min(
      65,
      Math.max(36, width * 0.12)
    );

    const gap = Math.min(14, width * 0.025);

    const columns = 5;

    const totalWidth =
      buttonSize * columns + gap * (columns - 1);

    const startX =
      (width - totalWidth) / 2 + buttonSize / 2;

    const startY = height * 0.64;

    for (let number = 0; number <= 9; number++) {
      const column = number % columns;
      const row = Math.floor(number / columns);

      const x =
        startX + column * (buttonSize + gap);

      const y =
        startY + row * (buttonSize + gap);

      const button = this.add.rectangle(
        x,
        y,
        buttonSize,
        buttonSize,
        0x087b9b
      );

      button
        .setStrokeStyle(3, 0x67e8f9)
        .setDepth(405);

      const label = this.add.text(
        x,
        y,
        String(number),
        {
          fontSize: width < 500 ? '21px' : '25px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      )
        .setOrigin(0.5)
        .setDepth(406);

      this.fishQuestionPanel.add([
        button,
        label
      ]);

      this.fishAnswerButtons.push({
        number,
        button,
        label,
        x,
        y,
        size: buttonSize
      });
    }

    this.fishPointerHandler = (pointer) => {
      if (!this.fishQuestionActive) return;

      const clickedButton = this.fishAnswerButtons.find((item) => {
        const half = item.size / 2;

        return (
          pointer.x >= item.x - half &&
          pointer.x <= item.x + half &&
          pointer.y >= item.y - half &&
          pointer.y <= item.y + half
        );
      });

      if (!clickedButton) return;

      this.checkFishAnswer(
        clickedButton.number,
        clickedButton.button
      );
    };

    this.input.on(
      'pointerdown',
      this.fishPointerHandler
    );
  }

  // Remove Fish pointer listener

  removeFishPointerHandler() {
    if (this.fishPointerHandler && this.input) {
      this.input.off(
        'pointerdown',
        this.fishPointerHandler
      );

      this.fishPointerHandler = null;
    }
  }

  // Check Fish answer

  checkFishAnswer(answer, selectedButton) {
    if (!this.fishQuestionActive) return;

    if (answer === this.fishCorrectAnswer) {
      this.fishQuestionActive = false;

      if (selectedButton) {
        selectedButton.setFillStyle(0x16a34a);
        selectedButton.setStrokeStyle(4, 0x86efac);
      }

      this.removeFishPointerHandler();

      this.fishQuestionStatus.setText(
        '🎉 CORRECT! YOU UNLOCKED THE HEART OF THE OCEAN!'
      );

      this.fishQuestionStatus.setColor('#86efac');

      this.time.delayedCall(1500, () => {
        if (this.fishQuestionPanel) {
          this.fishQuestionPanel.destroy();
          this.fishQuestionPanel = null;
        }

        this.startEnergyTransfer();
      });

    } else {
      if (selectedButton) {
        selectedButton.setFillStyle(0xdc2626);
        selectedButton.setStrokeStyle(4, 0xfca5a5);
      }

      this.fishQuestionStatus.setText(
        '❌ WRONG ANSWER! Try another number.'
      );

      this.fishQuestionStatus.setColor('#fca5a5');

      if (selectedButton) {
        this.time.delayedCall(650, () => {
          if (
            this.fishQuestionActive &&
            selectedButton.active
          ) {
            selectedButton.setFillStyle(0x087b9b);
            selectedButton.setStrokeStyle(3, 0x67e8f9);
          }
        });
      }
    }
  }

  // Energy transfer

  startEnergyTransfer() {
    const orbCount = this.energyOrbsCollected;

    if (orbCount === 0) {
      this.showFloatingMessage(
        'The Heart needs magical energy!'
      );
      return;
    }

    this.showFloatingMessage(
      '⚡ RELEASING MAGICAL ENERGY INTO THE HEART!'
    );

    for (let i = 0; i < orbCount; i++) {
      const angle = (Math.PI * 2 * i) / orbCount;

      const startX =
        this.heart.x + Math.cos(angle) * 145;

      const startY =
        this.heart.y + Math.sin(angle) * 145;

      const particle = this.add.circle(
        startX,
        startY,
        12 + orbCount * 2,
        0x9ffcff,
        1
      );

      particle.setStrokeStyle(3, 0xffffff);
      particle.setDepth(35);

      this.tweens.add({
        targets: particle,
        x: this.heart.x,
        y: this.heart.y,
        scale: 0.2,
        alpha: 0,
        duration: 1200,
        delay: i * 250,
        ease: 'Cubic.easeIn',
        onComplete: () => particle.destroy()
      });
    }

    this.tweens.add({
      targets: this.heart,
      scale: 1.5,
      duration: 500,
      yoyo: true,
      repeat: 2
    });

    this.time.delayedCall(
      1200 + (orbCount - 1) * 250 + 500,
      () => this.restoreOcean()
    );
  }

  // Restore the ocean

  restoreOcean() {
    const orbCount = this.energyOrbsCollected;

    const brightnessLevels = {
      1: 0.09,
      2: 0.15,
      3: 0.22,
      4: 0.30,
      5: 0.40
    };

    const brightness =
      brightnessLevels[orbCount] || 0.09;

    this.heart.setScale(1.7);

    this.tweens.add({
      targets: this.heart,
      alpha: 1,
      duration: 1200,
      yoyo: true,
      repeat: 1
    });

    for (let i = 0; i < 3; i++) {
      const lightWave = this.add.circle(
        this.heart.x,
        this.heart.y,
        50,
        0x9ffcff,
        0
      );

      lightWave.setStrokeStyle(
        18,
        0xcfffff,
        0.9
      );

      lightWave.setDepth(30);

      this.tweens.add({
        targets: lightWave,
        scale: 65,
        alpha: 0,
        duration: 5000,
        delay: i * 700,
        ease: 'Cubic.easeOut',
        onComplete: () => lightWave.destroy()
      });
    }

    this.tweens.add({
      targets: this.oceanRestorationOverlay,
      alpha: brightness,
      duration: 5500,
      ease: 'Sine.easeInOut'
    });

    this.tweens.add({
      targets: this.surfaceLight,
      alpha: 0.12 + orbCount * 0.075,
      duration: 5500,
      ease: 'Sine.easeInOut'
    });

    const width = this.scale.width;
    const height = this.scale.height;

    const flash = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xcfffff,
      0
    );

    flash
      .setScrollFactor(0)
      .setDepth(450);

    this.tweens.add({
      targets: flash,
      alpha: Math.min(0.18 + orbCount * 0.055, 0.45),
      duration: 900,
      yoyo: true,
      repeat: 1,
      onComplete: () => flash.destroy()
    });

    this.showFloatingMessage(
      `🌊 THE OCEAN IS RESTORING! ${orbCount} MAGICAL ORBS RELEASED!`
    );

    this.time.delayedCall(5800, () => {
      this.showFinalDashboard();
    });
  }

  // Final full-screen dashboard

  showFinalDashboard() {
    if (this.dashboardShown) return;

    this.dashboardShown = true;

    if (!gameData.levelScores) {
      gameData.levelScores = {
        level1: 0,
        level2: 0,
        level3: 0,
        level4: 0,
        level5: 0
      };
    }

    // Save Level 5 score locally.
    gameData.levelScores.level5 = this.score;

    const scores = gameData.levelScores;

    const levelScores = [
      Number(scores.level1) || 0,
      Number(scores.level2) || 0,
      Number(scores.level3) || 0,
      Number(scores.level4) || 0,
      Number(scores.level5) || 0
    ];

    const totalScore = levelScores.reduce(
      (total, score) => total + score,
      0
    );

    gameData.score = totalScore;

    // Save personal high score locally.
    let highScore = totalScore;

    try {
      const previousHighScore =
        Number(localStorage.getItem('ecoDefenderHighScore')) || 0;

      highScore = Math.max(
        previousHighScore,
        totalScore
      );

      localStorage.setItem(
        'ecoDefenderHighScore',
        String(highScore)
      );
    } catch (error) {
      console.warn(
        'Unable to save high score:',
        error
      );
    }

    const width = this.scale.width;
    const height = this.scale.height;

    this.dashboard = this.add.container(0, 0);

    this.dashboard
      .setScrollFactor(0)
      .setDepth(500);

    const background = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x032f49,
      0.99
    );

    const glow = this.add.circle(
      width / 2,
      height * 0.12,
      Math.min(width, height) * 0.35,
      0x22d3ee,
      0.10
    );

    const title = this.add.text(
      width / 2,
      height * 0.075,
      '🏆 OCEAN RESCUE COMPLETE!',
      {
        fontSize: width < 500 ? '21px' : '29px',
        color: '#67e8f9',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      width / 2,
      height * 0.145,
      'You have restored the Heart of the Ocean!',
      {
        fontSize: width < 500 ? '13px' : '18px',
        color: '#ffffff',
        align: 'center'
      }
    ).setOrigin(0.5);

    const heading = this.add.text(
      width / 2,
      height * 0.23,
      'YOUR LEVEL SCORES',
      {
        fontSize: width < 500 ? '17px' : '21px',
        color: '#a5f3fc',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const scoreObjects = [];

    for (let i = 0; i < 5; i++) {
      const y = height * 0.30 + i * height * 0.065;

      const rowBackground = this.add.rectangle(
        width / 2,
        y,
        Math.min(width * 0.85, 480),
        Math.max(30, height * 0.052),
        0x075477,
        0.9
      );

      const levelText = this.add.text(
        width * 0.20,
        y,
        `LEVEL ${i + 1}`,
        {
          fontSize: width < 500 ? '14px' : '18px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      ).setOrigin(0, 0.5);

      const scoreText = this.add.text(
        width * 0.80,
        y,
        `${levelScores[i]} points`,
        {
          fontSize: width < 500 ? '14px' : '18px',
          color: '#67e8f9',
          fontStyle: 'bold'
        }
      ).setOrigin(1, 0.5);

      scoreObjects.push(
        rowBackground,
        levelText,
        scoreText
      );
    }

    const currentScore = this.add.text(
      width / 2,
      height * 0.655,
      `CURRENT LEVEL 5 SCORE: ${this.score}`,
      {
        fontSize: width < 500 ? '15px' : '19px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const totalText = this.add.text(
      width / 2,
      height * 0.715,
      `TOTAL SCORE: ${totalScore} POINTS`,
      {
        fontSize: width < 500 ? '20px' : '25px',
        color: '#facc15',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const highScoreText = this.add.text(
      width / 2,
      height * 0.77,
      `🏆 HIGH SCORE: ${highScore} POINTS`,
      {
        fontSize: width < 500 ? '17px' : '21px',
        color: '#86efac',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const achievements = this.add.text(
      width / 2,
      height * 0.835,
      `⚡ Energy: ${this.energy}/100     💎 Orbs: ${this.energyOrbsCollected}/5\n` +
      `🌊 Ocean restoration: ${Math.round(
        (this.energyOrbsCollected / 5) * 100
      )}%`,
      {
        fontSize: width < 500 ? '13px' : '16px',
        color: '#a5f3fc',
        align: 'center',
        lineSpacing: 8
      }
    ).setOrigin(0.5);

    this.dashboard.add([
      background,
      glow,
      title,
      subtitle,
      heading,
      ...scoreObjects,
      currentScore,
      totalText,
      highScoreText,
      achievements
    ]);

    // Play Again button

    const buttonWidth = Math.min(width * 0.7, 220);
    const buttonHeight = 45;

    const playAgainButton = this.add.rectangle(
      width / 2,
      height * 0.89,
      buttonWidth,
      buttonHeight,
      0x0891b2
    );

    playAgainButton
      .setScrollFactor(0)
      .setDepth(501)
      .setInteractive({ useHandCursor: true });

    const playAgainText = this.add.text(
      width / 2,
      height * 0.89,
      '↻ PLAY AGAIN',
      {
        fontSize: '17px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(502);

    playAgainButton.on('pointerover', () => {
      playAgainButton.setFillStyle(0x0e7490);
      playAgainText.setColor('#facc15');
    });

    playAgainButton.on('pointerout', () => {
      playAgainButton.setFillStyle(0x0891b2);
      playAgainText.setColor('#ffffff');
    });

    // Save Level 5 score before resetting the game.
    playAgainButton.on('pointerdown', async () => {
      if (this.isRestarting) return;

      this.isRestarting = true;

      playAgainButton.disableInteractive();

      try {
        // First save Level 5 completion to MongoDB.
        await this.onLevelCompleted(this.score);

        console.log(
          'Level 5 score saved. Starting full-game reset.'
        );

        // Only reset after the score has been saved successfully.
        this.onPlayAgain();

      } catch (error) {
        console.error(
          'Unable to save Level 5 before restarting:',
          error
        );

        this.isRestarting = false;

        playAgainButton.setInteractive({
          useHandCursor: true
        });

        alert(
          'Unable to save your Level 5 score. Please try again.'
        );
      }
    });

    // Continue to missions button

    const continueButton = this.add.rectangle(
      width / 2,
      height * 0.96,
      buttonWidth,
      buttonHeight,
      0x16a34a
    );

    continueButton
      .setScrollFactor(0)
      .setDepth(501)
      .setInteractive({ useHandCursor: true });

    const continueText = this.add.text(
      width / 2,
      height * 0.96,
      'CONTINUE TO MISSIONS',
      {
        fontSize: '15px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(502);

    continueButton.on('pointerover', () => {
      continueButton.setFillStyle(0x15803d);
      continueText.setColor('#facc15');
    });

    continueButton.on('pointerout', () => {
      continueButton.setFillStyle(0x16a34a);
      continueText.setColor('#ffffff');
    });

    // Save Level 5 score before returning to the mission map.
    continueButton.on('pointerdown', async () => {
      if (this.levelCompletionReported) return;

      this.levelCompletionReported = true;
      this.isRestarting = true;

      continueButton.disableInteractive();

      try {
        // First save Level 5 completion to MongoDB.
        await this.onLevelCompleted(this.score);

        console.log(
          'Level 5 score saved. Returning to mission map.'
        );

        // Return only after the backend confirms successful saving.
        this.onReturnToHome();

      } catch (error) {
        console.error(
          'Unable to save Level 5 completion:',
          error
        );

        // Allow the player to retry.
        this.levelCompletionReported = false;
        this.isRestarting = false;

        continueButton.setInteractive({
          useHandCursor: true
        });

        alert(
          'Unable to save your Level 5 score. Please try again.'
        );
      }
    });
  }
}