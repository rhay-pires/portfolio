/* Joguinho do "Como tudo começou". 1 unidade (u) = 1% da altura da tela. A rolagem anda pelas 5 fases, voa de balão e entra no castelo. */
(() => {
  const sec = document.querySelector('.jogo'); if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s) => sec.querySelector(s), t = (s) => (window.I18N ? I18N.t(s) : s), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (v) => v * v * (3 - 2 * v);
  const P = 'img/jogo/', LC = 177.6, L = 165, W = 4 * L + LC, CHAO = 14.6, RITMO = .95;
  const INI = 14, SOBE = 3 * L + 140, POUSO = 4 * L + 41, PORTAO = 4 * L + 139.8, VOO = 100, ENTRA = 95;
  const FIMV = SOBE + VOO, FIMA = FIMV + PORTAO - POUSO, TOTAL = FIMA + ENTRA;
  const NOMES = ['Criança', 'Ensino médio', 'Letras', 'TI', 'Hoje'];
  // o que ela pula: [fase, x, largura, altura, peça]
  const COISAS = [[0, 98, 11, 11.2, 'bloco'], [0, 109.5, 14, 14, 'pecas'], [1, 78, 12.5, 13, 'mochila'], [1, 108, 14, 11, 'cadernos'], [2, 72, 14.5, 12, 'livros'], [2, 107, 12, 11.5, 'concha'], [3, 66, 12, 10.6, 'tecla'], [3, 79, 14, 14, 'teclas']].map((c) => [c[0] * L + c[1], ...c.slice(2), c[0]]);
  // o que se mexe no cenário: [fase, peça, x%, topo%, altura%]
  const MEXE = [[0, 'pipa', 46.86, 1.7, 17.43], [1, 'claquete', 53.68, 12.11, 9.03], [2, 'livro1', 42.55, 10.1, 10.1], [2, 'livro2', 56.73, 17, 5.1], [2, 'livro3', 62.6, 19.34, 13.92], [2, 'peixe', 70.68, 4.04, 12.54], [2, 'agua1', 3.23, .32, 22.85], [2, 'agua2', 63.73, 41.66, 11.9], [3, 'satelite', 69.12, 1.49, 13.82], [3, 'ilha1', 24.3, 2.23, 16.9], [3, 'ilha2', 45.96, 2.98, 18.17]];
  const ESTRELAS = [[0, 52, 12], [0, 88, 34], [0, 116, 27], [1, 58, 20], [1, 84, 34], [1, 115, 44], [2, 52, 24], [2, 79, 34], [2, 113, 54], [3, 52, 20], [3, 86, 36], [3, 108, 48], [4, 6, 48], [4, 78, 20], [4, 104, 48]];
  const FALA = [[40, L - 33], [L + 28, 2 * L - 33], [2 * L + 28, 3 * L - 33], [3 * L + 28, SOBE - 22], [POUSO + 16, PORTAO + 1]]; // trecho das 3 falas de cada fase, sem tampar os arcos
  // quem passa voando ou nadando: [fase, bicho, altura em que passa, tamanho, segundos, atraso]
  const BICHOS = [[0, 'aviao', 74, 15, 15, 2], [0, 'tinta', 55, 17, 21, 12], [1, 'drone', 66, 17, 17, 6], [2, 'tartaruga', 58, 24, 24, 9], [3, 'robo', 62, 17, 18, 7], [4, 'passaro', 70, 18, 17, 5]];
  // o que espirra dela a cada fala
  const COR = ['#fdd452', '#f0239a', '#3b6bff', '#a45bff', '#fff'], FESTA = [['●'], ['▶', '★', '■'], ['A', 'b', 'ç', '“', 'É', 'z'], ['{ }', '</>', ';', '01', '#'], ['♥', '★', '▶', '♥']];
  const REAGE = [72, 74, 40, 48]; // onde o cenário de cada fase reage
  const IDADES = [['crianca', 29], ['teen', 36.5], ['adulta', 41.5]], IDADE = [0, 1, 2, 2, 2];

  sec.classList.add('on');
  const tela = $('.jogo__tela'), mundo = $('.mundo'), ela = $('.jogo__ela'), frente = $('.frente'), falas = [...sec.querySelectorAll('.jogo__falas p')], caixaF = $('.jogo__falas'), corpo = $('.corpo'), hud = $('.jogo__hud'), conta = $('.jogo__hud span'), placa = $('.jogo__fase'), fim = $('.jogo__fim'), recado = $('.jogo__fim small'), brilho = $('.brilho'), sombra = $('.sombra-j'), h2 = $('h2'), luz = $('.jogo__luz');
  const EST = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7l13 27 30 4-22 21 6 30-27-15-27 15 6-30L7 38l30-4z" fill="#fdc52e" stroke="#fdc52e" stroke-width="9" stroke-linejoin="round"/><path d="M50 19l9 18-9 6z" fill="#ffe99a"/></svg>';
  $('.jogo__hud i').innerHTML = EST;
  const poe = (pai, cls, v = {}, html = '') => { const e = document.createElement('i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); for (const k in v) e.style.setProperty('--' + k, v[k]); e.innerHTML = html; pai.append(e); return e; };
  const imgs = [], figura = (e, n) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.dataset.src = P + n + '.webp'; imgs.push(i); e.append(i); return e; };
  tela.insertBefore(h2, mundo.nextSibling); mundo.append(ela, frente);

  // monta as cinco fases
  const cenas = NOMES.map((_, i) => { const c = poe(mundo, 'cena c' + (i + 1)); figura(poe(c, 'fundo'), 'fase' + (i + 1)); mundo.insertBefore(c, ela); return c; });
  const aberto = figura(poe(cenas[4], 'fundo aberto'), 'fase6');
  const moveis = MEXE.map(([f, n, x, y, h], i) => { const e = poe(cenas[f], 'movel', { x: x * LC / 100, y: 100 - y - h, h }); figura(poe(e, 'm-' + n, { d: -i * .7 + 's' }), 'm-' + n); return { e, x: f * L + x * LC / 100, f, para: n === 'claquete' }; });
  const pt = (x, y) => ({ x: x * LC / 1058, y: 100 - y * 100 / 595 }); // ponto medido no desenho
  const chuva = Array.from({ length: 9 }, (_, i) => `<b style="--a:${-20 - i * 17}deg;--r:${16 + (i * 7) % 15};--d:${(i * .05).toFixed(2)}s">${EST}</b>`).join('');
  poe(cenas[0], 'telao', pt(592, 185)); poe(cenas[0], 'chuva', pt(592, 185), chuva);
  poe(cenas[1], 'agulha', { ...pt(926, 284) });
  poe(cenas[2], 'bolhas', {}, Array.from({ length: 16 }, (_, i) => `<b style="left:${(i * 37) % 100}%;--t:${1.2 + (i * 5) % 7 * .32};--d:-${(i * 1.7) % 9}s;--s:${6 + i % 5}s"></b>`).join(''));
  poe(cenas[3], 'noite'); poe(cenas[3], 'clarao', { ...pt(205, 145), c: '#fc5ac8' }); poe(cenas[3], 'clarao', { ...pt(782, 182), c: '#5ad8ff' });
  const FOGO = `<svg viewBox="-50 -50 100 100">${Array.from({ length: 16 }, (_, i) => `<g transform="rotate(${i * 22.5})"><path d="M0-16V-38" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cy="-45" r="2.6" fill="#fff"/></g>`).join('')}</svg>`;
  [[250, 90, '#ffe08a'], [400, 60, '#fff'], [560, 110, '#ff9ad2'], [150, 180, '#fff'], [505, 40, '#ffe08a'], [320, 200, '#ff9ad2']].forEach(([x, y, c], i) => poe(cenas[4], 'fogo', { ...pt(x, y), c, d: i * .33 + 's', h: 22 + i % 3 * 6 }, FOGO));
  [1, 2, 3].forEach((i) => { const p = figura(poe(cenas[i], 'arco', { x: 6 }), 'arco'); poe(p, 'arco__txt', {}, `<b data-n="${i}"></b><em data-s="${NOMES[i]}"></em>`); });
  COISAS.forEach(([x, w, h, n, f]) => figura(poe(cenas[f], 'coisa', { x: x - f * L, w, h }), 'o-' + n));
  const estr = ESTRELAS.map(([f, x, y]) => ({ x: f * L + x, y, e: poe(cenas[f], 'estrela', { x, y: y + CHAO }, EST) }));
  BICHOS.forEach(([f, n, y, h, s, d]) => figura(poe(poe(cenas[f], 'bicho', { y, s: s + 's', d: -d + 's' }), 'bicho__v', { w: h }), 'v-' + n));
  falas.forEach((p) => figura(poe(p, 'obj'), 'f-' + p.dataset.o));
  const balao = figura(poe(frente, 'balao'), 'balao');

  // ela: vídeo andando; no iPhone e no Safari, imagem animada. No fim, de costas.
  const ua = navigator.userAgent, maca = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrom|Android|Edg/.test(ua)) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  const elas = IDADES.map(([n, h]) => ({ n, h, e: poe(corpo, 'idade', { h }) })), costas = figura(poe(corpo, 'idade costas', { h: 41 }), 'costas');
  let carregou = false;
  function carrega() {
    if (carregou) return; carregou = true; imgs.forEach((i) => { i.src = i.dataset.src; });
    elas.forEach((a) => { const im = (s) => { const i = new Image(); i.alt = ''; i.src = P + s; a.e.append(i); return i; };
      if (!maca) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = P + a.n + '.webm'; a.e.append(v); a.v = v; }
      else { a.p = im(a.n + '.webp'); a.m = im(a.n + '-anda.webp'); a.m.hidden = true; } });
  }

  let U, larg, alt, VW, esc, cel, pegas = new Set(), pos = INI, y = 0, vy = 0, ar = false, lado = 1, k = -2, idade = -1, faseAtual = -1, parada = 9, perto = false, teclas = 0, desde = 0, vistas = [-1, -1, -1, -1, -1], quadro = 0, tamanho = 1, assento = 0, topo = 0, antes = 0, noAr = false;
  // som: tudo tocado na hora pelo navegador, sem arquivo. Só começa depois de um clique ou tecla (regra dos navegadores) e só com o jogo na tela.
  const som = (() => {
    const bt = $('.jogo__som'), AC = window.AudioContext || window.webkitAudioContext; let quer = true, c, geral, musica, abafa, prox = 0, n = 0, relogio = 0;
    try { quer = localStorage.getItem('jogoSom') !== '0'; } catch {}
    if (!AC) { bt.hidden = true; }
    const hz = (s) => 440 * 2 ** (s / 12);
    // uma nota: frequência, quando, duração, volume, timbre, para onde escorrega
    function nota(f, em = 0, d = .15, v = .2, tipo = 'triangle', ate = f, saida = geral) { const t0 = c.currentTime + em, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0); if (ate !== f) o.frequency.exponentialRampToValueAtTime(ate, t0 + d); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(saida); o.start(t0); o.stop(t0 + d + .03); }
    let ruidoB; function sopro(em, d, v, de, ate) { const t0 = c.currentTime + em, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); if (!ruidoB) { ruidoB = c.createBuffer(1, c.sampleRate, c.sampleRate); const b = ruidoB.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } s.buffer = ruidoB; s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(de, t0); f.frequency.exponentialRampToValueAtTime(ate, t0 + d); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(f).connect(g).connect(geral); s.start(t0); s.stop(t0 + d); }
    const FX = {
      pulo: () => (naAgua(pos) ? [0, .07, .14].forEach((e, i) => nota(300 + i * 130, e, .11, .13, 'sine', 520 + i * 160)) : nota(250, 0, .2, .16, 'triangle', 620)),
      chao: () => nota(150, 0, .09, .14, 'sine', 70),
      estrela: () => [10, 17, 22].forEach((s, i) => nota(hz(s), i * .06, .28, .11, 'sine')),
      fala: () => { nota(420, 0, .09, .15, 'sine', 900); nota(hz(7), .08, .22, .07); nota(hz(14), .14, .26, .06); },
      fase: () => [-2, 3, 7, 10, 15].forEach((s, i) => nota(hz(s), i * .085, .34, .12)),
      voo: () => { sopro(0, 1.5, .16, 300, 1300); [-9, -5, -2, 3, 7].forEach((s, i) => nota(hz(s), i * .16, .4, .07, 'sine')); },
      portao: () => { sopro(0, .5, .08, 180, 420); [[-9, 0], [-5, .14], [-2, .28], [3, .42], [7, .42], [10, .42]].forEach(([s, e]) => nota(hz(s), e, e > .4 ? 1.3 : .3, .1)); [.9, 1.35, 1.9].forEach((e, i) => { nota(700 + i * 150, e - .22, .2, .035, 'sine', 1700); sopro(e, .55, .13, 1400, 260); }); },
      fim: () => [3, 7, 10, 15, 19, 22].forEach((s, i) => nota(hz(s), i * .1, .8, .08, 'sine')),
    };
    // musiquinha de fundo, bem baixa: a mesma melodia muda de tom e de timbre em cada fase
    const MEL = [0, null, 4, 7, null, 4, 9, null, 7, null, 4, 2, null, null, 4, null, 0, null, 4, 7, null, 9, 12, null, 9, 7, null, 4, 2, null, null, null], BX = [-24, -15, -19, -17, -24, -15, -19, -17], TOM = [-2, 0, -5, -4, 3], TIM = ['triangle', 'triangle', 'sine', 'square', 'triangle'];
    function toca() {
      if (c.state !== 'running') return; if (prox < c.currentTime) prox = c.currentTime + .05;
      while (prox < c.currentTime + .5) { const f = Math.max(0, faseAtual), e = prox - c.currentTime, b = hz(TOM[f]), m = MEL[n % 32], q = TIM[f] === 'square' ? .35 : 1; abafa.frequency.setTargetAtTime(f === 2 ? 900 : 5200, c.currentTime, .3);
        if (m !== null) nota(b * 2 ** (m / 12), e, .3, .5 * q, TIM[f], undefined, musica); if (n % 4 === 0) nota(b * 2 ** (BX[(n / 4) % 8] / 12 + 1), e, .42, .42, 'sine', undefined, musica); n++; prox += .235; }
    }
    const mostra = () => { const vivo = quer && c && c.state === 'running'; bt.setAttribute('aria-pressed', !!vivo); };
    function acerta() { if (!c) return mostra(); clearInterval(relogio); if (quer && perto && !document.hidden) { c.resume().then(mostra); relogio = setInterval(toca, 150); } else c.suspend().then(mostra); mostra(); }
    function acorda() { if (!AC || !quer || !perto) return; if (!c) { c = new AC(); geral = c.createGain(); geral.gain.value = .7; const lim2 = c.createDynamicsCompressor(); geral.connect(lim2).connect(c.destination); abafa = c.createBiquadFilter(); abafa.type = 'lowpass'; musica = c.createGain(); musica.gain.value = .13; musica.connect(abafa).connect(geral); c.onstatechange = mostra; } if (c.state !== 'running') acerta(); }
    bt.addEventListener('click', (e) => { e.stopPropagation(); quer = !(quer && c && c.state === 'running'); try { localStorage.setItem('jogoSom', quer ? '1' : '0'); } catch {} if (quer) acorda(); acerta(); });
    ['pointerup', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, (e) => { if (!e.target.closest?.('.jogo__som')) acorda(); }, { passive: true }));
    document.addEventListener('visibilitychange', acerta); mostra();
    return { acerta, fx: (k2) => { if (quer && c && c.state === 'running') FX[k2](); } };
  })();
  const dicaE = $('.jogo__dica'); let dicaA = false, xAntes;
  function mede() {
    larg = tela.clientWidth; alt = tela.clientHeight; cel = larg / alt < .8; U = alt / 100; VW = larg / U; esc = cel ? .84 : 1; tela.style.setProperty('--arc', cel ? .68 : 1);
    tela.style.setProperty('--u', U + 'px'); tela.style.setProperty('--esc', esc); sec.style.height = alt + (TOTAL - INI) * U / RITMO + 'px';
  }
  const chaoEm = (x) => { let h = 0; for (const c of COISAS) if (x >= c[0] - 1 && x < c[0] + c[1] + 1 && c[2] > h) h = c[2]; return h; };
  const naAgua = (x) => x > 2 * L + 6 && x < 3 * L + 6;
  function pula() { if (!perto || ar || pos > SOBE - 2 && pos < FIMV || pos > FIMA) return; ar = true; vy = naAgua(pos) ? 92 : 135; som.fx('pulo'); }
  // cada fala solta uma chuvinha do assunto daquela fase: tinta, filme, letras, código, corações
  function festa(f) {
    const e = poe(ela, 'festa', { h: elas[idade].h * esc * .6 }, Array.from({ length: 14 }, (_, i) => `<b style="--a:${-168 + i * 12 + (i % 3) * 4}deg;--b:${168 - i * 12 - (i % 3) * 4}deg;--r:${22 + (i * 11) % 19};--z:${f ? 3 + (i * 7) % 4 * .5 : 3.4 + (i * 5) % 6};--c:${COR[(i * 2 + f) % 5]};--d:${(i % 4) * .04}s">${FESTA[f][i % FESTA[f].length].replace('</', '&lt;/')}</b>`).join(''));
    ela.prepend(e); setTimeout(() => e.remove(), 1700);
  }
  function passo(ts) {
    quadro = 0; if (!perto) { elas.forEach((a) => a.v?.pause()); return; }
    const dt = Math.min(.04, (ts - antes) / 1000 || .016); antes = ts;
    if (teclas) scrollBy(0, teclas * dt * (k < 0 ? 460 : 230));
    const r = sec.getBoundingClientRect(), alvo = INI + lim(-r.top / (r.height - alt)) * (TOTAL - INI);
    const dx = (alvo - pos) * Math.min(1, dt * 8); pos += dx; const v = Math.abs(dx) / dt; if (Math.abs(dx) > .03) lado = dx > 0 ? 1 : -1;
    // onde ela está: andando, no balão ou entrando no castelo
    const voo = lim((pos - SOBE) / VOO), q = suave(voo), entra = lim((pos - FIMA) / ENTRA), voando = pos > SOBE && pos < FIMV - 1, entrando = entra > 0;
    const bx = SOBE + (POUSO - SOBE) * q, alto = Math.sin(Math.PI * voo) ** 1.2 * 27, x = pos <= SOBE ? pos : pos < FIMV ? bx : Math.min(PORTAO, POUSO + pos - FIMV), agua = naAgua(x);
    const piso = voando || entrando ? 0 : chaoEm(x), frenteP = voando || entrando ? 0 : chaoEm(x + lado * 8), g = agua ? 190 : 520;
    if (!ar && frenteP > piso + 1 && v > 2) { ar = true; vy = Math.sqrt(2 * g * (frenteP - piso + 7)); som.fx('pulo'); }
    if (!ar && piso < y - .5) { ar = true; vy = 0; }
    if (ar) { vy -= g * dt; if (agua && vy < -46) vy = -46; y += vy * dt; if (y <= piso) { y = piso; vy = 0; ar = false; som.fx('chao'); } }
    if (y < piso) y = piso;
    parada = v > 1.6 ? 0 : parada + dt; const andando = parada < .12 && !ar && !voando && !entrando;
    // câmera: segue, para na beirada e no fim centraliza no portão
    const foco = cel ? .3 + .2 * lim((pos - FIMV) / 70) : .32, cam = lim(x - VW * foco, 0, Math.max(0, W - VW)), sx = x - cam;
    cenas.forEach((c, i) => { const cx = i * L - cam, ve = cx < VW + 4 && cx + LC > -4; if (c._v !== ve) { c._v = ve; c.style.display = ve ? 'block' : 'none'; } if (ve) c.style.transform = `translate3d(${cx * U}px,0,0)`; });
    moveis.forEach((m) => { if (cenas[m.f]._v && !m.para) m.e.style.transform = `translate3d(${(cam + VW / 2 - m.x) * .09 * U}px,0,0)`; });
    balao.style.transform = `translate3d(${(bx - cam) * U}px,${-alto * U}px,0) translateX(-50%) rotate(${Math.sin(ts / 700) * (voando ? 1.6 : .5)}deg)`;
    // o portão abre quando ela chega perto; a câmera avança junto com ela
    const abre = pos > FIMA - 42; if (cenas[4]._a !== abre) { cenas[4]._a = abre; cenas[4].classList.toggle('abriu', abre); if (abre) som.fx('portao'); }
    if (voando !== noAr) { noAr = voando; if (voando) som.fx('voo'); }
    const e2 = suave(entra), e3 = suave(lim(entra / .84)); mundo.style.transformOrigin = `${(PORTAO - cam) * U}px ${64 * U}px`; mundo.style.transform = entrando ? `scale(${1 + e2 * 1.7})` : 'none'; luz.style.opacity = lim((entra - .62) / .28) * .78; tela.classList.toggle('entrou', entrando); luz.style.setProperty('--lx', (PORTAO - cam) * U + 'px');
    // fase e idade
    let f = 0; for (let i = 1; i < 4; i++) if (x >= i * L + 6) f = i; if (voo > .5) f = 4;
    if (f !== faseAtual) { if (faseAtual >= 0) som.fx('fase'); faseAtual = f; escrevePlaca(); placa.classList.remove('pop'); void placa.offsetWidth; placa.classList.add('pop'); }
    REAGE.forEach((p, i) => { const vivo = f === i && x > i * L + p; if (cenas[i]._r !== vivo) { cenas[i]._r = vivo; cenas[i].classList.toggle('vivo', vivo); } });
    const idN = IDADE[f]; if (idN !== idade) { if (idade >= 0) { brilho.classList.remove('vai'); void brilho.offsetWidth; brilho.classList.add('vai'); } idade = idN; }
    elas.forEach((b, i) => b.e.classList.toggle('vez', i === idade && !entrando)); costas.classList.toggle('vez', entrando);
    const a = elas[idade]; tamanho += ((voando ? .52 : 1) - tamanho) * Math.min(1, dt * 9); assento += ((voando ? 10 * esc : 0) - assento) * Math.min(1, dt * 9);
    const anda2 = Math.sin(entra * 34), tam = tamanho * (1 - .64 * e3), sob = e3 * 21.5;
    ela.style.transform = `translate3d(${sx * U}px,0,0)`;
    corpo.style.transform = `translateY(${-(y + (voando ? alto : 0) + assento + sob + Math.abs(anda2) * .7 * (1 - e3)) * U}px) scale(${(entrando ? 1 : lado) * tam},${tam}) ${entrando ? `rotate(${anda2 * 1.5}deg)` : agua && ar ? `rotate(${Math.sin(ts / 260) * 4}deg)` : ''}`;
    corpo.style.opacity = 1 - lim((entra - .76) / .14);
    elas.forEach((b, i) => { const vai = i === idade && andando; if (b.v) { if (vai) { b.v.playbackRate = lim(v / 26, .8, 2.2); if (b.v.paused) b.v.play().catch(() => {}); } else if (!b.v.paused) b.v.pause(); } else if (b.m) { b.m.hidden = !vai; b.p.hidden = vai; } });
    sombra.style.opacity = voando || entra > .6 ? 0 : 1 - lim((y - piso) / 40) * .75; sombra.style.transform = `translateY(${-(piso + sob) * U}px) scale(${tam})`;
    // estrelas
    const H = a.h * esc * tamanho, yy = y + (voando ? alto + assento : 0); xAntes = xAntes ?? x; const xa = Math.min(xAntes, x) - 10, xb = Math.max(xAntes, x) + 10, folga = ar ? 9 : 2; xAntes = x; let dica = false;
    if (!entrando) estr.forEach((s, n) => { if (!pegas.has(n) && !voando && s.x > x - 9 && s.x < x + 26 && s.y > yy + H) dica = true; if (!pegas.has(n) && s.x > xa && s.x < xb && s.y + 5 > yy && s.y < yy + H + folga) { pegas.add(n); som.fx('estrela'); s.e.classList.add('foi'); conta.textContent = pegas.size + '/' + estr.length; hud.classList.remove('pop'); void hud.offsetWidth; hud.classList.add('pop'); } });
    if (dica !== dicaA) { dicaA = dica; dicaE.classList.toggle('pule', dica); escreveDica(); }
    h2.style.opacity = lim(1 - (pos - INI - 8) / 22); h2.style.transform = `translate(-50%,${-lim((pos - INI) / 30) * 9 * U}px)`;
    // três falas por fase, na ordem; cada uma fica um tempinho mesmo se a pessoa correr
    desde += dt; const [fa, fb] = FALA[f]; let quer = voando || entrando || x < fa || x > fb ? -1 : f * 3 + Math.min(2, Math.floor((x - fa) / (fb - fa) * 3));
    if (quer >= 0 && lado > 0) quer = Math.min(quer, Math.max(vistas[f], f * 3 - 1) + 1);
    if (quer !== k && (k < 0 || desde > 1.2 || voando || entrando || Math.floor(k / 3) !== f)) { k = quer; desde = 0; falas.forEach((p, i) => p.classList.toggle('agora', i === k)); if (k >= 0 && k > vistas[f]) { vistas[f] = k; festa(f); som.fx('fala'); } }
    const lf = (falas[k]?.offsetWidth || 380) + 17 * U, placaX = f < 3 ? ((f + 1) * L - 27 - cam) * U : larg; // não tampa a placa da próxima fase
    caixaF.style.transform = `translate(${cel ? 0 : Math.max(20, Math.min((sx + 9) * U, larg - lf, placaX - lf))}px,${-(CHAO + a.h * esc + 5 + topo) * U}px)`; topo += (Math.max(piso, y * .8) - topo) * Math.min(1, dt * 10);
    const alto2 = cel && a.h * esc + topo > 40; if (alto2 !== caixaF._a) { caixaF._a = alto2; caixaF.classList.toggle('alto', alto2); }
    const acabou = entra > .86; if (acabou !== fim.classList.contains('agora')) { fim.classList.toggle('agora', acabou); if (acabou) { escreveFim(); som.fx('fim'); } }
    quadro = requestAnimationFrame(passo);
  }
  // o balão de fala abraça o texto
  const abraca = () => falas.forEach((p) => { p.style.width = ''; const g = document.createRange(); g.selectNodeContents(p.firstElementChild); const w = g.getBoundingClientRect().width / (p.getBoundingClientRect().width / p.offsetWidth || 1); if (w) p.style.width = Math.ceil(w) + 46 + 'px'; });
  const escrevePlaca = () => { placa.innerHTML = `<b>${t('Fase')} ${faseAtual + 1}</b> ${t(NOMES[Math.max(0, faseAtual)])}`; };
  const escreveDica = () => { dicaE.firstElementChild.textContent = t(dicaA ? 'Pula pra pegar!' : 'Role para andar'); };
  // no fim, conta em quais fases ficou estrela
  const escreveFim = () => { const f = [...new Set(ESTRELAS.filter((_, n) => !pegas.has(n)).map((s) => s[0] + 1))]; recado.textContent = f.length ? `${t(f.length > 1 ? 'Faltou estrela nas fases' : 'Faltou estrela na fase')} ${new Intl.ListFormat(document.documentElement.lang.startsWith('en') ? 'en' : 'pt-BR').format(f.map(String))}.` : t('Você pegou todas as estrelas!'); };
  const liga = () => { if (perto && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
  const traduz = () => { sec.querySelectorAll('[data-s]').forEach((e) => { e.textContent = t(e.dataset.s); }); sec.querySelectorAll('[data-n]').forEach((e) => { e.textContent = t('Fase') + ' ' + (+e.dataset.n + 1); }); if (faseAtual >= 0) escrevePlaca(); escreveFim(); escreveDica(); abraca(); };
  mede(); conta.textContent = '0/' + estr.length; let l0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== l0 || innerWidth > 760) { l0 = innerWidth; mede(); abraca(); } });
  new MutationObserver(() => setTimeout(traduz, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); addEventListener('idioma', traduz); traduz(); document.fonts?.ready.then(abraca);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { carrega(); o.disconnect(); } }, { rootMargin: '1400px' }).observe(sec);
  new IntersectionObserver(([e]) => { perto = e.isIntersecting; sec.classList.toggle('longe', !perto); liga(); som.acerta(); }).observe(sec);
  tela.addEventListener('click', pula); $('.jogo__sai').addEventListener('click', (e) => e.stopPropagation());
  const presa = () => { const r = sec.getBoundingClientRect(); return r.top <= 2 && r.bottom >= alt - 2; };
  addEventListener('keydown', (e) => {
    if (!presa() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if ((e.key === ' ' || e.key === 'ArrowUp') && !e.target.closest?.('button,a')) { e.preventDefault(); if (!e.repeat) pula(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); teclas = e.key === 'ArrowRight' ? 1 : -1; }
  });
  addEventListener('keyup', (e) => { if (/ArrowRight|ArrowLeft/.test(e.key)) teclas = 0; }); addEventListener('blur', () => { teclas = 0; });
})();
