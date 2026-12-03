import Phaser from 'phaser';
import diverImage from '../assets/diver/diver-swim.svg';
import gameData from './gameData';

export default class Level1Scene extends Phaser.Scene {
  constructor() {
    super('Level1Scene');

    this.collectedWaste = {
      plastic: 0,
      metal: 0,
      organic: 0
    };

    this.totalWaste = 18;
    this.worldWidth = 2600;
    this.gameFinished = false;
    this.completionShown = false;
    this.score = 0;
  }

  preload() {
    this.load.image('diver', diverImage);
  }

  create() {
    this.cameras.main.setBackgroundColor('#063b58');

    this.createOceanEnvironment();
    this.createPlayer();
    this.createWaste();
    this.createDashboard();

    this.cameras.main.setBounds(0, 0, this.worldWidth, 600);
    this.cameras.main.startFollow(
      this.player,
      true,
      0.08,
      0.08
    );

    this.cursors = this.input.keyboard.createCursorKeys();

    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    this.updateDashboard();
  }

  // Tropical underwater environment
  createOceanEnvironment() {

    // Ocean background
    const oceanBackground = this.add.graphics();

    oceanBackground.fillGradientStyle(
      0x42d6df,
      0x42d6df,
      0x075078,
      0x075078,
      1
    );

    oceanBackground.fillRect(
      0,
      0,
      this.worldWidth,
      600
    );

    oceanBackground.setDepth(-10);

    // Animated sunlight rays
    const sunlightRays = [
      { x: 250, width: 180 },
      { x: 750, width: 220 },
      { x: 1350, width: 190 },
      { x: 1950, width: 230 },
      { x: 2400, width: 170 }
    ];

    sunlightRays.forEach(ray => {
      const light = this.add.triangle(
        ray.x,
        220,
        -ray.width / 2,
        -220,
        ray.width / 2,
        -220,
        0,
        220,
        0xc9ffff,
        0.09
      );

      light.setDepth(-5);

      this.tweens.add({
        targets: light,
        alpha: 0.03,
        duration: 2500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    // Reef silhouettes
    const reef = this.add.graphics();

    reef.fillStyle(0x087b78, 0.45);
    reef.fillEllipse(350, 535, 500, 150);
    reef.fillEllipse(1050, 545, 650, 170);
    reef.fillEllipse(1850, 535, 700, 150);

    reef.setDepth(1);

    // Ocean floor
    const floor = this.add.graphics();

    floor.fillStyle(0x07536a, 1);
    floor.fillRect(
      0,
      550,
      this.worldWidth,
      50
    );

    floor.lineStyle(3, 0x39b6a7, 0.8);
    floor.lineBetween(
      0,
      550,
      this.worldWidth,
      550
    );

    floor.setDepth(2);

    // Coral and sea plants
    const decorations = [
      { x: 250, y: 520, emoji: '🪸', size: '65px' },
      { x: 500, y: 525, emoji: '🌿', size: '55px' },
      { x: 850, y: 520, emoji: '🪸', size: '75px' },
      { x: 1150, y: 525, emoji: '🪸', size: '60px' },
      { x: 1450, y: 520, emoji: '🌿', size: '65px' },
      { x: 1750, y: 525, emoji: '🪸', size: '75px' },
      { x: 2050, y: 520, emoji: '🌿', size: '60px' },
      { x: 2350, y: 525, emoji: '🪸', size: '70px' }
    ];

    decorations.forEach(item => {
      const plant = this.add.text(
        item.x,
        item.y,
        item.emoji,
        {
          fontSize: item.size
        }
      ).setOrigin(0.5);

      plant.setDepth(4);

      this.tweens.add({
        targets: plant,
        angle: 5,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    // Animated bubbles
    for (let i = 0; i < 35; i++) {
      const x = Phaser.Math.Between(
        0,
        this.worldWidth
      );

      const y = Phaser.Math.Between(100, 580);
      const size = Phaser.Math.Between(3, 8);

      const bubble = this.add.circle(
        x,
        y,
        size,
        0x9cf5ff,
        0.45
      );

      bubble.setStrokeStyle(
        1,
        0xffffff,
        0.5
      );

      bubble.setDepth(2);

      this.tweens.add({
        targets: bubble,
        y: y - Phaser.Math.Between(70, 180),
        alpha: 0.05,
        duration: Phaser.Math.Between(2500, 5000),
        repeat: -1,

        onRepeat: () => {
          bubble.y = Phaser.Math.Between(500, 600);
          bubble.alpha = 0.45;
        }
      });
    }

    // Tropical fish
    const fish = [
      { x: 450, y: 170, emoji: '🐠', speed: 6500 },
      { x: 1100, y: 300, emoji: '🐟', speed: 7500 },
      { x: 1750, y: 160, emoji: '🐡', speed: 6000 },
      { x: 2250, y: 320, emoji: '🐠', speed: 8000 }
    ];

    fish.forEach(item => {
      const creature = this.add.text(
        item.x,
        item.y,
        item.emoji,
        {
          fontSize: '38px'
        }
      ).setOrigin(0.5);

      creature.setDepth(3);

      this.tweens.add({
        targets: creature,
        x: item.x + 140,
        duration: item.speed,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.tweens.add({
        targets: creature,
        y: item.y - 18,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });

    // Swimming turtle
    const turtle = this.add.text(
      800,
      250,
      '🐢',
      {
        fontSize: '65px'
      }
    ).setOrigin(0.5);

    turtle.setDepth(4);

    this.tweens.add({
      targets: turtle,
      x: 1150,
      duration: 12000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.tweens.add({
      targets: turtle,
      y: 225,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // Player / diver
  createPlayer() {
    this.player = this.add.image(
      150,
      300,
      'diver'
    )
      .setOrigin(0.5)
      .setDisplaySize(110, 147);

    this.player.setDepth(10);

    this.tweens.add({
      targets: this.player,
      angle: 8,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // Waste collectibles
  createWaste() {
    const items = [
      'plastic', 'metal', 'organic',
      'plastic', 'metal', 'organic',
      'plastic', 'metal', 'organic',
      'plastic', 'metal', 'organic',
      'plastic', 'metal', 'organic',
      'plastic', 'metal', 'organic'
    ];

    this.wasteObjects = [];

    items.forEach((type, index) => {
      const x = 350 + index * 125;
      const y = Phaser.Math.Between(190, 460);

      const container = this.add.container(x, y);

      container.setDepth(5);

      // Plastic bottle
      if (type === 'plastic') {
        const bottle = this.add.graphics();

        bottle.fillStyle(0x25b9e8, 1);
        bottle.fillRoundedRect(
          -12,
          -21,
          24,
          43,
          7
        );

        bottle.fillStyle(0x087cae, 1);
        bottle.fillRect(-5, -29, 10, 9);

        bottle.fillStyle(0xffffff, 0.65);
        bottle.fillRoundedRect(
          -8,
          -15,
          5,
          27,
          3
        );

        bottle.lineStyle(2, 0xa9efff, 0.9);
        bottle.strokeRoundedRect(
          -12,
          -21,
          24,
          43,
          7
        );

        container.add(bottle);
      }

      // Metal can
      else if (type === 'metal') {
        const can = this.add.graphics();

        can.fillStyle(0xb8c9d3, 1);
        can.fillRoundedRect(
          -14,
          -20,
          28,
          40,
          5
        );

        can.fillStyle(0x718c9a, 1);
        can.fillRect(-14, -17, 28, 5);

        can.fillStyle(0xf3fbff, 1);
        can.fillRect(-11, -10, 5, 22);

        can.lineStyle(2, 0xffffff, 0.9);
        can.strokeRoundedRect(
          -14,
          -20,
          28,
          40,
          5
        );

        can.lineStyle(2, 0x647d89, 1);
        can.strokeEllipse(0, -20, 25, 7);

        container.add(can);
      }

      // Organic leaf
      else if (type === 'organic') {
        const leaf = this.add.graphics();

        leaf.fillStyle(0x45bd65, 1);
        leaf.fillEllipse(0, 0, 39, 23);

        leaf.lineStyle(2, 0xc0ff9a, 1);
        leaf.lineBetween(-16, 0, 16, 0);

        leaf.lineStyle(1, 0xa0ec87, 0.9);
        leaf.lineBetween(-5, 0, -11, -6);
        leaf.lineBetween(3, 0, 10, -6);
        leaf.lineBetween(0, 0, 8, 7);

        container.add(leaf);
        container.setAngle(-25);
      }

      container.setData('type', type);
      container.setData('collected', false);

      // Floating animation
      this.tweens.add({
        targets: container,
        y: y - 13,
        duration: Phaser.Math.Between(900, 1500),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.wasteObjects.push(container);
    });
  }

  // Game dashboard
  createDashboard() {
    const width = this.scale.width;
    const dashboardWidth = Math.min(width - 30, 760);
    const left = (width - dashboardWidth) / 2;

    this.dashboard = this.add.rectangle(
        width / 2,
        65,
        dashboardWidth,
        115,
        0x052b46,
        0.94
    ).setScrollFactor(0).setDepth(100);

    const smallScreen = width < 700;

    this.add.text(left + 15, 15, '🌊 OCEAN CLEANUP', {
        fontSize: smallScreen ? '13px' : '17px',
        fontStyle: 'bold',
        color: '#ffffff'
    }).setScrollFactor(0).setDepth(101);

    this.scoreText = this.add.text(
        left + dashboardWidth - 15,
        15,
        '⭐ Score: 0',
        {
            fontSize: smallScreen ? '12px' : '15px',
            fontStyle: 'bold',
            color: '#ffffff'
        }
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(102);

    const itemY = 57;
    const itemWidth = dashboardWidth / 3;

    this.plasticText = this.add.text(
        left + 15,
        itemY,
        '',
        {
            fontSize: smallScreen ? '12px' : '16px',
            color: '#ffffff'
        }
    ).setScrollFactor(0).setDepth(101);

    this.metalText = this.add.text(
        left + itemWidth + 5,
        itemY,
        '',
        {
            fontSize: smallScreen ? '12px' : '16px',
            color: '#ffffff'
        }
    ).setScrollFactor(0).setDepth(101);

    this.organicText = this.add.text(
        left + itemWidth * 2 + 5,
        itemY,
        '',
        {
            fontSize: smallScreen ? '12px' : '16px',
            color: '#ffffff'
        }
    ).setScrollFactor(0).setDepth(101);

    const barWidth = Math.min(180, dashboardWidth * 0.35);
    const barX = left + dashboardWidth - barWidth - 15;

    this.progressBarBackground = this.add.rectangle(
        barX,
        100,
        barWidth,
        10,
        0x31566c
    ).setOrigin(0, 0.5).setScrollFactor(0).setDepth(101);

    this.progressBar = this.add.rectangle(
        barX,
        100,
        0,
        10,
        0x35e89a
    ).setOrigin(0, 0.5).setScrollFactor(0).setDepth(102);

    this.progressText = this.add.text(
        barX - 8,
        100,
        '0%',
        {
            fontSize: '12px',
            color: '#ffffff'
        }
    ).setOrigin(1, 0.5).setScrollFactor(0).setDepth(102);

    this.add.text(
        width / 2,
        this.scale.height - 25,
        'MOVE: Arrow Keys or W A S D',
        {
            fontSize: smallScreen ? '11px' : '14px',
            color: '#ffffff',
            backgroundColor: '#052b46',
            padding: { x: 10, y: 6 }
        }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(101);
}

  // Update dashboard
  updateDashboard() {
    const total =
      this.collectedWaste.plastic +
      this.collectedWaste.metal +
      this.collectedWaste.organic;

    this.plasticText.setText(
      `🧴 Plastic: ${this.collectedWaste.plastic}`
    );

    this.metalText.setText(
      `🥫 Metal: ${this.collectedWaste.metal}`
    );

    this.organicText.setText(
      `🍃 Organic: ${this.collectedWaste.organic}`
    );

    const percentage = Math.round(
      (total / this.totalWaste) * 100
    );

    this.progressText.setText(
      `${percentage}%`
    );

    // Animate progress bar
    this.tweens.add({
      targets: this.progressBar,
      width: 180 * (total / this.totalWaste),
      duration: 400,
      ease: 'Cubic.easeOut'
    });

    this.scoreText.setText(
      `⭐ Score: ${this.score}`
    );
  }

  // Player movement and collision
  update(time, delta) {
    if (this.gameFinished) return;

    const speed = 400;
    const movement = speed * (delta / 1000);

    let dx = 0;
    let dy = 0;

    if (
      this.cursors.left.isDown ||
      this.wasd.left.isDown
    ) {
      dx--;
    }

    if (
      this.cursors.right.isDown ||
      this.wasd.right.isDown
    ) {
      dx++;
    }

    if (
      this.cursors.up.isDown ||
      this.wasd.up.isDown
    ) {
      dy--;
    }

    if (
      this.cursors.down.isDown ||
      this.wasd.down.isDown
    ) {
      dy++;
    }

    if (dx !== 0 || dy !== 0) {
      const length = Math.sqrt(
        dx * dx + dy * dy
      );

      dx /= length;
      dy /= length;

      if (dx < 0) {
        this.player.setFlipX(true);
      } else if (dx > 0) {
        this.player.setFlipX(false);
      }

      this.player.x += dx * movement;
      this.player.y += dy * movement;
    }

    // Keep diver inside the ocean
    this.player.x = Phaser.Math.Clamp(
      this.player.x,
      40,
      this.worldWidth - 40
    );

    this.player.y = Phaser.Math.Clamp(
      this.player.y,
      130,
      520
    );

    // Check waste collection
    this.wasteObjects.forEach(waste => {
      if (
        !waste.active ||
        waste.getData('collected')
      ) {
        return;
      }

      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        waste.x,
        waste.y
      );

      if (distance < 48) {
        this.collectWaste(waste);
      }
    });
  }

  // Collect waste
  collectWaste(waste) {
    if (
      !waste.active ||
      waste.getData('collected')
    ) {
      return;
    }

    const type = waste.getData('type');

    waste.setData('collected', true);

    this.collectedWaste[type]++;
    this.score += 10;

    // Collection feedback
    const popup = this.add.text(
      waste.x,
      waste.y - 25,
      '+10 ⭐',
      {
        fontSize: '25px',
        color: '#7dffce',
        fontStyle: 'bold',
        stroke: '#003b43',
        strokeThickness: 4
      }
    )
      .setOrigin(0.5)
      .setDepth(20);

    this.tweens.add({
      targets: popup,
      y: popup.y - 55,
      alpha: 0,
      duration: 800,
      onComplete: () => popup.destroy()
    });

    // Waste disappears
    this.tweens.add({
      targets: waste,
      scale: 0,
      alpha: 0,
      duration: 180,
      onComplete: () => waste.destroy()
    });

    // Refresh dashboard
    this.updateDashboard();

    const collected =
      this.collectedWaste.plastic +
      this.collectedWaste.metal +
      this.collectedWaste.organic;

    // Check mission completion
    if (
      collected === this.totalWaste &&
      !this.completionShown
    ) {
      this.completionShown = true;

      this.time.delayedCall(300, () => {
        this.showCompletionMessage();
      });
    }
  }

  // Mission completion
  showCompletionMessage() {

    // Prevent duplicate completion screens
    if (this.gameFinished) return;

    this.gameFinished = true;

    // Save Level 1 results for Level 2
    gameData.inventory = {
      ...this.collectedWaste
    };
    gameData.levelScores.level1 = this.score;
    gameData.score = this.score;

    // Get actual game dimensions
    const screenWidth = this.scale.width;
    const screenHeight = this.scale.height;

    // Calculate screen centre
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2;

    // Dark overlay
    const shade = this.add.rectangle(
      centerX,
      centerY,
      screenWidth,
      screenHeight,
      0x001c32,
      0.8
    );

    shade
      .setScrollFactor(0)
      .setDepth(200);

    // Main completion dashboard
    const panel = this.add.rectangle(
      centerX,
      centerY,
      490,
      350,
      0x07516b,
      0.98
    );

    panel
      .setStrokeStyle(3, 0x65e8d2)
      .setScrollFactor(0)
      .setDepth(201);

    // Heading
    this.add.text(
      centerX,
      centerY - 105,
      '🎉 MISSION COMPLETED!',
      {
        fontSize: '29px',
        color: '#8fffe1',
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    // Collected waste summary
    this.add.text(
      centerX,
      centerY - 45,
      `Plastic: ${this.collectedWaste.plastic}\n` +
      `Metal: ${this.collectedWaste.metal}\n` +
      `Organic: ${this.collectedWaste.organic}`,
      {
        fontSize: '21px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 12
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    // Final score
    this.add.text(
      centerX,
      centerY + 45,
      `⭐ FINAL SCORE: ${this.score}`,
      {
        fontSize: '23px',
        color: '#ffe58a',
        fontStyle: 'bold'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    // Completion message
    this.add.text(
      centerX,
      centerY + 85,
      'You helped make the ocean cleaner!',
      {
        fontSize: '17px',
        color: '#b9f4ff'
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    // Next Level button
    const nextButton = this.add.text(
      centerX,
      centerY + 135,
      'NEXT LEVEL  →',
      {
        fontSize: '21px',
        color: '#003b45',
        fontStyle: 'bold',
        backgroundColor: '#65e8d2',
        padding: {
          x: 28,
          y: 13
        }
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(203)
      .setInteractive({
        useHandCursor: true
      });

    // Hover effect
    nextButton.on('pointerover', () => {
      nextButton.setStyle({
        backgroundColor: '#a0ffeb'
      });
    });

    nextButton.on('pointerout', () => {
      nextButton.setStyle({
        backgroundColor: '#65e8d2'
      });
    });

    // Open Level 2
    nextButton.on('pointerdown', () => {
      this.game.events.emit('level2');
    });
  }
}