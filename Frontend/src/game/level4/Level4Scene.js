
import Phaser from 'phaser';
import rescueMissions from './rescueMissions';
import gameData from '../gameData';

export default class Level4Scene extends Phaser.Scene {
  constructor() {
    super('Level4Scene');

    this.score = 0;
    this.currentMission = 0;
    this.rescuedAnimals = 0;
    this.missionActive = false;

    this.modalObjects = [];
    this.rescueSlots = [];
    this.rescueCards = [];
    this.assignedSteps = [null, null, null, null];

    this.currentRescueStep = 0;
    this.planComplete = false;

    this.descentActive = false;
    this.level4Completed = false;

    this.dragStartHandler = null;
    this.dragHandler = null;
    this.dragEndHandler = null;
  }

  create() {
    this.createOceanBackground();
    this.createHeader();
    this.createDiver();
    this.createInstructions();
    this.showWelcomeMessage();
  }

  // Ocean background

  createOceanBackground() {
    this.cameras.main.setBackgroundColor('#063b58');

    const width = this.scale.width;
    const height = this.scale.height;

    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x07516b
    );

    for (let i = 0; i < 6; i++) {
      const ray = this.add.rectangle(
        100 + i * 180,
        height / 2,
        45,
        height,
        0x36c5d8,
        0.06
      );

      ray.setAngle(-15);
    }

    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(20, width - 20);
      const y = Phaser.Math.Between(50, height - 30);
      const radius = Phaser.Math.Between(2, 6);

      const bubble = this.add.circle(
        x,
        y,
        radius,
        0x9af5ff,
        0.35
      );

