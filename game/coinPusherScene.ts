import * as Phaser from "phaser";
import {
  COIN_PUSHER_HEIGHT,
  COIN_PUSHER_WIDTH,
  EXIT_SENSOR,
  MAX_COINS,
  PLAYFIELD,
} from "./coinPusherConfig";
import type { CoinPusherSceneCallbacks } from "./coinPusherTypes";

type CoinEntry = {
  body: MatterJS.BodyType;
  sprite: Phaser.GameObjects.Container;
  rewardEligible: boolean;
  settled: boolean;
};

const COIN_LABEL = "coin";
const EXIT_LABEL = "exit-sensor";

export class CoinPusherScene extends Phaser.Scene {
  private callbacks: CoinPusherSceneCallbacks;
  private coins: CoinEntry[] = [];
  private pusher?: MatterJS.BodyType;
  private pusherGraphic?: Phaser.GameObjects.Rectangle;
  private pusherBaseY = 218;
  private pusherPhase = 0;

  constructor(callbacks: CoinPusherSceneCallbacks) {
    super("CoinPusherScene");
    this.callbacks = callbacks;
  }

  create() {
    this.matter.world.setBounds(0, 0, COIN_PUSHER_WIDTH, COIN_PUSHER_HEIGHT, 18);
    this.matter.world.setGravity(0, 0.55);

    this.drawCabinet();
    this.createStaticBodies();
    this.seedCoinPile();
    this.matter.world.on("collisionstart", this.handleCollisionStart, this);
    this.callbacks.onReady?.();
  }

  update(_: number, delta: number) {
    this.updatePusher(delta);
    this.syncCoins();
    this.cleanLostCoins();
  }

  dropCoin() {
    const x = Phaser.Math.Between(132, 208);
    const body = this.matter.add.circle(x, 138, 13, {
      label: COIN_LABEL,
      restitution: 0.08,
      friction: 0.04,
      frictionAir: 0.01,
      density: 0.006,
    });

    this.matter.body.setVelocity(body, {
      x: Phaser.Math.FloatBetween(-1.1, 1.1),
      y: Phaser.Math.FloatBetween(2.2, 3.4),
    });
    this.addCoinSprite(body, true);

    this.time.delayedCall(1600, () => {
      const coin = this.coins.find((entry) => entry.body.id === body.id);
      if (!coin || coin.settled) return;
      this.matter.body.setVelocity(body, {
        x: Phaser.Math.FloatBetween(-1.6, 1.6),
        y: 4.2,
      });
    });

    this.time.delayedCall(3600, () => {
      const coin = this.coins.find((entry) => entry.body.id === body.id);
      if (!coin || coin.settled) return;
      this.settleCoin(coin);
    });
  }

  resetBoard() {
    this.coins.forEach((coin) => {
      coin.sprite.destroy();
      this.matter.world.remove(coin.body);
    });
    this.coins = [];
    this.seedCoinPile();
  }

