# Changelog

## [Unreleased]

### 中文

- 九语 README 已对齐 Mneme Pro 期号。
- 「02 协作复盘」新增四类零额外 token 特殊卡片并启用双列空位自动补齐（仅当本域卡片为奇数且有真实数据时补入 1 张）：`H` 域「隐形规矩 / 如果重来」、`A` 域「一句判词（实证反差 vs 公道话）」、`S` 域「没拍到的下文」。
- 修复「AI 的信」客户端 SVG 消毒误拦标准 `xmlns="http://www.w3.org/2000/svg"` 导致真实生成的 AI 小礼物全部不显示的问题；补齐 `.mel-lt-gift svg` 默认线稿描边样式；补齐九语 `emptyI` 文案并针对被跳过的 `I` 域给出明确人话说明。
- 版本基线推进至 **Melete 2026.12.23 · Mneme Pro（`0.9.5` 开发版）**。
- 自适应并发与单域容错（零额外 token）：新增并发闸门（本地/单通道固定 `1`，云端默认 `5`，遇 `429` 限流自动降档 `5 → 2 → 1` 并重试一次）；「01 记忆空间」前移至第 1 波并发提速；单域（如 `S`）两次解析仍失败时跳过该域并保留其余已完成卡片，不再整轮报废。
- 各章节表达专项调整：`02 协作复盘` 卡片正面改为优先展示核心判断与结论（`eventTitle` 退回弹窗详情），`H / A / S` 三套提示词分开调（`H` 允许鲜明非「XX 者」特征判断）；`04 自画像` 上方展签更贴近签语/铭牌，下方专业分析明确要求给出核心判断、机制、具体建议与边界；`05 自由复盘` 收紧去重并统一松弛口吻。
- 修复首页报错原因与「重试一次」按钮挤在一行、以及底部隐私说明锁图标贴着文字的排版瑕疵。
- 改进第一步「记忆空间」喂料与写法：生成时直接读取按时间排序的真实事件流（不再只压缩四域二手卡片），改为先挑出真正值得记住的几件事再自然讲述，不硬凑配额、不让 `summary` 与 `beats` 互相复述、`lead` 可留空，并移除主线卡片上的 `H1.2 →` 等维度角标。
- 升级「AI 的信」为更像写给人的两阶段设计：第 1 步喂料改用精简摘要、精选锚点与跨时段作息节律，不列审计清单，也不强塞 `closingQuestion`/`ps`；第 2 步信件落盘后单独生成 3–4 件由 AI 当期自绘的极简线条小礼物（无预置图标库，经严格 SVG 消毒并兼容深浅色，校验失败静默省略）。
- 「AI 的信」右栏重构为原话旁注（冷色虚线）与 2×2 安静小礼物（悬停或点击浮现理由并暖光点亮左栏对应句子）共存分槽，移除多余眉标；「隔屏同桌」每期按确定性哈希固定一个（75% 在「井字棋 / 纸飞机」中二选一，25% 尝试由 AI 自创并隔离在严格沙箱 `<iframe>` 中运行，仅留「重置」按钮），修复井字棋开局光标位置。
- 上线第一步「记忆空间」：每期独立年鉴快照，采用抽屉档案室结构（主线脉络节点、支线档案盒、旁支小笺含真实状态与偶发插曲、未完线头），支持钉住、隐藏与手写一句注脚（仅存本地），旧复盘自动整理出骨架并可一键策展。
- 等待页阶段胶囊改为对称两排网格（`4 + 4`，窄屏 `2 × 4`），不再出现单个胶囊孤立换行。
- 「AI 的信」右侧改为吸顶桌边栏，补齐信笺目录与阅读进度、旁注编号快跳，以及安静的「隔屏同桌」轻存在小窗（专属 AI 小光标在阅读时轻描极简墨迹或陪你下迷你井字棋，点击引文会抬头指向旁注，支持随时静置）。
- 舒缓第四步「自画像」下方客观档案的视觉压力：放宽留白、行高与边框对比，保留上方展签与内容口径不变。
- 重构分享长图与离线 HTML：分享长图统一为 **最多 9 张**（适配朋友圈九宫格），默认纳入记忆空间、AI 的信与自画像中心锚点页（含雕塑静态图与精选展签）；离线 HTML 同步升级为纯静态零脚本五步结构并安全内嵌雕塑 PNG 预览图。
- 界面减负与微可视化：第一步「记忆空间」改用折线活跃山脊与三分比例条、隐藏默认灰引用条与低频按钮（收进 `⋯`），节点用几何符号区分，单条未完线头改为安静行；第二步「协作复盘」补齐 AI 信号点阵与卡片微光谱，并将覆盖范围收进折叠小字；第三步「AI 的信」改为单色眉标、无框留白右栏与纵向阅读标尺，范围切换收进低调文字链；第四步「自画像」材质跟随明暗主题并仅留「换一尊」按钮，展签眉标收为一行，客观档案顶部加入双极线索条，仅在含健康线索时显示提示框；第五步「自由复盘」统一随本期主题配色协调；复盘记录页隐藏背景静态建筑（保留山脊与光影）。
- 雕塑点云精修与界面继续收净：移除白石膏渲染风格，仅保留透明底高精度点云（升至 `40,000` 点、浅色深墨素描点 / 深色暖金点）与等高切片；统一拖转与静止渲染管线，拖转全程画质与点密度完全一致；移除自画像三处冗余说明注释；将 `05 自由复盘` 胶囊副标题由「现有」改为「万花筒」，且「底色 / AI 小传 / 便笺」仅在「全部」筛选下展示。
- 复盘记录改为五步。协作复盘用浅雾玻璃卡片，按「你的用法 → AI 的表现 → 社会互动」回看；点开卡片会进入可翻页的诊断窗。
- 自由复盘里 AI 写的那一页改称「AI 小传」，底部的模型核实小标题改为「AI 落款」。
- 协作复盘的五步胶囊不再带系统按钮的白边。浅色和深色下，卡片与封面都改用不透明的浅边，避免发白的描边。
- 第四步「自画像」改为以写生台为中心的无框布局：塑像居中，启封前四周显示淡化的维度占位并配紧凑火漆按钮，启封后前 6 张观察卡环绕两侧、其余卡落入下方网格；去掉本页重复的协作封面卡。
- 修复写生台「宣纸 / 夜色」点云呈不透明方块与平面噪点的问题，改为透明底法线光照与轮廓高光点云，并在白石膏模式补上轻量环境光遮蔽。
- 修复「等高切片」出现竖向毛绒圆柱体和斜向飞线的问题，改为真实三角面—水平面求交并对齐白石膏与点云两种投影，开启切片时自动微俯视角并支持换一尊后保持倾角。
- 协作复盘的卡片改成实色，底图线条不再透出来。
- 点开协作卡后，说明窗盖住整个画面并居中，不再停在页面下半截，底图也不会从窗里透出来。
- 第四步「自画像」改为直接展开的双层结构（移除信封启封与「重新封上」）：上方以塑像为中心环绕最多 8 枚暖色博物馆展签（从旁观视角呈现气质、偏好、口头禅、雷区、绝活、节气、软肋与彩蛋签，欢迎鲜明标签并点开看原话依据、另一张签与必要健康提醒），下方改为冷静客观的行为与心理分析档案（点击打开居中详情窗，支持翻页、证据核对、另一种专业解释与边界提示）。旧复盘自动将现有自我观察映射为展签，无需重跑。
- 写生台移除「宣纸」风格，仅保留「白石膏 / 夜色 / 等高切片」；「夜色」点云与两种材质的等高切片改为按三角面深度缓冲严格遮挡剔除，不再透出背面被挡住的点或线条。
- 上线第三步「AI 的信」：作为 AI 的自由发言（不套模板、不预设主题/结构/情绪/结论），以直白、坦诚、平等、不讨好的搭档身份基于本次完整复盘记录表达欣赏、质疑、反思或分歧；也可在写作前或重写时切换「仅公开记录」。支持自由组合段落与旁白、点击下划线查看原话旁注及宿主实测落款，已有复盘可一键补写或重写。
- 修复复盘详情窗剥离 `eventTitle` 后可能残留句首句号的问题，并统一深浅色下弹窗与页脚卡片的底色和对比度。
- 维度标签的说明在鼠标离开后会自己收起。感谢 Clever530 指出这个问题。

