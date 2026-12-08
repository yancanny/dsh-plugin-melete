# Melete for DSH

简体中文 · [English](README.md) · [Español](README.es.md) · [日本語](README.ja.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

回看你和 AI 怎么一起做事。 安装后打开 DeepSeek Harness 侧栏的「复盘」。

**在你的 AI Agent 对话中，说**

```text
帮我安装 GitHub 上的 dsh-plugin-melete。
```

**四个版本**

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete)

四版共用「四域镜」，回看你的用法、AI 的表现、社会互动和自我观察。

### 虚构示例

![虚构示例 · Melete](docs/demo/zh.png)

- **为了少开会，我和 AI 开了一场更长的会。**
- **我跑了一夜 A/B，早上发现它把两组设成了一样。**
- **把你的做法写成 Skill** · **学完之后，让 AI 出题考你**

## 使用

1. 在 DSH 的「插件」中选择「添加插件」，输入插件文件夹的绝对路径并启用。
2. 打开左侧「复盘」，选择时间范围；也可以写下你的意图。
3. 点击「开始复盘」。结果可在「复盘记录」中查看或删除。

## 功能

- 回看 DSH 会话，呈现观察、出处、AI 的表现和开放问题；填写意图后可提出小实验。
- 可选择八种古代文明风格，界面支持简体中文、英语、日语、西班牙语、法语、德语、俄语和葡萄牙语。
- 可主动导出分享图片或 HTML；复盘记录保存在本机。
- 「自我观察」只在本机报告中打开，不进入完整 HTML 或明信片导出。

## 隐私

插件在本机读取会话并先进行脱敏，将摘要发送给你在 DSH 中选择的模型生成复盘；具体传输和处理取决于所选模型。复盘和设置保存在 `~/.melete/`，可在设置中删除。

## 当前状态

插件复盘 DSH 会话。安装 npm 版时，在桌面端打开「插件 → 添加插件」，输入 `dsh-plugin-melete`。

## 许可

代码采用 Apache 2.0；照见图谱采用 CC BY 4.0。图片与其他素材的来源和许可见 [NOTICE](NOTICE)。

## Melete 的其他版本与区别

四个版本看的是同一套四面镜子（你的用法、AI 的表现、社会互动、自我观察），自我观察默认不进入分享。主要区别在**装在哪、能看谁的记录、界面简还是全**：

| 版本 | 怎么用 | 能看哪些记录 | 界面与特色 | 最适合谁 |
|---|---|---|---|---|
| [Melete Skill](https://github.com/yancanny/melete-skill) | 放进任意支持技能的 AI 工具，或上传给网页版 AI，说一声「复盘」即可 | 多种常见 AI 工具记录（DSH、Claude Code、Codex、WorkBuddy）、上传的导出文件，纯对话也能用 | 没有独立界面，直接在聊天里写报告；支持用本地脚本生成长图或网页 | 用多种 AI 工具，或想在聊天框里零门槛试一试的人 |
| [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) | 在 DSH 插件页启用后，点左侧栏「复盘」 | 仅 DSH 本机记录 | **完整体验基准**：8 种古代文明主题、众声瀑布流、方法库、8 种语言、可编辑明信片，**还会额外统计你用过哪些工具和插件** | 主力用 DSH，想要最完整视觉体验和工具使用回顾的人 |
| [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) | 在 Antigravity 里输入 `/melete`（装本机小助手后侧栏也有固定按钮） | 仅 Antigravity 本机记录 | 与 DSH 相同的完整界面和 8 种文明主题；**默认优先用电脑本地模型（完全不联网）**，只有手动开启云端后才把脱敏摘要交给云模型，并限制 AI 不能动你的文件 | 主力用 Antigravity，既想要完整界面又看重「默认不联网 / 可控上云」的人 |
| [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) | 在 Magpie 安装后，打开侧栏「Melete 复盘」 | DSH 与 Codex（**支持勾选两个一起合看**） | 专为窄侧栏设计的轻巧单列界面（去掉古文明背景、众声与方法库，提供中/英双语）；**两家 AI 各自看各自记录、互相保密**，汇总时自动核对每句话出自哪家 | 同时用 DSH 和 Codex、想放在一起合并对比复盘且偏爱简洁界面的人 |
