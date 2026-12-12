const tela = document.getElementById('jardim');
const ctx = tela.getContext('2d');
const TAU = Math.PI * 2;
let W, H, U, dpr, fundo, flores = [], estrelas = [], vagalumes = [], brilhos = [], patos = [];
let cadente = null; // momento da estrela da mensagem
let inicio = null; // momento em que as flores começam a crescer

/* Sorteio com semente: o jardim fica sempre igual */
let semente = 7;
const sorte = (a = 0, b = 1) => {
  semente = (semente * 16807) % 2147483647;
  return a + (semente / 2147483647) * (b - a);
};

const CORES = {
  rosa:   { garganta: '#dfe58c', base: '#c4226c', meio: '#ee69a5', ponta: '#ffd3e6', pinta: '#8a0f4b', nervura: '#ffe1ee' },
  bebe:   { garganta: '#eef2b4', base: '#f293bc', meio: '#ffc3da', ponta: '#fff1f7', pinta: '#d5578a', nervura: '#ffffff' },
  azul:   { garganta: '#bdebd6', base: '#081a8f', meio: '#1746e6', ponta: '#80a9ff', pinta: '#040b4d', nervura: '#b9d0ff' },
  branco: { garganta: '#d3e482', base: '#e6efbd', meio: '#fbfaf3', ponta: '#ffffff', pinta: '#b99a45', nervura: '#d9e3b0' }
};

function novaTela(l, a) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(l * dpr);
  c.height = Math.ceil(a * dpr);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  return [c, g];
}

/* ---------- Lírio ---------- */
function petala(g, L, w, c, curva) {
  const contorno = () => {
    g.beginPath();
    g.moveTo(-L * .03, 0);
    g.bezierCurveTo(-w * .35, -L * .22, -w * 1.05, -L * .48, -w * .55, -L * .76);
    g.bezierCurveTo(-w * .32, -L * .9, -w * .1 + curva, -L * .93, curva, -L);
    g.bezierCurveTo(w * .1 + curva, -L * .93, w * .32, -L * .9, w * .55, -L * .76);
    g.bezierCurveTo(w * 1.05, -L * .48, w * .35, -L * .22, L * .03, 0);
    g.closePath();
  };
  const grad = g.createLinearGradient(0, 0, 0, -L);
  grad.addColorStop(0, c.garganta);
  grad.addColorStop(.24, c.base);
  grad.addColorStop(.6, c.meio);
  grad.addColorStop(1, c.ponta);
  g.save();
  g.shadowColor = 'rgba(10,0,30,.45)';
  g.shadowBlur = L * .12 * dpr;
  contorno();
  g.fillStyle = grad;
  g.fill();
  g.restore();

  g.save();
  contorno();
  g.clip();
  /* volume: um lado na sombra, outro na luz */
  const luz = g.createLinearGradient(-w, 0, w, 0);
  luz.addColorStop(0, 'rgba(255,255,255,.28)');
  luz.addColorStop(.5, 'rgba(255,255,255,0)');
  luz.addColorStop(1, 'rgba(20,0,50,.2)');
  g.fillStyle = luz;
  g.fillRect(-w * 1.2, -L * 1.1, w * 2.4, L * 1.2);
  /* veias */
  g.strokeStyle = c.nervura;
  g.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    g.globalAlpha = i === 0 ? .7 : .22;
    g.lineWidth = i === 0 ? L * .022 : L * .007;
    g.beginPath();
    g.moveTo(0, -L * .05);
    g.quadraticCurveTo(i * w * .34, -L * .5, curva + i * w * .04, -L * (.95 - Math.abs(i) * .07));
    g.stroke();
  }
  /* pintinhas típicas do lírio */
  g.fillStyle = c.pinta;
  for (let i = 0; i < 22; i++) {
    const y = sorte(.18, .55);
    g.globalAlpha = sorte(.35, .8);
    g.beginPath();
    g.ellipse(sorte(-.6, .6) * w * (y + .2), -L * y, L * sorte(.006, .014), L * sorte(.008, .022), 0, 0, TAU);
    g.fill();
  }
  g.restore();

  contorno();
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = L * .008;
  g.stroke();
}

