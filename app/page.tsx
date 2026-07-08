"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { CoinPusherGame } from "@/components/CoinPusherGame";
import {
  coinPusherTaskCenterMock,
  type RewardPoolItem,
  type TodayTask,
} from "@/data/mock";
import type { CoinPusherGameHandle } from "@/game/coinPusherTypes";

type DemoTaskStatus = "todo" | "claimable" | "claimed";
type DemoTask = Omit<TodayTask, "status"> & {
  status: DemoTaskStatus;
};

const taskStatusText: Record<DemoTaskStatus, string> = {
  todo: "去完成",
  claimable: "领取",
  claimed: "已领取",
};

const rewardIcon: Record<RewardPoolItem["type"], string> = {
  points: "P",
  extra_chance: "+1",
  empty: "…",
  prop: "x2",
  coupon: "¥",
  cash: "¥",
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-CN").format(value);
}

function taskProgress(task: Pick<TodayTask, "currentProgress" | "targetProgress">) {
  return Math.min(100, Math.round((task.currentProgress / task.targetProgress) * 100));
}

function normalizeTaskStatus(task: TodayTask): DemoTaskStatus {
  if (task.status === "claimed") return "claimed";
  if (task.status === "completed") return "claimable";
  return "todo";
}

function createDemoTasks(tasks: TodayTask[]): DemoTask[] {
  return tasks.map((task) => ({
    ...task,
    status: normalizeTaskStatus(task),
  }));
}

function drawReward(rewardPool: RewardPoolItem[]) {
  const totalProbability = rewardPool.reduce(
    (total, reward) => total + reward.probability,
    0,
  );
  const randomValue = Math.random() * totalProbability;
  let cursor = 0;

  for (const reward of rewardPool) {
    cursor += reward.probability;
    if (randomValue <= cursor) return reward;
  }

  return rewardPool[rewardPool.length - 1];
}

function rewardResultText(reward: RewardPoolItem) {
  if (reward.type === "points") return `${reward.value} 积分`;
  if (reward.type === "extra_chance") return "再来一次";
  if (reward.type === "empty") return "谢谢参与";
  return reward.name;
}

function Section({
  title,
  children,
  tone = "light",
}: {
  title: string;
  children: ReactNode;
  tone?: "light" | "blue" | "yellow";
}) {
  const toneClass = {
    light: "bg-white",
    blue: "bg-[#d9f3ff]",
    yellow: "bg-[#fff36d]",
  }[tone];

  return (
    <section className={`border-x-4 border-b-4 border-black ${toneClass} p-4`}>
      <h2 className="mb-3 text-lg font-black text-[#0d2c5e]">{title}</h2>
      {children}
    </section>
  );
}

