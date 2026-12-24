/* O resto do portfólio na landing: entrar ao rolar, ferramentas caindo, XP da trajetória,
   números que contam, celulares e o vídeo da história. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const t = (s) => (window.I18N ? I18N.t(s) : s);
  document.documentElement.classList.add('js');

  // entrar ao rolar
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .18 });
  $$('#resto .rv').forEach((el) => (reduce ? el.classList.add('is-in') : io.observe(el)));

  // ferramentas: caem do céu e depois se arrumam
  (() => {
    const pile = $('#pile'); if (!pile) return;
    pile.querySelectorAll('.pile__g').forEach((g) => {
      const sts = [...g.querySelectorAll('.st')];
      sts.forEach((st, k) => {
        st.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg'); st.style.setProperty('--r0', (Math.random() * 120 - 60).toFixed(0) + 'deg');
        st.style.setProperty('--d', (k * .05) + 's'); st.style.setProperty('--d2', (k * .03) + 's');
      });
      if (reduce) { g.classList.add('is-in', 'is-tidy'); return; }
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { g.classList.add('is-in'); setTimeout(() => g.classList.add('is-tidy'), 1000 + sts.length * 50); o.disconnect(); } }, { threshold: .1 }).observe(g);
    });
  })();

  // números que contam (formato do idioma da página)
  const fmt = () => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-US' : 'pt-BR');
  function count(el) {
    const to = +el.dataset.count;
    if (reduce) { el.textContent = fmt().format(to); return; }
    const t0 = performance.now(), dur = 1600;
    (function f(now) { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt().format(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  const ioC = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { setTimeout(() => count(e.target), 150); ioC.unobserve(e.target); } }), { threshold: .4 });
  $$('#resto [data-count]').forEach((el) => ioC.observe(el));
  addEventListener('idioma', () => $$('#resto [data-count]').forEach((el) => { if (/\d/.test(el.textContent) && el.textContent !== '0') el.textContent = fmt().format(+el.dataset.count); }));

  // celulares: vídeos (sem som) só tocam quando aparecem
  const ioV = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); } if (!reduce && !v.dataset.parado) v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: .25 });
  $$('#resto .phone video').forEach((v) => {
    ioV.observe(v);
    const b = v.parentNode.querySelector('.pausa'), marca = () => { v.parentNode.classList.toggle('parado', v.paused); b.setAttribute('aria-label', t(v.paused ? 'Tocar vídeo' : 'Pausar vídeo')); };
    b.addEventListener('click', () => { if (v.paused) { delete v.dataset.parado; v.play().catch(() => {}); } else { v.dataset.parado = 1; v.pause(); } });
    v.addEventListener('play', marca); v.addEventListener('pause', marca); marca();
  });

  // leque de cartas: abre quando aparece, anda sozinho até a pessoa mexer; aceita clique, arrasto, setas e teclado
  (() => {
    const sec = $('#design'); if (!sec) return;
    const leques = [...sec.querySelectorAll('.leque')], abas = [...sec.querySelectorAll('[data-leque]')], n = sec.querySelector('.passa__n b'), tot = sec.querySelector('.passa__n i');
    let at = leques[0], mexeu = reduce, visto = false, relogio = 0;
    const arruma = (l) => {
      const c = [...l.children], q = c.length, v = +(l.dataset.vez || 0);
      c.forEach((im, k) => { let d = (k - v + q) % q; if (d > q / 2) d -= q; const ad = Math.abs(d);
        im.style.setProperty('--d', d); im.style.setProperty('--ad', ad); im.style.setProperty('--z', 20 - ad); im.style.setProperty('--o', ad > 3 ? 0 : 1);
        im.classList.toggle('vez', !d); im.setAttribute('aria-hidden', d ? 'true' : 'false'); });
      if (l === at) { n.textContent = v + 1; tot.textContent = q; }
    };
    const vai = (k) => { const q = at.children.length; at.dataset.vez = (k % q + q) % q; arruma(at); }, anda = (p) => vai(+(at.dataset.vez || 0) + p);
    const para = () => { mexeu = true; clearInterval(relogio); };
    const abre = (l) => { l.classList.add('fechado'); l.offsetWidth; setTimeout(() => l.classList.remove('fechado'), reduce ? 0 : 160); };
    leques.forEach((l) => {
      arruma(l); if (!reduce) l.classList.add('fechado');
      let x0 = null, andou = false;
      l.addEventListener('pointerdown', (e) => { x0 = e.clientX; andou = false; para(); });
      l.addEventListener('pointermove', (e) => { if (x0 === null || Math.abs(e.clientX - x0) < 45) return; anda(e.clientX < x0 ? 1 : -1); x0 = e.pointerType === 'mouse' ? e.clientX : null; andou = true; });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => l.addEventListener(ev, () => { x0 = null; }));
      l.addEventListener('click', (e) => { if (andou || e.target.tagName !== 'IMG') return; const k = [...l.children].indexOf(e.target); k === +(l.dataset.vez || 0) ? anda(1) : vai(k); });
      l.addEventListener('keydown', (e) => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { e.preventDefault(); para(); anda(p); } });
    });
    sec.querySelectorAll('[data-anda]').forEach((b) => b.addEventListener('click', () => { para(); anda(+b.dataset.anda); }));
    abas.forEach((b) => b.addEventListener('click', () => { para(); at = $('#leque-' + b.dataset.leque); leques.forEach((l) => { l.hidden = l !== at; }); abas.forEach((x) => x.setAttribute('aria-pressed', x === b)); arruma(at); abre(at); }));
    new IntersectionObserver(([e]) => {
      clearInterval(relogio); if (!e.isIntersecting) return;
      if (!visto) { visto = true; leques.forEach((l) => [...l.children].forEach((im) => { im.loading = 'eager'; })); abre(at); }
      if (!mexeu) relogio = setInterval(() => anda(1), 2600);
    }, { threshold: .45 }).observe(sec.querySelector('.roda'));
  })();

  // vídeo da história: em inglês, a versão com legenda em inglês. Nunca toca sozinho.
  const hist = $('#histVid');
  function trocaHist() {
    if (!hist) return;
    const en = document.documentElement.lang === 'en', src = en ? hist.dataset.en : hist.dataset.pt;
    hist.poster = en ? hist.dataset.capaEn : hist.dataset.capaPt;
    if (hist.getAttribute('src') !== src) { const t0 = hist.currentTime, tocando = !hist.paused; hist.src = src; if (t0) hist.currentTime = t0; if (tocando) hist.play().catch(() => {}); }
  }
  addEventListener('idioma', trocaHist); trocaHist();
  // capa com botão próprio; os controles aparecem quando o vídeo começa
  const histPlay = $('.hist__play');
  if (hist && histPlay) {
    hist.controls = false; histPlay.hidden = false;
    histPlay.addEventListener('click', () => { hist.controls = true; hist.play().catch(() => {}); hist.focus(); });
    hist.addEventListener('play', () => { hist.controls = true; histPlay.hidden = true; });
  }
  // pausa o vídeo da história quando sai da tela
  if (hist) new IntersectionObserver(([e]) => { if (!e.isIntersecting) hist.pause(); }, { threshold: .1 }).observe(hist);
})();