  private drawCabinet() {
    this.cameras.main.setBackgroundColor("#f8fbff");

    this.add.rectangle(170, 214, 326, 410, 0x1296e8).setStrokeStyle(6, 0x101010);
    this.add.rectangle(170, 214, 282, 410, 0xffe231).setStrokeStyle(5, 0x101010);
    this.add.rectangle(170, 218, 260, 386, 0xffffff).setStrokeStyle(4, 0x101010);

    this.add.rectangle(170, 52, 274, 84, 0xffffff).setStrokeStyle(4, 0x101010);
    this.add.rectangle(170, 14, 286, 18, 0xffe231).setStrokeStyle(4, 0x101010);
    this.add.rectangle(170, 96, 286, 16, 0x0d62b8).setStrokeStyle(4, 0x101010);
    this.add.rectangle(90, 52, 86, 50, 0xff2f78).setStrokeStyle(4, 0x101010);
    this.add
      .text(90, 52, "INSERT\nCOIN", {
        align: "center",
        fontFamily: "Arial",
        fontSize: "17px",
        fontStyle: "900",
        color: "#ffffff",
        lineSpacing: -2,
      })
      .setOrigin(0.5);
    this.add.triangle(143, 52, 0, 0, 14, 8, 0, 16, 0xff2f78);
    this.add.rectangle(190, 52, 58, 64, 0xb8c0c8).setStrokeStyle(4, 0x101010);
    this.add.rectangle(190, 52, 15, 43, 0x111111).setStrokeStyle(3, 0x4b5563);
    this.addScrew(166, 28);
    this.addScrew(214, 28);
    this.addScrew(166, 76);
    this.addScrew(214, 76);
    this.addScrew(42, 22, 0x0d62b8);
    this.addScrew(298, 22, 0x0d62b8);
    this.addScrew(42, 82, 0x0d62b8);
    this.addScrew(298, 82, 0x0d62b8);

    const glass = this.add.rectangle(170, 174, 258, 132, 0x6ec9ff);
    glass.setAlpha(0.78).setStrokeStyle(5, 0x101010);
    const grid = this.add.graphics();
    grid.lineStyle(2, 0xb8ecff, 0.65);
    for (let x = 52; x <= 288; x += 16) {
      grid.lineBetween(x, 112, x, 236);
    }
    for (let y = 116; y <= 232; y += 16) {
      grid.lineBetween(42, y, 298, y);
    }
    this.add.rectangle(86, 158, 14, 100, 0xffffff).setAlpha(0.44).setAngle(35);
    this.add.rectangle(255, 158, 12, 94, 0xffffff).setAlpha(0.4).setAngle(35);
    this.add.rectangle(278, 173, 9, 132, 0xffffff).setAlpha(0.28).setAngle(12);
    this.addPixelSpark(76, 206, 0xffe231);
    this.addPixelSpark(155, 184, 0xffe231);
    this.addPixelSpark(205, 188, 0xff2f78);
    this.addPixelSpark(247, 210, 0xff2f78);
    this.addPixelSpark(276, 194, 0xffffff);

    const rails = this.add.graphics();
    rails.fillStyle(0xffd629, 1);
    rails.lineStyle(5, 0x101010, 1);
    rails.beginPath();
    rails.moveTo(42, 206);
    rails.lineTo(76, 246);
    rails.lineTo(76, 348);
    rails.lineTo(42, 360);
    rails.closePath();
    rails.fillPath();
    rails.strokePath();
    rails.beginPath();
    rails.moveTo(298, 206);
    rails.lineTo(264, 246);
    rails.lineTo(264, 348);
    rails.lineTo(298, 360);
    rails.closePath();
    rails.fillPath();
    rails.strokePath();

    this.add.rectangle(170, 306, 248, 98, 0xb5bdc5).setStrokeStyle(5, 0x101010);
    this.add.rectangle(170, 258, 238, 30, 0x1ea7f2).setStrokeStyle(4, 0x0b3d91);
    this.add.rectangle(170, 274, 238, 12, 0x0b3d91);
    this.drawVisibleCoinBed();

    this.add.rectangle(170, 384, 300, 70, 0xffffff).setStrokeStyle(5, 0x101010);
    this.add.rectangle(105, 384, 118, 45, 0xff2f78).setStrokeStyle(4, 0x101010);
    this.add.circle(66, 384, 18, 0xffe231).setStrokeStyle(4, 0x101010);
    this.add
      .text(128, 384, "PUSH\n& WIN!", {
        align: "center",
        fontFamily: "Arial",
        fontSize: "16px",
        fontStyle: "900",
        color: "#ffffff",
        lineSpacing: -3,
      })
      .setOrigin(0.5);
    this.add.circle(228, 384, 33, 0x101010);
    this.add.circle(228, 378, 31, 0xff2f78).setStrokeStyle(5, 0x101010);
    this.add.rectangle(228, 402, 58, 12, 0x8a163f).setStrokeStyle(3, 0x101010);
    this.add.triangle(180, 384, 10, 0, 0, 8, 10, 16, 0xff2f78);
    this.add.triangle(276, 384, 0, 0, 10, 8, 0, 16, 0xff2f78);
    this.addScrew(34, 356, 0x0d62b8);
    this.addScrew(306, 356, 0x0d62b8);
    this.addScrew(34, 412, 0x0d62b8);
    this.addScrew(306, 412, 0x0d62b8);
  }