### English

- Updated the edition label to Mneme Pro in all nine READMEs.
- Added 4 zero-extra-token special cards with automatic odd-slot balancing in Step 02 (only when a section has an odd card count and real backing data): Unspoken rule / Replay (`H`), One-line contrast (`A`), and Open thread (`S`).
- Fixed `sanitizeGiftSvgClient` mistakenly rejecting standard `xmlns="http://www.w3.org/2000/svg"` (which hid every real AI-drawn gift SVG), added default line-art stroke styling for `.mel-lt-gift svg`, added missing 9-language `emptyI` copy, and clarified when domain `I` was skipped on a run.
- Baseline advanced to **Melete 2026.12.23 · Mneme Pro (`0.9.5` develop)**.
- Adaptive concurrency & single-domain resilience (zero extra tokens): added a lightweight concurrency gate (`1` for sequential/local hosts, up to `5` for parallel cloud calls, automatically stepping down `5 → 2 → 1` on `429` rate limits); moved Memory Space into Wave 1 alongside the four domains; when a single domain (such as `S`) fails after JSON retries, it is skipped while preserving all completed cards instead of discarding the whole run.
- Tailored editorial polish: Step 02 Collaboration cards now show the core judgment/conclusion up front (keeping `eventTitle` inside the dialog), with distinct prompts for `H` (vivid non-“XXer” collaborator traits), `A` (direct verdict & contrast), and `S` (external standards/tradeoffs); Step 04 upper placards read more like punchy fortune slips while the lower dossier commits to judgment → mechanism → concrete suggestion → boundary; Step 05 tightens deduplication and unifies the relaxed partner voice.
- Stacked the home error cause cleanly above the “Try again” button and fixed lock-icon spacing in the privacy footer note.
- Reworked Step 01 (Memory Space) feeding and voice: reads the real chronological event stream from the digest directly instead of re-summarizing analyzed H/A/S/I cards, picks a few genuinely memorable events first without quota padding, avoids repeating `summary` inside `beats`, makes `lead` optional without parallelized slogans, and removes `H1.2 →` dimension badges from thread cards.
- Upgraded Letter from AI to a human-paced two-stage flow: Stage 1 feeds concise summaries, curated anchors, and cross-time rhythm cues (no audit walls, optional closing question/P.S., zero mention of gifts or games); Stage 2 draws 3–4 bespoke minimalist SVG gifts strictly sanitized for light/dark themes (no preset icons, silent omit on failure).
- Coexisting right rail pairs cool-dashed Margin Notes with a quiet 2×2 AI Gifts shelf (hover/click reveals why and warms the matching sentence in the letter) with no extra eyebrows. Across the glass now pins one game per review via deterministic avalanche hash (75% Tic-tac-toe or Paper Plane; 25% AI-crafted micro-game inside a strict `allow-scripts` sandboxed `<iframe>`, Reset-only toolbar) and moves the initial Tic-tac-toe cursor outside the top-right corner.
- Added Step 01 (Memory Space): a per-issue almanac drawer archive with main threads and turning points, collapsible side drawers, margin scraps (allowing real states and spontaneous moments), and open ends. Supports local pin, hide, and one-line footnotes, plus automatic fallback skeletons and on-demand curation for older reviews.
- Aligned the waiting-screen stage pills into a symmetric `4 + 4` grid (`2 × 4` on narrow screens) with no orphaned pills.
- Upgraded the sticky right rail beside Letter from AI into a calm Desk Rail with outline and reading progress, numbered margin-note jump pills, and a quiet “Across the glass” ambient corner featuring a gentle simulated AI cursor (minimal ink doodles or optional silent tic-tac-toe, glides to point when you click a highlight, pauseable anytime).
- Eased visual density on Step 04’s lower analytical dossier with gentler borders, softer signal chips, and extra breathing room while keeping the museum placards untouched.
- Rebuilt both exports for the five-step arc: share decks are capped at **9 images total** for a 3×3 social grid (including Memory Space, AI Letter, and the centered Self-portrait anchor by default), and zero-script offline HTML now renders all five steps with an embedded inline PNG sculpture preview.
- Visual declutter and micro-visualizations: Memory Space now uses a minimal SVG density ridge, a 3-segment proportion bar, geometric beat markers, click-to-reveal quotes, a compact `⋯` action toggle, and a single borderless line for one open end; Collaboration adds an AI signal dot matrix, micro spectrum axes on card fronts, and a quiet collapsible coverage summary; Letter from AI switches to a monochrome eyebrow, a frameless margin rail with a vertical reading ruler, and a subtle scope link beside Rewrite; Self-portrait follows light/dark finish automatically with a single swap button, one-line placard eyebrows, bidirectional dossier clue bars, and boxed health notices only when health cues are present; Free Review harmonizes card tones to the active theme palette; Review Records hides static background buildings while keeping horizon scenery and lighting.
- High-precision point cloud and quieter UI: removed the Plaster finish completely, keeping transparent `40,000`-point stipple shading (charcoal ink on light, warm gold on dark) and Contour slices; unified dragging and idle rendering so density and appearance stay identical during rotation; removed three extra Self-portrait helper captions; updated Step 05’s subtitle from “Current” to “Kaleidoscope”; and scoped taste profile, AI sketch, and memo blocks to the “All” filter view.
- Review history now has five steps. Collaboration uses soft glass cards in the order Your approach, AI behavior, then Social interaction, and opens a diagnostic window you can page through.
- In Free Review, the AI’s own page is labeled “AI sketch,” and the model check is labeled “AI signature.”
- The five collaboration steps no longer show the system button’s white rim. Cards and the cover use a quiet opaque edge in both light and dark.
- Step 04 (Self-portrait) is now a frameless sketch-stand layout: the sculpture sits at the center, flanked by veiled dimension stubs and a compact wax-seal button while sealed, then by up to six orbiting observation cards once opened (with remaining cards laid out below). The redundant collaboration cover card is hidden on this step.
- Replaced the opaque rectangular flat-dot point cloud in Ink and Night modes with a transparent normal-shaded, rim-lit depth-buffered point cloud, and added lightweight ambient occlusion to Plaster mode.
- Fixed both Contour slice bugs (solid vertical cylinder artifact and diagonal stray spikes) by replacing vertex dashes with true plane–triangle intersection using the exact Z coordinate, matching orthographic vs. perspective projection across finishes, and keeping a gentle tilt angle when toggling contours or swapping sculptures.
- Collaboration cards are now solid, so the background drawing no longer shows through.
- Opening a collaboration card now covers the screen and centers the note. The background drawing no longer shows through the window.
- Step 04 (Self-portrait) now opens directly without a wax seal or “Seal again” action, splitting clearly into two layers: up to 8 warm museum-style observer placards flanking the sculpture (aura, taste, tell, hard no, craft, rhythm, soft spot, and playful footnote — bold labels welcome, click to reveal source quote, flip side, and clinician reminder when relevant), and a cool, objective behavioral & psychological analytical dossier below (opens a centered paged dialog with supporting basis, alternative interpretation, quotes, and boundaries). Existing reviews project their current notes into placards automatically.
- Removed the Ink (“Xuan paper”) finish from the sketch stand, keeping Plaster, Night, and Contours. Night point clouds and Contour slices across both finishes now perform strict triangle depth-buffer occlusion culling so hidden back-side points and lines never show through.
- Completed Step 03 (Letter from AI) as an unscripted, candid partner letter: draws on the full review by default with no preset topics, structure, mood, or conclusion (with a “Public only” toggle before drafting or rewriting). Supports flexible blocks, clickable margin notes tied to verified quotes, a host-stamped AI signature, and on-demand drafting or rewriting for older reviews.
- Fixed a stray leading period left behind when stripping `eventTitle` in card detail views, and aligned dark/light surface tokens inside portaled dossier dialogs and footer cards.
- The dimension note closes when the pointer leaves the label. Thanks to Clever530 for reporting this.