function criarLirio(R, cor) {
  const c = CORES[cor];
  const lado = R * 2.5;
  const [img, g] = novaTela(lado, lado);
  g.translate(lado / 2, lado / 2);
  g.scale(1, .84); // vista levemente inclinada
  const giro = sorte(-.5, .5);
  /* 3 pétalas de trás (finas) e 3 da frente (largas) */
  for (const [deslocamento, largura, comp] of [[0, .24, 1], [TAU / 6, .36, .94]]) {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate(giro + deslocamento + i * TAU / 3 + sorte(-.07, .07));
      petala(g, R * comp * sorte(.94, 1.06), R * largura, c, R * sorte(-.1, .1));
      g.restore();
    }
  }
  /* estames e pistilo */
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const pistilo = i === 6;
    const ang = giro + i * TAU / 6 + .5;
    const d = R * (pistilo ? .2 : sorte(.34, .5));
    const x = Math.cos(ang) * d;
    const y = Math.sin(ang) * d - R * (pistilo ? .42 : .2);
    g.strokeStyle = cor === 'azul' ? '#d5f3e4' : '#e4eeb0';
    g.lineWidth = R * (pistilo ? .032 : .018);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(x * .25, y * .9, x, y);
    g.stroke();
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = pistilo ? '#c9d96a' : '#b8561c';
    g.beginPath();
    g.ellipse(0, 0, R * (pistilo ? .05 : .03), R * (pistilo ? .045 : .085), 0, 0, TAU);
    g.fill();
    if (!pistilo) {
      g.fillStyle = '#ffc25a';
      g.beginPath();
      g.ellipse(-R * .008, -R * .02, R * .012, R * .04, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  return { img, lado };
}

/* ---------- Plantas ---------- */
function folha(g, x, y, comp, ang, dobra, tom) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  const w = comp * .11;
  const grad = g.createLinearGradient(0, 0, 0, -comp);
  grad.addColorStop(0, '#0d3328');
  grad.addColorStop(1, tom);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-w, -comp * .5, dobra, -comp);
  g.quadraticCurveTo(w, -comp * .5, 0, 0);
  g.fill();
  g.strokeStyle = 'rgba(190,240,200,.25)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(0, -comp * .55, dobra, -comp);
  g.stroke();
  g.restore();
}

/* x e y em fração da tela; alt e R em unidades de U */
const PLANTAS = [
  // ao fundo, na beira do lago
  [.06, .62, .09, .050, 'bebe', 0], [.19, .61, .07, .044, 'azul', 0], [.33, .60, .08, .040, 'branco', 0],
  [.66, .60, .07, .042, 'rosa', 0], [.80, .61, .10, .048, 'branco', 0], [.94, .62, .08, .052, 'azul', 0],
  // laterais
  [.07, .86, .30, .125, 'azul', 1], [.93, .85, .32, .130, 'rosa', 1],
  [.02, .91, .19, .100, 'branco', 1], [.98, .92, .18, .105, 'bebe', 1],
  // frente
  [.20, .97, .17, .140, 'rosa', 2], [.40, .99, .09, .115, 'branco', 2],
  [.60, .99, .10, .125, 'azul', 2], [.80, .97, .17, .135, 'bebe', 2],
  [.02, 1.04, .10, .120, 'rosa', 2], [.98, 1.04, .10, .120, 'azul', 2]
];

function montarPlantas() {
  semente = 11;
  flores = PLANTAS.map(([x, y, alt, R, cor, camada], i) => ({
    x: x * W, y: y * H,
    alt: alt * U, R: R * U,
    camada,
    sprite: criarLirio(R * U, cor),
    cor,
    fase: sorte(0, TAU),
    inclina: (x < .5 ? 1 : -1) * sorte(.05, .28),
    atraso: camada * .7 + (i % 4) * .25,
    botao: camada > 0 && sorte() > .35
  }));
}

