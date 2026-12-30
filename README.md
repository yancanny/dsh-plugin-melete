# Melete for DSH

**Melete 2026.12.31 · Mneme Pro · 0.9.26**

[简体中文](README.zh-CN.md) · English · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

Reflect on how you work with AI. After installing, open Debrief in the DeepSeek Harness sidebar.

The interface and in-app changelog are available in nine languages.

**In your AI agent chat, say**

```text
Help me install dsh-plugin-melete from GitHub.
```

**Choose your Melete**

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)

All editions share the four-mirror framework: how you use AI, how AI performed, social interaction, and self-observation.

### Fictional example

![Fictional example · Melete](https://raw.githubusercontent.com/yancanny/dsh-plugin-melete/main/docs/demo/en.png)

- **I tried to cut a meeting and ended up rehearsing five conversations with AI.**
- **I ran an A/B test overnight. The agent had set up both groups the same way.**
- **Turn your workflow into a Skill** · **Ask AI to quiz you after studying**

## Use

1. In DSH, open **Plugins → Add plugin**, enter `dsh-plugin-melete` to install the npm edition (or enter a local folder path for development), and enable it.
2. Open **Debrief** in the sidebar, pick a range in the Time Capsule, optionally choose a lightweight model or enter an intention, and start.
3. Read or delete saved reviews in **Reviews**, and export one long PNG or a detailed interactive offline HTML report from one **Share & Export** panel.

Reviews cover DSH sessions with observations, verifiable citations, AI conduct, tool usage, and an open question. When you provide an intention, they also suggest a “Try this” next step. The interface supports 9 languages and 8 ancient cultural styles (75% random / 25% nearby region by default). Self-observation is included inside a sealed envelope by default and can be toggled on or off in the Share & Export panel; everything stays on your device.

## Compare Melete versions

All versions share the same four-mirror framework (how you use AI, how AI performed, social interaction, and self-observation). They mainly differ in **where they run and which histories they read**:

| Version | How to use it | What history it reads | Interface & highlights | Best for |
|---|---|---|---|---|
| [Melete Skill](https://github.com/yancanny/melete-skill) | Drop it into any AI tool that supports Skills (or upload the guide to web chat) and ask for a review | Records from multiple AI tools (DSH, Claude Code, Codex, WorkBuddy), uploaded export files, or current chat memory | No separate UI — delivers the review in chat with local PNGs where supported, then offers interactive HTML | People who use several AI tools or want to try Melete right inside chat |
| [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) | Enable it in DSH Plugins and open **Debrief** in the sidebar | DSH local history only | **Full-featured reference**: shared 8-civilization UI, Time Capsule, Voices stream, method library, 9 languages, unified long-PNG & interactive HTML export, plus **tool & plugin usage stats** | Daily DSH users who want the richest visual experience and tool-usage insights |
| [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) | Type `/melete` in Antigravity (or add the optional local helper for a fixed sidebar button) | Antigravity local history only | Same shared 8-civilization UI as DSH; **runs an on-device model offline by default**, and only sends redacted summaries to a cloud model (with file tools locked) if you explicitly turn cloud mode on | Antigravity users who want the full UI while keeping strict control over offline vs. cloud processing |
| [Melete Desktop preview](https://github.com/yancanny/chatgpt-plugin-melete) | Install in Codex and ask to open Melete | Selected material in this conversation | Uses the host model and exports only the first three domains. Desktop panels in Work and Codex await verification | Reviewing one selected exchange |
| [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) | Install in Magpie and open **Melete Debrief** in the sidebar | DSH and Codex (**can select both for a joint review**) | Same shared 8-civilization UI and 9 languages; **each AI reads only its own history in isolation**, and source badges are re-verified when combined | People who use both DSH and Codex and want a combined cross-agent review |

## Privacy and status

The plugin reads local sessions and redacts them before sending a summary to the model you selected in DSH; transmission and processing depend on that model. Reviews and settings are stored under `~/.melete/` and can be deleted in settings.

## License

Code: starting from v0.4.0, Melete author-owned code switched from Apache-2.0 to **MITNC-1.1** (custom source-available license, `LicenseRef-MITNC-1.1`, see [LICENSE](LICENSE)). Prior external contributions (`Clever530`) remain under Apache-2.0 (see [LICENSE-APACHE-2.0](LICENSE-APACHE-2.0) and [NOTICE](NOTICE)), and prior Apache-2.0 releases (`<= v0.3.8`) retain their original authorization. The Melete Lens remains CC BY 4.0. See [NOTICE](NOTICE) for image and other asset attribution and licenses.