## 0.9.0 — 2026.12.21 · Prisma Max

### 中文

- 自由复盘在材料充足时，稳健模式通常生成 6–9 张卡，旗舰模式生成 8–12 张。瀑布流按实际卡高排列，展开、筛选或调整窗口时自动重排。
- 新增独立「自画像」席位（不占普通卡片配额）：每期随机抽取 2 个可选创作方向并降低近期重复权重；支持自绘纯静态小像 SVG（严格白名单校验，异常自动降级保留正文）与可选「留给以后的留言」（仅作当期作品保存，提供手动复制按钮，不会自动注入后续提示）。
- 自画像底部附实测「当期模型落款」：由宿主按实际返回或所选配置写入，区分共同参与者与仅负责复盘的执笔读者，并保留历史参与者标签；关闭「显示已验证来源」导出时自动隐藏模型、提供方、宿主与参与者信息。
- 新增独立「便笺」席位（可选 0–1 张，不占普通卡片配额）：夹在卡片末尾的纸条，聚焦一件不与普通短评重复的具体小事，页面内可展开「当时的瞬间」。
- 修复自画像落款居中错位、引用双引号重复与同款署名重复问题；同步更新各端默认版本标识与 README 版本说明。

### English

- With enough material, Free Review aims for 6–9 cards in Balanced mode and 8–12 in Flagship mode. Masonry uses measured card heights and reflows when you expand, filter, or resize.
- Added an independent Self-Portrait seat (separate from the ordinary card quota): draws 2 optional creative directions per review with reduced repeat weight for recent forms, supports an optional sanitized static SVG vignette (gracefully keeping prose if rejected), and an optional note for later (saved strictly as part of the issue with a manual Copy button, never auto-injected into future prompts).
- Added a verified model colophon at the foot of the Self-Portrait, stamped by the host from actual response or host-selected metadata, distinguishing collaborator vs reviewer-only roles and listing recorded participants. Turning off verified sources during export hides model, provider, host, and participant details.
- Added an independent Memo seat (optional 0–1 closing slip, separate from the card quota): focuses on a single concrete moment distinct from ordinary note cards, with an expandable moment quote in the interactive view.
- Fixed colophon text alignment, duplicate quotation marks on evidence chips, and duplicate signoff labels; synced release fallback labels and README edition headers.

