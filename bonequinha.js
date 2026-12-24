/* bonequinha 3D do "Me conta": olhos, cabeça, cabelo e mão seguem o mouse (ou o dedo); muda de expressão no clique e no e-mail */
(() => {
  const ela = document.querySelector('.ela'); if (!ela) return;
  const fala = ela.querySelector('.fala'), parada = ela.querySelector('img'), mail = document.querySelector('#ceu .mail');
  const F = { oi: ['oi! tô te ouvindo', "hi! I'm listening"], mail: ['isso, me escreve!', 'yes, write to me!'], toque: ['opa! me conta sua ideia', 'hey! tell me your idea'] };
  let qual = 'oi', volta;
  const diz = (k) => { qual = k; const t = F[k][document.documentElement.lang.startsWith('en') ? 1 : 0]; if (fala.textContent !== t) fala.textContent = t; };
  diz('oi'); new MutationObserver(() => diz(qual)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  let aceno = 0, cara = '', ateCara = 0, depois = '';
  const faz = (c, ms, d = '') => { cara = c; ateCara = performance.now() + ms; depois = d; };
  const acena = () => { aceno = performance.now(); };
  mail.addEventListener('pointerenter', () => { clearTimeout(volta); diz('mail'); acena(); faz('sorriso', 1500); });
  mail.addEventListener('pointerleave', () => diz('oi'));
  ela.addEventListener('click', () => { clearTimeout(volta); diz('toque'); acena(); faz('surpresa', 1300, 'sorriso'); volta = setTimeout(() => diz('oi'), 2600); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  const FS = `precision highp float; varying vec2 v; uniform sampler2D corpo, mao, olhos, surpresa, sorriso, palpebra; uniform vec2 olha, solta; uniform float giro, pisca, ar, fSu, fSo;
  vec4 pega(sampler2D t, vec2 p, vec2 o, vec2 s){ vec2 u=(p-o)/s; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return vec4(0.); vec4 c=texture2D(t,u); return vec4(c.rgb*c.a,c.a); }
  vec2 roda(vec2 p, vec2 c, float a){ vec2 d=p-c; float s=sin(a), k=cos(a); return vec2(k*d.x+s*d.y, -s*d.x+k*d.y)+c; }
  float mancha(vec2 p, vec2 c, vec2 s){ vec2 d=(p-c)/s; return exp(-dot(d,d)); }
  void main(){
    vec2 p = vec2(400.,-30.) + v*vec2(810.,971.);
    p.y += ar*2.2*(1.-p.y/941.);
    p = roda(p, vec2(842.,1000.), olha.x*.016);
    vec2 q = p;
    // cabeça: inclina no pescoço e vai para o lado; o rosto vai mais que o cabelo, como se virasse
    float cab = (1.-smoothstep(330.,470.,p.y))*smoothstep(625.,700.,p.x);
    q = mix(q, roda(q, vec2(842.,400.), olha.x*.05), cab);
    q -= olha*vec2(9.,5.)*cab + olha*vec2(15.,9.)*mancha(p-olha*vec2(12.,7.), vec2(842.,238.), vec2(92.,105.));
    // pontas do cabelo chegam atrasadas e balançam
    q -= solta*(vec2(13.,4.)*mancha(p,vec2(1000.,450.),vec2(48.,120.)) + vec2(9.,3.)*mancha(p,vec2(655.,350.),vec2(34.,70.)));
    // expressão: sobrancelha sobe e o queixo desce um pouquinho, no mesmo rosto
    float sob = mancha(q,vec2(785.,182.),vec2(46.,17.)) + mancha(q,vec2(899.,179.),vec2(46.,17.));
    q.y += sob*(fSu*7.+fSo*3.) - mancha(q,vec2(842.,352.),vec2(62.,22.))*(fSu*3.5+fSo*3.);
    vec4 c = pega(corpo, vec2(q.x, min(q.y,940.)), vec2(400.,-30.), vec2(810.,971.));
    float m = pega(olhos,q,vec2(740.,190.),vec2(200.,60.)).r;
    if(m>0.003){
      vec2 o = olha*vec2(10.5,4.5);
      vec2 a = q-vec2(789.8,222.)-o, b = q-vec2(892.6,219.)-o, i = dot(a,a)<dot(b,b) ? a : b; float r = length(i);
      vec3 iris = mix(vec3(.13,.055,.04), vec3(.36,.18,.115), smoothstep(-7.,15.,i.y));
      iris *= .86+.14*sin(atan(i.y,i.x)*26.)*smoothstep(9.,13.,r);
      iris = mix(iris, vec3(.06,.025,.02), smoothstep(14.2,16.8,r));
      iris = mix(vec3(.022,.014,.012), iris, smoothstep(8.6,10.2,r));
      iris *= .35+.65*smoothstep(-15.,-3.,i.y+o.y);
      iris = mix(iris, vec3(.97), .92*(1.-smoothstep(1.8,2.9,length(i-vec2(6.2,-6.2)+olha*1.5))));
      iris = mix(iris, vec3(.75,.6,.55), .35*(1.-smoothstep(.8,2.2,length(i-vec2(-6.,7.)))));
      c.rgb = mix(c.rgb, mix(c.rgb, iris, 1.-smoothstep(17.,18.2,r)), m);
    }
    vec4 pa = pega(palpebra,q,vec2(680.,40.),vec2(324.,376.))*pisca; c = pa + c*(1.-pa.a);
    vec4 su = pega(surpresa,q,vec2(680.,40.),vec2(324.,376.))*fSu, so = pega(sorriso,q,vec2(680.,40.),vec2(324.,376.))*fSo;
    c = su + c*(1.-su.a); c = so + c*(1.-so.a);
    // mão: gira no punho, por trás da frente da manga
    vec2 h = roda(p, vec2(545.,436.), giro);
    float cu = 438.5-min(1.4,pow((p.x-545.)/47.,2.))*13.;
    vec4 hd = pega(mao,h,vec2(420.,200.),vec2(240.,270.))*(1.-smoothstep(cu-.8,cu+.8,p.y));
    gl_FragColor = hd + c*(1.-hd.a);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n), uO = U('olha'), uG = U('giro'), uP = U('pisca'), uA = U('ar'), uS = U('solta'), uSu = U('fSu'), uSo = U('fSo');
  const carrega = (nome, i) => new Promise((ok, erro) => { const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.uniform1i(U(['corpo', 'mao', 'olhos', 'surpresa', 'sorriso', 'palpebra'][i]), i); ok(); }; im.onerror = erro; im.src = nome; });

  let solto = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, fSu = 0, fSo = 0, alvo = { x: 0, y: 0 }, olha = { x: 0, y: 0 }, mexeu = -1e9, giro = 0, visivel = false, rodando = false, antes = 0, prox = 2500;
  const mira = (e) => { const r = ela.getBoundingClientRect(), cx = r.left + r.width * .546, cy = r.top + r.height * .26, c = (n) => Math.max(-1, Math.min(1, n));
    alvo = { x: c((e.clientX - cx) / (innerWidth * .3)), y: c((e.clientY - cy) / (innerHeight * .4)) }; mexeu = performance.now(); };
  addEventListener('pointermove', mira, { passive: true }); addEventListener('pointerdown', mira, { passive: true });
  function quadro(t) {
    if (!visivel) { rodando = false; return; } requestAnimationFrame(quadro);
    const dt = Math.min(50, t - antes || 16); antes = t;
    // sem mouse por um tempo (ou no celular), ela olha em volta sozinha
    const a = t - mexeu > 4000 ? { x: Math.sin(t / 1500) * .8, y: Math.sin(t / 2300) * .25 } : alvo, k = 1 - Math.exp(-dt / 110);
    olha.x += (a.x - olha.x) * k; olha.y += (a.y - olha.y) * k;
    // mola: o cabelo segue a cabeça com atraso e balança um pouco ao parar
    const s = dt / 1000; for (const e of ['x', 'y']) { vel[e] += ((olha[e] - solto[e]) * 70 - vel[e] * 6.5) * s; solto[e] += vel[e] * s; }
    if (cara && t > ateCara) { if (depois) faz(depois, 900); else cara = ''; }
    const f = 1 - Math.exp(-dt / 110); fSu += ((cara === 'surpresa') - fSu) * f; fSo += ((cara === 'sorriso') - fSo) * f;
    const w = t - aceno, onda = aceno && w < 1500 ? Math.sin(w / 95) * .2 * (1 - w / 1500) : 0;
    giro += (olha.x * .26 - giro) * (1 - Math.exp(-dt / 160));
    if (t > prox + 190) prox = t + 2200 + Math.random() * 2600;
    const b = t > prox ? Math.sin(Math.min(1, (t - prox) / 190) * Math.PI) : 0;
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(uO, olha.x, olha.y); gl.uniform1f(uG, giro + onda); gl.uniform1f(uP, Math.min(1, b * 1.6)); gl.uniform2f(uS, (solto.x - olha.x) + solto.x * .35, solto.y * .3); gl.uniform1f(uSu, fSu); gl.uniform1f(uSo, fSo); gl.uniform1f(uA, Math.sin(t / 900)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  Promise.all([carrega('img/ela-corpo.webp', 0), carrega('img/ela-mao.webp', 1), carrega('img/ela-olhos.webp', 2), carrega('img/ela-boca-surpresa.webp', 3), carrega('img/ela-boca-sorriso.webp', 4), carrega('img/ela-palpebra.webp', 5)]).then(() => {
    cv.setAttribute('role', 'img'); const rotulo = () => cv.setAttribute('aria-label', document.documentElement.lang.startsWith('en') ? "Rhayanne's 3D character waving" : 'Bonequinha da Rhayanne acenando'); rotulo(); new MutationObserver(rotulo).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); parada.replaceWith(cv);
    cv.addEventListener('webglcontextlost', () => { visivel = false; cv.replaceWith(parada); });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !rodando) { rodando = true; acena(); requestAnimationFrame(quadro); } }).observe(ela);
  }).catch(() => {});
})();
