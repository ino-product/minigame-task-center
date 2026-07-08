export type TaskType =
  | "daily_check_in"
  | "play_coin_pusher"
  | "watch_ad"
  | "invite_friend"
  | "share_activity";

export type TaskStatus = "not_started" | "in_progress" | "completed" | "claimed";

export type RewardType =
  | "points"
  | "extra_chance"
  | "empty"
  | "prop"
  | "coupon"
  | "cash";

export interface UserInfo {
  nickname: string;
  avatar: string;
  currentPoints: number;
  remainingCoinPushes: number;
  todayCompletedTasks: number;
}

export interface TodayTask {
  id: string;
  name: string;
  description: string;
  type: TaskType;
  rewardCoinPushes: number;
  currentProgress: number;
  targetProgress: number;
  status: TaskStatus;
}

export interface RewardPoolItem {
  id: string;
  name: string;
  type: RewardType;
  value: number;
  probability: number;
  displayText: string;
}

export interface LeaderboardItem {
  id: string;
  nickname: string;
  avatar: string;
  points: number;
  rank: number;
}

export interface ActivityInfo {
  title: string;
  subtitle: string;
  startTime: string;
  endTime: string;
  rules: string[];
}

export interface CoinPusherTaskCenterMock {
  user: UserInfo;
  todayTasks: TodayTask[];
  rewardPool: RewardPoolItem[];
  leaderboard: LeaderboardItem[];
  activity: ActivityInfo;
}

export const mockUserInfo: UserInfo = {
  nickname: "糖豆玩家",
  avatar: "/avatars/user-01.png",
  currentPoints: 12880,
  remainingCoinPushes: 6,
  todayCompletedTasks: 3,
};

export const mockTodayTasks: TodayTask[] = [
  {
    id: "task-check-in",
    name: "每日登录",
    description: "进入小游戏中心即可完成签到任务",
    type: "daily_check_in",
    rewardCoinPushes: 1,
    currentProgress: 1,
    targetProgress: 1,
    status: "claimed",
  },
  {
    id: "task-play-coin-pusher",
    name: "体验推币机",
    description: "完成 1 次推币机游戏，赢取额外推币机会",
    type: "play_coin_pusher",
    rewardCoinPushes: 2,
    currentProgress: 0,
    targetProgress: 1,
    status: "not_started",
  },
  {
    id: "task-watch-ad",
    name: "观看激励视频",
    description: "观看完整视频后获得免费推币次数",
    type: "watch_ad",
    rewardCoinPushes: 1,
    currentProgress: 1,
    targetProgress: 2,
    status: "in_progress",
  },
  {
    id: "task-invite-friend",
    name: "邀请好友助力",
    description: "成功邀请 1 位好友进入活动页",
    type: "invite_friend",
    rewardCoinPushes: 3,
    currentProgress: 1,
    targetProgress: 1,
    status: "completed",
  },
  {
    id: "task-share-activity",
    name: "分享活动",
    description: "分享推币机任务活动给好友或群聊",
    type: "share_activity",
    rewardCoinPushes: 1,
    currentProgress: 0,
    targetProgress: 1,
    status: "not_started",
  },
];

export const mockRewardPool: RewardPoolItem[] = [
  {
    id: "reward-points-50",
    name: "50 积分",
    type: "points",
    value: 50,
    probability: 0.32,
    displayText: "小试手气，积分到账",
  },
  {
    id: "reward-points-200",
    name: "200 积分",
    type: "points",
    value: 200,
    probability: 0.18,
    displayText: "积分加速，冲榜更快",
  },
  {
    id: "reward-extra-chance",
    name: "额外推币机会",
    type: "extra_chance",
    value: 1,
    probability: 0.16,
    displayText: "再推一把，大奖靠近",
  },
  {
    id: "reward-prop-double",
    name: "积分翻倍卡",
    type: "prop",
    value: 1,
    probability: 0.1,
    displayText: "下一局积分奖励翻倍",
  },
  {
    id: "reward-coupon-5",
    name: "5 元优惠券",
    type: "coupon",
    value: 5,
    probability: 0.1,
    displayText: "购物立减，可在福利商城使用",
  },
  {
    id: "reward-cash-1",
    name: "1 元现金红包",
    type: "cash",
    value: 1,
    probability: 0.04,
    displayText: "稀有奖励，立即入账",
  },
  {
    id: "reward-empty",
    name: "谢谢参与",
    type: "empty",
    value: 0,
    probability: 0.1,
    displayText: "差一点点，下次继续冲",
  },
];

export const mockLeaderboard: LeaderboardItem[] = [
  {
    id: "rank-1",
    nickname: "金币收割机",
    avatar: "/avatars/rank-01.png",
    points: 38600,
    rank: 1,
  },
  {
    id: "rank-2",
    nickname: "推币小王子",
    avatar: "/avatars/rank-02.png",
    points: 34120,
    rank: 2,
  },
  {
    id: "rank-3",
    nickname: "幸运星星",
    avatar: "/avatars/rank-03.png",
    points: 29880,
    rank: 3,
  },
  {
    id: "rank-4",
    nickname: "彩虹糖不掉线",
    avatar: "/avatars/rank-04.png",
    points: 24560,
    rank: 4,
  },
  {
    id: "rank-5",
    nickname: "快乐玩家 88",
    avatar: "/avatars/rank-05.png",
    points: 22140,
    rank: 5,
  },
];

export const mockActivityInfo: ActivityInfo = {
  title: "推币机任务挑战",
  subtitle: "做任务得推币次数，推落金币赢积分大奖",
  startTime: "2026-06-17T00:00:00+08:00",
  endTime: "2026-06-30T23:59:59+08:00",
  rules: [
    "用户每日进入活动页后，可通过完成指定任务获得推币次数。",
    "推币次数仅限活动期间使用，过期后未使用次数将自动清零。",
    "每次推币均有机会获得积分、道具、优惠券或现金红包等奖励。",
    "排行榜按活动期间累计获得积分排序，积分相同则先达到该积分的用户排名更高。",
    "如发现作弊、刷量或异常参与行为，平台有权取消相关奖励资格。",
  ],
};

export const coinPusherTaskCenterMock: CoinPusherTaskCenterMock = {
  user: mockUserInfo,
  todayTasks: mockTodayTasks,
  rewardPool: mockRewardPool,
  leaderboard: mockLeaderboard,
  activity: mockActivityInfo,
};