## 0.8.0 — 2026.12.21 · Prisma Max

### 中文
- 新增 6 件万花筒官方器物：`promiseLedger`（对账簿）、`decisionMatrix`（权衡矩阵）、`evidenceIndex`（证据索引，中性显示出处数）、`circadianDial`（节律罗盘，仅用真实 24 小时统计）、`palimpsest`（重写本，自动计算版本差异）与 `marginNotes`（批注稿纸）。
- 修复深色与浅色模式下的可读性问题：离线 HTML 深色模式现正确切换编辑纸感器物底色；修复思维导图、流程图、光谱尺等在浅色模式下的硬编码深色底色与文字对比度。
- 所有器物卡片改为完全不透明表面，在文明背景下文字清晰可读；悬停时增加轻微跟随鼠标的光效（尊重系统减少动效偏好）。

### English
- Added 6 official kaleidoscope artifacts: `promiseLedger`, `decisionMatrix`, `evidenceIndex` (neutral source counts without punitive labels), `circadianDial` (single-ring real 24h counts only), `palimpsest` (automatic version diff), and `marginNotes`.
- Fixed light/dark mode contrast across existing artifacts: offline HTML dark mode now switches editorial card surfaces properly; removed hardcoded dark fills/text in mindmap, flow, and spectrum cards for crisp light-mode readability.
- Made all artifact cards fully opaque over civilization backgrounds and added a subtle mouse-following hover sheen (disabled when reduced motion is preferred).

## 0.7.1 — 2026.12.21 · Prisma Max

### 中文
- 首页「更多」默认折叠。展开后，可用两个胶囊按钮选择自由复盘模式，选择会自动保存。
- 切换四个主页面时，导航标签保持原位。复盘记录的日期选择和分享与导出位于同一顶栏，窄屏时移到下一行。

### English
- Home’s More section starts collapsed. Expand it to choose a free reflection mode using two pill buttons. Your choice is saved automatically.
- The four main tabs stay in place as you switch pages. The review date picker and Share & Export sit in the same navbar and move to the next row in narrow panels.

## 0.7.0 — 2026.12.21 · Prisma Max

### 中文
- **修复分享长图被拼接成少张超长图的问题**：点击「保存长图」时，现在按**每页分享页独立导出一张高清 PNG**（9 页就是 `-01.png` 到 `-09.png` 9 张），不再把多页纵向拼接成 2 张超长图导致清晰度被压缩；多页保存提示同步显示实际导出张数。
- **万花筒官方器物库新增 9 件新器物（独立纸本/墨本编辑气质）**：`ingredients`（协作配料表，定性主辅料 + 致敏原提示）、`cutout`（取舍切口 / 题外一孔）、`applause`（借来的掌声 / 词义对照，支持 SOLO 去附和与替它辩一句）、`credits`（片尾字幕）、`domino`（一句话的多米诺）、`volvelle`（同字异物私人词典）、`echo`（跨轮回响 / 认领联）、`erasurePoem`（删剩下的诗）、`weatherMap`（协作天气图，浅底气象传真图 + 站点互动 + `未见下文` 诚实虚尾）。全器物支持深浅双色、单朱红强调色、窄侧栏自适应与零 JS 离线 HTML 导出。
- **首页「更多」简化与创作模式档位**：点一次「更多」直接展开全部选项（移除嵌套的「高级」二级折叠），并新增「自由复盘创作模式」：默认**稳健**（鼓励约 25% 自创器物），可选**旗舰自由策展**（鼓励约 25–50% 自创器物，适合强模型）。
- **选材优先级、空轨诚实规则与 SVG 输出前体检**：自由复盘提示词优先挑选「反直觉 + 证据性强」的瞬间，记录未拍到后续时标注 `pending / 未见下文` 绝不脑补；新增 `validateCustomSvgQuality` 校验自创 SVG 画布、图形数量并将极端纯黑/纯白归一化为 `currentColor`，确保深浅模式都可读。

