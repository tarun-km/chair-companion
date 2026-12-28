// Chair Companion: screens and navigation. Logic lives in core/, words in strings.js, drawings in art.js.
(function () {
  const { I18n, Art, Sizing, Care, Board } = window;
  const KEY = 'chair-companion.v1';
  const TABS = [['home', 'home'], ['size', 'size'], ['care', 'care'], ['chairs', 'chair']];
  const STEPS = ['prep', 'hip', 'thighL', 'thighR', 'calfL', 'calfR', 'back', 'cushion'];
  const FIT = ['width', 'depth', 'feet', 'back', 'arms'];

  // ---------- Saved state (this device only) ----------
  const langGuess = () => {
    const wanted = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2));
    return wanted.find((l) => I18n.LANGS.some((x) => x.code === l)) || 'en';
  };
  const fresh = () => ({
    lang: langGuess(), text: 1, contrast: false,
    draft: { safe: {}, raw: {}, backType: null }, result: null, care: {},
    desk: { name: '', waiting: [], listed: [] },
  });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') state = { ...state, ...saved };
  } catch (e) { /* damaged or blocked storage: start fresh */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast(t('msg.noSave')); }
  }

  const t = (key, vars) => I18n.t(state.lang, key, vars);
  const $ = (id) => document.getElementById(id);
  const go = (hash) => { location.hash = hash; };

  // ---------- DOM helper. Text always goes in as text, never as HTML ----------
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    el.append(...kids.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
    return el;
  }
  // Only for our own drawings from art.js.
  function pic(markup, label) {
    const el = h('span', label ? { class: 'pic', role: 'img', 'aria-label': label } : { class: 'pic', 'aria-hidden': 'true' });
    el.innerHTML = markup;
    return el;
  }
  const icon = (name) => pic(Art.icon(name));
  const link = (hash, cls, ...kids) => h('a', { href: hash, class: cls }, ...kids);
  const button = (id, cls, onclick, ...kids) => h('button', { id, type: 'button', class: cls, onclick }, ...kids);
  const note = (kind, ...kids) => h('div', { class: `note ${kind}` }, icon('alert'), h('div', {}, ...kids));
  const draftNote = (key) => note('draft', h('p', {}, t(key)));

  let toastTimer;
  function toast(text) {
    $('toast').textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 6000);
  }

  // ---------- Read aloud ----------
  const canSpeak = 'speechSynthesis' in window;
  let speaking = 0;
  function stopSpeaking() {
    speaking += 1;
    if (canSpeak) speechSynthesis.cancel();
    const b = $('listen');
    if (b) { b.setAttribute('aria-pressed', 'false'); b.lastChild.textContent = t('act.listen'); }
  }
  function speakScreen() {
    if ($('listen').getAttribute('aria-pressed') === 'true') { stopSpeaking(); return; }
    const voices = canSpeak ? speechSynthesis.getVoices() : [];
    const mine = voices.find((v) => v.lang.slice(0, 2).toLowerCase() === state.lang);
    if (!canSpeak || (voices.length && !mine)) { toast(t('msg.noVoice')); return; }
    stopSpeaking();
    const run = speaking;
    const parts = [...$('main').querySelectorAll('h1,h2,p,li,legend,label,dt,dd,[data-say]')]
      .filter((el) => el.offsetParent && !el.closest('[data-quiet]') && !el.querySelector('h1,h2,p,li,legend,label,dt,dd'))
      .map((el) => el.textContent.trim()).filter(Boolean);
    if (!parts.length) return;
    $('listen').setAttribute('aria-pressed', 'true');
    $('listen').lastChild.textContent = t('act.stop');
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = I18n.LANGS.find((l) => l.code === state.lang).voice;
      if (mine) u.voice = mine;
      u.rate = 0.9;
      if (i === parts.length - 1) u.onend = () => { if (run === speaking) stopSpeaking(); };
      speechSynthesis.speak(u);
    });
  }

  // ---------- Sharing and files ----------
  async function share(text) {
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const box = h('textarea', { value: text });
      document.body.append(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    toast(t('msg.copied'));
  }
  function download(name, type, text) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = h('a', { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  // ---------- Shared pieces ----------
  const size = () => (state.result ? Sizing.chairSize(state.result.body) : null);
  const cm = (n) => t('unit.cm', { n });
  const range = (s) => t('unit.range', { a: s.depthMin, b: s.depthMax });
  const inches = (n) => t('unit.in', { n: Sizing.toInches(n) });
  const placeName = (p) => (I18n.STRINGS[`place.${p}`] ? t(`place.${p}`) : p);
  const title = (text, back) => h('div', { class: 'head' },
    back && link(back, 'back', h('span', { 'aria-hidden': 'true' }, '←'), ` ${t('act.back')}`),
    h('h1', { tabindex: '-1' }, text));

  function yesNo(name, question, value, onpick, extra) {
    const opt = (v) => h('label', { class: 'pill' },
      h('input', { type: 'radio', name, id: `${name}-${v}`, checked: value === v, onchange: () => onpick(v) }),
      h('span', {}, t(v ? 'act.yes' : 'act.no')));
    return h('fieldset', { class: 'card ask' }, h('legend', {}, question), h('div', { class: 'pills' }, opt(true), opt(false)), extra);
  }
  function numberField(id, label, value, oninput) {
    return h('div', { class: 'field' }, h('label', { for: id }, label),
      h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '6', value: value || '', oninput: (e) => oninput(e.target.value) }));
  }

  // ---------- Home ----------
  function home() {
    const s = size();
    const started = Object.keys(state.draft.raw).length > 0;
    const due = Care.dueTasks(state.care, Date.now()).length;
    const tile = (hash, ic, key, tone) => link(hash, `tile ${tone || ''}`, icon(ic), h('span', {}, t(key)));
    return [
      h('section', { class: 'hero' },
        h('div', { class: 'hero-text' },
          h('h1', { tabindex: '-1' }, t('home.title')),
          s ? h('dl', { class: 'stats' },
            h('div', {}, h('dt', {}, t('size.width')), h('dd', {}, cm(s.width))),
            h('div', {}, h('dt', {}, t('size.depth')), h('dd', {}, range(s))))
            : h('p', {}, t('home.none')),
          link(s ? '#size' : `#measure${started ? '/next' : ''}`, 'btn light', t(s ? 'home.view' : started ? 'home.resume' : 'home.start'))),
        pic(Art.chair())),
      h('div', { class: 'tiles' },
        link('#care', `tile wide ${due ? 'sun' : 'lime'}`, icon('care'), h('span', {}, due ? t('home.careDue', { n: due }) : t('home.careOk'))),
        tile('#fix', 'alert', 'home.fix'),
        tile('#fit', 'fit', 'home.fit'),
        tile('#chairs', 'chair', 'home.find'),
        tile('#offer', 'gift', 'home.offer')),
      h('p', { class: 'quiet' }, t('home.note')),
    ];
  }

  // ---------- Measuring ----------
  const parsed = (k, i) => Sizing.parseCm((state.draft.raw[k] || [])[i]);
  function stepResult(step) {
    if (step === 'prep') return { ok: true };
    if (step === 'cushion') {
      const v = parsed('cushion', 0);
      return Sizing.checkReadings('cushion', v, v);
    }
    if (step === 'back') {
      if (!state.draft.backType) return { ok: false, reason: 'back' };
      return Sizing.checkReadings(state.draft.backType, parsed('back', 0), parsed('back', 1));
    }
    return Sizing.checkReadings(step, parsed(step, 0), parsed(step, 1));
  }
  const firstOpenStep = () => { const i = STEPS.findIndex((s) => !stepResult(s).ok); return i < 0 ? STEPS.length - 1 : i; };

  function measure(arg) {
    const safe = Sizing.safety(state.draft.safe);
    if (arg === 'stop' && safe.level === 'stop') return stopScreen(safe);
    if (!arg || !safe.complete || safe.level === 'stop') return safetyScreen();
    const open = firstOpenStep();
    let i = arg === 'next' ? open : STEPS.indexOf(arg);
    if (i < 0) i = 0;
    return stepScreen(STEPS[Math.min(i, open)]);
  }

  function safetyScreen() {
    const { safe } = state.draft;
    const err = h('p', { class: 'error', role: 'alert' });
    return [
      title(t('safe.title'), '#home'),
      h('p', { class: 'lead' }, t('safe.intro')),
      ['sore', 'upright', 'numb', 'child'].map((k) => yesNo(k, t(`safe.${k}`), safe[k], (v) => { safe[k] = v; save(); })),
      err,
      button('safe-next', 'btn', () => {
        const r = Sizing.safety(safe);
        if (!r.complete) { err.textContent = t('safe.missing'); return; }
        if (r.level === 'stop') { state.result = null; save(); go('#measure/stop'); } else go('#measure/prep');
      }, t('act.next')),
    ];
  }

  function stopScreen(safe) {
    return [
      title(t('stop.title'), '#measure'),
      safe.stop.map((k) => note('stop', h('p', {}, t(`stop.${k}`)))),
      h('p', { class: 'lead' }, t('stop.where')),
      link('#measure', 'btn ghost', t('stop.change')),
    ];
  }

  function stepScreen(step) {
    const { draft } = state;
    const i = STEPS.indexOf(step);
    const kind = step.replace(/[LR]$/, '');
    const err = h('p', { class: 'error', role: 'alert' });
    const set = (n) => (v) => {
      const row = (draft.raw[step] || ['', '']).slice();
      row[n] = v;
      draft.raw[step] = row;
      err.textContent = '';
      document.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      save();
    };
    const values = draft.raw[step] || [];
    const pair = () => [
      h('p', { class: 'hint' }, t('m.why2')),
      h('div', { class: 'pair' }, numberField('r1', t('m.read1'), values[0], set(0)), numberField('r2', t('m.read2'), values[1], set(1))),
    ];

    let art = kind;
    let body;
    if (step === 'prep') {
      body = h('ul', { class: 'steps' }, [1, 2, 3, 4].map((n) => h('li', {}, t(`m.prep.${n}`))));
    } else if (step === 'back') {
      art = draft.backType || 'blade';
      const pick = (type) => h('label', { class: 'pill tall' },
        h('input', {
          type: 'radio', name: 'backType', id: `back-${type}`, checked: draft.backType === type,
          onchange: () => { if (draft.backType) delete draft.raw.back; draft.backType = type; save(); render(`back-${type}`); },
        }), h('span', {}, t(`m.back.${type}`)));
      body = [
        h('fieldset', { class: 'ask' }, h('legend', {}, t('m.back.ask')), h('div', { class: 'pills' }, pick('blade'), pick('ribs'))),
        draft.backType && [h('p', { class: 'lead' }, t(`m.back.${draft.backType}.how`)), pair()],
      ];
    } else if (step === 'cushion') {
      body = [h('p', { class: 'lead' }, t('m.cushion.how')), numberField('r1', t('m.read'), values[0], set(0))];
    } else {
      body = [h('p', { class: 'lead' }, t(`m.${kind}.how`)), pair()];
    }
    const artLabel = { hip: 'art.hip', thigh: 'art.thigh', calf: 'art.calf', blade: 'art.back', ribs: 'art.back' }[art];

    function next() {
      const r = stepResult(step);
      if (!r.ok) {
        const lim = Sizing.LIMITS[step === 'back' ? draft.backType : step] || [];
        err.textContent = t(`m.err.${r.reason}`, { a: lim[0], b: lim[1] });
        const first = $('r1');
        if (first) {
          ['r1', 'r2'].forEach((id) => $(id) && $(id).setAttribute('aria-invalid', 'true'));
          first.focus();
        }
        return;
      }
      if (i < STEPS.length - 1) { go(`#measure/${STEPS[i + 1]}`); return; }
      const bodySize = { backType: draft.backType };
      STEPS.slice(1).forEach((s) => { bodySize[s] = stepResult(s).value; });
      state.result = { body: bodySize, safe: { ...draft.safe } };
      save();
      go('#size');
    }

    return [
      title(t(`m.${step}`), i ? `#measure/${STEPS[i - 1]}` : '#measure'),
      h('div', { class: 'progress' }, h('p', {}, t('m.step', { n: i + 1, total: STEPS.length })),
        h('div', { class: 'bar', 'aria-hidden': 'true' }, STEPS.map((s, n) => h('i', { class: n <= i ? 'on' : '' })))),
      h('div', { class: 'split' },
        h('div', { class: 'stage' }, pic(Art.measure(art), artLabel && t(artLabel))),
        h('form', { class: 'panel', novalidate: true, onsubmit: (e) => { e.preventDefault(); next(); } }, body, err,
          h('button', { class: 'btn', type: 'submit', id: 'step-next' }, t('act.next')))),
    ];
  }

  function sizeText(s) {
    const foot = s.footL === s.footR ? cm(s.footL) : `${t('size.footL')} ${cm(s.footL)}, ${t('size.footR')} ${cm(s.footR)}`;
    return [t('size.title'), `${t('size.width')}: ${cm(s.width)} (${inches(s.width)})`, `${t('size.depth')}: ${range(s)}`,
      `${t('size.foot')}: ${foot}`, `${t('size.back')}: ${cm(s.back)}`, t('size.cushion', { n: s.cushion }), t('size.draft')].join('\n');
  }

  function sizeScreen() {
    const s = size();
    if (!s) return [title(t('size.title')), h('p', { class: 'lead' }, t('size.none')), link('#measure', 'btn', t('home.start')), link('#fit', 'btn ghost', t('home.fit'))];
    const { caution } = Sizing.safety(state.result.safe);
    const row = (key, big, small) => h('div', {}, h('dt', {}, t(key)), h('dd', {}, big, small && h('small', {}, small)));
    const same = s.footL === s.footR;
    return [
      title(t('size.title')),
      caution.map((k) => note('stop', h('p', {}, t(`caution.${k}`)))),
      h('dl', { class: 'results' },
        row('size.width', cm(s.width), inches(s.width)),
        row('size.depth', range(s), t('unit.in', { n: Sizing.toInches((s.depthMin + s.depthMax) / 2) })),
        row('size.foot', same ? cm(s.footL) : `${t('size.footL')} ${cm(s.footL)}`, same ? null : `${t('size.footR')} ${cm(s.footR)}`),
        row('size.back', cm(s.back))),
      h('p', { class: 'quiet' }, t('size.cushion', { n: s.cushion })),
      s.legsDiffer && note('warn', h('p', {}, t('size.legs'))),
      draftNote('size.draft'),
      h('div', { class: 'actions', 'data-quiet': true },
        link('#chairs', 'btn', t('size.find')),
        link('#fit', 'btn ghost', t('home.fit')),
        button('share', 'btn ghost', () => share(sizeText(s)), t('act.share')),
        button('print', 'btn ghost', () => window.print(), t('act.print')),
        button('again', 'btn ghost', () => { state.draft = fresh().draft; save(); go('#measure'); }, t('size.again'))),
    ];
  }

  // ---------- Fit check ----------
  let fitAnswers = {};
  function fit() {
    const left = FIT.filter((k) => typeof fitAnswers[k] !== 'boolean').length;
    const bad = FIT.filter((k) => fitAnswers[k] === false).length;
    return [
      title(t('fit.title'), '#home'),
      h('p', { class: 'lead' }, t('fit.intro')),
      FIT.map((k) => yesNo(`fit-${k}`, t(`fit.${k}`), fitAnswers[k], (v) => { fitAnswers[k] = v; render(`fit-${k}-${v}`); },
        fitAnswers[k] === false && h('p', { class: 'fixit' }, t(`fit.${k}.fix`)))),
      h('div', { role: 'status', class: `verdict ${left ? '' : bad ? 'bad' : 'good'}` },
        h('p', {}, left ? t('fit.left', { n: left }) : bad ? t('fit.bad', { n: bad }) : t('fit.good'))),
    ];
  }

  // ---------- Care ----------
  function when(task) {
    const s = Care.status(task, state.care[task.id], Date.now());
    if (s.state === 'never') return ['due', t('care.never')];
    if (s.state === 'due') return ['due', s.days ? t('care.late', { n: s.days }) : t('care.today')];
    return ['ok', t('care.in', { n: s.days })];
  }
  const freq = (task) => t(task.every === 7 ? 'care.week' : 'care.month');

  function care(id) {
    const task = Care.TASKS.find((x) => x.id === id);
    if (task) return careTask(task);
    return [
      title(t('care.title')),
      h('p', { class: 'lead' }, t('care.intro')),
      link('#fix', 'btn ghost', t('home.fix')),
      h('ul', { class: 'cards' }, Care.TASKS.map((x) => {
        const [tone, text] = when(x);
        return h('li', {}, link(`#care/${x.id}`, 'card row', icon(x.id),
          h('span', { class: 'grow' }, h('strong', {}, t(`care.${x.id}.name`)), h('small', {}, freq(x))),
          h('span', { class: `tag ${tone}` }, text)));
      })),
      h('section', { class: 'card' },
        button('remind', 'btn', () => download('chair-care.ics', 'text/calendar', Care.calendar(state.care, Date.now(), (k) => t(`care.${k}.name`))), t('care.remind')),
        h('p', { class: 'quiet' }, t('care.remind.how'))),
      draftNote('care.draft'),
    ];
  }

  let undo = null;
  function careTask(task) {
    const [tone, text] = when(task);
    const canUndo = undo && undo.id === task.id;
    return [
      title(t(`care.${task.id}.name`), '#care'),
      h('p', { class: 'meta' }, h('span', { class: `tag ${tone}` }, text), ` ${freq(task)}`),
      h('div', { class: 'split' },
        h('div', { class: 'stage small' }, icon(task.id)),
        h('div', { class: 'panel' },
          h('h2', {}, t('care.why')), h('p', {}, t(`care.${task.id}.why`)),
          h('h2', {}, t('care.how')), h('ol', { class: 'steps' }, [1, 2, 3].map((n) => h('li', {}, t(`care.${task.id}.${n}`)))),
          canUndo
            ? button('care-act', 'btn ghost', () => {
              if (undo.before) state.care[task.id] = undo.before; else delete state.care[task.id];
              undo = null;
              save();
              render('care-act');
            }, t('care.undo'))
            : button('care-act', 'btn', () => {
              undo = { id: task.id, before: state.care[task.id] };
              state.care[task.id] = Date.now();
              save();
              render('care-act');
              toast(t('care.saved', { n: task.every }));
            }, t('care.done')))),
      draftNote('care.draft'),
    ];
  }

  function fix(id) {
    const p = Care.PROBLEMS.find((x) => x.id === id);
    if (!p) {
      return [
        title(t('fix.title'), '#care'), h('p', { class: 'lead' }, t('fix.intro')),
        h('ul', { class: 'cards two' }, Care.PROBLEMS.map((x) => h('li', {}, link(`#fix/${x.id}`, 'card row', icon(x.id), h('strong', { class: 'grow' }, t(`fix.${x.id}`)))))),
      ];
    }
    return [
      title(t(`fix.${p.id}`), '#fix'),
      h('section', { class: `answer ${p.action}` }, icon(p.id), h('div', {}, h('h2', {}, t(`fix.act.${p.action}`)), h('p', {}, t(`fix.${p.id}.do`)))),
      p.task && link(`#care/${p.task}`, 'btn', t('fix.show')),
      draftNote('care.draft'),
    ];
  }

  // ---------- Used chairs ----------
  let shipped = [];
  const filter = { place: '', onlyFit: true };
  const allChairs = () => [...state.desk.listed, ...shipped];
  const tone = { fit: 'ok', ask: 'due', no: 'off', unknown: 'off' };
  const chairSizeText = (c) => `${cm(c.width)} × ${cm(c.depth)}`;

  function chairs(id) {
    const s = size();
    if (id) {
      const chair = allChairs().find((c) => c.id === id);
      return chair ? chairScreen(chair, s) : [title(t('ch.title'), '#chairs'), h('p', { class: 'lead' }, t('ch.gone'))];
    }
    const found = Board.browse(allChairs(), s, filter);
    const places = [...new Set(allChairs().map((c) => c.place))].sort();
    return [
      title(t('ch.title')),
      allChairs().some((c) => c.demo) && note('warn', h('p', {}, t('ch.demo'))),
      !s && h('section', { class: 'card callout' }, h('p', {}, t('ch.measure')), link('#measure', 'btn', t('home.start'))),
      h('div', { class: 'filters' },
        h('div', { class: 'field' }, h('label', { for: 'place' }, t('ch.place')),
          h('select', { id: 'place', onchange: (e) => { filter.place = e.target.value; render('place'); } },
            h('option', { value: '' }, t('ch.all')), places.map((p) => h('option', { value: p, selected: p === filter.place }, placeName(p))))),
        s && h('label', { class: 'switch' }, h('input', { type: 'checkbox', id: 'only', checked: filter.onlyFit, onchange: (e) => { filter.onlyFit = e.target.checked; render('only'); } }), h('span', {}, t('ch.only')))),
      h('p', { class: 'meta', role: 'status' }, t('ch.count', { n: found.length })),
      found.length ? h('ul', { class: 'cards two' }, found.map(({ chair, match }) => h('li', {}, link(`#chairs/${chair.id}`, 'card chair', icon('chair'),
        h('span', { class: 'grow' },
          h('strong', {}, chairSizeText(chair)),
          h('small', {}, placeName(chair.place), chair.demo && ` · ${t('ch.demoTag')}`),
          s && h('span', { class: `tag ${tone[match.verdict]}` }, t(`ch.${match.verdict}`)),
          match.reasons.length > 0 && h('small', {}, match.reasons.map((r) => t(`why.${r}`)).join(' · ')))))))
        : h('p', { class: 'lead' }, t('ch.empty')),
      h('div', { class: 'actions' }, link('#offer', 'btn ghost', t('ch.offer')), link('#desk', 'btn ghost', t('ch.desk'))),
    ];
  }

  const checkList = (c) => h('ul', { class: 'checks' }, Board.CHECKS.map((k) => h('li', { class: c.checks[k] ? 'yes' : 'fixme' },
    h('span', { class: 'mark', 'aria-hidden': 'true' }, c.checks[k] ? '✓' : '!'), h('span', {}, t(`check.${k}`), ': ', h('strong', {}, t(c.checks[k] ? 'ch.pass' : 'ch.repair'))))));

  function chairScreen(c, s) {
    const m = Sizing.matchChair(s, c);
    const cmp = (key, mine, theirs) => h('tr', {}, h('th', { scope: 'row' }, t(key)), s && h('td', {}, mine), h('td', {}, theirs));
    const foot = c.footMin !== null && c.footMax !== null ? t('unit.range', { a: c.footMin, b: c.footMax }) : t('why.noSize');
    return [
      title(`${chairSizeText(c)}, ${placeName(c.place)}`, '#chairs'),
      c.demo && note('warn', h('p', {}, t('ch.demo'))),
      s && h('div', { class: `verdict ${{ fit: 'good', ask: 'warn', no: 'bad' }[m.verdict] || ''}` }, h('h2', {}, t(`ch.${m.verdict}`)), m.reasons.map((r) => h('p', {}, t(`why.${r}`)))),
      h('section', { class: 'card' }, h('h2', {}, t(s ? 'ch.compare' : 'of.size')),
        h('table', {}, s && h('thead', {}, h('tr', {}, h('td', {}), h('th', { scope: 'col' }, t('ch.you')), h('th', { scope: 'col' }, t('ch.this')))),
          h('tbody', {},
            cmp('size.width', s && cm(s.width), cm(c.width)),
            cmp('size.depth', s && range(s), cm(c.depth)),
            cmp('size.foot', s && (s.footL === s.footR ? cm(s.footL) : `${cm(s.footL)} / ${cm(s.footR)}`), foot)))),
      h('section', { class: 'card' }, h('h2', {}, t('ch.checked')), checkList(c),
        h('p', {}, t(c.folds ? 'ch.folds' : 'ch.rigid')),
        h('p', {}, `${t('ch.partner')}: ${c.demo ? t('ch.demoPartner') : c.partner}`)),
      draftNote('size.draft'),
      button('request', 'btn', () => share([c.demo && `[${t('ch.demoTag')}]`, t('ch.request.msg', { id: c.id, place: placeName(c.place) }),
        s && `${t('ch.you')}: ${t('size.width')} ${cm(s.width)}, ${t('size.depth')} ${range(s)}`].filter(Boolean).join('\n')), t('ch.request')),
      h('p', { class: 'quiet' }, t('ch.request.how')),
    ];
  }

  // ---------- Give away a chair ----------
  const blankOffer = () => ({ raw: { width: '', depth: '' }, place: '', folds: false, checks: {}, message: null });
  let offer = blankOffer();
  function offerScreen() {
    if (offer.message) {
      return [
        title(t('of.ready'), '#chairs'),
        h('p', { class: 'lead' }, t('of.ready.how')),
        h('pre', { class: 'card code', 'data-quiet': true, tabindex: '0', id: 'offer-message' }, offer.message),
        button('share', 'btn', () => share(offer.message), t('act.share')),
        button('offer-new', 'btn ghost', () => { offer = blankOffer(); render(); }, t('ch.offer')),
      ];
    }
    const errors = h('div', { role: 'alert' });
    const tick = (id, label, on, set) => h('label', { class: 'switch' }, h('input', { type: 'checkbox', id, checked: on, onchange: (e) => set(e.target.checked) }), h('span', {}, label));
    return [
      title(t('ch.offer'), '#chairs'),
      h('p', { class: 'lead' }, t('of.intro')),
      h('form', { novalidate: true, oninput: () => errors.replaceChildren(), onsubmit: (e) => { e.preventDefault(); make(); } },
        h('fieldset', { class: 'card' }, h('legend', {}, t('of.size')),
          h('div', { class: 'pair' },
            numberField('of-width', t('of.width'), offer.raw.width, (v) => { offer.raw.width = v; }),
            numberField('of-depth', t('of.depth'), offer.raw.depth, (v) => { offer.raw.depth = v; })),
          h('div', { class: 'field' }, h('label', { for: 'of-place' }, t('of.place')),
            h('input', { id: 'of-place', type: 'text', maxlength: '60', value: offer.place, oninput: (e) => { offer.place = e.target.value; } })),
          tick('of-folds', t('of.folds'), offer.folds, (v) => { offer.folds = v; })),
        h('fieldset', { class: 'card' }, h('legend', {}, t('of.checks')),
          Board.CHECKS.map((k) => tick(`of-${k}`, t(`check.${k}`), offer.checks[k], (v) => { offer.checks[k] = v; }))),
        errors,
        h('button', { class: 'btn', type: 'submit', id: 'of-make' }, t('of.make'))),
    ];

    function make() {
      const id = [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('');
      const data = { id, width: Sizing.parseCm(offer.raw.width), depth: Sizing.parseCm(offer.raw.depth), place: offer.place, folds: offer.folds, checks: offer.checks };
      const bad = Board.problems(data);
      if (bad.length) {
        errors.replaceChildren(note('stop', h('p', {}, h('strong', {}, t('of.err'))),
          h('ul', {}, bad.map((k) => h('li', {}, Board.CHECKS.includes(k) ? t('of.err.repair', { what: t(`check.${k}`) }) : t(`of.err.${k}`))))));
        const field = $(`of-${bad[0]}`);
        if (field) field.focus();
        return;
      }
      offer.message = `${t('of.msg', { place: data.place.trim(), w: data.width, d: data.depth })}\n\n${Board.encode(data)}`;
      render();
    }
  }

  // ---------- Partner desk ----------
  function desk() {
    const { desk: d } = state;
    const err = h('p', { class: 'error', role: 'alert' });
    const paste = h('textarea', { id: 'paste', rows: '4' });
    const name = h('input', { id: 'pd-name', type: 'text', maxlength: '80', value: d.name, oninput: (e) => { d.name = e.target.value; save(); } });
    const drop = (list, c) => () => { d[list] = d[list].filter((x) => x.id !== c.id); save(); render(); };
    const item = (c, list) => h('li', { class: 'card' }, h('h3', {}, `${chairSizeText(c)}, ${placeName(c.place)}`), checkList(c),
      h('div', { class: 'actions' },
        list === 'waiting' && button(`ok-${c.id}`, 'btn', () => {
          if (!d.name.trim()) { toast(t('pd.needName')); name.focus(); return; }
          d.waiting = d.waiting.filter((x) => x.id !== c.id);
          d.listed.unshift(Board.clean({ ...c, partner: d.name }));
          save();
          render();
        }, t('pd.approve')),
        button(`rm-${c.id}`, 'btn ghost', drop(list, c), t('pd.remove'))));
    const listOf = (key) => (d[key].length ? h('ul', { class: 'cards' }, d[key].map((c) => item(c, key))) : h('p', { class: 'quiet' }, t('pd.none')));
    return [
      title(t('pd.title'), '#chairs'),
      h('p', { class: 'lead' }, t('pd.intro')),
      h('section', { class: 'card' },
        h('div', { class: 'field' }, h('label', { for: 'pd-name' }, t('pd.name')), name),
        h('div', { class: 'field' }, h('label', { for: 'paste' }, t('pd.paste')), paste), err,
        button('pd-add', 'btn', () => {
          const o = Board.decode(paste.value);
          if (!o) { err.textContent = t('pd.bad'); return; }
          if ([...d.waiting, ...allChairs()].some((c) => c.id === o.id)) { err.textContent = t('pd.dup'); return; }
          d.waiting.push(o);
          save();
          render('pd-add');
        }, t('pd.add'))),
      h('h2', {}, t('pd.waiting')), listOf('waiting'),
      h('h2', {}, t('pd.listed')), listOf('listed'),
      d.listed.length > 0 && button('export', 'btn', () => download('chairs.json', 'application/json', Board.exportBoard(allChairs().filter((c) => !c.demo))), t('pd.export')),
      h('p', { class: 'quiet' }, t('pd.export.how')),
    ];
  }

  // ---------- Settings ----------
  function settings() {
    const pick = (name, items, current, set) => h('div', { class: 'pills' }, items.map(([v, label, lang]) => h('label', { class: 'pill' },
      h('input', { type: 'radio', name, id: `${name}-${v}`, checked: v === current, onchange: () => { set(v); save(); render(`${name}-${v}`); } }), h('span', { lang }, label))));
    let armed = false;
    return [
      title(t('act.settings'), '#home'),
      h('fieldset', { class: 'card ask' }, h('legend', {}, t('set.lang')), pick('lang', I18n.LANGS.map((l) => [l.code, l.name, l.code]), state.lang, (v) => { state.lang = v; }),
        state.lang !== 'en' && h('p', { class: 'quiet' }, t('app.draft'))),
      h('fieldset', { class: 'card ask' }, h('legend', {}, t('set.text')), pick('text', [1, 2, 3].map((n) => [n, t(`set.text.${n}`)]), state.text, (v) => { state.text = v; })),
      h('label', { class: 'card switch' }, h('input', { type: 'checkbox', id: 'contrast', checked: state.contrast, onchange: (e) => { state.contrast = e.target.checked; save(); render('contrast'); } }), h('span', {}, t('set.contrast'))),
      h('section', { class: 'card' }, h('h2', {}, t('set.data')), h('p', {}, t('set.data.how')),
        button('delete', 'btn danger', (e) => {
          if (!armed) { armed = true; e.currentTarget.textContent = t('set.delete.sure'); return; }
          const { lang, text, contrast } = state;
          state = { ...fresh(), lang, text, contrast };
          fitAnswers = {};
          offer = blankOffer();
          undo = null;
          save();
          render('delete');
          toast(t('set.deleted'));
        }, t('set.delete'))),
      h('section', { class: 'card' }, h('h2', {}, t('set.about')), h('p', {}, t('set.about.text'))),
    ];
  }

  // ---------- Frame and routing ----------
  const ROUTES = { home, measure, size: sizeScreen, fit, care, fix, chairs, offer: offerScreen, desk, settings };
  const TAB_OF = { measure: 'size', fit: 'size', fix: 'care', offer: 'chairs', desk: 'chairs' };

  function render(focusId) {
    stopSpeaking();
    const [name, arg] = location.hash.slice(1).split('/');
    const route = Object.hasOwn(ROUTES, name) ? name : 'home';
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.text = state.text;
    document.documentElement.dataset.contrast = state.contrast ? 'strong' : 'normal';
    $('skip').textContent = t('app.skip');
    $('top').replaceChildren(
      link('#home', 'brand', icon('chair'), h('span', {}, t('app.name'))),
      h('div', { class: 'tools' },
        h('button', { id: 'listen', type: 'button', class: 'tool', 'aria-pressed': 'false', onclick: speakScreen }, icon('listen'), h('span', {}, t('act.listen'))),
        h('a', { id: 'settings-link', href: '#settings', class: 'tool', 'aria-current': route === 'settings' ? 'page' : null }, icon('settings'), h('span', {}, t('act.settings')))));
    $('nav').setAttribute('aria-label', t('nav.label'));
    const tab = TAB_OF[route] || route;
    $('nav').replaceChildren(...TABS.map(([id, ic]) => h('a', { href: `#${id}`, 'aria-current': tab === id ? 'page' : null }, icon(ic), h('span', {}, t(`nav.${id}`)))));
    document.body.dataset.screen = route; // measuring hides the tab bar, so nothing covers Next
    $('main').replaceChildren(...[ROUTES[route](arg)].flat(3).filter(Boolean));
    const h1 = $('main').querySelector('h1');
    document.title = route === 'home' ? t('app.name') : `${h1.textContent} · ${t('app.name')}`;
    const target = focusId && $(focusId);
    if (target) target.focus({ preventScroll: true });
    return h1;
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#main') return;
    $('toast').textContent = '';
    const h1 = render();
    window.scrollTo(0, 0);
    h1.focus({ preventScroll: true });
  });
  $('skip').addEventListener('click', (e) => { e.preventDefault(); $('main').focus(); });

  render();
  fetch('data/chairs.json').then((r) => r.json()).then((list) => {
    shipped = list.map(Board.clean);
    if (location.hash.startsWith('#chairs')) render();
  }).catch(() => { /* no list: the board shows its empty message */ });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
