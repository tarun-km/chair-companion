// Chair Companion: first slice. Plain DOM, no framework, works offline (see sw.js).
(function () {
  const T = window.I18n;
  const S = window.Sizing;
  const KEY_LANG = 'cc.lang';
  const KEY_MEASURE = 'cc.measure';   // on-device only, never sent anywhere
  const KEY_MAINT = 'cc.maintenance'; // last-done dates, on-device only

  const TASKS = [
    { id: 'tyres', every: 7 },
    { id: 'quick', every: 7 },
    { id: 'bearings', every: 30 },
    { id: 'brakes', every: 7 },
    { id: 'bolts', every: 30 },
    { id: 'clean', every: 7 },
  ];

  let lang = localStorage.getItem(KEY_LANG) || ((navigator.language || '').startsWith('hi') ? 'hi' : 'en');

  const $ = (id) => document.getElementById(id);
  const t = (key) => T.t(lang, key);

  function store(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function load(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }

  // Build DOM safely: text is always set with textContent, never innerHTML.
  function el(tag, props, children) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null) node.setAttribute(k, v);
    });
    (children || []).forEach((c) => {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function applyChrome() {
    document.documentElement.lang = lang;
    $('brand').textContent = t('appName');
    $('langLabel').textContent = t('langLabel');
    $('navMeasure').textContent = t('navMeasure');
    $('navMaintain').textContent = t('navMaintain');
    $('navChairs').textContent = t('navChairs');
    $('speakBtn').textContent = t('readAloud');
    $('stopBtn').textContent = t('stopReading');
    $('langSelect').value = lang;
  }

  // ---- Voice (Web Speech API; falls back silently if the phone lacks it) ----
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    speechSynthesis.speak(u);
  }
  function viewText() {
    const v = $('view');
    return v ? v.innerText : '';
  }

  // ---- Home ----
  function renderHome() {
    return el('section', {}, [
      el('p', { class: 'tagline' }, [t('tagline')]),
      el('a', { class: 'big', href: '#measure' }, [t('homeMeasure')]),
      el('a', { class: 'big', href: '#maintain' }, [t('homeMaintain')]),
      el('a', { class: 'big', href: '#chairs' }, [t('homeChairs')]),
    ]);
  }

  // ---- Measure ----
  function renderMeasure() {
    const saved = load(KEY_MEASURE, null);
    const section = el('section', {}, [el('h1', {}, [t('measureTitle')]), el('p', {}, [t('measureIntro')])]);
    const hip = [el('input', { type: 'number', step: '0.1', min: '0', id: 'hip1', 'aria-label': t('hipLabel') + ' ' + t('reading') + ' 1' }),
                 el('input', { type: 'number', step: '0.1', min: '0', id: 'hip2', 'aria-label': t('hipLabel') + ' ' + t('reading') + ' 2' })];
    const thigh = [el('input', { type: 'number', step: '0.1', min: '0', id: 'th1', 'aria-label': t('thighLabel') + ' ' + t('reading') + ' 1' }),
                   el('input', { type: 'number', step: '0.1', min: '0', id: 'th2', 'aria-label': t('thighLabel') + ' ' + t('reading') + ' 2' })];
    const form = el('form', { id: 'measureForm' }, [
      el('fieldset', {}, [
        el('legend', {}, [t('hipLabel')]),
        el('label', {}, [t('reading') + ' 1 (' + t('cm') + ')', hip[0]]),
        el('label', {}, [t('reading') + ' 2 (' + t('cm') + ')', hip[1]]),
      ]),
      el('fieldset', {}, [
        el('legend', {}, [t('thighLabel')]),
        el('label', {}, [t('reading') + ' 1 (' + t('cm') + ')', thigh[0]]),
        el('label', {}, [t('reading') + ' 2 (' + t('cm') + ')', thigh[1]]),
      ]),
      el('button', { type: 'submit', class: 'big' }, [t('measureCalc')]),
      el('p', { id: 'formMsg', role: 'alert', class: 'msg' }),
    ]);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const read = (id) => { const v = $(id).value; return v === '' ? NaN : Number(v); };
      const rec = S.recommend({
        hipReadings: [read('hip1'), read('hip2')],
        thighReadings: [read('th1'), read('th2')],
      });
      if (!rec.ok) {
        const msgs = rec.problems.map((p) => {
          const key = { missing: 'errMissing', range: 'errRange', repeat: 'errRepeat' }[p.reason];
          return t(key);
        });
        $('formMsg').textContent = [...new Set(msgs)].join(' ');
        return;
      }
      const saveRec = { ...rec, savedAt: new Date().toISOString() };
      store(KEY_MEASURE, saveRec);
      render();
    });
    section.appendChild(form);
    if (saved && saved.ok) section.appendChild(renderResult(saved));
    return section;
  }

  function renderResult(rec) {
    return el('div', { class: 'result', role: 'status' }, [
      el('h2', {}, [t('resultTitle')]),
      el('p', { class: 'big-num' }, [t('seatWidth') + ': ' + rec.seatWidth.minCm + '–' + rec.seatWidth.maxCm + ' ' + t('cm')]),
      el('p', { class: 'big-num' }, [t('seatDepth') + ': ' + rec.seatDepth.minCm + '–' + rec.seatDepth.maxCm + ' ' + t('cm')]),
      el('p', {}, [t('saveOnDevice')]),
      el('p', {}, [t('resultNote')]),
      el('div', { class: 'warn' }, [el('strong', {}, [t('seePro')]), el('p', {}, [t('seeProList')])]),
      el('button', { type: 'button', onclick: () => { localStorage.removeItem(KEY_MEASURE); render(); } }, [t('measureAgainBtn')]),
    ]);
  }

  // ---- Maintenance ----
  function renderMaintain() {
    const last = load(KEY_MAINT, {});
    const now = Date.now();
    const list = el('ul', { class: 'tasks' });
    TASKS.forEach((task) => {
      const ts = last[task.id];
      let status;
      if (!ts) status = t('never');
      else {
        const daysSince = (now - ts) / 86400000;
        const left = Math.ceil(task.every - daysSince);
        status = left <= 0 ? t('dueNow') : t('dueIn') + ' ' + left + ' ' + t('days');
      }
      list.appendChild(el('li', { class: 'task' }, [
        el('h2', {}, [t('task_' + task.id)]),
        el('p', {}, [t('task_' + task.id + '_do')]),
        el('p', { class: 'meta' }, [t('every') + ' ' + task.every + ' ' + t('days') + ' · ' + status]),
        el('button', { type: 'button', onclick: () => {
          const cur = load(KEY_MAINT, {});
          cur[task.id] = Date.now();
          store(KEY_MAINT, cur);
          render();
        } }, [t('done')]),
      ]));
    });
    return el('section', {}, [
      el('h1', {}, [t('maintainTitle')]),
      el('p', {}, [t('maintainIntro')]),
      list,
    ]);
  }

  // ---- Used chairs ----
  // Listings are read from data/chairs.json, which NGO partners edit. Nothing is invented here.
  let chairsCache = null;
  function renderChairs() {
    const section = el('section', {}, [el('h1', {}, [t('chairsTitle')]), el('p', {}, [t('chairsIntro')])]);
    const holder = el('div', {}, [el('p', {}, ['…'])]);
    section.appendChild(holder);
    const rec = load(KEY_MEASURE, null);
    const fill = (chairs) => {
      holder.textContent = '';
      if (!chairs.length) { holder.appendChild(el('p', {}, [t('chairsEmpty')])); return; }
      if (!rec || !rec.ok) holder.appendChild(el('p', { class: 'warn' }, [t('chairsNeedSize')]));
      let onlyFits = !!(rec && rec.ok);
      const body = el('div', {});
      const toggle = el('button', { type: 'button' }, [onlyFits ? t('showAll') : t('showFits')]);
      const draw = () => {
        body.textContent = '';
        chairs.forEach((c) => {
          const verdict = rec && rec.ok ? S.fitsChair(rec, c) : null;
          if (onlyFits && verdict && !verdict.fits) return;
          const REASON_KEY = { 'too-narrow': 'tooNarrow', 'too-wide': 'tooWide', 'too-short': 'tooShort', 'too-deep': 'tooDeep', 'width-unknown': 'unknownSize', 'depth-unknown': 'unknownSize', 'no-measurement': 'chairsNeedSize' };
          const reasons = verdict && !verdict.fits ? verdict.reasons.map((r) => t(REASON_KEY[r] || 'unknownSize')).join(', ') : '';
          body.appendChild(el('article', { class: 'chair' }, [
            el('h2', {}, [c.title || '—']),
            el('p', {}, [t('widthLabel') + ': ' + (c.seatWidthCm ?? '—') + ' ' + t('cm') + ' · ' + t('depthLabel') + ': ' + (c.seatDepthCm ?? '—') + ' ' + t('cm')]),
            el('p', {}, [t('condition') + ': ' + (c.condition || '—')]),
            el('p', {}, [t('contact') + ': ' + (c.contact || '—')]),
            verdict ? el('p', { class: verdict.fits ? 'ok' : 'bad' }, [verdict.fits ? t('fitsYou') : t('notFit') + (reasons ? ' (' + reasons + ')' : '')]) : null,
          ]));
        });
      };
      toggle.addEventListener('click', () => {
        onlyFits = !onlyFits;
        toggle.textContent = onlyFits ? t('showAll') : t('showFits');
        draw();
      });
      if (rec && rec.ok) holder.appendChild(toggle);
      holder.appendChild(body);
      draw();
    };
    if (chairsCache) fill(chairsCache);
    else fetch('data/chairs.json').then((r) => r.json()).then((j) => { chairsCache = j; fill(j); })
      .catch(() => { holder.textContent = t('chairsEmpty'); });
    return section;
  }

  // ---- Router ----
  const routes = { home: renderHome, measure: renderMeasure, maintain: renderMaintain, chairs: renderChairs };

  function render() {
    applyChrome();
    const name = (location.hash || '#home').slice(1);
    const view = routes[name] || renderHome;
    const v = $('view');
    v.textContent = '';
    v.appendChild(view());
    v.focus();
  }

  $('langSelect').addEventListener('change', (e) => {
    lang = e.target.value;
    localStorage.setItem(KEY_LANG, lang);
    render();
  });
  $('speakBtn').addEventListener('click', () => speak(viewText()));
  $('stopBtn').addEventListener('click', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });
  window.addEventListener('hashchange', render);

  render();
})();