### English
- **Fixed share PNGs being stitched into fewer ultra-tall strips**: Saving share images now exports **one crisp PNG per visible share page** (e.g., 9 share pages export as `-01.png` through `-09.png`), preventing vertical stitching that caused compression and blurry text. The save toast now reports the exact exported image count.
- **9 new official Kaleidoscope artifacts with editorial light/dark styling**: Added `ingredients` (qualitative recipe label + allergen note), `cutout` (notch / punch-hole trade-offs), `applause` (SOLO echo muting + defence note), `credits` (end credits), `domino` (chain reaction tiles), `volvelle` (multi-sense personal lexicon), `echo` (cross-turn seam / claim slip), `erasurePoem` (found erasure poem), and `weatherMap` (meteorological fax chart with interactive station pins and honest `pending` dashed tails). All artifacts support Light/Dark paper-and-ink palettes, single restrained accent, narrow-sidebar responsiveness, and zero-JS offline HTML export.
- **Flattened Home "More" & creation mode toggle**: Clicking "More" once now reveals all options directly (no nested "Advanced" fold), including **Free reflection mode**: **Balanced** (default, encourages ~25% custom artifacts) or **Flagship curation** (encourages ~25–50% custom artifacts for stronger models).
- **Editorial priority, honest gaps & SVG quality check**: Prompts prioritize counterintuitive, strongly evidenced moments and mark unrecorded outcomes as `pending` instead of guessing. Added `validateCustomSvgQuality` to reject empty/tiny SVGs and normalize pure black/white fills to `currentColor` for safe Light/Dark contrast.

## 0.6.0 — 2026.12.20 · Prisma Max

> **破坏性变更 / Breaking Change**：由于本轮进行了结构瘦身、移除了早期旧格式兼容路径，对外期号由 `Prisma Pro` 升级为 **`Melete 2026.12.20 · Prisma Max`**。从本版起以 Prisma Pro 数据格式为起始基线，不再兼容早期旧版排版；历史文件不会被自动删除，列表也不会白屏，打开时会温和提示重新生成或手动删除。**如需保留早期复盘的完整排版，请先将其导出为离线详细 HTML 或长图。**

### 中文
- **版本升级说明（Pro → Max）**：本版在 Prisma Pro 精修基础上完成兼容包袱瘦身（移除早期 `!modern`、`self_letter` 等旧格式UI渲染分支，仅保留防白屏提示与删除入口），因此由 `Pro` 级升级为 **`Max` 级**（`Melete 2026.12.20 · Prisma Max`）。
- **长图分享三层分工与去重**：有 `shareMoment` 切片时，精简长图省去重复的 `eventTitle`，只保留「标题 → 发现/代价 → 原话现场」三层；提示词明确要求 `shareLine` 不再复述 `shareMoment` 原话，并去掉「用户回复 / 你回复」等冗余前缀。
- **原话标签口语化（九语同步）**：`当时拍板 / 当时交锋` 等改为直白人话：`当时你是这么说的`、`当时 AI 是这么做的`、`当时你是这么对外的`、`你当时这么写`、`当时原话`。
- **隐私提醒排版修复**：修复分享栏右侧「展开」按钮被长文案挤压成竖排折行的问题（补充 `white-space: nowrap; flex-shrink: 0`）。

### English
- **Edition upgrade (Pro → Max)**: Alongside the Prisma Pro polish, this release slims down legacy pre-Prisma UI rendering branches (`!modern`, `self_letter` display fallback) while keeping a safe non-crash notice and delete action. Because of this structural cleanup, the edition moves from `Pro` to **`Max`** (`Melete 2026.12.20 · Prisma Max`).
- **Breaking change**: Starting with Prisma Max, earlier legacy review layouts are no longer rendered. Existing files are never auto-deleted and never crash the list—opening one shows a gentle notice to regenerate or delete. **Export any older review to offline HTML or PNG before upgrading if you want to keep its legacy layout.**
- **Share card 3-layer separation**: When `shareMoment` is present, concise long-image cards omit the redundant `eventTitle` so each card shows **Title → Takeaway → Verbatim moment** without repeating the same quote; prompts instruct `shareLine` not to re-quote `shareMoment` and trim redundant "User replied" prefixes.
- **Plain-language moment tags (9 languages)**: Updated tags to direct everyday phrasing: "What you said", "What AI did", "What went out", "What you wrote", and "From the chat".
- **Privacy bar fix**: Prevented the Share panel's "Expand" button from wrapping vertically next to long privacy notices (`white-space: nowrap; flex-shrink: 0`).

## 0.5.1 — 2026.12.20 · Prisma Pro

### 中文
- 自我观察信封：有信件可打开时，标题下方新增「点击启封」提示与轻微火漆悬停反馈，移除报告顶栏冗余的「新世界 ↗」按钮。
- 常规复盘阅读节奏与四域口气：每域默认最多展示 4 张卡，其余收进底部「展开其余 N 条观察（完整档案）」；点击方向标签可跨档案筛选高亮，卡片徽章附极简图谱形状（两端 / 分布 / 出现）。取消单一「……者」标题模具，改为 4–16 字起伏节奏；H 域个别代价/盲区卡与 I 域拆封后可直白点破；A 域改用去术语查账视角并在展开详情后显示审查模型；右栏标签按域区分（A 域正面卡显示「也别急着夸」）。
- 自由复盘（万花筒）排版修复与去打卡感：修复 `box-sizing: border-box` 与 `height: 100%` 导致的每行上下重叠，12 列网格自动行配平消除右侧空洞，翻转牌改用 Grid 叠放避免长文裁切，筛选不再串卡；提示词改为随机抽选候选形态与 4–6 张控量，新增自动居中排布的 `flow` 关系流转图解卡并优化边标签留白。
- README 精简：九语 README 统一表述为支持九种语言，不再单独点名韩语。

