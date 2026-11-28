# 随记 · 60 秒产品宣传片（Remotion 工程）

1920×1080 · 60fps · 60 秒 · 120 BPM 原创配乐

## 成片

![预览](docs/media/preview.gif)

> 上图是 20 秒动图预览（自动播放）。
> **完整成片**（1920×1080 / 60fps / 60s / H.264+AAC / 约 36 MB）：
> **[下载 v1.1.0](https://github.com/jiuyue-al/suiji-promo-remotion/releases/tag/v1.1.0)**

## 快速开始

```bash
npm i
npm run dev          # 打开 Remotion Studio 实时预览（合成名：SuijiPromo）
npm run render       # 渲染成片 → out/suiji-promo.mp4
```

## 分镜（总时间轴在 `src/Video.tsx` 的 `SHOTS`）

| 时间 | 镜头 | 内容 |
|---|---|---|
| 0–6s | 01 开场 | 点 → Logo 锁定 → 巨型字「所想即所记」→ 记录 / 整理 / 创造 三个世界切换 |
| 6–10s | 02 便利贴速记 | Ctrl + · 全局呼出、打字、8 种便签纸、自由拖拽 |
| 10–14s | 03 离线语音 | 边说边出字、停顿自动纠错、本地识别 |
| 14–16s | 04 承接 | 记得快，更要理得清。 |
| 16–22s | 05 我的文档 | 导入文件、一键自动分类、分类筛选、Ctrl+K 秒搜 |
| 22–28s | 06 大纲 ⇄ 思维导图 | 快捷键写大纲、实时分屏、双向同步、导图模式 |
| 28–32s | 07 项目看板与排期 | 拖拽看板、时间轴、农历节气、右键加每日任务 |
| 32–36s | 08 页面关系图 | 3D 旋转知识网络、单击看摘要 |
| 36–40s | 09 自由画板 · 主题 | 25 套手账版式、莫兰迪配色、纸张底色、深色模式 |
| 40–46s | 10 AI 助手 | Ctrl + Space、多模型、一句话整理成大纲 + 看板 |
| 46–50s | 11 纯本地 | 担心隐私？纯本地 · 零广告 · 零订阅 |
| 50–60s | 12 落版 | 三连字 → 八大板块架构 → 拼成 Logo → 随记 · 让每个想法，都有归处 |

## 常改的地方

- **颜色 / 字体 / 帧率**：`src/theme.ts`（`FPS` 改 30 可加快渲染）
- **文案**：各镜头文件 `src/scenes/S01…S12`，文字都直接写在 JSX 里
- **镜头时长**：`src/Video.tsx` 的 `SHOTS`；镜头内部的时间点在每个文件顶部的常量（如 `S05 = {classify: 2.0, …}`）
- **界面**：`src/components/AppChrome.tsx`（按截图重建的标题栏、侧边栏、标签栏、文件夹图标）
- **Logo**：`src/components/Logo.tsx`

## 图片素材

笔记里的「照片」是程序生成的原创插画（`src/components/Scenery.tsx`）。
要换成你自己的图：把图片放进 `public/media/`，在对应位置把 `<Scenery v={…} />` 换成

```tsx
<Img src={staticFile('media/img_01.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
```

（`Img`、`staticFile` 从 `remotion` 引入）

## 声音

- `public/audio/bgm.wav`：原创配乐；`public/audio/sfx.wav`：与画面对齐的点击、打字、转场、落版重音
- 两条分轨在 `src/Video.tsx` 里各有一个 `<Audio volume={1} />`，可单独调音量或替换
- 想重新生成：`python3 scripts/make_audio.py`（需要 numpy、scipy），音效时间表在脚本后半段
- 换成自己的 BGM：直接用同名文件覆盖 `public/audio/bgm.wav`（或改 `Video.tsx` 里的文件名）

## 字体

思源黑体 Noto Sans SC（可变字重）+ Inter，来自本地 npm 包 `@fontsource-variable/*`，不依赖网络；渲染前会预载全部字形。


---

## 相关仓库

- 软件主仓库（随记本体）：https://github.com/jiuyue-al/-
- 成片可直接在 Releases 下载：https://github.com/jiuyue-al/-/releases

## 说明

- `public/audio/bgm.wav`、`public/audio/sfx.wav` 由 `scripts/make_audio.py` 生成（共享同一节拍网格），可重新生成，不必手改
- `out/`、`node_modules/`、`dist/` 已在 `.gitignore` 中忽略
- 渲染前确保 Node 18+；首次 `npm i` 会下载 Remotion 与字体（约 200MB）