  private drawVisibleCoinBed() {
    const positions = [
      [80, 302],
      [104, 298],
      [128, 302],
      [152, 298],
      [176, 302],
      [200, 298],
      [224, 302],
      [248, 298],
      [272, 302],
      [68, 326],
      [92, 322],
      [116, 326],
      [140, 322],
      [164, 326],
      [188, 322],
      [212, 326],
      [236, 322],
      [260, 326],
      [284, 322],
      [88, 348],
      [112, 346],
      [136, 350],
      [160, 346],
      [184, 350],
      [208, 346],
      [232, 350],
      [256, 346],
    ];

    positions.forEach(([x, y], index) => {
      const coin = this.add.circle(x, y, 12, 0xffe231).setStrokeStyle(4, 0x101010);
      const shine = this.add.circle(x - 4, y - 4, 3, 0xfff8a8);
      const stripe = this.add.rectangle(x + 4, y + 3, 9, 3, 0xf59e0b);

      coin.setDepth(1);
      shine.setDepth(2);
      stripe.setDepth(2);
      if (index % 2 === 0) {
        coin.setScale(1.08);
      }
    });
  }

  private addScrew(x: number, y: number, color = 0x64748b) {
    this.add.circle(x, y, 4, color);
    this.add.rectangle(x, y, 7, 1.5, 0xffffff).setAngle(-30).setAlpha(0.75);
  }

  private addPixelSpark(x: number, y: number, color: number) {
    this.add.rectangle(x, y, 5, 18, color);
    this.add.rectangle(x, y, 18, 5, color);
    this.add.rectangle(x, y, 4, 4, 0xffffff).setAlpha(0.85);
  }

  private createStaticBodies() {
    const wallOptions = { isStatic: true, label: "wall", friction: 0.08 };
    this.matter.add.rectangle(40, 250, 16, 250, wallOptions);
    this.matter.add.rectangle(300, 250, 16, 250, wallOptions);
    this.matter.add.rectangle(170, 108, 250, 16, wallOptions);

    this.matter.add.rectangle(86, 362, 104, 20, wallOptions);
    this.matter.add.rectangle(254, 362, 104, 20, wallOptions);
    this.matter.add.rectangle(72, 300, 64, 12, {
      ...wallOptions,
      angle: Phaser.Math.DegToRad(-10),
    });
    this.matter.add.rectangle(268, 300, 64, 12, {
      ...wallOptions,
      angle: Phaser.Math.DegToRad(10),
    });

    this.matter.add.rectangle(
      EXIT_SENSOR.x,
      EXIT_SENSOR.y,
      EXIT_SENSOR.width,
      EXIT_SENSOR.height,
      {
        isStatic: true,
        isSensor: true,
        label: EXIT_LABEL,
      },
    );

    this.pusher = this.matter.add.rectangle(170, this.pusherBaseY, 226, 24, {
      isStatic: true,
      label: "pusher",
      friction: 0.18,
    });
    this.pusherGraphic = this.add
      .rectangle(170, this.pusherBaseY, 226, 24, 0x0d62b8)
      .setStrokeStyle(5, 0x101010);
    this.add
      .text(170, this.pusherBaseY, "PUSH", {
        fontFamily: "Arial",
        fontSize: "12px",
        fontStyle: "900",
        color: "#fff36d",
      })
      .setOrigin(0.5)
      .setName("pusher-label");
  }