### English
- Self-observation envelope: adds a subtle "Click to open" hint with gentle wax-seal hover feedback when a letter is ready, and removes the redundant top-bar "New World ↗" shortcut.
- Review pacing & domain voices: caps each domain view at 4 cards with a collapsible full archive below; direction pills filter across archived cards and badges show subtle lens-shape tags. Replaced the single noun-label title template with varied 4–16 CJK-char (or equivalent) pacing, allowed occasional candid notes on H cost/blind-spot cards and caring-blunt framing inside the sealed I domain, shifted domain A to plain-language evidence auditing (reviewer model shown inside expanded details), and localized per-domain side-rail headings (including "Hold the applause" on positive AI findings).
- Free reflection (Kaleidoscope) fixes & variety: fixed vertical row overlap (`box-sizing: border-box` + removed `height: 100%`), balanced 12-column rows to eliminate orphan holes, switched flip cards to Grid stacking so tall text never clips, stabilized state keys when filtering, narrowed prompt menus to a drawn subset targeting 4–6 cards, and added auto-laid-out `flow` diagrams with centered rows and edge-label pills.
- README cleanup: simplified language notes to simply state nine languages across all READMEs without singling out Korean.


## 0.5.0 — 2026.12.20 · Prisma Pro

### 中文
- 自由复盘升级为 **Prisma Pro 互动万花筒**：采用「直白搭档」口吻，置顶「品味、喜好和怎么拍板」底色主卡，每次复盘在画册分层 / 齐底 Bento / 真瀑布流中随机 3 选 1 落盘固定；支持思维导图、状态仪表、审美瞬间前后对照、3D 翻转反差牌、松紧光谱尺、关键落点点阵、分工天平、避雷清单、可展开时间轴、原话邮票、短评，以及白名单静态 SVG 定制图解卡（无脚本、无外链，异常自动退化）。
- 扉页瘦身并改为 10 种单重心非对仗结构（书名式、本人短原话、只留一问、单个意象等），详细总评收紧为 2–3 句并默认折叠在「查看详细总评 ↓」。
- 输入去肥留肉并采用单一版本：仅使用公共三域（H/A/S）事件与精选脱敏短原话，绝不包含「自我观察」；关闭「自我观察」导出时仍保留自由复盘并诚实提示可能含公开短原话。
- 「启用 AI 自由复盘」从首页高级折叠区移至**设置页**，旁附 `i` 隐私风险提示；离线详细 HTML 与分享 PNG 自动将互动卡渲染为静态展开态信息图（最多 4 张，按完整卡片排页）。旧报告 `blocks` 继续无损兼容。

### English
- Upgraded Free reflection into **Prisma Pro interactive kaleidoscope**: candid partner voice, pinned baseline card (taste, preferences, how you decide), blind-box 3-way layout persisted per review (Editorial / Bento / Masonry), plus interactive mindmap, state meters, before/after layout mock, 3D flip card, spectrum ruler, dot matrix, split bar, checklist pills, expandable timeline, quote stamp, notes, and sanitized static-SVG custom diagrams (no scripts, no external URLs, graceful fallback).
- Slimmed the review cover to 10 single-focus non-antithetical structures (book title, user quote, open question, single image, etc.), with the concise 2–3 sentence overview tucked inside a collapsible toggle.
- Switched to a single-version, quote-rich public input: uses only redacted events and curated short quotes from the three public domains (H/A/S), never Self-Observation. Public exports still keep Free reflection with a transparent reminder that short public quotes may appear.
- Moved **Enable AI free reflection** from Home → More → Advanced into **Settings** with an `i` privacy note; offline HTML and share PNGs render interactive cards as static expanded infographics (up to 4 full-card pages). Legacy `blocks` reviews remain fully compatible.

## 0.4.0 — 2026.12.20

### 中文
- 新增「自由复盘」页：放在「给自己的信」之后并与四个维度同级，支持滚动阅读与多种组合式安全排版（未知版式自动退化为基础正文且不执行代码），附有依据的可选固定展示模块与「由你选用的 AI 生成」标注。默认开启，可在首页「更多 → 高级」关闭；关闭、无内容或自由页生成失败时不留空页、不阻断常规报告，单次点击「开始复盘」一并完成。
- 更新分享明信片与离线 HTML 导出：封面主标题改为「我和 AI 的……」并随年度、月份、最近天数（兼容中文「最近 30 天」）、自定义或全量变化，副标题显示按生成时区固定的实际日期（缺时区的旧报告确定性按 UTC 解释，重导不漂移）；有封面时自由复盘从第 2 张起排完（最多 4 张，能放下用全篇，超出时优先采用模型准备的 `shareBlocks` 或按块级 `priority` 选取完整段落并保持阅读顺序，不硬截句、不丢尾页、不缩字号）再接常规报告；仅含标题或混入 `blocks` 的固定卡不算有效正文；详细 HTML 的 `methodIdeas.url` 以纯文本展示，保持静态安全且仅含一次 `melete-skill` GitHub 外链。
- 强化公开导出隐私边界：自由复盘阶段仅接收已校验且去原话的公开域（H/A/S）卡片分析并标记 `public-isolated`；关闭包含隐私设置导出公开 HTML/分享图时，不含 I 域、密信与私密引用，无公开来源标记的旧报告保守省略自由页。
- 许可证切换：自 `v0.4.0` 起，本插件作者自研代码许可证从 Apache-2.0 切换为 **MITNC-1.0**（自定义源码可用许可，`LicenseRef-MITNC-1.0`，取自 `the-shop/mitnc@c60939f`，见 `LICENSE`）；外部协作者（`Clever530`）既有中断与诊断相关贡献保留原 Apache-2.0 许可与署名（见 `LICENSE-APACHE-2.0` 与 `NOTICE`）；照见图谱保持 CC BY 4.0，第三方素材署名与此前按 Apache-2.0 发布的旧版原授权维持不变。

