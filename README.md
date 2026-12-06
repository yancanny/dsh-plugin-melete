# Melete for DSH

English | [简体中文](README.zh-CN.md) | [Español](README.es.md)

Look back at how you and AI work together.

Melete is a DeepSeek Harness (DSH) plugin. Choose a time range to create review cards about your collaboration with AI and the AI's own conduct. Observations include evidence and possible readings; you decide what they mean for you.

## Use

1. In DSH, open Plugins, choose Add plugin, enter the absolute path to the plugin folder and enable it.
2. Open Debrief in the sidebar, choose a time range and optionally enter your intention.
3. Start the review. You can view or delete results in the review history.

Reviews cover DSH sessions and include observations, evidence, the AI's conduct and an open question. When you provide an intention, they can suggest a small experiment. The interface supports Simplified Chinese, English, Japanese, Spanish, French, German, Russian and Portuguese, with eight ancient cultural styles. You can export an image or HTML; reviews stay on your device. The Self-observation section opens inside the local report and stays out of HTML and postcard exports.

## Privacy and status

The plugin reads local sessions and redacts them before sending a summary to the model you selected in DSH; transmission and processing depend on that model. Melete runs no server and collects no data. Reviews and settings are stored under `~/.melete/` and can be deleted in settings.

This is a development version and currently reviews DSH sessions only. npm installation will be documented after publication.

## Compare Melete versions

All four versions use the same four-mirror review framework (how you use AI, how AI performed, social interaction, and private self-observation) and share the same core boundaries: local-first, no scores or rankings, no server, and self-observation never leaves your device or enters exports. They mainly differ in **where they run, which histories they read, and how rich the interface is**:

| Version | How to use it | What history it reads | Interface & highlights | Best for |
|---|---|---|---|---|
| [Melete Skill](https://github.com/yancanny/melete-skill) | Drop it into any AI tool that supports Skills (or upload the guide to web chat) and ask for a review | Records from multiple AI tools (DSH, Claude Code, Codex, WorkBuddy), uploaded export files, or current chat memory | No separate UI — writes the review right in chat, with optional local scripts to turn it into a long image or HTML | People who use several AI tools or want to try Melete right inside chat |
| [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) | Enable it in DSH Plugins and open **Debrief** in the sidebar | DSH local history only | **Full-featured reference**: 8 ancient cultural themes, Voices stream, method library, 8 languages, editable postcards, plus **stats on the tools and plugins you used** | Daily DSH users who want the richest visual experience and tool-usage insights |
| [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) | Type `/melete` in Antigravity (or add the optional local helper for a fixed sidebar button) | Antigravity local history only | Same full interface and 8 cultural themes as DSH; **runs an on-device model offline by default**, and only sends redacted summaries to a cloud model (with file tools locked) if you explicitly turn cloud mode on | Antigravity users who want the full UI while keeping strict control over offline vs. cloud processing |
| [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) | Install in Magpie and open **Melete Debrief** in the sidebar | DSH and Codex (**can select both for a joint review**) | Lightweight single-column view built for narrow sidebars (no cultural themes, Voices, or method library; English & Simplified Chinese); **each AI reads only its own history in isolation**, and source badges are re-verified when combined | People who use both DSH and Codex and want a clean, combined review across both |

## License

Code: Apache-2.0. The Melete Lens: CC BY 4.0. See [NOTICE](NOTICE) for image and other asset attribution and licenses.
