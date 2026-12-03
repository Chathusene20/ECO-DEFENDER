import Phaser from 'phaser';
import gameData from './gameData';

export default class Level2Scene extends Phaser.Scene {
  constructor() {
    super('Level2Scene');

    this.products = {
      plasticPots: 0,
      compostPackets: 0,
      metalTools: 0
    };

    this.levelScore = 0;
    this.completed = false;
    this.returningToMissions = false;
    this.wasteItems = [];
    this.machineBins = {};
    this.productCounters = {};
    this.completionTimer = null;
    this.initialWasteCount = 0;
  }

  create() {
    this.createBackground();
    this.createHeader();
    this.createDashboard();
    this.createWasteArea();
    this.createRecyclingBins();
    this.createProductsArea();
    this.createMessage();

    this.initialWasteCount =
      (gameData.inventory.plastic || 0) +
      (gameData.inventory.organic || 0) +
      (gameData.inventory.metal || 0);

    this.createDragEvents();
    this.updateDashboard();

    if (this.initialWasteCount === 0) {
      this.messageText.setText(
        'Complete Level 1 first to collect waste for recycling!'
      );
    }
  }

  // Underwater background
  createBackground() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.cameras.main.setBackgroundColor('#052d49');

    const bg = this.add.graphics();

    bg.fillGradientStyle(
      0x21b8d1,
      0x21b8d1,
      0x06365c,
      0x06365c,
      1
    );

    bg.fillRect(0, 0, width, height);

    this.add.rectangle(
      width / 2,
      height - 10,
      width,
      50,
      0x064c4d
    ).setDepth(1);

    // Sunlight rays
    for (let i = 0; i < 7; i++) {
      const ray = this.add.rectangle(
        100 + i * (width / 6),
        height * 0.35,
        45,
        height * 0.75,
        0xb4faff,
        0.06
      );

      ray.setAngle(-18);

      this.tweens.add({
        targets: ray,
        alpha: 0.02,
        duration: 2500 + i * 200,
        yoyo: true,
        repeat: -1
      });
    }

    // Floating bubbles
    for (let i = 0; i < 30; i++) {
      const bubble = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.Between(3, 8),
        0xc4faff,
        0.4
      );

      bubble.setStrokeStyle(1, 0xffffff, 0.6);

