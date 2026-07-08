"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ForwardedRef,
} from "react";
import { COIN_PUSHER_HEIGHT, COIN_PUSHER_WIDTH } from "@/game/coinPusherConfig";
import type { CoinPusherGameHandle } from "@/game/coinPusherTypes";

interface CoinPusherGameProps {
  onCoinDropped: () => void;
  onReady?: () => void;
}

function CoinPusherGameInner(
  { onCoinDropped, onReady }: CoinPusherGameProps,
  ref: ForwardedRef<CoinPusherGameHandle>,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<import("@/game/coinPusherScene").CoinPusherScene | null>(
    null,
  );
  const callbacksRef = useRef({ onCoinDropped, onReady });

  callbacksRef.current = { onCoinDropped, onReady };

  useImperativeHandle(
    ref,
    () => ({
      dropCoin: () => sceneRef.current?.dropCoin(),
      reset: () => sceneRef.current?.resetBoard(),
    }),
    [],
  );

  useEffect(() => {
    let game: import("phaser").Game | null = null;
    let isDisposed = false;

    async function bootGame() {
      if (!containerRef.current) return;

      const Phaser = await import("phaser");
      const { CoinPusherScene } = await import("@/game/coinPusherScene");

      if (isDisposed || !containerRef.current) return;

      const scene = new CoinPusherScene({
        onCoinDropped: () => callbacksRef.current.onCoinDropped(),
        onReady: () => callbacksRef.current.onReady?.(),
      });
      sceneRef.current = scene;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: COIN_PUSHER_WIDTH,
        height: COIN_PUSHER_HEIGHT,
        backgroundColor: "#38bdf8",
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: COIN_PUSHER_WIDTH,
          height: COIN_PUSHER_HEIGHT,
        },
        physics: {
          default: "matter",
          matter: {
            debug: false,
            gravity: { x: 0, y: 0.55 },
          },
        },
        input: {
          touch: {
            capture: false,
          },
        },
        render: {
          antialias: false,
          pixelArt: true,
        },
        scene,
      });
    }

    void bootGame();

    return () => {
      isDisposed = true;
      sceneRef.current = null;
      game?.destroy(true);
    };
  }, []);

  return (
    <div className="coin-pusher-shell border-4 border-black bg-white shadow-[4px_4px_0_#101010]">
      <div ref={containerRef} className="h-[430px] w-full" />
    </div>
  );
}

export const CoinPusherGame = forwardRef(CoinPusherGameInner);
