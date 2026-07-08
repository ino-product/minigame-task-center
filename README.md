# minigame-task-center

Next.js + TypeScript + Tailwind CSS 项目，用于制作「小游戏中心推币机任务活动页」移动端 H5 Demo。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS

## 目录结构

```text
minigame-task-center
├── app
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── public
├── .eslintrc.json
├── .gitignore
├── next-env.d.ts
├── next.config.ts
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

## 本地运行

```bash
npm install
npm run dev
```

默认访问地址：

```text
http://localhost:3000
```

## GitHub Pages 部署

项目已配置静态导出和 GitHub Pages 自动部署工作流。推送到 GitHub 后，仓库的
`Actions` 会自动构建并发布 `out` 目录。

首次部署步骤：

```bash
git init
git add .
git commit -m "Deploy minigame task center demo"
git branch -M main
git remote add origin https://github.com/<你的用户名>/minigame-task-center.git
git push -u origin main
```

然后在 GitHub 仓库中进入 `Settings -> Pages`，确认 `Build and deployment`
的 `Source` 为 `GitHub Actions`。

部署成功后的公网地址通常是：

```text
https://<你的用户名>.github.io/minigame-task-center/
```

## 说明

当前版本是小游戏中心推币机任务活动页 Demo，包含本地模拟任务领取、投币、奖励弹窗和移动端 H5 展示。