      this.tweens.add({
        targets: bubble,
        y: bubble.y - Phaser.Math.Between(80, 180),
        alpha: 0.05,
        duration: Phaser.Math.Between(2500, 5500),
        repeat: -1,
        yoyo: true
      });
    }

    // Ocean plants
    for (let i = 0; i < 12; i++) {
      const plant = this.add.ellipse(
        i * (width / 11),
        height - 40,
        18,
        65,
        i % 2 === 0 ? 0x22a879 : 0x1c8c91
      );

      plant.setOrigin(0.5, 1);
      plant.setDepth(2);

      this.tweens.add({
        targets: plant,
        angle: 12,
        duration: 1300 + i * 100,
        yoyo: true,
        repeat: -1
      });
    }
  }

  // Header
  createHeader() {
    const width = this.scale.width;

    this.add.text(
      width / 2,
      25,
      '♻ ECO RECYCLING FACTORY',
      {
        fontSize: '30px',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#03415d',
        strokeThickness: 5
      }
    ).setOrigin(0.5);

    this.add.text(
      width / 2,
      61,
      'Drag ocean waste into the correct recycling bin!',
      {
        fontSize: '16px',
        color: '#c9fbff',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    this.scoreText = this.add.text(
      width - 20,
      20,
      '',
      {
        fontSize: '19px',
        color: '#ffe77d',
        fontStyle: 'bold',
        backgroundColor: '#064568',
        padding: { x: 10, y: 7 }
      }
    ).setOrigin(1, 0);
  }

  // Inventory dashboard
  createDashboard() {
    const width = this.scale.width;

    this.add.rectangle(
      width / 2,
      105,
      Math.min(width - 40, 950),
      48,
      0x064568,
      0.9
    ).setStrokeStyle(2, 0x71e8e8);

    this.inventoryText = this.add.text(
      width / 2,
      105,
      '',
      {
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
  }

  // Step 1: Draggable waste items
  createWasteArea() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.add.text(
      width / 2,
      148,
      'STEP 1: DRAG YOUR WASTE',
      {
        fontSize: '19px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const wasteTypes = [
      {
        type: 'plastic',
        icon: '🧴',
        color: '#087fc1',
        x: width * 0.2
      },
      {
        type: 'organic',
        icon: '🍃',
        color: '#16884c',
        x: width * 0.5
      },
      {
        type: 'metal',
        icon: '🥫',
        color: '#b58b20',
        x: width * 0.8
      }
    ];

    wasteTypes.forEach(item => {
      const count = gameData.inventory[item.type] || 0;

      this.add.text(
        item.x,
        height * 0.245,
        item.type.toUpperCase(),
        {
          fontSize: '15px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      ).setOrigin(0.5);

      for (let i = 0; i < count; i++) {
        const column = i % 3;
        const row = Math.floor(i / 3);

        const itemX = item.x + (column - 1) * 48;
        const itemY = height * 0.30 + row * 43;

        this.createDraggableWaste(
          item.type,
          item.icon,
          item.color,
          itemX,
          itemY
        );
      }
    });
  }

  createDraggableWaste(type, icon, color, x, y) {
    const waste = this.add.text(
      x,
      y,
      icon,
      {
        fontSize: '30px',
        backgroundColor: color,
        padding: { x: 7, y: 5 }
      }
    ).setOrigin(0.5);

    waste.setDepth(20);

    waste.setInteractive({
      useHandCursor: true
    });

    this.input.setDraggable(waste);

    waste.setData('type', type);
    waste.setData('startX', x);
    waste.setData('startY', y);
    waste.setData('returning', false);

    this.wasteItems.push(waste);

    this.tweens.add({
      targets: waste,
      y: y - 5,
      duration: 900 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  // Step 2: Recycling bins
  createRecyclingBins() {
    const width = this.scale.width;
    const height = this.scale.height;

    const binY = height * 0.55;

    this.add.text(
      width / 2,
      height * 0.405,
      'STEP 2: DROP INTO THE MATCHING BIN',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const bins = [
      {
        type: 'plastic',
        name: 'PLASTIC RECYCLER',
        icon: '🧴',
        product: 'PLANT POT',
        color: 0x087fc1,
        x: width * 0.2
      },
      {
        type: 'organic',
        name: 'COMPOST MACHINE',
        icon: '🍃',
        product: 'COMPOST',
        color: 0x16884c,
        x: width * 0.5
      },
      {
        type: 'metal',
        name: 'METAL FACTORY',
        icon: '🥫',
        product: 'METAL TOOL',
        color: 0xb58b20,
        x: width * 0.8
      }
    ];

    bins.forEach(item => {
      const bin = this.add.container(item.x, binY);

      const shadow = this.add.ellipse(
        0, 60, 165, 20, 0x001c32, 0.45
      );

      const body = this.add.rectangle(
        0, 5, 145, 105, item.color
      ).setStrokeStyle(4, 0xffffff, 0.9);

      const lid = this.add.rectangle(
        0, -53, 160, 18, 0xc5faff
      ).setStrokeStyle(3, 0xffffff);

      const opening = this.add.rectangle(
        0, -39, 85, 12, 0x052f4b
      );

      const shine = this.add.rectangle(
        -52, 5, 9, 75, 0xffffff, 0.25
      );

      const icon = this.add.text(
        0, 4, item.icon,
        { fontSize: '36px' }
      ).setOrigin(0.5);

      const label = this.add.text(
        0, 82, item.name,
        {
          fontSize: '12px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      ).setOrigin(0.5);

      bin.add([
        shadow,
        body,
        lid,
        opening,
        shine,
        icon,
        label
      ]);

      this.tweens.add({
        targets: bin,
        y: binY - 5,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const dropZone = this.add.rectangle(
        item.x,
        binY,
        170,
        145,
        0xffffff,
        0.001
      );

      dropZone.setDepth(25);

      dropZone.setInteractive({
        dropZone: true
      });

      dropZone.setData('type', item.type);

      this.machineBins[item.type] = {
        container: bin,
        dropZone,
        color: item.color,
        x: item.x,
        y: binY,
        product: item.product
      };

      dropZone.on('pointerover', () => {
        bin.setScale(1.06);
      });

      dropZone.on('pointerout', () => {
        bin.setScale(1);
      });
    });
  }

  // Step 3: Products area
  createProductsArea() {
    const width = this.scale.width;
    const height = this.scale.height;

    const productY = height * 0.84;

    this.add.text(
      width / 2,
      height * 0.735,
      'STEP 3: YOUR RECYCLED PRODUCTS',
      {
        fontSize: '18px',
        color: '#e2fff3',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const productTypes = [
      {
        key: 'plasticPots',
        name: 'PLANT POTS',
        icon: '🪴',
        color: 0x087fc1,
        x: width * 0.2
      },
      {
        key: 'compostPackets',
        name: 'COMPOST',
        icon: '🌱',
        color: 0x16884c,
        x: width * 0.5
      },
      {
        key: 'metalTools',
        name: 'METAL TOOLS',
        icon: '🔧',
        color: 0xb58b20,
        x: width * 0.8
      }
    ];

    productTypes.forEach(item => {
      this.add.rectangle(
        item.x,
        productY,
        180,
        65,
        item.color,
        0.85
      ).setStrokeStyle(2, 0xffffff, 0.8);

      this.add.text(
        item.x,
        productY - 10,
        item.icon + ' ' + item.name,
        {
          fontSize: '13px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      ).setOrigin(0.5);

      const counter = this.add.text(
        item.x,
        productY + 15,
        'Created: 0',
        {
          fontSize: '15px',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      ).setOrigin(0.5);

      this.productCounters[item.key] = counter;
    });
  }

  // Message area
  createMessage() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.add.rectangle(
      width / 2,
      height - 25,
      Math.min(width - 50, 850),
      38,
      0x043453,
      0.95
    ).setStrokeStyle(2, 0x72e9e9);

    this.messageText = this.add.text(
      width / 2,
      height - 25,
      'Drag a waste item and drop it into the matching recycling bin!',
      {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
  }

  // Drag and drop events
  createDragEvents() {
    this.input.on('dragstart', (pointer, waste) => {
      if (this.completed || waste.getData('recycling')) return;

      waste.setData('returning', false);
      waste.setDepth(50);
      waste.setScale(1.3);

      this.messageText.setText(
        'Move the waste to the matching recycling bin!'
      );
    });

    this.input.on('drag', (pointer, waste, dragX, dragY) => {
      if (this.completed || waste.getData('recycling')) return;

      waste.x = dragX;
      waste.y = dragY;
    });

    this.input.on('drop', (pointer, waste, dropZone) => {
      if (
        this.completed ||
        waste.getData('recycling')
      ) {
        return;
      }

      const wasteType = waste.getData('type');
      const binType = dropZone.getData('type');

      if (wasteType !== binType) {
        this.messageText.setText(
          '❌ Wrong bin! Try the matching recycling bin.'
        );

        this.cameras.main.shake(120, 0.002);

        this.returnWasteToOriginalPosition(waste);
        return;
      }

      this.recycleWaste(waste, binType);
    });

    this.input.on('dragend', (pointer, waste, dropped) => {
      if (
        this.completed ||
        waste.getData('recycling')
      ) {
        return;
      }

      if (!dropped && waste.active) {
        this.returnWasteToOriginalPosition(waste);
      }
    });
  }

  // Return waste to original position
  returnWasteToOriginalPosition(waste) {
    if (!waste.active || waste.getData('returning')) return;

    waste.setData('returning', true);

    const startX = waste.getData('startX');
    const startY = waste.getData('startY');

    waste.setDepth(20);

    this.tweens.add({
      targets: waste,
      x: startX,
      y: startY,
      scale: 1,
      duration: 350,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (waste.active) {
          waste.setData('returning', false);
        }
      }
    });
  }

  // Recycle the waste - backend connected
  async recycleWaste(waste, type) {
    if (
      this.completed ||
      !waste.active ||
      waste.getData('recycling')
    ) {
      return;
    }

    const bin = this.machineBins[type];

    if (!bin) {
      this.messageText.setText(
        'Unable to find the matching recycling bin.'
      );

      this.returnWasteToOriginalPosition(waste);
      return;
    }

    if ((gameData.inventory[type] || 0) <= 0) {
      this.messageText.setText(
        'No more ' + type + ' waste available!'
      );

      this.returnWasteToOriginalPosition(waste);
      return;
    }

    // Prevent duplicate recycling requests
    waste.setData('recycling', true);
    waste.disableInteractive();

    this.messageText.setText(
      'Saving your recycling action...'
    );

    try {
      // Send recycling action to the backend
      const response = await fetch(
        'http://localhost:5000/api/player/recycle',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            wasteType: type
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save recycling action.'
        );
      }

      // Update frontend data using backend response
      gameData.inventory = data.inventory;
      gameData.products = data.products;

      let productKey;
      let productIcon;

      if (type === 'plastic') {
        productKey = 'plasticPots';
        productIcon = '🪴';
      } else if (type === 'organic') {
        productKey = 'compostPackets';
        productIcon = '🌱';
      } else {
        productKey = 'metalTools';
        productIcon = '🔧';
      }

      // Update Level 2 score after successful backend response
      this.products[productKey]++;
      this.levelScore += 10;
      gameData.score += 10;

      this.wasteItems = this.wasteItems.filter(
        item => item !== waste
      );

      this.messageText.setText(
        '✨ Amazing! ' +
        type.toUpperCase() +
        ' waste has been successfully recycled!'
      );

      // Animate recycled waste
      this.tweens.add({
        targets: waste,
        x: bin.x,
        y: bin.y - 20,
        scale: 0.1,
        alpha: 0,
        duration: 350,
        ease: 'Back.easeIn',

        onComplete: () => {
          if (!this.scene.isActive()) return;

          waste.destroy();

          this.animateMachine(bin);
          this.animateProduct(bin, productIcon, productKey);
        }
      });

      this.updateDashboard();

    } catch (error) {
      console.error('Recycling error:', error);

      this.messageText.setText(
        '❌ ' + error.message
      );

      // Restore the waste item if saving failed
      if (waste.active) {
        waste.setData('recycling', false);

        this.returnWasteToOriginalPosition(waste);

        waste.setInteractive({
          useHandCursor: true
        });

        this.input.setDraggable(waste);
      }
    }
  }

  // Machine animation
  animateMachine(bin) {
    const machine = bin.container;

    this.tweens.add({
      targets: machine,
      angle: 5,
      scale: 1.08,
      duration: 100,
      yoyo: true,
      repeat: 3,

      onComplete: () => {
        machine.setAngle(0);
        machine.setScale(1);
      }
    });

    const glow = this.add.circle(
      bin.x,
      bin.y,
      65,
      0xffff8a,
      0.5
    ).setDepth(30);

    this.tweens.add({
      targets: glow,
      scale: 2,
      alpha: 0,
      duration: 650,
      onComplete: () => glow.destroy()
    });

    for (let i = 0; i < 12; i++) {
      const particle = this.add.circle(
        bin.x,
        bin.y,
        Phaser.Math.Between(3, 7),
        0xffed8a
      ).setDepth(35);

      this.tweens.add({
        targets: particle,
        x: bin.x + Phaser.Math.Between(-85, 85),
        y: bin.y - Phaser.Math.Between(35, 100),
        alpha: 0,
        scale: 0.2,
        duration: 650,
        onComplete: () => particle.destroy()
      });
    }
  }

  // Product pops out of the bin
  animateProduct(bin, icon, productKey) {
    const width = this.scale.width;
    const height = this.scale.height;

    const targetX =
      productKey === 'plasticPots'
        ? width * 0.2
        : productKey === 'compostPackets'
          ? width * 0.5
          : width * 0.8;

    const targetY = height * 0.84 + 5;

    const product = this.add.text(
      bin.x,
      bin.y - 35,
      icon,
      {
        fontSize: '35px'
      }
    ).setOrigin(0.5).setDepth(60);

    product.setScale(0.2);

    this.tweens.add({
      targets: product,
      x: targetX,
      y: targetY,
      scale: 1.1,
      angle: 360,
      duration: 850,
      ease: 'Back.easeOut',

      onComplete: () => {
        this.tweens.add({
          targets: product,
          y: targetY - 12,
          duration: 180,
          yoyo: true,

          onComplete: () => {
            product.destroy();
          }
        });

        this.updateDashboard();
        this.showFloatingScore(bin.x, bin.y);
        this.checkCompletion();
      }
    });
  }

  // Floating +10 score
  showFloatingScore(x, y) {
    const points = this.add.text(
      x,
      y - 75,
      '+10 ⭐',
      {
        fontSize: '24px',
        color: '#fff18a',
        fontStyle: 'bold',
        stroke: '#064568',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setDepth(70);

    this.tweens.add({
      targets: points,
      y: y - 130,
      alpha: 0,
      duration: 900,
      onComplete: () => points.destroy()
    });
  }

  // Update counters
  updateDashboard() {
    const inventory = gameData.inventory;

    this.inventoryText.setText(
      '🧴 Plastic: ' + (inventory.plastic || 0) +
      '     🍃 Organic: ' + (inventory.organic || 0) +
      '     🥫 Metal: ' + (inventory.metal || 0)
    );

    this.scoreText.setText(
      '⭐ SCORE: ' + gameData.score
    );

    this.productCounters.plasticPots.setText(
      'Created: ' + this.products.plasticPots
    );

    this.productCounters.compostPackets.setText(
      'Created: ' + this.products.compostPackets
    );

    this.productCounters.metalTools.setText(
      'Created: ' + this.products.metalTools
    );
  }

  // Check level completion
  checkCompletion() {
    if (
      this.completed ||
      this.completionTimer ||
      this.initialWasteCount === 0
    ) {
      return;
    }

    const inventory = gameData.inventory;

    const remaining =
      (inventory.plastic || 0) +
      (inventory.organic || 0) +
      (inventory.metal || 0);

    if (remaining === 0) {
      this.messageText.setText(
        '🎉 All the ocean waste has been recycled!'
      );

      this.completionTimer = this.time.delayedCall(
        900,
        () => {
          this.completionTimer = null;
          this.showCompletion();
        }
      );
    }
  }

  // Completion screen
  showCompletion() {
    if (this.completed) return;

    this.completed = true;

    gameData.levelScores.level2 = this.levelScore;

    const width = this.scale.width;
    const height = this.scale.height;

    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x00182c,
      0.88
    ).setDepth(100);

    this.add.rectangle(
      width / 2,
      height / 2,
      Math.min(width - 40, 580),
      390,
      0x07516b
    ).setStrokeStyle(4, 0x72ffe0).setDepth(101);

    this.add.text(
      width / 2,
      height / 2 - 145,
      '🎉 RECYCLING COMPLETED!',
      {
        fontSize: '27px',
        color: '#91ffe3',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5).setDepth(102);

    this.add.text(
      width / 2,
      height / 2 - 40,
      '🪴 Plant Pots: ' + this.products.plasticPots +
      '\n🌱 Compost Packets: ' + this.products.compostPackets +
      '\n🔧 Metal Tools: ' + this.products.metalTools +
      '\n\n⭐ Level Score: ' + this.levelScore,
      {
        fontSize: '21px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 9
      }
    ).setOrigin(0.5).setDepth(102);

    this.add.text(
      width / 2,
      height / 2 + 115,
      'You turned ocean waste into useful resources!',
      {
        fontSize: '16px',
        color: '#c6f8ff',
        align: 'center'
      }
    ).setOrigin(0.5).setDepth(102);

    const backButton = this.add.rectangle(
      width / 2,
      height / 2 + 165,
      250,
      55,
      0x12a982
    ).setStrokeStyle(3, 0xffffff).setDepth(103);

    const backText = this.add.text(
      width / 2,
      height / 2 + 165,
      '← BACK TO MISSIONS',
      {
        fontSize: '17px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5).setDepth(104);

    backButton.setInteractive({
      useHandCursor: true
    });

    backText.setInteractive({
      useHandCursor: true
    });

    // Prevent multiple navigation events
    const returnToMissions = () => {
      if (this.returningToMissions) return;

      this.returningToMissions = true;

      this.game.events.emit('returnToMissions');
    };

    backButton.on('pointerdown', returnToMissions);
    backText.on('pointerdown', returnToMissions);

    backButton.on('pointerover', () => {
      backButton.setFillStyle(0x19c99a);
    });

    backButton.on('pointerout', () => {
      backButton.setFillStyle(0x12a982);
    });

    this.tweens.add({
      targets: [backButton, backText],
      scale: 1.05,
      duration: 600,
      yoyo: true,
      repeat: -1
    });
  }
}