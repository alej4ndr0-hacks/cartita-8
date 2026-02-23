/* ==============================================
   TEXTOS
=============================================== */
const MAIN_TEXT = "Buenos dias mi bebita preciosa, FELIZ 8VO MESESITO de relación mi vida. Gracias por todo el amor que me has dado estos meses, los días a tu lado fueron los más hermosos y felices, llenos de amor, ternura, pasión y muchisima felicidad. Si pudiera escoger un refugio en el mundo, sin dudarlo elegiría estar a tu lado. Porque mientras más tiempo comparto contigo, más profundo crece lo que siento por ti. Hay personas que pueden alegrarte un día… pero tú llegaste para cambiar mi vida entera. No apareciste para completar mi historia, llegaste para escribir conmigo la más hermosa de todas, una que cada día se llena de amor, de calma y de ti. Te amare por siempre mi hermosa Thalia.";

const SIG_TEXT = "Tuyo Siempre\nAlejandro, tu bebito 🧡";

/* ==============================================
   MÚSICA
=============================================== */
const music = document.getElementById('bgMusic');
const mBtn  = document.getElementById('musicBtn');
let musicOn = false;

function startMusic() {
  if (musicOn) return;
  music.volume = 0;
  music.play().then(() => {
    musicOn = true;
    mBtn.textContent = '🎵';
    let v = 0;
    const iv = setInterval(() => {
      v = Math.min(v + 0.025, 0.82);
      music.volume = v;
      if (v >= 0.82) clearInterval(iv);
    }, 100);
  }).catch(() => {});
}

function toggleMusic() {
  if (!musicOn) { startMusic(); return; }
  if (music.paused) { music.play(); mBtn.textContent = '🎵'; }
  else              { music.pause(); mBtn.textContent = '🔇'; }
}

document.addEventListener('click',      startMusic, { once: true });
document.addEventListener('touchstart', startMusic, { once: true });

/* ==============================================
   BRASAS DE FONDO
=============================================== */
function spawnEmbers() {
  for (let i = 0; i < 25; i++) {
    const e = document.createElement('div');
    e.className = 'ember';
    const s = 2 + Math.random() * 5;
    e.style.cssText = `
      width:${s}px; height:${s}px;
      left:${5 + Math.random() * 90}vw;
      bottom:${Math.random() * 12}vh;
      --dx:${(Math.random() - 0.5) * 80}px;
      animation-duration:${4 + Math.random() * 8}s;
      animation-delay:${Math.random() * 7}s;
    `;
    document.body.appendChild(e);
  }
}

/* ==============================================
   HELPER CORAZÓN PARAMÉTRICO
=============================================== */
function heartPoint(t, cx, cy, scale) {
  const x = cx + scale * 16 * Math.pow(Math.sin(t), 3);
  const y = cy - scale * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { x, y };
}

