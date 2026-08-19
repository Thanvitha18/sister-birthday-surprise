/* ====================== ambient floating hearts ====================== */
(function heartsBG(){
  const wrap = document.querySelector('.hearts');
  const glyphs = ['❤️','💕','💗','💖'];
  for(let i=0;i<18;i++){
    const s = document.createElement('span');
    s.textContent = glyphs[Math.floor(Math.random()*glyphs.length)];
    s.style.left = Math.random()*100 + 'vw';
    s.style.animationDuration = (8 + Math.random()*10) + 's';
    s.style.animationDelay = (Math.random()*10) + 's';
    s.style.fontSize = (1 + Math.random()*1.4) + 'rem';
    wrap.appendChild(s);
  }
})();

/* ====================== sparkle cursor trail ====================== */
(function sparkleTrail(){
  let last = 0;
  function makeSparkle(x,y){
    const el = document.createElement('div');
    el.className = 'sparkle';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    const hue = Math.random() > 0.5;
    if(hue){ el.style.background = '#ff6f91'; el.style.boxShadow = '0 0 6px 2px #ff6f91'; }
    document.body.appendChild(el);
    setTimeout(()=> el.remove(), 700);
  }
  window.addEventListener('pointermove', e=>{
    const now = performance.now();
    if(now - last < 35) return; // throttle
    last = now;
    makeSparkle(e.clientX, e.clientY);
  });
})();

/* ====================== fireworks engine ====================== */
const fwCanvas = document.getElementById('fireworks');
const ctx = fwCanvas.getContext('2d');
function resizeCanvas(){
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let particles = [];
const colors = ['#ff6f91','#ffd166','#ffb3c6','#fff7f0','#c65b9c'];

function launchFirework(x, y){
  const count = 45;
  const color = colors[Math.floor(Math.random()*colors.length)];
  for(let i=0;i<count;i++){
    const angle = (Math.PI*2*i)/count;
    const speed = 2 + Math.random()*3.2;
    particles.push({
      x, y,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      life: 1,
      color,
      size: 2 + Math.random()*2
    });
  }
}

function fireworksLoop(){
  ctx.clearRect(0,0,fwCanvas.width,fwCanvas.height);
  particles.forEach(p=>{
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.035; // gravity
    p.life -= 0.014;
  });
  particles = particles.filter(p=>p.life > 0);
  particles.forEach(p=>{
    ctx.globalAlpha = Math.max(p.life,0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(fireworksLoop);
}
fireworksLoop();

function fireworksBurst(n = 5, duration = 2200){
  const start = Date.now();
  const interval = setInterval(()=>{
    if(Date.now() - start > duration){ clearInterval(interval); return; }
    const x = Math.random()*fwCanvas.width*0.8 + fwCanvas.width*0.1;
    const y = Math.random()*fwCanvas.height*0.45 + fwCanvas.height*0.08;
    launchFirework(x,y);
  }, duration/n);
}

/* ====================== scene navigation ====================== */
const scenes = {
  start: document.getElementById('scene-start'),
  cake: document.getElementById('scene-cake'),
  letter: document.getElementById('scene-letter'),
  slideshow: document.getElementById('scene-slideshow'),
  final: document.getElementById('scene-final'),
};

function goTo(name){
  Object.values(scenes).forEach(s => s.classList.add('hidden'));
  scenes[name].classList.remove('hidden');
}

const music = document.getElementById('music');

document.getElementById('revealBtn').addEventListener('click', ()=>{
  fireworksBurst(6, 1600);
  music.play().catch(()=>{ /* autoplay may be blocked until interaction, this click counts */ });
  setTimeout(()=> goTo('cake'), 400);
});

/* ---- cake scene ---- */
const cakeEl = document.getElementById('cake');
document.getElementById('blowBtn').addEventListener('click', function(){
  cakeEl.classList.add('blown');
  fireworksBurst(8, 2400);
  this.disabled = true;
  setTimeout(()=> goTo('letter'), 1000);
});

/* ---- letter scene ---- */
const envelope = document.getElementById('envelope');
const envelopeHint = document.getElementById('envelopeHint');
const toSlideshowBtn = document.getElementById('toSlideshowBtn');
envelope.addEventListener('click', ()=>{
  if(envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  envelopeHint.classList.add('hidden');
  toSlideshowBtn.classList.remove('hidden');
});
document.getElementById('toSlideshowBtn').addEventListener('click', ()=> goTo('slideshow'));

/* ---- slideshow scene ---- */
const slides = Array.from(document.querySelectorAll('.slide'));
const dotsWrap = document.getElementById('dots');
let currentSlide = 0;
let slideTimer = null;

slides.forEach((_, i)=>{
  const dot = document.createElement('div');
  dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.addEventListener('click', ()=> showSlide(i, true));
  dotsWrap.appendChild(dot);
});
const dots = Array.from(dotsWrap.children);

function showSlide(i, manual){
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (i + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
  if(manual) restartAutoplay();
}
function restartAutoplay(){
  clearInterval(slideTimer);
  slideTimer = setInterval(()=> showSlide(currentSlide + 1), 3200);
}
restartAutoplay();

document.getElementById('toFinalBtn').addEventListener('click', ()=>{
  clearInterval(slideTimer);
  goTo('final');
  fireworksBurst(10, 3000);
});