### English
- Added **Free reflection** as a scrollable sibling tab after Self-observation, generated in the same single review run with composable safe blocks (unsupported layouts fall back to plain prose without code execution), an optional grounded profile card, and "Generated by the AI you chose" attribution. On by default and toggleable in **More → Advanced**; leaves no blank page and never blocks the standard report when off, empty, or failed.
- Updated share postcards and offline HTML exports: localized "Me and AI…" cover headlines by range (including CJK day labels) with timezone-fixed creation dates (legacy reports without a timezone deterministically use UTC); Free reflection keeps full text when it fits within 4 pages, otherwise uses AI-prepared `shareBlocks` or selects whole blocks by `priority` in original reading order without mid-sentence truncation, dropped tails, or font shrinking; heading-only or card-in-`blocks` payloads are rejected; `methodIdeas.url` renders as plain text in offline HTML so only the single `melete-skill` GitHub link remains.
- Hardened public export privacy: the Free reflection stage now consumes only validated, quote-free public `H/A/S` card analyses (marked `public-isolated`, never raw shared digests or private intentions); public exports strip `self_letter` and private citations, and legacy reports without a trusted public-only source conservatively omit the Free reflection section.
- License switch: starting from `v0.4.0`, Melete author-owned code switched from Apache-2.0 to **MITNC-1.0** (custom source-available license, `LicenseRef-MITNC-1.0`, from `the-shop/mitnc@c60939f`, see `LICENSE`). Prior external contributions (`Clever530`) remain under Apache-2.0 (see `LICENSE-APACHE-2.0` and `NOTICE`), Lens remains CC BY 4.0, third-party attributions remain intact, and prior Apache-2.0 releases keep their original authorization.

## 0.3.8 — 2026.12.20

- 分享长图不再在双标题卡片中重复显示事件句，内页页码不再与右上角日月纹样重叠，超长复盘导出长图时自动分卷保存，避免画布超限空白或请求过大；详细离线 HTML 保留双标题与正文的分段空行，九种语言均完整显示各域标题。 选择英文后，设置中的更新日志只显示英文。
- Share long images no longer repeat the event title in dual-title cards, interior page numbers no longer overlap the sun/moon emblem, and extra-tall exports split safely into parts to avoid blank canvases or oversized uploads. Detailed offline HTML now preserves paragraph breaks in dual-title cards and localizes H/A/S domain headings across all 9 languages. Settings now shows English-only release notes when English is selected.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- 首页「开始复盘」与「更多」上下对齐、等宽，展开选项时按钮保持原位，窄侧栏中的时间和模型面板也能完整显示。 离线 HTML 报告在小屏幕上会折行显示长标题和标签，跳转到章节后导航不再遮住标题。
- On the home screen, Start review and More now stack at the same width. Expanding More keeps the start button in place, and date and model panels fit narrow sidebars. Offline HTML reports wrap long headings and tabs on small screens. Navigation no longer covers section headings after a jump.

## 0.3.6 — 2026.12.16 · 明辨 Plus

加班时看到 RonnyHe提到总结今年的AI使用，我瞬间慌了，需要加快我发布的速度。不能再继续打磨了。

> While working overtime, I saw RonnyHe mention summarizing this year's AI use. I panicked for a moment — I need to speed up my release. I cannot keep polishing it any longer.

- Review cards now carry two titles: `eventTitle` keeps the original event sentence, while `title` is a “[degree/quality] + [role/type]” judgment that may describe character, psychology, or a stable type, within the bounds of evidence. `body` is assembled by code as eventTitle, a blank line, then the analysis; both title and body are checked, a bad title pair gets one card-level repair, and the event title is never substituted for the judgment. Existing reviews are unchanged and still readable.
- Completed progress steps now show a green check, the active step shows a writing-pen cue. The setup area matches the range/model selectors; expanded More fills the right column when there is room and stretches to the same height. The cross-card previous/next pager is gone.
- A single verified quotation is now enough for an event-level card; frequency or trend claims still prefer multiple sources. Prompts ask to cover every direction with even one solid clue.
- DSH no longer repeats the host on AI-performance cards and reads a reply's model from its own message source, so the actual model (for example `codex/gpt-6-luna`) is shown instead of “model unconfirmed”. AGY gets the same identity display; Magpie keeps its multi-source summary.
- Method cards give How to try the visual priority, add a concrete example for judging the result, and drop time estimates. The library stays at 28 methods.
- Long-image sharing, Markdown, JSON, and detailed HTML use the same title pair and the same opening paragraph. A real review generated at 00:28 passed: all 10 cards had a separate eventTitle, 10/10 bodies began with it verbatim, and all titles were type judgments. Existing reviews were left alone.
- All four releases share the identity Melete 2026.12.16 · 明辨 Plus (plus/benefit: 益（Plus）); this repository is version 0.3.6. The publishing rule now requires complete Chinese and English CHANGELOG and Release Notes for every GitHub update, checked against GitHub before and after publication.