function desenharPlanta(f, t) {
  const p = inicio === null ? 0 : Math.min(Math.max((t - inicio - f.atraso) / 2.6, 0), 1);
  if (p <= 0) return;
  const e = 1 - Math.pow(1 - p, 3);
  const vento = (Math.sin(t * 1.5 + f.fase) * .28 + Math.sin(t * .6 + f.x * .01) * .14) * f.R;
  const hx = f.x + f.alt * f.inclina * e + vento * e;
  const hy = f.y - f.alt * e;
  const mx = f.x, my = f.y - f.alt * e * .6;

  for (let i = -1; i <= 1; i++) {
    folha(ctx, f.x + i * f.R * .12, f.y, (f.alt * .5 + f.R * .7) * e * (i ? .85 : 1),
      i * .55 + Math.sin(t * 1.4 + f.fase + i) * .1, i * f.R * .35, '#3f8a62');
  }
  ctx.strokeStyle = '#3b7d4c';
  ctx.lineWidth = Math.max(2, f.R * .07);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.quadraticCurveTo(mx, my, hx, hy);
  ctx.stroke();
  const fx = .25 * f.x + .5 * mx + .25 * hx;
  const fy = .25 * f.y + .5 * my + .25 * hy;
  folha(ctx, fx, fy, f.R * 1.1 * e, -1.0, -f.R * .25, '#56a576');
  folha(ctx, fx, fy - f.alt * .14 * e, f.R * .9 * e, .9, f.R * .25, '#56a576');

  if (f.botao) {
    const lado = f.inclina > 0 ? -1 : 1;
    const bx = fx + lado * f.R * .65 * e, by = hy - f.R * .25;
    ctx.lineWidth = Math.max(1.5, f.R * .04);
    ctx.beginPath();
    ctx.moveTo(fx, fy - f.alt * .2);
    ctx.quadraticCurveTo(bx, fy - f.alt * .3, bx, by);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(lado * .25);
    const g = ctx.createLinearGradient(0, 0, 0, -f.R * .75);
    g.addColorStop(0, '#6fa85a');
    g.addColorStop(.55, CORES[f.cor].meio);
    g.addColorStop(1, CORES[f.cor].ponta);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-f.R * .24 * e, -f.R * .2, -f.R * .2 * e, -f.R * .6, 0, -f.R * .75 * e);
    ctx.bezierCurveTo(f.R * .2 * e, -f.R * .6, f.R * .24 * e, -f.R * .2, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  const abre = Math.min(Math.max((p - .35) / .65, 0), 1);
  f.hx = hx;
  f.hy = hy;
  const s = .25 + .75 * abre * (2 - abre);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(Math.sin(t * 1.5 + f.fase) * .14 + f.inclina * .4);
  ctx.globalAlpha = Math.min(p * 3, 1);
  ctx.drawImage(f.sprite.img, -f.sprite.lado * s / 2, -f.sprite.lado * s / 2, f.sprite.lado * s, f.sprite.lado * s);
  ctx.restore();
}

/* ---------- Cenário parado ---------- */
const lago = () => ({ x: W / 2, y: H * .70, rx: Math.min(W * .47, U * .9), ry: H * .085 });

function montarFundo() {
  semente = 3;
  const [img, g] = novaTela(W, H);
  const ceu = g.createLinearGradient(0, 0, 0, H * .65);
  ceu.addColorStop(0, '#07071f');
  ceu.addColorStop(.55, '#1d1650');
  ceu.addColorStop(1, '#6a3b78');
  g.fillStyle = ceu;
  g.fillRect(0, 0, W, H);

  const lx = W * .18, ly = H * (H > W ? .46 : .34), r = U * .065;
  const halo = g.createRadialGradient(lx, ly, r * .8, lx, ly, r * 5);
  halo.addColorStop(0, 'rgba(255,236,220,.35)');
  halo.addColorStop(1, 'rgba(255,236,220,0)');
  g.fillStyle = halo;
  g.fillRect(lx - r * 5, ly - r * 5, r * 10, r * 10);
  g.fillStyle = '#fff3e0';
  g.beginPath(); g.arc(lx, ly, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(200,170,180,.25)';
  for (const [a, b, s] of [[-.3, -.2, .22], [.35, .25, .16], [-.1, .45, .1]]) {
    g.beginPath(); g.arc(lx + a * r, ly + b * r, s * r, 0, TAU); g.fill();
  }

  const colina = (base, amp, cor, fase) => {
    g.fillStyle = cor;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, H * base + Math.sin(x / W * 5 + fase) * H * amp);
    g.lineTo(W, H);
    g.fill();
  };
  colina(.54, .022, '#2b2257', 1);
  colina(.58, .016, '#1b2450', 3.4);
  colina(.62, .008, '#102b3b', 5);

  const l = lago();
  const agua = g.createLinearGradient(0, l.y - l.ry, 0, l.y + l.ry);
  agua.addColorStop(0, '#58508f');
  agua.addColorStop(1, '#17275a');
  g.fillStyle = agua;
  g.beginPath(); g.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(190,200,255,.35)';
  g.lineWidth = 2;
  g.stroke();

  /* grama */
  for (let i = 0; i < W * 1.3; i++) {
    const x = sorte(0, W), y = sorte(H * .78, H * 1.02);
    const h = sorte(.02, .07) * U * (y / H);
    g.strokeStyle = ['#153f34', '#1d5240', '#0f3030'][i % 3];
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x, y - h * .7, x + sorte(-h, h) * .5, y - h);
    g.stroke();
  }
  fundo = img;
}

