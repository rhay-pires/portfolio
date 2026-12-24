/* PT / EN do portfólio inteiro.
   Cada página carrega antes um dicionário (window.I18N_EN = { textos: {pt: en}, regras: [[/regex/, 'en']] })
   e depois este arquivo. O português é o que está na página; aqui só se troca o texto.
   O que o JavaScript da página cria depois (quiz, sacola, checkout, reunião) também é traduzido na hora.
   A escolha fica em localStorage 'idioma' (a mesma da landing), então vale para o site todo.
   Botão: usa #lang se a página tiver; senão cria uma pílula pequena num canto (data-pos="bl|br|tl|tr"). */
(() => {
  const D = window.I18N_EN || {};
  const textos = D.textos || {};
  const regras = (D.regras || []).map(([re, en]) => [new RegExp(re.source, re.flags.replace('g', '')), en]);
  const ATTRS = ['alt', 'title', 'placeholder', 'aria-label'];
  const PULA = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE']);
  const eu = document.currentScript;
  // data-pula=".a,.b": partes que outro script já traduz; data-sem-cabeca: não mexe em title/meta/lang
  const PULA_SEL = ['[data-i18n-pula]', (eu && eu.dataset.pula) || ''].filter(Boolean).join(',');
  const semCabeca = !!(eu && 'semCabeca' in eu.dataset);
  const KEY = 'idioma';
  let lang = localStorage.getItem(KEY) || (/^pt\b/i.test(navigator.language || 'pt') ? 'pt' : 'en');

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  function tr(s) {
    if (Object.prototype.hasOwnProperty.call(textos, s)) return textos[s];
    for (const [re, en] of regras) if (re.test(s)) return s.replace(re, en);
    return null;
  }

  // ---- texto ----
  const origTxt = new WeakMap();
  function texto(node) {
    const p = node.parentNode;
    if (!p || PULA.has(p.nodeName) || p.closest?.(PULA_SEL)) return;
    const pt = origTxt.has(node) ? origTxt.get(node) : node.data;
    const m = pt.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2]) return;
    const en = tr(norm(m[2]));
    if (en == null) return;
    origTxt.set(node, pt);
    const quer = lang === 'en' ? m[1] + en + m[3] : pt;
    if (node.data !== quer) node.data = quer;
  }
  // ---- atributos ----
  const origAttr = new WeakMap();
  function atributo(el, a) {
    if (el.closest?.(PULA_SEL)) return;
    let o = origAttr.get(el); if (!o) origAttr.set(el, (o = {}));
    if (!(a in o)) o[a] = el.getAttribute(a);
    const pt = o[a]; if (pt == null) return;
    const en = tr(norm(pt)); if (en == null) return;
    const quer = lang === 'en' ? en : pt;
    if (el.getAttribute(a) !== quer) el.setAttribute(a, quer);
  }
  function arvore(raiz) {
    if (raiz.nodeType === 3) return texto(raiz);
    if (raiz.nodeType !== 1 || PULA.has(raiz.nodeName)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) texto(n);
    const els = [raiz, ...raiz.querySelectorAll('[alt],[title],[placeholder],[aria-label]')];
    for (const el of els) for (const a of ATTRS) if (el.hasAttribute?.(a)) atributo(el, a);
  }

  // ---- título, descrição e lang ----
  const tituloPt = document.title, meta = document.querySelector('meta[name="description"]'), metaPt = meta && meta.content;
  function cabeca() {
    if (semCabeca) return;
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = lang === 'en' ? (tr(norm(tituloPt)) ?? tituloPt) : tituloPt;
    if (meta) meta.content = lang === 'en' ? (tr(norm(metaPt)) ?? metaPt) : metaPt;
  }

  // ---- o que a página muda depois ----
  const obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') { origTxt.delete(m.target); texto(m.target); }
      else if (m.type === 'attributes') { const o = origAttr.get(m.target); if (o) delete o[m.attributeName]; atributo(m.target, m.attributeName); }
      else m.addedNodes.forEach(arvore);
    }
    obs.takeRecords(); // descarta as mudanças que eu mesmo fiz
  });

  // ---- botão ----
  let btn = document.getElementById('lang');
  if (!btn) {
    const pos = (eu && eu.dataset.pos) || 'bl';
    const st = document.createElement('style');
    st.textContent = `.i18n-lang{position:fixed;z-index:9999;${pos[0] === 't' ? 'top' : 'bottom'}:16px;${pos[1] === 'l' ? 'left' : 'right'}:16px;
      display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:9px 13px;background:#141212;color:#fbf7f2;
      font:700 12px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.08em;cursor:pointer;box-shadow:0 6px 18px rgba(20,18,18,.18);transition:background .2s,color .2s}
      .i18n-lang span{opacity:.38;transition:opacity .2s}.i18n-lang span.on{opacity:1}.i18n-lang i{font-style:normal;opacity:.3}
      .i18n-lang:hover{background:#fff1a8;color:#141212}.i18n-lang:focus-visible{outline:2px solid #fff1a8;outline-offset:2px}
      @media print{.i18n-lang{display:none}}
      ${eu && eu.dataset.sobeCel ? `@media (max-width:760px){.i18n-lang{${pos[0] === 't' ? 'top' : 'bottom'}:${eu.dataset.sobeCel}}}` : ''}`;
    document.head.appendChild(st);
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'i18n-lang'; btn.dataset.i18nPula = '';
    btn.innerHTML = '<span data-l="pt">PT</span><i>/</i><span data-l="en">EN</span>';
    document.body.appendChild(btn);
  }
  btn.setAttribute('data-i18n-pula', '');

  function aplica() {
    arvore(document.body); cabeca();
    btn.querySelectorAll('span[data-l]').forEach((s) => s.classList.toggle('on', s.dataset.l === lang));
    btn.setAttribute('aria-label', lang === 'en' ? 'Ler em português' : 'Read in English');
    obs.takeRecords();
    dispatchEvent(new CustomEvent('idioma', { detail: lang }));
  }
  btn.addEventListener('click', () => { lang = lang === 'en' ? 'pt' : 'en'; localStorage.setItem(KEY, lang); aplica(); });

  // para os scripts das páginas: I18N.t('texto em pt') e I18N.lang
  window.I18N = { t: (s) => (lang === 'en' ? (tr(norm(s)) ?? s) : s), get lang() { return lang; },
    // conferência: textos visíveis que ficaram em português
    faltando() {
      const out = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const p = n.parentNode; if (PULA.has(p.nodeName) || p.closest(PULA_SEL)) continue;
        const s = norm(n.data); if (s.length > 1 && /[a-zà-ú]{2}/i.test(s) && !origTxt.has(n)) out.add(s);
      }
      document.querySelectorAll('[alt],[title],[placeholder],[aria-label]').forEach((el) => ATTRS.forEach((a) => {
        const v = el.getAttribute(a); if (v && /[a-zà-ú]{2}/i.test(v) && !(origAttr.get(el) && origAttr.get(el)[a] != null && tr(norm(origAttr.get(el)[a])) != null)) out.add('@' + a + ': ' + v);
      }));
      return [...out];
    } };

  aplica();
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