export default function Home() {
  const { user, todayTasks, rewardPool, leaderboard } = coinPusherTaskCenterMock;
  const [currentPoints, setCurrentPoints] = useState(user.currentPoints);
  const [remainingCoinPushes, setRemainingCoinPushes] = useState(
    user.remainingCoinPushes,
  );
  const [tasks, setTasks] = useState<DemoTask[]>(() => createDemoTasks(todayTasks));
  const [latestReward, setLatestReward] = useState<RewardPoolItem | null>(null);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isGameReady, setIsGameReady] = useState(false);
  const gameRef = useRef<CoinPusherGameHandle | null>(null);
  const pendingRewardRef = useRef(false);
  const settleTimerRef = useRef<number | null>(null);
  const isCoinPushDisabled = remainingCoinPushes <= 0 || !isGameReady || isAnimating;

  useEffect(() => {
    return () => {
      if (settleTimerRef.current) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  function settleCoinReward() {
    if (!pendingRewardRef.current) {
      return;
    }

    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    pendingRewardRef.current = false;
    const reward = drawReward(rewardPool);

    if (reward.type === "points") {
      setCurrentPoints((value) => value + reward.value);
    }

    if (reward.type === "extra_chance") {
      setRemainingCoinPushes((value) => value + 1);
    }

    setLatestReward(reward);
    setIsRewardOpen(true);
    setIsAnimating(false);
  }

  function handleCoinPush() {
    if (isCoinPushDisabled) return;

    pendingRewardRef.current = true;
    setRemainingCoinPushes((value) => value - 1);
    setIsAnimating(true);
    gameRef.current?.dropCoin();
    settleTimerRef.current = window.setTimeout(settleCoinReward, 5200);
  }

  function handleSimulateCompleteTask(taskId: string) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId && task.status === "todo"
          ? { ...task, currentProgress: task.targetProgress, status: "claimable" }
          : task,
      ),
    );
  }

  function handleClaimTask(taskId: string) {
    const taskToClaim = tasks.find(
      (task) => task.id === taskId && task.status === "claimable",
    );

    if (!taskToClaim) return;

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, status: "claimed" } : task,
      ),
    );
    setRemainingCoinPushes((value) => value + taskToClaim.rewardCoinPushes);
  }

  return (
    <main
      data-testid="app-scroll"
      className="app-scroll arcade-bg mx-auto h-dvh w-full max-w-[390px] px-4 py-4 pb-8 text-[#111111]"
    >
      <div className="overflow-hidden border-4 border-black bg-white shadow-[8px_8px_0_#0b3d91]">
        <header className="relative overflow-hidden border-b-4 border-black bg-[#38bdf8] p-4">
          <div className="pixel-row absolute inset-x-0 top-0 h-8 opacity-70" />
          <div className="relative">
            <p className="stroke-title text-[34px] font-black leading-none text-white">
              推币机挑战赛
            </p>
            <p className="mt-2 text-base font-black text-[#fff36d]">
              完成任务赚推币机会
            </p>
            <p className="mt-3 border-4 border-black bg-white px-3 py-2 text-sm font-black text-[#0d2c5e] shadow-[4px_4px_0_#101010]">
              我的积分 {formatNumber(currentPoints)} ｜ 剩余 {remainingCoinPushes} 次
            </p>
          </div>
        </header>

        <Section title="推币机区域" tone="yellow">
          <CoinPusherGame
            ref={gameRef}
            onReady={() => setIsGameReady(true)}
            onCoinDropped={settleCoinReward}
          />

          <button
            type="button"
            className={`mt-4 w-full border-4 border-black px-4 py-4 text-2xl font-black shadow-[5px_5px_0_#101010] transition active:translate-x-1 active:translate-y-1 ${
              isCoinPushDisabled
                ? "bg-[#9aa7b7] text-white shadow-none"
                : "bg-[#ff2f78] text-white"
            }`}
            disabled={isCoinPushDisabled}
            onClick={handleCoinPush}
          >
            {!isGameReady ? "加载中" : isAnimating ? "推币中..." : "投币"}
          </button>

          <p className="mt-3 text-sm font-black text-[#0d2c5e]">
            最近获得：{latestReward ? rewardResultText(latestReward) : "等待投币"}
          </p>
          {remainingCoinPushes <= 0 ? (
            <p className="mt-2 text-xs font-black text-[#ff2f78]">
              完成任务可获得更多推币机会
            </p>
          ) : null}
        </Section>

        <Section title="今日任务">
          <div className="space-y-3">
            {tasks.map((task) => (
              <article key={task.id} className="border-4 border-black bg-[#fff8d6] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#0d2c5e]">
                      {task.name} +{task.rewardCoinPushes}次
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#4a5568]">
                      {task.currentProgress}/{task.targetProgress}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`shrink-0 border-4 border-black px-2 py-1 text-xs font-black ${
                      task.status === "claimed"
                        ? "bg-[#a7b5c9] text-white"
                        : task.status === "claimable"
                          ? "bg-[#ff2f78] text-white"
                          : "bg-[#ffe231] text-[#111111]"
                    }`}
                    disabled={task.status !== "claimable"}
                    onClick={() => handleClaimTask(task.id)}
                  >
                    {taskStatusText[task.status]}
                  </button>
                </div>
                <div className="mt-2 h-3 overflow-hidden border-2 border-black bg-white">
                  <div
                    className="h-full bg-[linear-gradient(90deg,#38bdf8,#ffe231)]"
                    style={{ width: `${taskProgress(task)}%` }}
                  />
                </div>
                <button
                  type="button"
                  className={`mt-2 w-full border-4 border-black px-3 py-2 text-xs font-black ${
                    task.status === "todo"
                      ? "bg-[#38bdf8] text-white"
                      : "bg-[#d1d5db] text-white"
                  }`}
                  disabled={task.status !== "todo"}
                  onClick={() => handleSimulateCompleteTask(task.id)}
                >
                  模拟完成任务
                </button>
              </article>
            ))}
          </div>
        </Section>

        <Section title="奖励池" tone="blue">
          <div className="flex flex-wrap gap-2">
            {rewardPool.map((reward) => (
              <span
                key={reward.id}
                className="border-4 border-black bg-white px-3 py-2 text-xs font-black text-[#0d2c5e] shadow-[3px_3px_0_#101010]"
              >
                {rewardIcon[reward.type]} {reward.name}
              </span>
            ))}
          </div>
        </Section>

        <Section title="本周排行榜">
          <div className="space-y-2">
            {leaderboard.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border-4 border-black bg-[#fff8d6] px-3 py-2 text-sm font-black"
              >
                <span>
                  {item.rank}. {item.nickname}
                </span>
                <span className="text-[#0d62b8]">{formatNumber(item.points)}积分</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="运营复盘视角" tone="yellow">
          <div className="space-y-3 text-sm font-black leading-6 text-[#0d2c5e]">
            <p className="border-4 border-black bg-white p-3">
              活动目标：提升小游戏中心活跃、试玩次数和积分消耗。
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "任务完成率 68%",
                "推币消耗率 74%",
                "积分发放量 12.8w",
                "参与人数 3,426",
              ].map((item) => (
                <p key={item} className="border-4 border-black bg-[#d9f3ff] p-2">
                  {item}
                </p>
              ))}
            </div>
            <p className="border-4 border-black bg-white p-3">
              AI 诊断：任务链路能有效推动用户先完成轻任务，再通过推币消耗积分和奖励库存；下一步应提升未完成任务的转化率。
            </p>
            <p className="border-4 border-black bg-white p-3">
              优化建议：增加限时奖励、优化任务门槛、提升积分商城吸引力。
            </p>
          </div>
        </Section>
      </div>

      {isRewardOpen && latestReward ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08315f]/75 px-6">
          <div className="w-full max-w-[320px] border-4 border-black bg-[#ffe231] p-5 text-center text-[#111111] shadow-[8px_8px_0_#101010]">
            <div className="mx-auto grid h-16 w-16 place-items-center border-4 border-black bg-white text-2xl font-black shadow-[4px_4px_0_#101010]">
              {rewardIcon[latestReward.type]}
            </div>
            <h2 className="stroke-title mt-4 text-2xl font-black text-white">
              投币结果
            </h2>
            <p className="mt-2 text-2xl font-black text-[#ff2f78]">
              {latestReward.name}
            </p>
            <p className="mt-2 text-sm font-black leading-5 text-[#0d2c5e]">
              {rewardResultText(latestReward)}
            </p>
            <button
              type="button"
              className="mt-5 w-full border-4 border-black bg-[#38bdf8] px-4 py-3 text-sm font-black text-white shadow-[4px_4px_0_#101010]"
              onClick={() => setIsRewardOpen(false)}
            >
              知道了
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