/* ---------- Patinhos ---------- */
function montarPatos() {
  const s = U * .075;
  patos = [
    { s, cor: '#fffaf0', sombra: '#dcd3e6', atras: 0, laco: true },
    { s: s * .62, cor: '#ffe267', sombra: '#f0bc35', atras: 1.55 },
    { s: s * .58, cor: '#ffe267', sombra: '#f0bc35', atras: 2.55 },
    { s: s * .54, cor: '#ffe267', sombra: '#f0bc35', atras: 3.45 }
  ];
  patos.forEach(p => { p.pulo = -9; });
}

function desenharPato(p, t) {
  const l = lago();
  const amp = Math.max(l.rx - p.s * 3.4, p.s);
  /* cada filhote segue a mãe com um pequeno atraso */
  const a = t * .38 - p.atras * (patos[0].s * 1.05) / amp;
  p.x = l.x + Math.sin(a) * amp;
  p.y = l.y + Math.cos(a) * l.ry * .42;
  const direcao = Math.cos(a) >= 0 ? 1 : -1;
  const dt = t - p.pulo;
  const salto = dt < .6 ? Math.sin(dt / .6 * Math.PI) * p.s * .9 : 0;
  const balanco = Math.sin(t * 3 + p.atras) * p.s * .1;
  const s = p.s;

  ctx.strokeStyle = 'rgba(215,225,255,.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 2; i++) {
    const k = (t * .7 + i * .5 + p.atras) % 1;
    ctx.globalAlpha = 1 - k;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + s * .12, s * (1 + k), s * (.24 + k * .25), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(p.x, p.y + balanco - salto);
  ctx.scale(direcao, 1);
  const oval = (x, y, rx, ry, cor, giro = 0) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.ellipse(x * s, y * s, rx * s, ry * s, giro, 0, TAU);
    ctx.fill();
  };
  ctx.fillStyle = p.cor; // rabinho
  ctx.beginPath();
  ctx.moveTo(-.5 * s, -.55 * s);
  ctx.quadraticCurveTo(-1.05 * s, -.6 * s, -1.2 * s, -.92 * s);
  ctx.quadraticCurveTo(-1.1 * s, -.25 * s, -.6 * s, -.1 * s);
  ctx.fill();
  oval(-.05, -.3, .9, .5, p.cor);
  oval(-.2, -.3, .48, .27, p.sombra, -.2);
  oval(.55, -.98, .47, .45, p.cor);
  oval(1.07, -.9, .24, .11, '#ff9d2e', .12);
  oval(.72, -1.08, .075, .09, '#2a1a2e');
  oval(.745, -1.11, .025, .03, '#ffffff');
  oval(.62, -.86, .13, .08, 'rgba(255,120,150,.55)');
  if (p.laco) { // lacinho rosa bebê
    oval(.27, -1.41, .23, .14, '#ffb6d2', .5);
    oval(.6, -1.45, .23, .14, '#ffb6d2', -.35);
    oval(.43, -1.41, .08, .08, '#f487b2');
  }
  ctx.restore();

  if (dt < 1.4) {
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 1 - dt / 1.4;
    ctx.font = `italic ${Math.max(14, s * .7)}px Georgia`;
    ctx.textAlign = 'center';
    ctx.fillText('quá!', p.x, p.y - s * 1.9 - dt * s);
    ctx.globalAlpha = 1;
  }
}

