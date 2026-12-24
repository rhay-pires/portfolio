/* O resto do portfólio na landing: entrar ao rolar, ferramentas caindo, XP da trajetória,
   janela de 2012 (discada, sorte do dia, fazendinha), números que contam, celulares e o vídeo da história. */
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
    const sts = [...pile.querySelectorAll('.st')];
    sts.forEach((st, k) => {
      st.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg'); st.style.setProperty('--r0', (Math.random() * 120 - 60).toFixed(0) + 'deg');
      st.style.setProperty('--d', (k * .09) + 's'); st.style.setProperty('--d2', (k * .05) + 's');
    });
    if (reduce) { pile.classList.add('is-in', 'is-tidy'); return; }
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { pile.classList.add('is-in'); setTimeout(() => pile.classList.add('is-tidy'), 1400 + sts.length * 90); o.disconnect(); } }, { threshold: .3 }).observe(pile);
  })();

  // trajetória: cada foto cai no lugar conforme a rolagem (no celular, uma em cima da outra); o fundo não muda
  (() => {
    const sec = $('#trajetoria'), mesa = $('#mesa'); if (!sec || !mesa) return;
    const fotos = [...mesa.querySelectorAll('.foto')], fim = mesa.querySelector('.traj__fim'), GIRO = [-3, 2, -1.5, 2.5, -2], lim = (v) => Math.min(1, Math.max(0, v));
    function pinta() {
      const r = sec.getBoundingClientRect(), vh = mesa.clientHeight, pilha = innerWidth <= 700, antes = pilha ? .12 : .35, q = lim((vh * antes - r.top) / (r.height - vh * (1.2 - antes))) * 6;
      const cai = (el, i, giro) => { const f = lim((q - i) / .8), e = 1 - (1 - f) ** 3; el.style.opacity = lim(f * (pilha ? 6 : 2)); el.style.transform = `translateY(${reduce ? 0 : (1 - e) * 70}px) rotate(${giro}deg)`; };
      fotos.forEach((el, i) => cai(el, i, GIRO[i])); if (fim) cai(fim, 5, 0);
    }
    addEventListener('scroll', pinta, { passive: true }); addEventListener('resize', pinta); pinta();
  })();

  // onde tudo começou: discada, sorte do dia, fazendinha e brilho no mouse
  (() => {
    const xp = $('#xp'), sec = $('#infancia'); if (!xp) return;
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { xp.classList.add('is-on'); setTimeout(() => xp.classList.add('is-done'), reduce ? 0 : 2700); o.disconnect(); } }, { threshold: .3 }).observe(xp);
    const SORTES = ['Hoje seu código vai funcionar de primeira. Aproveite, é raro.', 'Sua próxima série terá um final digno. Confie.', 'A vida é curta demais para usar uma fonte feia.', 'Hoje você encontrará o equilíbrio entre correr e ficar deitada assistindo filmes.', 'As estrelas dizem que seu vídeo vai renderizar sem travar.'];
    const sorte = $('#sorte'), sTxt = sorte.querySelector('span');
    let si = Math.floor(Math.random() * SORTES.length); sTxt.textContent = SORTES[si];
    sorte.addEventListener('click', () => { si = (si + 1) % SORTES.length; sTxt.textContent = SORTES[si]; });
    const grid = $('#farmGrid'), coinsEl = $('#coins'), xpEl = $('#fXp'), lvlEl = $('#fLvl'), tip = $('#farmTip');
    const CROPS = ['🍓', '🌽', '🍅', '🥕'];
    let coins = 0, xpPts = 0, lvl = 1;
    function pop(el, s) { const f = document.createElement('span'); f.className = 'float'; f.textContent = s; f.style.left = el.offsetLeft + 10 + 'px'; f.style.top = el.offsetTop + 'px'; el.parentElement.appendChild(f); setTimeout(() => f.remove(), 1000); }
    const pronto = (b, c) => { b.dataset.st = 'ready'; b.textContent = c; b.classList.add('ready'); b.setAttribute('aria-label', 'pronto para colher'); };
    function plant(b) {
      const crop = CROPS[Math.floor(Math.random() * CROPS.length)];
      b.dataset.st = 'seed'; b.textContent = '🌱'; b.setAttribute('aria-label', 'plantinha crescendo');
      setTimeout(() => { if (b.dataset.st === 'seed') { b.dataset.st = 'grow'; b.textContent = '🌿'; } }, 1800);
      setTimeout(() => { if (b.dataset.st === 'grow') pronto(b, crop); }, 3800);
    }
    function harvest(b) {
      b.dataset.st = 'empty'; b.textContent = ''; b.classList.remove('ready'); b.setAttribute('aria-label', 'terra vazia: clique para plantar');
      coins += 10; xpPts += 34; coinsEl.textContent = coins; pop(b, '+10 💰');
      if (xpPts >= 100) { xpPts -= 100; lvl++; lvlEl.textContent = lvl; tip.textContent = `Subiu para o nível ${lvl}! 🎉 Continue plantando.`; }
      xpEl.style.width = xpPts + '%';
    }
    for (let k = 0; k < 8; k++) {
      const b = document.createElement('button'); b.className = 'plot'; b.type = 'button'; b.dataset.st = 'empty'; b.setAttribute('aria-label', 'terra vazia: clique para plantar');
      b.addEventListener('click', () => { const st = b.dataset.st; if (st === 'empty') plant(b); else if (st === 'ready') harvest(b); else pop(b, t('crescendo…')); });
      grid.appendChild(b);
      if (k % 3 === 0) pronto(b, CROPS[k % 4]);
      else if (k % 3 === 1) { b.dataset.st = 'grow'; b.textContent = '🌿'; setTimeout(() => { if (b.dataset.st === 'grow') pronto(b, CROPS[(k + 1) % 4]); }, 6000 + k * 700); }
    }
    if (reduce) return;
    let last = 0;
    sec.addEventListener('pointermove', (e) => {
      const now = performance.now(); if (now - last < 45) return; last = now;
      const sp = document.createElement('span'); sp.className = 'spark'; sp.textContent = ['✦', '✧', '★', '♥'][Math.floor(Math.random() * 4)];
      sp.style.left = e.clientX + 'px'; sp.style.top = e.clientY + 'px'; sp.style.color = ['#f0239a', '#2437f5', '#fc88bd', '#fdd452'][Math.floor(Math.random() * 4)];
      document.body.appendChild(sp); setTimeout(() => sp.remove(), 800);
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
