export interface CoinPusherGameHandle {
  dropCoin: () => void;
  reset: () => void;
}

export interface CoinPusherSceneCallbacks {
  onCoinDropped: () => void;
  onReady?: () => void;
}