  private seedCoinPile() {
    const positions = [
      [78, 312],
      [104, 312],
      [130, 312],
      [156, 312],
      [184, 312],
      [210, 312],
      [236, 312],
      [262, 312],
      [92, 286],
      [118, 286],
      [144, 286],
      [170, 286],
      [196, 286],
      [222, 286],
      [248, 286],
      [108, 260],
      [134, 260],
      [160, 260],
      [186, 260],
      [212, 260],
      [238, 260],
    ];

    positions.forEach(([x, y]) => {
      const body = this.matter.add.circle(x, y, 13, {
        label: COIN_LABEL,
        restitution: 0.04,
        friction: 0.1,
        frictionAir: 0.018,
        density: 0.01,
      });
      this.addCoinSprite(body, false);
    });
  }

  private addCoinSprite(body: MatterJS.BodyType, rewardEligible: boolean) {
    const outer = this.add.circle(0, 0, 13, 0xffe231).setStrokeStyle(4, 0x101010);
    const inner = this.add.circle(-3, -3, 4, 0xfff8a8);
    const mark = this.add.rectangle(4, 2, 10, 3, 0xf59e0b);
    const sprite = this.add.container(body.position.x, body.position.y, [
      outer,
      inner,
      mark,
    ]);

    this.coins.push({ body, sprite, rewardEligible, settled: false });

    if (this.coins.length > MAX_COINS) {
      const oldest = this.coins.shift();
      if (oldest) {
        oldest.sprite.destroy();
        this.matter.world.remove(oldest.body);
      }
    }
  }

  private updatePusher(delta: number) {
    if (!this.pusher || !this.pusherGraphic) return;

    this.pusherPhase += delta * 0.0032;
    const y = this.pusherBaseY + (Math.sin(this.pusherPhase) + 1) * 26;
    this.matter.body.setPosition(this.pusher, { x: 170, y });
    this.pusherGraphic.setPosition(170, y);

    const label = this.children.getByName("pusher-label");
    if (label && "setPosition" in label) {
      (label as Phaser.GameObjects.Text).setPosition(170, y);
    }
  }

  private syncCoins() {
    this.coins.forEach((coin) => {
      coin.sprite.setPosition(coin.body.position.x, coin.body.position.y);
      coin.sprite.setRotation(coin.body.angle);
    });
  }

  private cleanLostCoins() {
    this.coins
      .filter((coin) => !coin.settled && coin.body.position.y > COIN_PUSHER_HEIGHT + 64)
      .forEach((coin) => this.settleCoin(coin));
  }

  private handleCollisionStart(
    event: Phaser.Physics.Matter.Events.CollisionStartEvent,
  ) {
    event.pairs.forEach((pair) => {
      const bodies = [pair.bodyA, pair.bodyB];
      const hasExit = bodies.some((body) => body.label === EXIT_LABEL);
      const coinBody = bodies.find((body) => body.label === COIN_LABEL);

      if (!hasExit || !coinBody) return;

      const coin = this.coins.find((entry) => entry.body.id === coinBody.id);
      if (coin) {
        this.settleCoin(coin);
      }
    });
  }

  private settleCoin(coin: CoinEntry) {
    if (coin.settled) return;

    coin.settled = true;
    this.addSpark(coin.body.position.x, Math.min(coin.body.position.y, 374));
    coin.sprite.destroy();
    this.matter.world.remove(coin.body);
    this.coins = this.coins.filter((entry) => entry.body.id !== coin.body.id);
    if (coin.rewardEligible) {
      this.callbacks.onCoinDropped();
    }
  }

  private addSpark(x: number, y: number) {
    const spark = this.add.star(x, y, 7, 8, 22, 0xfff36d).setStrokeStyle(4, 0x101010);
    this.tweens.add({
      targets: spark,
      alpha: 0,
      scale: 1.5,
      duration: 420,
      ease: "Cubic.easeOut",
      onComplete: () => spark.destroy(),
    });
  }
}