## 0.3.5 — 2026.12.16

- Review progress now shows a green check for finished domains and a writing-pen cue for the active one. The review setup uses the same 360px width as the selectors, expanded More fills the space beside it when one-column width allows, and the confusing cross-card pager is gone.
- One verified quotation is now enough for a single-event card, and prompts ask to cover every direction with even one solid clue. Model attribution reads the per-message source, so the evidence shows the actual model (for example codex/gpt-6-luna) while the redundant host line is removed.
- Method cards give How to try the visual priority, include an example for judging the result, and no longer show time estimates.

- The share panel now exports one long PNG, keeps evidence in the detailed HTML, and drops the contradictory privacy promise. Review cards show a short “View basis” link; Settings exposes share defaults. Your New World can follow a chosen review, save methods, and show model-suggested GitHub/community methods from that review.

## 0.3.4 — 2026.12.15

- Fix the "view original context" button on a card evidence so it opens the matching passage, and restore the missing citation-link and page-turner styling in the public plugin builds.

## 0.3.3 — 2026.12.15

- Review cards now open with a clear judgment instead of repeating the event; the concrete event becomes the first sentence of the body. A card expands in place to show why it happens, the evidence, and the full detail; the side drawer, footer citations/marks, and the crescent side accent are gone.
- The home page drops the Voices heading so the quotes start higher and fill the space; the Tools & environment appendix now sits just above the coverage details.
- Judgment labels and direction criteria now read in plain language ("What supports the judgment" / "Another explanation"); prompts ask for a neutral stance but an explicit conclusion when the evidence warrants it, and name AI the way the output language normally does.
- The waiting page now distinguishes scanning, reading, and preparing the local digest, refreshes reading counts every 0.4 seconds, and shows each domain and the summary as queued, writing, or done.
- The homepage voices board now shows AI and friend cards in a near-even mix. The extra subtitle and add-card form are gone, and the cards fill the available height on wide screens.
- Time and model capsules now line up at the same width, all eight civilization compasses are more ornate, and dragging the top title area moves the DSH window again.
- Show live reading progress while local records are read. The count comes from local code and adds no model calls.
- List models across all registered DSH providers (including your DeepSeek account and app-configured providers) in the debrief model menu, and fix an async bug when starting a review with a non-default model.

## 0.3.2 — 2026.12.12

- After interrupting a debrief, the panel reliably follows the next review you start.
- You can now interrupt a running debrief without saving a partial review and start again right away. When a debrief fails, safe diagnostic details (failing stage, HTTP status, or error code) appear under the friendly error message.
- On the home page, figures turn and flee as you follow them, then ease back when the pointer moves away.
- Thanks to @Clever530 for the original debrief cancellation and diagnostics implementation and tests.

## 0.3.1 — 2026.12.10

- Review references are checked against their source text before saving. The in-app changelog uses English if the selected translation is unavailable.
- Fix a DSH host crash (`NO_ADAPTER: no adapter registered for provider "undefined"`) when loading the panel by awaiting `llm.listModels(provider)` only with a valid provider and catching async rejections safely; harden folder reveal to open directories directly.
- Add complete Korean (`한국어`) support across the interface, sidebar entry (`복기`), review prompts, 16-method catalog, offline interactive HTML export, and all 62 Voices entries.
- Add 9-language built-in changelogs (`CHANGELOG.md` + `changelog/<lang>.md`) that automatically match your active plugin language and fall back to English.
- Smooth the Sun/Moon sky orbit into a continuous arc with horizon fade-in/out, eliminating noon/midnight jumps and 6:00/18:00 hard cuts.
- Speed up review generation with memory-only short evidence references (`[E01]` + short anchor verification, backward compatible), shared prefix ordering across the three public domains for provider Prefix Cache (keeping Self-observation strictly user-only), and local incremental session digest caching (cleared on Delete All).

## 0.3.0 — 2026.12.09 Kairos Pro

- Streamline the home screen with an interactive Time Capsule (horizontal year ruler with Jan–Feb YTD indicator) and a Model Capsule with cost-saving lightweight model guidance; remove the conflicting default-days setting, the "Just curious" chip, and the highlights/maxims toggle (now always on).
- Introduce the data-driven "Entering Time-Space" review transition with custom vector dials for all eight civilizations, driven by real session stats and writing progress.
- Unify sharing and export into a single panel: replace postcard HTML with "Export detailed interactive HTML", include sealed Self-observation by default (controlled by one shared checkbox with privacy/health toast notice), and fix cross-platform folder reveal on Windows (`explorer.exe /select,`), macOS, and Linux.
- Quiet the background (remove drifting quote banners and mouse-fleeing creatures while keeping full home architecture and clickable Sun/Moon lore) and align the default Random civilization theme across all platforms (75% random / 25% nearby region with explanation tooltip).
- Upgrade About to a three-layer display (release codename, package version, replaceable analysis framework metadata) and render the built-in Changelog directly from `CHANGELOG.md` (up to 10 recent releases with a GitHub link).

## 0.2.0

- Use the Debrief sidebar to review a calendar year or a custom range. In January and February, the suggested review covers the previous year with a separate year-to-date note.
- Read the four review domains in the shared panel. Export a local PNG deck or a standalone interactive HTML report.
- Explore related workflows and Skills in Your New World, and check for plugin updates from About.
