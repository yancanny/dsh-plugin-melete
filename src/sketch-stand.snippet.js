    const SKETCH_UI = {
      zh: { kicker: '写生台', swap: '换一尊', front: '正面', side: '侧面', back: '背面', reset: '复位', slices: '等高切片', source: '来源 · CC0', loading: '正在把塑像请上写生台…', missing: '这期的写生台还没有塑像可放。', plaster: '白石膏', paper: '宣纸', night: '夜色', credits: '致谢与许可', creditsLead: '这些塑像是公有领域扫描，来源标注不代表原作者或博物馆为本产品背书。', code: '代码与图谱', codeBody: '作者代码见仓库 LICENSE（MITNC-1.0）。照见图谱为 CC BY 4.0。' },
      en: { kicker: 'Sketch stand', swap: 'Another', front: 'Front', side: 'Side', back: 'Back', reset: 'Reset', slices: 'Contours', source: 'Source · CC0', loading: 'Bringing a sculpture onto the stand…', missing: 'No sculpture is available for this review.', plaster: 'Plaster', paper: 'Ink', night: 'Night', credits: 'Credits & licenses', creditsLead: 'These scans are in the public domain. Credit does not mean the museums endorse this product.', code: 'Code and lens', codeBody: 'Author code is under LICENSE (MITNC-1.0). The lens is CC BY 4.0.' },
      ja: { kicker: '写生台', swap: '別の像', front: '正面', side: '側面', back: '背面', reset: '戻す', slices: '等高線', source: '出典 · CC0', loading: '像を台に置いています…', missing: 'この回に置ける像がありません。', plaster: '石膏', paper: '紙', night: '夜', credits: '謝辞と許諾', creditsLead: 'これらの像はパブリックドメインです。出典表記は博物館の推奨を意味しません。', code: 'コードと図譜', codeBody: '作者のコードは LICENSE（MITNC-1.0）。図譜は CC BY 4.0。' },
      ko: { kicker: '스케치대', swap: '다른 상', front: '정면', side: '측면', back: '뒷면', reset: '처음', slices: '등고선', source: '출처 · CC0', loading: '상을 올리는 중…', missing: '이번 복기에 올릴 상이 없습니다.', plaster: '석고', paper: '먹', night: '밤', credits: '감사와 라이선스', creditsLead: '이 상들은 퍼블릭 도메인입니다. 출처 표기는 박물관의 보증이 아닙니다.', code: '코드와 도표', codeBody: '작성자 코드는 LICENSE(MITNC-1.0). 도표는 CC BY 4.0.' },
      es: { kicker: 'Taller', swap: 'Otra', front: 'Frente', side: 'Perfil', back: 'Espalda', reset: 'Inicio', slices: 'Curvas', source: 'Fuente · CC0', loading: 'Subiendo una escultura…', missing: 'No hay escultura para esta revisión.', plaster: 'Yeso', paper: 'Tinta', night: 'Noche', credits: 'Créditos y licencias', creditsLead: 'Estos escaneos son de dominio público. La atribución no implica respaldo del museo.', code: 'Código y mapa', codeBody: 'El código del autor está en LICENSE (MITNC-1.0). El mapa es CC BY 4.0.' },
      fr: { kicker: 'Atelier', swap: 'Une autre', front: 'Face', side: 'Profil', back: 'Dos', reset: 'Retour', slices: 'Courbes', source: 'Source · CC0', loading: 'La sculpture arrive…', missing: 'Aucune sculpture pour cette revue.', plaster: 'Plâtre', paper: 'Encre', night: 'Nuit', credits: 'Crédits et licences', creditsLead: 'Ces numérisations sont dans le domaine public. La mention ne vaut pas soutien du musée.', code: 'Code et carte', codeBody: 'Le code de l’auteur est sous LICENSE (MITNC-1.0). La carte est CC BY 4.0.' },
      de: { kicker: 'Zeichentisch', swap: 'Andere', front: 'Vorn', side: 'Seite', back: 'Hinten', reset: 'Anfang', slices: 'Höhenlinien', source: 'Quelle · CC0', loading: 'Die Figur wird aufgestellt…', missing: 'Für diese Nachlese gibt es keine Figur.', plaster: 'Gips', paper: 'Tusche', night: 'Nacht', credits: 'Danksagung und Lizenzen', creditsLead: 'Diese Scans sind gemeinfrei. Die Quellenangabe ist keine Empfehlung des Museums.', code: 'Code und Karte', codeBody: 'Autorencode steht unter LICENSE (MITNC-1.0). Die Karte ist CC BY 4.0.' },
      ru: { kicker: 'Станок', swap: 'Другая', front: 'Анфас', side: 'Профиль', back: 'Спина', reset: 'Сброс', slices: 'Контуры', source: 'Источник · CC0', loading: 'Ставим скульптуру…', missing: 'Для этого разбора нет скульптуры.', plaster: 'Гипс', paper: 'Тушь', night: 'Ночь', credits: 'Благодарности и лицензии', creditsLead: 'Эти сканы в общественном достоянии. Указание источника не означает поддержку музея.', code: 'Код и карта', codeBody: 'Код автора — LICENSE (MITNC-1.0). Карта — CC BY 4.0.' },
      pt: { kicker: 'Ateliê', swap: 'Outra', front: 'Frente', side: 'Perfil', back: 'Costas', reset: 'Início', slices: 'Curvas', source: 'Fonte · CC0', loading: 'Trazendo uma escultura…', missing: 'Não há escultura para esta revisão.', plaster: 'Gesso', paper: 'Tinta', night: 'Noite', credits: 'Créditos e licenças', creditsLead: 'Estes scans são de domínio público. O crédito não significa apoio do museu.', code: 'Código e mapa', codeBody: 'O código do autor está em LICENSE (MITNC-1.0). O mapa é CC BY 4.0.' },
    }
    function sketchCopy(lang) { return SKETCH_UI[lang2(lang)] || SKETCH_UI.en }

    function SketchStand({ review, lang, onStatue, onCredits }) {
      const ui = sketchCopy(lang)
      const canvasRef = useRef(null)
      const drag = useRef(null)
      const [catalog, setCatalog] = useState(null)
      const [mesh, setMesh] = useState(null)
      const [yaw, setYaw] = useState(0)
      const [pitch, setPitch] = useState(0.12)
      const [mode, setMode] = useState('')
      const [slices, setSlices] = useState(false)
      const [busy, setBusy] = useState(false)
      const [pickedMode, setPickedMode] = useState(false)
      const dark = typeof document !== 'undefined' && document.body?.hasAttribute('data-ds-dark-theme')
      const items = catalog?.items || []
      const seed = review?.meta?.id || review?.meta?.createdAt || 'melete'
      const stored = items.some(item => item.id === review?.statueId) ? review.statueId : ''
      const statueId = stored || (items.length ? items[hashSketch(seed) % items.length].id : '')
      const statue = items.find(item => item.id === statueId) || null
      const liveMode = pickedMode && mode ? mode : (dark ? 'night' : (hashSketch(seed + ':tone') % 2 ? 'paper' : 'plaster'))

      useEffect(() => {
        let stop = false
        api('/sculptures').then(data => { if (!stop) setCatalog(data) }).catch(() => { if (!stop) setCatalog({ items: [] }) })
        return () => { stop = true }
      }, [])
      useEffect(() => {
        if (!statue) return undefined
        let stop = false
        setMesh(null)
        fetch('/melete/asset/sculptures/' + statue.file).then(res => res.arrayBuffer()).then(async buf => {
          const raw = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
          if (!stop) setMesh(decodeSketchMesh(raw))
        }).catch(() => { if (!stop) setMesh(null) })
        return () => { stop = true }
      }, [statue?.id])
      useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas || !mesh || !statue) return
        const front = (statue.frontOffsetDegrees || 0) * Math.PI / 180
        paintSketch(canvas, mesh, { yaw: yaw + front + (statue.yaw0Degrees || 0) * Math.PI / 180, pitch, mode: liveMode, slices, quick: Boolean(drag.current) })
      }, [mesh, yaw, pitch, liveMode, slices, statue?.id])

      const turn = (face) => {
        const map = { front: 0, side: Math.PI / 2, back: Math.PI }
        setYaw(map[face] || 0)
        setPitch(0.12)
      }
      const swap = async () => {
        if (!items.length || busy) return
        const index = items.findIndex(item => item.id === statueId)
        const next = items[(index + 1) % items.length]
        setBusy(true)
        try {
          await api('/review/statue', { id: review?.meta?.id, statueId: next.id })
          onStatue?.(next.id)
        } catch {}
        setBusy(false)
      }
      if (!catalog) return h('section', { className: 'mel-sketch' }, h('p', { className: 'mel-cv-summary' }, ui.loading))
      if (!statue) return h('section', { className: 'mel-sketch' }, h('p', { className: 'mel-cv-summary' }, ui.missing))
      return h('section', { className: 'mel-sketch' },
        h('div', { className: 'mel-sketch-head' },
          h('div', null, h('div', { className: 'mel-cv-kicker' }, ui.kicker), h('h2', null, statue.name)),
          h('button', { type: 'button', className: 'mel-btn', onClick: onCredits }, ui.source)),
        h('p', { className: 'mel-cv-summary' }, statue.englishTitle + ' · ' + statue.museum),
        h('canvas', {
          ref: canvasRef, className: 'mel-sketch-canvas', width: 640, height: 460,
          onPointerDown: event => { drag.current = { x: event.clientX, y: event.clientY, yaw, pitch }; event.currentTarget.setPointerCapture?.(event.pointerId) },
          onPointerMove: event => {
            if (!drag.current) return
            setYaw(drag.current.yaw + (event.clientX - drag.current.x) * 0.01)
            setPitch(Math.max(-0.6, Math.min(0.8, drag.current.pitch + (event.clientY - drag.current.y) * 0.008)))
          },
          onPointerUp: () => { drag.current = null },
          onDoubleClick: () => turn('front'),
        }),
        h('div', { className: 'mel-sketch-tools' },
          [['plaster', ui.plaster], ['paper', ui.paper], ['night', ui.night]].map(([id, label]) => h('button', {
            key: id, type: 'button', className: 'mel-step-pill', 'aria-pressed': liveMode === id,
            onClick: () => { setPickedMode(true); setMode(id) },
          }, label)),
          h('button', { type: 'button', className: 'mel-step-pill', 'aria-pressed': slices, onClick: () => setSlices(value => !value) }, ui.slices),
          h('button', { type: 'button', className: 'mel-btn', onClick: () => turn('front') }, ui.front),
          h('button', { type: 'button', className: 'mel-btn', onClick: () => turn('side') }, ui.side),
          h('button', { type: 'button', className: 'mel-btn', onClick: () => turn('back') }, ui.back),
          h('button', { type: 'button', className: 'mel-btn', onClick: () => { setYaw(0); setPitch(0.12) } }, ui.reset),
          h('button', { type: 'button', className: 'mel-btn', disabled: busy, onClick: swap }, ui.swap)))
    }
