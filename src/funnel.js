// Three.js projection with a lightweight canvas compositor, including on devices without WebGL.
import { PerspectiveCamera, Vector3, Matrix4, Euler } from 'three';

const canvas = document.querySelector('.visual canvas');
const ctx = canvas.getContext('2d');
const pause = document.querySelector('#pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const camera = new PerspectiveCamera(38, 1, .1, 50);
camera.position.z = 8;
camera.updateMatrixWorld();
const transform = new Matrix4();
const point = new Vector3();
const rotation = new Euler();
const tau = Math.PI * 2;
const {sin, cos} = Math;
let elapsed = 0, last = 0, frame, visible = false, paused = reduced.matches;
let tilt = 0, target = 0;

// Draw in a 600-unit square so line weights and the glow scale with the canvas.
function project(radius, angle, height) {
  point.set(radius * cos(angle), height, radius * sin(angle))
    .applyMatrix4(transform).project(camera);
  point.x = 300 + point.x * 300;
  point.y = 300 - point.y * 300;
  return point;
}

function glow(x, y, size, colour) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(x-size, y-size, size*2, size*2);
}

function ring(radius, height, colour, weight) {
  ctx.beginPath();
  for (let i=0; i<=120; i++) {
    const {x,y} = project(radius, tau*i/120, height);
    ctx.lineTo(x,y);
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = weight;
  ctx.stroke();
}

// Flow from the wide rim to the centre of a small target below.
function funnel(t, angle, offset=0) {
  const radius = .14 + 1.94 * (1-t)**1.55 + offset;
  return project(radius, angle + t*7.8, 1.28 - 2.85*t);
}

const particles = Array.from({length:850}, () => ({
  phase:Math.random(), angle:Math.random()*tau, speed:.055 + Math.random()*.09,
  offset:(Math.random()-.5)*.62, size:.45 + Math.random()**4*1.9
}));

function draw() {
  ctx.clearRect(0,0,600,600);
  ctx.globalCompositeOperation = 'lighter';
  transform.makeRotationFromEuler(rotation.set(.52+tilt*.18,elapsed*.21,.11+.045*sin(elapsed*.49)));
  glow(300,250,265,'#1059b855');
  for (let i=0;i<4;i++) {
    ring(2.08+i*.035,1.28-i*.018,i===0?'#d9faff':'#57ceff66',i===0?2:1);
  }
  for (let i=1;i<=20;i++) {
    const t=i/21;
    ring(.14+1.94*(1-t)**1.55,1.28-2.85*t,'#6bcaff2b',.85);
  }
  // Closely spaced filaments make three translucent, twisting bands.
  for (let band=0;band<3;band++) {
    for (let j=0;j<24;j++) {
      ctx.beginPath();
      for (let i=0;i<=105;i++) {
        const t=i/105;
        const {x,y}=funnel(t,band*tau/3 + j*.025 - elapsed*.52, j*.003);
        ctx.lineTo(x,y);
      }
      ctx.strokeStyle = j===0 ? '#a7edffca' : ['#198fff32','#536eff2b','#26bcff28'][band];
      ctx.lineWidth = j===0 ? 1.7 : 1;
      ctx.stroke();
    }
  }
  for (const p of particles) {
    const t=(p.phase+elapsed*p.speed)%1;
    const {x,y}=funnel(t,p.angle-elapsed*.52,p.offset*(1-t));
    ctx.globalAlpha=Math.min(1,t*20,(1-t)*9);
    ctx.fillStyle='#98dcff';
    ctx.beginPath();
    ctx.arc(x,y,p.size,0,tau);
    ctx.fill();
    if (p.size>1.8) glow(x,y,10,'#289cffbb');
  }
  ctx.globalAlpha=1;
  for (let i=1;i<=4;i++) ring(.22*i,-2.05,'#68caff88',1.25);
  const {x,y}=project(0,0,-2.05);
  glow(x,y,65,'#278bffcc');
  glow(x,y,18,'#d7faff');
  const lead=project(0,0,-1.57-(elapsed%1)*.48);
  glow(lead.x,lead.y,10,'#ffffff');
}

function animate(now) {
  if (now-last >= 1000/40) {
    elapsed += Math.min(.055,(now-last)/1000);
    last=now;
    tilt+=(target-tilt)*.07;
    draw();
  }
  frame=requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(frame);
  pause.hidden=false;
  pause.textContent=paused?'▶':'Ⅱ';
  pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if (visible && !paused && !document.hidden) frame=requestAnimationFrame(animate);
}
pause.addEventListener('click',()=>{paused=!paused;sync()});
reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
document.addEventListener('visibilitychange',sync);
document.querySelector('.pitch').addEventListener('pointermove',event=>{
  target=event.clientY/innerHeight*2-1;
});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
new ResizeObserver(()=>{
  canvas.width=canvas.height=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
  ctx.scale(canvas.width/600,canvas.width/600);
  draw();
}).observe(canvas);
