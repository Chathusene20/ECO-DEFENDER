import Phaser from 'phaser';
export default class DiverController {
  constructor(scene, diver, speed = 400) {
    this.scene = scene;
    this.diver = diver;
    this.speed = speed;

    this.cursors = scene.input.keyboard.createCursorKeys();

    this.keys = scene.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D
    });

    this.diver.setCollideWorldBounds(true);
  }

  update() {
    if (!this.diver || !this.diver.active) {
      return;
    }

    let velocityX = 0;
    let velocityY = 0;

    // Horizontal movement
    if (this.cursors.left.isDown || this.keys.A.isDown) {
      velocityX = -this.speed;
    } else if (
      this.cursors.right.isDown ||
      this.keys.D.isDown
    ) {
      velocityX = this.speed;
    }

    // Vertical movement
    if (this.cursors.up.isDown || this.keys.W.isDown) {
      velocityY = -this.speed;
    } else if (
      this.cursors.down.isDown ||
      this.keys.S.isDown
    ) {
      velocityY = this.speed;
    }

    // Prevent faster diagonal movement
    const velocity = new Phaser.Math.Vector2(
      velocityX,
      velocityY
    );

    if (velocity.length() > 0) {
      velocity.normalize().scale(this.speed);
    }

    this.diver.setVelocity(velocity.x, velocity.y);
  }

  destroy() {
    this.diver = null;
    this.scene = null;
  }
}