function vitoriaRegia(x, y, r, flor) {
  ctx.fillStyle = '#2f7a5c';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.ellipse(x, y, r, r * .36, 0, .35, TAU - .1);
  ctx.fill();
  if (!flor) return;
  ctx.fillStyle = '#ffc3da';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * r * .13, y - r * .22, r * .1, r * .26, i * .35, 0, TAU);
    ctx.fill();
  }
}

/* ---------- Montagem e animação ---------- */
function montar() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  U = Math.min(W, H * .62);
  tela.width = W * dpr;
  tela.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  montarFundo();
  montarPlantas();
  montarPatos();
  semente = 99;
  estrelas = Array.from({ length: 110 }, () => ({ x: sorte(0, W), y: sorte(0, H * .5), r: sorte(.4, 1.6), f: sorte(0, TAU) }));
  vagalumes = Array.from({ length: 24 }, () => ({ x: sorte(0, W), y: sorte(H * .5, H * .95), f: sorte(0, TAU), v: sorte(.15, .45) }));
}

function desenhar(ms) {
  const t = ms / 1000;
  ctx.drawImage(fundo, 0, 0, W, H);

  ctx.fillStyle = '#fff';
  for (const e of estrelas) {
    ctx.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * .8 + e.f));
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const c = (t % 11) / 1.3; // estrela cadente
  if (c < 1) {
    const x = W * (.95 - c * .6), y = H * (.04 + c * .2);
    const g = ctx.createLinearGradient(x, y, x + 90, y - 30);
    g.addColorStop(0, 'rgba(255,255,255,' + (1 - c) + ')');
    g.addColorStop(1, 'rgba(255,200,230,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y - 30); ctx.stroke();
  }

  flores.filter(f => f.camada === 0).forEach(f => desenharPlanta(f, t));

  const l = lago();
  ctx.fillStyle = '#fff3e0'; // reflexo da lua
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = .25 - i * .025;
    const larg = U * (.09 - i * .008) + Math.sin(t * 2 + i) * 4;
    ctx.fillRect(l.x - l.rx * .5 - larg / 2, l.y - l.ry * .55 + i * l.ry * .22, larg, 2);
  }
  ctx.globalAlpha = 1;
  vitoriaRegia(l.x - l.rx * .68, l.y + l.ry * .28, U * .055, true);
  vitoriaRegia(l.x + l.rx * .66, l.y - l.ry * .2, U * .045, false);
  vitoriaRegia(l.x + l.rx * .48, l.y + l.ry * .62, U * .05, true);

  [...patos].sort((a, b) => (a.y || 0) - (b.y || 0)).forEach(p => desenharPato(p, t));
  flores.filter(f => f.camada > 0).forEach(f => desenharPlanta(f, t));

  for (const v of vagalumes) {
    const x = v.x + Math.sin(t * v.v * 2 + v.f) * 34;
    const y = v.y + Math.cos(t * v.v * 2.6 + v.f) * 24;
    const brilho = .3 + .7 * Math.abs(Math.sin(t * 1.3 + v.f));
    ctx.fillStyle = `rgba(255,238,160,${brilho * .18})`;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,248,200,${brilho})`;
    ctx.beginPath(); ctx.arc(x, y, 1.7, 0, TAU); ctx.fill();
  }

  petalasEBorboletas(t);
  estrelaDaMensagem(t);

  brilhos = brilhos.filter(b => t - b.t < 1.2);
  for (const b of brilhos) {
    const k = (t - b.t) / 1.2;
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.fillStyle = b.cor;
    ctx.beginPath(); ctx.arc(b.x + b.vx * k, b.y + b.vy * k, 2.6, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(desenhar);
}

/* ---------- Estrela cadente que traz a mensagem ---------- */
function estrelaDaMensagem(t) {
  if (cadente === null) return;
  const k = (t - cadente) / 2.6;
  if (k < 0 || k > 1) return;
  const x = W * (.92 - k * .8), y = H * (.05 + k * .13);
  const dx = Math.min(W * .24, 130), dy = dx * (H * .13) / (W * .8);
  const forca = Math.sin(k * Math.PI); // surge e some suavemente
  const g = ctx.createLinearGradient(x, y, x + dx, y - dy);
  g.addColorStop(0, `rgba(255,255,255,${forca * .9})`);
  g.addColorStop(1, 'rgba(255,200,225,0)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y - dy); ctx.stroke();
  ctx.fillStyle = `rgba(255,220,238,${forca * .2})`;
  ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${forca})`;
  ctx.beginPath(); ctx.arc(x, y, 1.7, 0, TAU); ctx.fill();
}