/* ==============================================
   DIBUJAR PAPEL BLANCO EN FORMA DE CORAZÓN
=============================================== */
function drawHeartPaper() {
  const wrap = document.getElementById('heartWrap');
  const W = wrap.offsetWidth;
  const H = wrap.offsetHeight;
  const canvas = document.getElementById('heartPaper');
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const cx = W / 2;
  const cy = H / 2 + H * 0.04;
  const sc = Math.min(W, H) * 0.0295;
  const STEPS = 300;

  // Sombra cálida exterior
  ctx.shadowColor = 'rgba(255, 150, 30, 0.55)';
  ctx.shadowBlur  = 45;

  // Gradiente papel cálido
  const grad = ctx.createRadialGradient(cx, cy - H * 0.05, 0, cx, cy, Math.max(W, H) * 0.62);
  grad.addColorStop(0,   '#fefcf4');
  grad.addColorStop(0.5, '#faf5e8');
  grad.addColorStop(0.85,'#f5eedb');
  grad.addColorStop(1,   '#eee4cc');

  ctx.beginPath();
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, sc);
    i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Líneas de papel (clip dentro del corazón)
  ctx.shadowBlur = 0;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * Math.PI * 2;
    const p = heartPoint(t, cx, cy, sc);
    i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.clip();

  ctx.strokeStyle = 'rgba(155, 125, 70, 0.14)';
  ctx.lineWidth   = 1;
  for (let y = 24; y < H; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

/* ==============================================
   FUEGO EN EL BORDE DEL CORAZÓN
   El fuego sale DESDE el borde hacia afuera
   como si el papel se estuviera quemando
=============================================== */
function startHeartFire() {
  const wrap = document.getElementById('heartWrap');
  const W = wrap.offsetWidth;
  const H = wrap.offsetHeight;
  const fc = document.getElementById('fireCanvas');
  fc.width  = W;
  fc.height = H;
  const ctx = fc.getContext('2d');

  const cx = W / 2;
  const cy = H / 2 + H * 0.04;
  const sc = Math.min(W, H) * 0.0295;
  const STEPS = 260;
  let frame = 0;
  const particles = [];

  // Noise orgánico para que el borde "tiemble"
  function nz(t, f, s) {
    return s * (
      0.07 * Math.sin(t * 4.2  + f * 0.04) +
      0.05 * Math.sin(t * 7.9  - f * 0.07) +
      0.03 * Math.sin(t * 12.3 + f * 0.11) +
      0.04 * Math.cos(t * 3.0  - f * 0.05)
    );
  }

  class Particle {
    constructor(x, y, dir) {
      // dir: ángulo hacia afuera del corazón
      this.x  = x;
      this.y  = y;
      // velocidad hacia afuera + hacia arriba
      const speed = 0.6 + Math.random() * 3.5;
      this.vx = Math.cos(dir) * speed * 0.5 + (Math.random() - 0.5) * 1.5;
      this.vy = Math.sin(dir) * speed * 0.3 - (0.5 + Math.random() * 3.5);
      this.life = 1;
      this.dec  = 0.014 + Math.random() * 0.022;
      this.sz   = 5 + Math.random() * 17;
    }
    update() {
      this.x  += this.vx + (Math.random() - 0.5) * 0.5;
      this.y  += this.vy;
      this.vy -= 0.04;
      this.life -= this.dec;
      this.sz   *= 0.973;
    }
    draw() {
      if (this.life <= 0) return;
      const a = this.life;
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.sz);
      g.addColorStop(0,    `rgba(255,255,220,${a})`);
      g.addColorStop(0.18, `rgba(255,230,10,${a * 0.95})`);
      g.addColorStop(0.45, `rgba(255,110,0,${a * 0.75})`);
      g.addColorStop(0.72, `rgba(200,25,0,${a * 0.4})`);
      g.addColorStop(1,    `rgba(80,0,0,0)`);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Borde carbón quemado
    const bw = sc * 1.6;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) {
      const t  = (i / STEPS) * Math.PI * 2;
      const ns = nz(t, frame, sc * 14);
      const p  = heartPoint(t, cx, cy, sc + ns / 14);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    const cg = ctx.createRadialGradient(cx, cy, sc * 9, cx, cy, sc * 11.2);
    cg.addColorStop(0,    'rgba(230, 140, 20, 0)');
    cg.addColorStop(0.2,  'rgba(155, 58, 5, 0.68)');
    cg.addColorStop(0.55, 'rgba(42, 13, 1, 0.9)');
    cg.addColorStop(1,    'rgba(6, 2, 0, 0)');
    ctx.lineWidth   = bw;
    ctx.strokeStyle = cg;
    ctx.stroke();
    ctx.restore();

    // Brillo dorado
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) {
      const t  = (i / STEPS) * Math.PI * 2;
      const ns = nz(t, frame, sc * 14);
      const p  = heartPoint(t, cx, cy, sc + ns / 14);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    const fg = ctx.createRadialGradient(cx, cy, sc * 9.5, cx, cy, sc * 11);
    fg.addColorStop(0,   'rgba(255, 210, 30, 0.85)');
    fg.addColorStop(0.35,'rgba(255, 90, 0, 0.5)');
    fg.addColorStop(1,   'rgba(190, 15, 0, 0)');
    ctx.lineWidth   = bw * 0.55;
    ctx.strokeStyle = fg;
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // Spawning de partículas en el borde
    for (let i = 0; i < 12; i++) {
      const t   = Math.random() * Math.PI * 2;
      const ns  = nz(t, frame, sc * 14);
      const p   = heartPoint(t, cx, cy, sc + ns / 14 - 0.3);
      // Dirección hacia afuera del corazón
      const dir = Math.atan2(p.y - cy, p.x - cx);
      particles.push(new Particle(p.x, p.y, dir));
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
    ctx.restore();

    frame++;
    requestAnimationFrame(loop);
  }

  loop();
}

/* ==============================================
   TYPEWRITER
=============================================== */
function typeWrite(text, el, speed, onDone) {
  el.innerHTML = '';
  const cur = document.createElement('span');
  cur.className = 'cur';
  el.appendChild(cur);
  let i = 0;

  function tick() {
    if (i < text.length) {
      const c = text[i];
      if (c === '\n') {
        el.insertBefore(document.createElement('br'), cur);
      } else {
        el.insertBefore(document.createTextNode(c), cur);
      }
      i++;
      const d =
        (c === '.' || c === '…') ? speed * 7 :
        c === ','                 ? speed * 4 :
        c === '\n'                ? speed * 3 :
                                    speed + Math.random() * 14;
      setTimeout(tick, d);
    } else {
      cur.remove();
      if (onDone) onDone();
    }
  }
  tick();
}

/* ==============================================
   SECUENCIA PRINCIPAL
=============================================== */
window.addEventListener('load', () => {
  spawnEmbers();

  // Intro → 2.5s → mostrar todo
  setTimeout(() => {
    document.getElementById('intro').classList.add('hide');

    setTimeout(() => {
      // Dibujar corazón y mostrarlo
      drawHeartPaper();
      document.getElementById('heartWrap').classList.add('show');

      // Fuego en el borde
      startHeartFire();

      // Escribir texto después de que el corazón aparezca
      setTimeout(() => {
        typeWrite(MAIN_TEXT, document.getElementById('lBody'), 18, () => {
          setTimeout(() => {
            const sig = document.getElementById('lSig');
            sig.classList.add('show');
            typeWrite(SIG_TEXT, sig, 32, () => {});
          }, 500);
        });
      }, 900);

    }, 900);
  }, 2500);
});
