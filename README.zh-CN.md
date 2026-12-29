# Melete for DSH

**Melete 2026.12.30 · Mneme Pro · 0.9.24**

简体中文 · [English](README.md) · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

回看你和 AI 怎么一起做事。 安装后打开 DeepSeek Harness 侧栏的「复盘」。

界面和内置更新日志支持九种语言。

**在你的 AI Agent 对话中，说**

```text
帮我安装 GitHub 上的 dsh-plugin-melete。
```

**选择适合你的 Melete**

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)

各版共用「四域镜」，回看你的用法、AI 的表现、社会互动和自我观察。

### 虚构示例

![虚构示例 · Melete](https://raw.githubusercontent.com/yancanny/dsh-plugin-melete/main/docs/demo/zh.png)

- **为了少开会，我和 AI 开了一场更长的会。**
- **我跑了一夜 A/B，早上发现它把两组设成了一样。**
- **把你的做法写成 Skill** · **学完之后，让 AI 出题考你**

## 使用

1. 在 DSH 的「插件 → 添加插件」中输入 `dsh-plugin-melete` 安装 npm 版并启用（本地开发也可输入插件文件夹的绝对路径）。
2. 打开左侧「复盘」，在时间胶囊里选择回看范围，可选切换模型或写下意图。
3. 点击「开始复盘」。结果可在「复盘记录」中查看、分享导出或删除。

## 功能

- 回看 DSH 会话，呈现观察、出处、AI 的表现、工具统计和开放问题；填写意图后可给出一条「试试这么做」。
- 默认随机切换八种古代文明风格（75% 随机 / 25% 匹配相近文明），支持 9 种界面语言。
- 在统一的「分享与导出」面板里保存一张长图或生成详细版交互 HTML；自我观察默认勾选包含（信封默认合上），可随时取消勾选；复盘记录保存在本机。

## Melete 的其他版本与区别

各版本看的是同一套四面镜子（你的用法、AI 的表现、社会互动、自我观察）。主要区别在**装在哪、能看谁的记录**：

| 版本 | 怎么用 | 能看哪些记录 | 界面与特色 | 最适合谁 |
|---|---|---|---|---|
| [Melete Skill](https://github.com/yancanny/melete-skill) | 放进任意支持技能的 AI 工具，或上传给网页版 AI，说一声「复盘」即可 | 多种常见 AI 工具记录（DSH、Claude Code、Codex、WorkBuddy）、上传的导出文件，纯对话也能用 | 没有独立界面，直接在聊天里写报告；支持用本地脚本生成长图或网页 | 用多种 AI 工具，或想在聊天框里零门槛试一试的人 |
| [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) | 在 DSH 插件页启用后，点左侧栏「复盘」 | 仅 DSH 本机记录 | **完整体验基准**：共用 8 种古代文明主题、时间胶囊、众声瀑布流、方法库、9 种语言、长图与离线交互 HTML 统一导出，**还会额外统计你用过哪些工具和插件** | 主力用 DSH，想要最完整视觉体验和工具使用回顾的人 |
| [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) | 在 Antigravity 里输入 `/melete`（装本机小助手后侧栏也有固定按钮） | 仅 Antigravity 本机记录 | 与 DSH 相同的完整共用界面和 8 种文明主题；**默认优先用电脑本地模型（完全不联网）**，只有手动开启云端后才把脱敏摘要交给云模型，并限制 AI 不能动你的文件 | 主力用 Antigravity，既想要完整界面又看重「默认不联网 / 可控上云」的人 |
| [Melete 桌面预览版](https://github.com/yancanny/chatgpt-plugin-melete) | 在 Codex 安装后输入「打开 Melete」 | 仅限当前对话中指定的材料 | 使用宿主当前模型，公开导出仅含前三域。Work 和 Codex 桌面面板仍待实机验证 | 希望复盘一段指定对话的人 |
| [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) | 在 Magpie 安装后，打开侧栏「Melete 复盘」 | DSH 与 Codex（**支持勾选两个一起合看**） | 与 DSH 相同的完整共用界面、8 种文明主题与 9 种语言；**两家 AI 各自看各自记录、互相保密**，汇总时自动核对每句话出自哪家 | 同时用 DSH 和 Codex、想放在一起合并对比复盘的人 |

## 隐私

插件在本机读取会话并先进行脱敏，将摘要发送给你在 DSH 中选择的模型生成复盘；具体传输和处理取决于所选模型。复盘和设置保存在 `~/.melete/`，可在设置中删除。

## 许可

自 v0.4.0 起，本插件作者自研代码许可证从 Apache-2.0 切换为 **MITNC-1.1**（自定义源码可用许可，`LicenseRef-MITNC-1.1`，见 [LICENSE](LICENSE)）；外部协作者（`Clever530`）既有贡献保留原 Apache-2.0 许可与署名（见 [LICENSE-APACHE-2.0](LICENSE-APACHE-2.0) 与 [NOTICE](NOTICE)），此前按 Apache-2.0 发布的旧版与副本仍保留原授权。照见图谱保持 CC BY 4.0。图片与其他素材的来源和许可见 [NOTICE](NOTICE)。