      this.tweens.add({
        targets: bubble,
        y: y - Phaser.Math.Between(30, 100),
        alpha: 0,
        duration: Phaser.Math.Between(2500, 4500),
        repeat: -1
      });
    }

    this.add.rectangle(
      width / 2,
      height - 15,
      width,
      30,
      0x174d49
    );
  }

  // Header

  createHeader() {
    const width = this.scale.width;

    this.add.text(
      width / 2,
      25,
      '🌊 ECO-DEFENDER',
      {
        fontFamily: 'Arial',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#ffffff'
      }
    ).setOrigin(0.5);

    this.scoreText = this.add.text(
      25,
      65,
      '⭐ Score: 0',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    );

    this.rescueText = this.add.text(
      width - 25,
      65,
      `🐢 Rescued: 0/${rescueMissions.length}`,
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    ).setOrigin(1, 0);

    this.missionText = this.add.text(
      width / 2,
      68,
      'MARINE RESCUE MISSION',
      {
        fontSize: '13px',
        color: '#a6f5ed',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);
  }

  updateScore() {
    this.scoreText.setText(`⭐ Score: ${this.score}`);

    this.rescueText.setText(
      `🐢 Rescued: ${this.rescuedAnimals}/${rescueMissions.length}`
    );
  }

  // Diver

  createDiver() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.diver = this.add.container(
      width * 0.25,
      height * 0.55
    );

    const body = this.add.ellipse(
      0,
      0,
      65,
      30,
      0xff8c42
    );

    const head = this.add.circle(
      35,
      -5,
      16,
      0xffd0a1
    );

    const mask = this.add.rectangle(
      42,
      -8,
      15,
      10,
      0x62e6ff
    );

    const oxygenTank = this.add.rectangle(
      -28,
      0,
      13,
      30,
      0xe5f4ff
    );

    this.diver.add([
      oxygenTank,
      body,
      head,
      mask
    ]);

    this.diverTween = this.tweens.add({
      targets: this.diver,
      y: this.diver.y - 12,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
  }

  // Instructions

  createInstructions() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.instructionText = this.add.text(
      width / 2,
      height - 55,
      'Use W A S D or Arrow Keys to swim',
      {
        fontSize: '17px',
        color: '#ffffff',
        backgroundColor: '#063b58',
        padding: {
          x: 18,
          y: 10
        }
      }
    ).setOrigin(0.5);
  }

  // Welcome message

  showWelcomeMessage() {
    const width = this.scale.width;
    const height = this.scale.height;

    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      540,
      220,
      0x032f46,
      0.96
    );

    panel.setStrokeStyle(3, 0x70e9df);

    const heading = this.add.text(
      width / 2,
      height / 2 - 65,
      '🐢 Sea Turtle Rescue',
      {
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#8fffea'
      }
    ).setOrigin(0.5);

    const description = this.add.text(
      width / 2,
      height / 2 - 5,
      'Swim through the ocean, find the sea turtle in danger,\nand help it return safely to the ocean!',
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8
      }
    ).setOrigin(0.5);

    const startButton = this.createButton(
      width / 2,
      height / 2 + 65,
      'START MISSION'
    );

    startButton.on('pointerdown', () => {
      panel.destroy();
      heading.destroy();
      description.destroy();
      startButton.destroy();

      this.startCurrentMission();
    });
  }

  // Button creation

  createButton(x, y, label, color = 0x8fffea) {
    const button = this.add.text(
      x,
      y,
      label,
      {
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#063b58',
        backgroundColor: `#${color.toString(16).padStart(6, '0')}`,
        padding: {
          x: 18,
          y: 12
        }
      }
    ).setOrigin(0.5);

    button.setInteractive({
      useHandCursor: true
    });

    button.on('pointerover', () => {
      button.setScale(1.06);
    });

    button.on('pointerout', () => {
      button.setScale(1);
    });

    return button;
  }

  // Start a mission

  startCurrentMission() {
    if (this.currentMission >= rescueMissions.length) {
      this.finishAllMissions();
      return;
    }

    const mission = rescueMissions[this.currentMission];

    this.missionActive = false;
    this.planComplete = false;
    this.currentRescueStep = 0;

    this.assignedSteps = [null, null, null, null];

    this.missionText.setText(
      `MISSION ${this.currentMission + 1} OF ${rescueMissions.length}`
    );

    this.instructionText.setText(
      `Find the animal that needs your help: ${mission.animal}`
    );

    this.createAnimal();
  }

  // Create animal

  createAnimal() {
    const mission = rescueMissions[this.currentMission];

    const width = this.scale.width;
    const height = this.scale.height;

    if (this.animalContainer) {
      this.animalContainer.destroy();
    }

    this.animalContainer = this.add.container(
      width * 0.78,
      height * 0.55
    );

    this.animalText = this.add.text(
      0,
      0,
      mission.emoji,
      {
        fontSize: '85px'
      }
    ).setOrigin(0.5);

    this.animalContainer.add(this.animalText);

    this.tweens.add({
      targets: this.animalContainer,
      y: this.animalContainer.y - 12,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const problemSymbols = {
      turtle: '🕸️',
      dolphin: '🧴',
      seal: '🪨'
    };

    this.obstacle = this.add.text(
      width * 0.78,
      height * 0.55 + 48,
      problemSymbols[mission.id] || '⚠️',
      {
        fontSize: '42px'
      }
    ).setOrigin(0.5);

    this.animalContainer.setDepth(5);
    this.obstacle.setDepth(6);

    this.discoverButton = null;
  }

  // Update and diver movement

  update(time, delta) {
    if (this.descentActive) {
      this.updateDeepSeaDescent(delta || 16);
      return;
    }

    if (
      !this.diver ||
      this.missionActive ||
      !this.animalContainer
    ) {
      return;
    }

    const speed = 10;

    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.diver.x -= speed;
    }

    if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.diver.x += speed;
    }

    if (this.cursors.up.isDown || this.keys.W.isDown) {
      this.diver.y -= speed;
    }

    if (this.cursors.down.isDown || this.keys.S.isDown) {
      this.diver.y += speed;
    }

    this.diver.x = Phaser.Math.Clamp(
      this.diver.x,
      50,
      this.scale.width - 50
    );

    this.diver.y = Phaser.Math.Clamp(
      this.diver.y,
      120,
      this.scale.height - 80
    );

    const distance = Phaser.Math.Distance.Between(
      this.diver.x,
      this.diver.y,
      this.animalContainer.x,
      this.animalContainer.y
    );

    if (distance < 145 && !this.discoverButton) {
      this.showDiscoverButton();
    }
  }

  // Start deep sea descent

  startDeepSeaDescent() {
    this.missionActive = false;
    this.descentActive = true;
    this.descentBubbleTimer = 0;

    if (this.animalContainer) {
      this.animalContainer.destroy();
      this.animalContainer = null;
    }

    if (this.obstacle) {
      this.obstacle.destroy();
      this.obstacle = null;
    }

    if (this.discoverButton) {
      this.discoverButton.destroy();
      this.discoverButton = null;
    }

    if (this.diverTween) {
      this.diverTween.stop();
    }

    this.diver.setPosition(
      this.scale.width / 2,
      145
    );

    this.diver.setDepth(5);

    this.deepSeaOverlay = this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      this.scale.width,
      this.scale.height,
      0x00172f,
      0.08
    ).setDepth(1);

    this.scoreText.setDepth(10);
    this.rescueText.setDepth(10);
    this.missionText.setDepth(10);
    this.instructionText.setDepth(10);

    this.missionText.setText('DEEP SEA DESCENT');

    this.instructionText.setText(
      'Steer left and right while the diver descends!'
    );
  }

  // Update deep sea descent


  updateDeepSeaDescent(delta) {
    const horizontalSpeed = 350;
    const elapsedSeconds = Math.min(delta, 50) / 1000;

    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.diver.x -= horizontalSpeed * elapsedSeconds;
    }

    if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.diver.x += horizontalSpeed * elapsedSeconds;
    }

    this.diver.x = Phaser.Math.Clamp(
      this.diver.x,
      50,
      this.scale.width - 50
    );

    const descentSpeed = 60;
    this.diver.y += descentSpeed * elapsedSeconds;

    const descentDistance = Math.max(
      1,
      this.scale.height - 245
    );

    const progress = Phaser.Math.Clamp(
      (this.diver.y - 145) / descentDistance,
      0,
      1
    );

    this.deepSeaOverlay.setAlpha(0.08 + progress * 0.57);

    this.descentBubbleTimer += Math.min(delta, 50);

    if (this.descentBubbleTimer >= 140) {
      this.descentBubbleTimer = 0;

      const bubble = this.add.circle(
        this.diver.x - 15,
        this.diver.y + 18,
        Phaser.Math.Between(3, 6),
        0x9af5ff,
        0.75
      ).setDepth(4);

      this.tweens.add({
        targets: bubble,
        y: bubble.y - 75,
        alpha: 0,
        duration: 1400,
        onComplete: () => bubble.destroy()
      });
    }

    if (this.diver.y >= this.scale.height - 100) {
      this.finishDeepSeaDescent();
    }
  }

  // Finish deep sea descent

  finishDeepSeaDescent() {
    this.descentActive = false;
    this.missionActive = true;

    this.instructionText.setText(
      'You have reached the deep sea!'
    );

    const width = this.scale.width;
    const height = this.scale.height;

    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      560,
      220,
      0x032f46,
      0.97
    ).setStrokeStyle(3, 0x70e9df).setDepth(100);

    this.add.text(
      width / 2,
      height / 2 - 60,
      '🌊 DEEP SEA REACHED!',
      {
        fontSize: '27px',
        fontStyle: 'bold',
        color: '#8fffea',
        align: 'center'
      }
    ).setOrigin(0.5).setDepth(101);

    this.add.text(
      width / 2,
      height / 2 + 5,
      'You have descended into the mysterious deep ocean.\nA new adventure awaits!',
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8
      }
    ).setOrigin(0.5).setDepth(101);

    const button = this.createButton(
      width / 2,
      height / 2 + 82,
      'BACK TO MISSIONS'
    ).setDepth(102);

    button.on('pointerdown', () => {
      this.game.events.emit('returnToMissions');
    });
  }

  // Discover animal

  showDiscoverButton() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.discoverButton = this.createButton(
      width / 2,
      height - 125,
      '🔍 HELP THIS ANIMAL'
    );

    this.discoverButton.setDepth(20);

    this.discoverButton.on('pointerdown', () => {
      this.discoverButton.destroy();
      this.discoverButton = null;

      this.showRescueProblem();
    });
  }

  // Show rescue problem

  showRescueProblem() {
    const mission = rescueMissions[this.currentMission];

    this.missionActive = true;

    const width = this.scale.width;
    const height = this.scale.height;

    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      Math.min(650, width - 40),
      250,
      0x032f46,
      0.97
    ).setDepth(30);

    panel.setStrokeStyle(3, 0x70e9df);

    const heading = this.add.text(
      width / 2,
      height / 2 - 75,
      mission.title,
      {
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#8fffea',
        align: 'center',
        wordWrap: {
          width: 570
        }
      }
    ).setOrigin(0.5).setDepth(31);

    const animal = this.add.text(
      width / 2,
      height / 2 - 10,
      mission.emoji,
      {
        fontSize: '55px'
      }
    ).setOrigin(0.5).setDepth(31);

    const problem = this.add.text(
      width / 2,
      height / 2 + 55,
      mission.problem,
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        wordWrap: {
          width: 560
        }
      }
    ).setOrigin(0.5).setDepth(31);

    const continueButton = this.createButton(
      width / 2,
      height / 2 + 120,
      'PLAN THE RESCUE'
    ).setDepth(31);

    continueButton.on('pointerdown', () => {
      panel.destroy();
      heading.destroy();
      animal.destroy();
      problem.destroy();
      continueButton.destroy();

      this.showRescuePlan();
    });
  }

  // Rescue plan - drag and drop

  showRescuePlan() {
    const mission = rescueMissions[this.currentMission];

    this.clearModal();

    const width = this.scale.width;
    const height = this.scale.height;

    const panelWidth = Math.min(1050, width - 24);
    const panelHeight = height - 20;
    const top = 10;
    const panelCenterX = width / 2;

    this.addModalObject(
      this.add.rectangle(
        panelCenterX,
        top + panelHeight / 2,
        panelWidth,
        panelHeight,
        0x032f46,
        0.98
      ).setStrokeStyle(3, 0x70e9df).setDepth(40)
    );

    this.addModalObject(
      this.add.text(
        panelCenterX,
        top + panelHeight * 0.075,
        '🧠 PLAN THE RESCUE',
        {
          fontSize: '23px',
          fontStyle: 'bold',
          color: '#8fffea'
        }
      ).setOrigin(0.5).setDepth(41)
    );

    this.addModalObject(
      this.add.text(
        panelCenterX,
        top + panelHeight * 0.145,
        `Arrange the four steps to rescue the ${mission.animal.toLowerCase()}.`,
        {
          fontSize: '14px',
          color: '#ffffff',
          align: 'center',
          wordWrap: {
            width: panelWidth - 40
          }
        }
      ).setOrigin(0.5).setDepth(41)
    );

    this.addModalObject(
      this.add.text(
        panelCenterX,
        top + panelHeight * 0.225,
        'DRAG THE CARDS INTO THE CORRECT ORDER',
        {
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#a6f5ed'
        }
      ).setOrigin(0.5).setDepth(41)
    );

    // Create four numbered rescue slots

    this.rescueSlots = [];
    this.rescueCards = [];
    this.assignedSteps = [null, null, null, null];

    const slotGap = 10;

    const slotWidth = Math.min(
      190,
      (panelWidth - 60) / 4
    );

    const totalSlotWidth =
      slotWidth * 4 + slotGap * 3;

    const firstSlotX =
      panelCenterX - totalSlotWidth / 2 + slotWidth / 2;

    const slotY = top + panelHeight * 0.36;

    for (let i = 0; i < 4; i++) {
      const x = firstSlotX + i * (slotWidth + slotGap);

      const slot = this.add.rectangle(
        x,
        slotY,
        slotWidth,
        72,
        0x07516b
      ).setStrokeStyle(2, 0x70e9df).setDepth(41);

      const number = this.add.text(
        x,
        slotY - 48,
        `STEP ${i + 1}`,
        {
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#8fffea'
        }
      ).setOrigin(0.5).setDepth(42);

      const slotText = this.add.text(
        x,
        slotY + 7,
        'Drop here',
        {
          fontSize: '11px',
          color: '#ffffff',
          align: 'center',
          wordWrap: {
            width: slotWidth - 12
          }
        }
      ).setOrigin(0.5).setDepth(42);

      this.rescueSlots.push({
        x,
        y: slotY,
        width: slotWidth,
        height: 72,
        background: slot,
        text: slotText,
        number
      });

      this.addModalObject(slot);
      this.addModalObject(number);
      this.addModalObject(slotText);
    }

    // Shuffle rescue cards

    const shuffledSteps = Phaser.Utils.Array.Shuffle(
      mission.rescueSteps.map((step, index) => ({
        ...step,
        originalIndex: index
      }))
    );

    const cardWidth = Math.min(
      390,
      (panelWidth - 50) / 2
    );

    const cardHeight = Math.min(
      62,
      Math.max(42, panelHeight * 0.105)
    );

    const cardGapX = 12;

    const cardPositions = [
      {
        x: panelCenterX - cardWidth / 2 - cardGapX,
        y: top + panelHeight * 0.59
      },
      {
        x: panelCenterX + cardWidth / 2 + cardGapX,
        y: top + panelHeight * 0.59
      },
      {
        x: panelCenterX - cardWidth / 2 - cardGapX,
        y: top + panelHeight * 0.74
      },
      {
        x: panelCenterX + cardWidth / 2 + cardGapX,
        y: top + panelHeight * 0.74
      }
    ];

    shuffledSteps.forEach((step, index) => {
      const position = cardPositions[index];

      const cardBackground = this.add.rectangle(
        0,
        0,
        cardWidth,
        cardHeight,
        0x137d88
      ).setStrokeStyle(2, 0x8fffea);

      const cardText = this.add.text(
        0,
        0,
        step.text,
        {
          fontSize: '13px',
          color: '#ffffff',
          align: 'center',
          wordWrap: {
            width: cardWidth - 25
          }
        }
      ).setOrigin(0.5);

      const card = this.add.container(
        position.x,
        position.y,
        [cardBackground, cardText]
      ).setDepth(45);

      card.setSize(cardWidth, cardHeight);

      card.setInteractive(
        new Phaser.Geom.Rectangle(
          -cardWidth / 2,
          -cardHeight / 2,
          cardWidth,
          cardHeight
        ),
        Phaser.Geom.Rectangle.Contains
      );

      card.stepIndex = step.originalIndex;
      card.originalX = position.x;
      card.originalY = position.y;

      card.cardWidth = cardWidth;
      card.cardHeight = cardHeight;

      card.cardBackground = cardBackground;
      card.cardText = cardText;

      card.assignedSlot = null;

      this.input.setDraggable(card);

      this.rescueCards.push(card);
      this.addModalObject(card);
    });

    // Register drag events

    this.dragStartHandler = (pointer, gameObject) => {
      if (!this.rescueCards.includes(gameObject)) {
        return;
      }

      const card = gameObject;

      if (card.assignedSlot !== null) {
        const oldSlot = card.assignedSlot;

        this.assignedSteps[oldSlot] = null;

        this.rescueSlots[oldSlot].text.setText('Drop here');

        card.assignedSlot = null;
      }

      this.resizeRescueCard(
        card,
        card.cardWidth,
        card.cardHeight,
        false
      );

      card.setDepth(60);
      card.setScale(1.04);
    };

    this.dragHandler = (pointer, gameObject, dragX, dragY) => {
      if (!this.rescueCards.includes(gameObject)) {
        return;
      }

      gameObject.x = dragX;
      gameObject.y = dragY;
    };

    this.dragEndHandler = (pointer, gameObject) => {
      if (!this.rescueCards.includes(gameObject)) {
        return;
      }

      const card = gameObject;

      card.setScale(1);

      let nearestSlot = -1;
      let nearestDistance = Infinity;

      this.rescueSlots.forEach((slot, slotIndex) => {
        const distance = Phaser.Math.Distance.Between(
          card.x,
          card.y,
          slot.x,
          slot.y
        );

        if (
          distance < nearestDistance &&
          distance < 105 &&
          this.assignedSteps[slotIndex] === null
        ) {
          nearestDistance = distance;
          nearestSlot = slotIndex;
        }
      });

      if (nearestSlot !== -1) {
        this.assignedSteps[nearestSlot] = card.stepIndex;
        card.assignedSlot = nearestSlot;

        card.x = this.rescueSlots[nearestSlot].x;
        card.y = this.rescueSlots[nearestSlot].y;

        this.resizeRescueCard(
          card,
          this.rescueSlots[nearestSlot].width,
          this.rescueSlots[nearestSlot].height,
          true
        );

        this.rescueSlots[nearestSlot].text.setText('');
      } else {
        card.x = card.originalX;
        card.y = card.originalY;

        this.resizeRescueCard(
          card,
          card.cardWidth,
          card.cardHeight,
          false
        );
      }

      card.setDepth(45);
    };

    this.input.on('dragstart', this.dragStartHandler);
    this.input.on('drag', this.dragHandler);
    this.input.on('dragend', this.dragEndHandler);

    // Feedback message

    const feedback = this.add.text(
      panelCenterX,
      top + panelHeight * 0.855,
      'Place all four cards into the numbered slots.',
      {
        fontSize: '13px',
        color: '#ffffff',
        align: 'center',
        wordWrap: {
          width: panelWidth - 40
        }
      }
    ).setOrigin(0.5).setDepth(46);

    this.addModalObject(feedback);
    this.planFeedback = feedback;

    // Check button

    const checkButton = this.createButton(
      panelCenterX,
      top + panelHeight * 0.95,
      'FINISH RESCUE PLAN'
    ).setDepth(47);

    this.addModalObject(checkButton);

    checkButton.on('pointerdown', () => {
      this.checkRescuePlan();
    });
  }

  // Resize a rescue card

  resizeRescueCard(card, newWidth, newHeight, compact) {
    if (!card || !card.active) {
      return;
    }

    card.cardBackground.setSize(newWidth, newHeight);

    if (compact) {
      card.cardText.setFontSize(11);
      card.cardText.setWordWrapWidth(newWidth - 14);
    } else {
      card.cardText.setFontSize(13);
      card.cardText.setWordWrapWidth(card.cardWidth - 25);
    }

    card.setSize(newWidth, newHeight);

    if (card.input && card.input.hitArea) {
      card.input.hitArea.setTo(
        -newWidth / 2,
        -newHeight / 2,
        newWidth,
        newHeight
      );
    }
  }

  // Add modal object

  addModalObject(object) {
    this.modalObjects.push(object);
    return object;
  }

  // Clear modal and drag events

  clearModal() {
    if (this.dragStartHandler) {
      this.input.off('dragstart', this.dragStartHandler);
      this.dragStartHandler = null;
    }

    if (this.dragHandler) {
      this.input.off('drag', this.dragHandler);
      this.dragHandler = null;
    }

    if (this.dragEndHandler) {
      this.input.off('dragend', this.dragEndHandler);
      this.dragEndHandler = null;
    }

    this.modalObjects.forEach(object => {
      if (object && object.destroy) {
        object.destroy();
      }
    });

    this.modalObjects = [];
    this.rescueSlots = [];
    this.rescueCards = [];
  }

  // Check the rescue order

  checkRescuePlan() {
    if (this.assignedSteps.some(step => step === null)) {
      this.planFeedback.setText(
        '⚠️ Please place all four rescue steps first.'
      );

      this.planFeedback.setColor('#ffd166');
      return;
    }

    const correct = this.assignedSteps.every(
      (step, index) => step === index
    );

    if (!correct) {
      this.planFeedback.setText(
        '❌ That order is not correct. Try rearranging the cards!'
      );

      this.planFeedback.setColor('#ff9b9b');
      return;
    }

    this.planComplete = true;

    this.clearModal();
    this.startRescueActions();
  }

  // Animated rescue actions

  startRescueActions() {
    this.currentRescueStep = 0;
    this.showRescueAction();
  }

  showRescueAction() {
    const mission = rescueMissions[this.currentMission];
    const step = mission.rescueSteps[this.currentRescueStep];

    const width = this.scale.width;
    const height = this.scale.height;

    this.clearModal();

    const panel = this.add.rectangle(
      width / 2,
      height - 125,
      Math.min(850, width - 40),
      190,
      0x032f46,
      0.97
    ).setStrokeStyle(2, 0x70e9df).setDepth(70);

    const heading = this.add.text(
      width / 2,
      height - 195,
      `RESCUE ACTION ${this.currentRescueStep + 1} OF 4`,
      {
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#8fffea'
      }
    ).setOrigin(0.5).setDepth(71);

    const description = this.add.text(
      width / 2,
      height - 140,
      step.text,
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        wordWrap: {
          width: 750
        }
      }
    ).setOrigin(0.5).setDepth(71);

    const actionButton = this.createButton(
      width / 2,
      height - 65,
      this.currentRescueStep === 3
        ? 'RELEASE ANIMAL'
        : 'PERFORM THIS STEP'
    ).setDepth(72);

    this.addModalObject(panel);
    this.addModalObject(heading);
    this.addModalObject(description);
    this.addModalObject(actionButton);

    actionButton.on('pointerdown', () => {
      actionButton.disableInteractive();
      actionButton.setText('RESCUE IN PROGRESS...');

      this.performRescueAnimation(() => {
        this.currentRescueStep++;

        if (this.currentRescueStep < 4) {
          this.showRescueAction();
        } else {
          this.releaseAnimal();
        }
      });
    });
  }

  // Perform rescue animation

  performRescueAnimation(onComplete) {
    if (this.currentRescueStep === 0) {
      this.tweens.add({
        targets: this.obstacle,
        alpha: 0,
        scale: 0.1,
        angle: 180,
        duration: 1200,
        onComplete: () => {
          if (this.obstacle && this.obstacle.active) {
            this.obstacle.setVisible(false);
          }

          onComplete();
        }
      });

      return;
    }

    if (this.currentRescueStep === 1) {
      const examination = this.add.text(
        this.animalContainer.x,
        this.animalContainer.y - 85,
        '🔍',
        {
          fontSize: '42px'
        }
      ).setOrigin(0.5).setDepth(20);

      this.tweens.add({
        targets: examination,
        y: examination.y - 30,
        alpha: 0,
        duration: 1300,
        onComplete: () => {
          examination.destroy();
          onComplete();
        }
      });

      return;
    }

    if (this.currentRescueStep === 2) {
      const heart = this.add.text(
        this.animalContainer.x,
        this.animalContainer.y - 75,
        '💚',
        {
          fontSize: '45px'
        }
      ).setOrigin(0.5).setDepth(20);

      this.tweens.add({
        targets: [heart, this.animalContainer],
        scale: 1.25,
        duration: 550,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          heart.destroy();
          onComplete();
        }
      });

      return;
    }

    if (this.currentRescueStep === 3) {
      const ready = this.add.text(
        this.animalContainer.x,
        this.animalContainer.y - 85,
        '✨',
        {
          fontSize: '45px'
        }
      ).setOrigin(0.5).setDepth(20);

      this.tweens.add({
        targets: ready,
        y: ready.y - 20,
        alpha: 0,
        duration: 900,
        onComplete: () => {
          ready.destroy();
          onComplete();
        }
      });
    }
  }

  // Release animal

  releaseAnimal() {
    this.clearModal();

    const width = this.scale.width;

    const releaseMessage = this.add.text(
      width / 2,
      120,
      '💚 The sea turtle is ready to return to the ocean!',
      {
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#8fffea',
        backgroundColor: '#032f46',
        padding: {
          x: 20,
          y: 14
        }
      }
    ).setOrigin(0.5).setDepth(80);

    this.tweens.add({
      targets: this.animalContainer,
      x: this.scale.width + 180,
      duration: 3500,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        releaseMessage.destroy();

        if (this.obstacle) {
          this.obstacle.destroy();
          this.obstacle = null;
        }

        if (this.animalContainer) {
          this.animalContainer.destroy();
          this.animalContainer = null;
        }

        this.rescuedAnimals++;
        this.score += 300;

        this.updateScore();

        this.currentMission++;

        this.showMissionComplete();
      }
    });
  }

  // Mission completed

  showMissionComplete() {
    const width = this.scale.width;
    const height = this.scale.height;

    const allCompleted =
      this.currentMission >= rescueMissions.length;

    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      540,
      210,
      0x032f46,
      0.97
    ).setStrokeStyle(3, 0x70e9df).setDepth(90);

    const heading = this.add.text(
      width / 2,
      height / 2 - 55,
      '🎉 RESCUE SUCCESSFUL!',
      {
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#8fffea'
      }
    ).setOrigin(0.5).setDepth(91);

    const description = this.add.text(
      width / 2,
      height / 2,
      allCompleted
        ? 'Amazing! You successfully rescued the sea turtle!'
        : 'Great work! The animal has safely returned to the ocean.',
      {
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        wordWrap: {
          width: 460
        }
      }
    ).setOrigin(0.5).setDepth(91);

    const nextButton = this.createButton(
      width / 2,
      height / 2 + 65,
      allCompleted ? 'COMPLETE LEVEL 4' : 'NEXT RESCUE MISSION'
    ).setDepth(92);

    nextButton.on('pointerdown', () => {
      panel.destroy();
      heading.destroy();
      description.destroy();
      nextButton.destroy();

      if (allCompleted) {
        this.finishAllMissions();
        return;
      }

      this.diver.setPosition(
        this.scale.width * 0.25,
        this.scale.height * 0.55
      );

      this.startCurrentMission();
    });
  }

  // Finish Level 4

  finishAllMissions() {
    if (this.level4Completed) {
      return;
    }

    this.level4Completed = true;
    this.missionActive = true;

    gameData.levelScores = gameData.levelScores || {};
    gameData.levelScores.level4 = this.score;

    const width = this.scale.width;
    const height = this.scale.height;

    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      Math.min(650, width - 30),
      300,
      0x032f46,
      0.98
    ).setStrokeStyle(3, 0xffd166).setDepth(100);

    const heading = this.add.text(
      width / 2,
      height / 2 - 95,
      '🏆 LEVEL 4 COMPLETED!',
      {
        fontSize: '27px',
        fontStyle: 'bold',
        color: '#ffd166',
        align: 'center',
        wordWrap: {
          width: width - 60
        }
      }
    ).setOrigin(0.5).setDepth(101);

    // Fixed: comma added after the completion message.

    const description = this.add.text(
      width / 2,
      height / 2 - 35,
      'Amazing work, Ocean Hero!\nYou successfully rescued the sea turtle!',
      {
        fontSize: '17px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
        wordWrap: {
          width: width - 70
        }
      }
    ).setOrigin(0.5).setDepth(101);

    const scoreText = this.add.text(
      width / 2,
      height / 2 + 35,
      `⭐ FINAL SCORE: ${this.score}\n🐢 ANIMALS RESCUED: ${this.rescuedAnimals}/${rescueMissions.length}`,
      {
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#8fffea',
        align: 'center',
        lineSpacing: 10
      }
    ).setOrigin(0.5).setDepth(101);

    const nextButton = this.createButton(
      width / 2,
      height / 2 + 110,
      'NEXT LEVEL'
    ).setDepth(102);

    nextButton.on('pointerdown', () => {
      this.game.events.emit('returnToMissions', true);
    });
  }
}