/* ---------- Pétalas ao vento e borboletas ---------- */
function petalasEBorboletas(t) {
  for (let i = 0; i < 12; i++) {
    const k = (t * (.022 + (i % 4) * .004) + i * .137) % 1;
    const x = ((i * .283) % 1) * W + Math.sin(t * .7 + i) * 30;
    ctx.save();
    ctx.translate(x, k * H);
    ctx.rotate(t * .6 + i);
    ctx.globalAlpha = Math.sin(k * Math.PI) * .75;
    ctx.fillStyle = ['#ffc3da', '#ffe0ec', '#ffffff'][i % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 3 * (.4 + Math.abs(Math.sin(t + i))), 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const asas = ['#ffb6d2', '#8fb4ff', '#fff1f7'];
  for (let i = 0; i < 3; i++) {
    const x = W * (.2 + i * .3) + Math.sin(t * .23 + i * 2) * W * .16;
    const y = H * (.58 + (i % 2) * .2) + Math.sin(t * .9 + i * 3) * H * .035;
    const s = U * .022;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * .5 + i) * .3);
    ctx.save();
    ctx.scale(.3 + Math.abs(Math.sin(t * 7 + i)) * .7, 1); // bater de asas
    ctx.fillStyle = asas[i];
    for (const lado of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(lado * s * .7, -s * .35, s * .75, s * .55, lado * -.5, 0, TAU);
      ctx.ellipse(lado * s * .5, s * .45, s * .48, s * .4, lado * .5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#3a2140';
    ctx.beginPath(); ctx.ellipse(0, 0, s * .12, s * .65, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

/* ---------- Toques, textos e música ---------- */
const telaInicio = document.getElementById('telaInicio');
const telaTexto = document.getElementById('telaTexto');
const frase = document.getElementById('frase');
const mensagem = document.getElementById('mensagem');
const musica = document.getElementById('musica');
const botao = document.getElementById('botaoMusica');

const POEMA = `Num jardim onde a noite é calma,
cada lírio se abriu pra você,
pra lembrar que quem tem boa alma
deixa o mundo bonito de ver.

Tem patinho nadando contente,
tem estrela querendo passar,
porque, Buby, você é diferente:
é incrível no seu jeito de estar.`;
let aberto = false;

function abrirJardim() {
  if (aberto) return;
  aberto = true;
  tela.classList.add('visivel');
  telaTexto.classList.add('transparente');
  const agora = performance.now() / 1000;
  inicio = agora + .5;
  cadente = agora + 9; // a estrela passa e traz a mensagem
  setTimeout(() => mensagem.classList.add('visivel'), 11500);
  }

telaInicio.addEventListener('click', () => {
  telaInicio.classList.add('escondida');
  telaTexto.classList.remove('escondida');
  botao.style.display = 'block';
  musica.play().catch(() => {});
  frase.textContent = POEMA;
  setTimeout(() => frase.classList.add('visivel'), 1600);
  setTimeout(() => frase.classList.remove('visivel'), 17000); // o poema se apaga
  setTimeout(abrirJardim, 21000);                             // pausa e jardim
});

botao.addEventListener('click', () => {
  if (musica.paused) musica.play().catch(() => {});
  else musica.pause();
});
musica.addEventListener('play', () => botao.textContent = '🎵 Pausar música');
musica.addEventListener('pause', () => botao.textContent = '🎵 Tocar música');

const recado = document.getElementById('recado');
const dica = document.getElementById('dica');
const RECADOS = [
  'Você é incrível.',
  'Respire fundo. Está tudo bem ir devagar.',
  'O mundo é melhor com você nele.',
  'Que o seu dia seja leve.',
  'Seu jeito é único.',
  'Você merece coisas bonitas.',
  'Um passo de cada vez, Buby.'
];
let proximoRecado = 0, some;

const reler = document.getElementById('reler');
let mostrouDica = false;
document.getElementById('fechar').addEventListener('click', () => {
  mensagem.classList.remove('visivel');
  reler.style.display = 'block';
  if (!mostrouDica) {
    mostrouDica = true;
    dica.classList.add('visivel');
    setTimeout(() => dica.classList.remove('visivel'), 6000);
  }
});
reler.addEventListener('click', () => {
  mensagem.classList.add('visivel');
  reler.style.display = 'none';
  dica.classList.remove('visivel');
});

tela.addEventListener('pointerdown', ev => {
  if (!aberto) return;
  const t = performance.now() / 1000;
  const flor = [...flores].reverse().find(f => f.hx && Math.hypot(ev.clientX - f.hx, ev.clientY - f.hy) < Math.max(f.R, 26));
  if (flor) {
    recado.textContent = RECADOS[proximoRecado++ % RECADOS.length];
    recado.style.left = Math.min(Math.max(ev.clientX, 122), W - 122) + 'px';
    recado.style.top = (flor.hy - flor.R) + 'px';
    recado.classList.add('visivel');
    dica.classList.remove('visivel');
    clearTimeout(some);
    some = setTimeout(() => recado.classList.remove('visivel'), 3500);
  }
  for (const p of patos) {
    if (Math.hypot(ev.clientX - p.x, ev.clientY - (p.y - p.s * .6)) < Math.max(p.s * 1.3, 24)) p.pulo = t;
  }
  const cores = ['#ffc3da', '#80a9ff', '#ffffff', '#ffe267'];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU;
    brilhos.push({ x: ev.clientX, y: ev.clientY, vx: Math.cos(a) * 38, vy: Math.sin(a) * 38, t, cor: cores[i % 4] });
  }
});

let espera, ultimaLargura = window.innerWidth;
window.addEventListener('resize', () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    /* ignora a barra do navegador do celular abrindo e fechando */
    if (window.innerWidth !== ultimaLargura || Math.abs(window.innerHeight - H) > 120) montar();
    else { tela.width = W * dpr; tela.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    ultimaLargura = window.innerWidth;
  }, 200);
});

montar();
requestAnimationFrame(desenhar);