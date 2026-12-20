import {Scene, Group, PerspectiveCamera} from 'three';
import {CSS3DRenderer,CSS3DObject} from 'three/addons/renderers/CSS3DRenderer.js';

const $ = s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(a,b,n){
  const t=clamp((n-a)/(b-a));
  return t*t*(3-2*t);
}
const stage=$('.screen'), door=$('.door'), lake=$('.landscape'), box=$('#objects'), beyond=$('.beyond');
const copy=[...stage.querySelectorAll('.beat')], steps=[...stage.querySelectorAll('.steps a')];
const trail=$('.trail'), header=$('.site-header'), explore=$('.explore');
const canvas=$('#dust'), ink=canvas.getContext('2d');
const renderer=new CSS3DRenderer({element:$('#objects')});
const world=new Scene(), camera=new PerspectiveCamera(2*Math.atan(425/1450)*180/PI,1,1,6000);
const tower=new Group(), z440=new Group(), drives=[new Group(),new Group()];
world.add(tower,z440,...drives);

// Each physical plane has its own UV-unwrapped photograph or procedural finish.
function plane(parent,name,w,h,x,y,z,rx=0,ry=0){
  const node=document.createElement('div');
  node.className='facet '+name;
  node.style.width=w+0.8+'px';
  node.style.height=h+0.8+'px';
  const face=new CSS3DObject(node);
  face.position.set(x,y,z);
  face.rotation.set(rx,ry,0);
  parent.add(face);
  return node;
}
function casing(parent,w,h,d,names){
  const [front,side,top,opposite]=names;
  const panel=plane(parent,front,w,h,0,0,d/2);
  plane(parent,side,d,h,-w/2,0,0,0,-PI/2);
  plane(parent,opposite,d,h,w/2,0,0,0,PI/2);
  plane(parent,top,w,d,0,h/2,0,-PI/2);
  plane(parent,opposite,w,d,0,-h/2,0,PI/2);
  plane(parent,opposite,w,h,0,0,-d/2,0,PI);
  return panel;
}
casing(tower,122,270,292,['grille','brushed','intake','steel']);
casing(z440,100,236,250,['z440-front','z440-side','z440-top','steel']);
const sata=casing(drives[0],162,230,15,['drive','rim','rim','rim']);
sata.innerHTML='<div class="label"><img alt="" src="assets/relevantify.svg"><strong>SSD</strong><small>2.5″ SATA</small><b></b></div><i></i>';
const nvme=casing(drives[1],65,234,4,['board','rim','rim','rim']);
nvme.innerHTML='<i class="ic"></i><i class="ic"></i><i class="ic"></i><strong>NVMe</strong><i class="pins"></i>';
let w,h,d,x,y,top,compact;
function measure(){
  lastCaption=-1;
  w=stage.clientWidth;h=stage.clientHeight;d=door.offsetWidth;
  x=door.offsetLeft;y=door.offsetTop; compact=x<w*.6;
  top=$('#story').getBoundingClientRect().top+scrollY;
  renderer.setSize(1.7*d,1.7*d);
  const ratio=Math.min(devicePixelRatio,1.5,1900/w);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  ink.setTransform(ratio,0,0,ratio,0,0);
}
let seed=17;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const stars=Array.from({length:530},()=>[random()*PI*2,random(),random(),random()]);
function flare(u,v,r){
  ink.save();ink.translate(u,v);
  const glow=ink.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,'white');glow.addColorStop(.12,'#e1faffc4');glow.addColorStop(1,'#96ccff00');
  ink.fillStyle=glow;ink.fillRect(-r,-r,r*2,r*2);
  ink.scale(2,.07);ink.fillRect(-r,-r,r*2,r*2);
  ink.restore();
}
function particles(t,warp,night,scale,dx,dy,p,q){
  ink.clearRect(0,0,w,h);
  const count=compact?270:530;
  if(warp>.05){
    const glow=ink.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,d*.86);
    glow.addColorStop(0,'#f5fbff');glow.addColorStop(.4,'#ffecf6bd');glow.addColorStop(1,'#abbfff00');
    ink.globalAlpha=warp**5*.84;ink.fillStyle=glow;ink.fillRect(0,0,w,h);
  }
  ink.fillStyle=night>.5?'#2872c7':'#ffffff';ink.strokeStyle=night>.55?'#255591':'#c8e4ff';
  for(let i=0;i<count;i++){
    const [a,k,l,j]=stars[i];
    const theta=a+t*.007*(j-.3);
    const dist=((k+.54*p+t*.0015)%1);
    const r=(.44-.25*warp+1.6*dist**2)*d+(night-.4)*.3*d*j;
    const sx=q+cos(theta)*r,sy=y+dy+sin(theta)*r;
    if(sx<0||sx>w||sy<0||sy>h) continue;
    const size=.5+1.65*l*l;
    ink.globalAlpha=(.44+.48*j)*(.73+.27*cos(t+j*12))*(night+.85*(1-night)*Math.max(.26,1-dist*1.55));
    if(warp>.02){
      ink.beginPath();ink.moveTo(sx,sy);
      ink.lineTo(sx-warp*r*j*.36*cos(theta),sy-warp*r*j*.36*sin(theta));
      ink.lineWidth=size*.7;ink.stroke();
    }else ink.fillRect(sx,sy,size,size);
  }
  if(night<1){
    ink.globalAlpha=1-night;
    for(const angle of [3.9,.66,1.46]){
      const a=angle+.13*sin(.31*t+angle);
      flare(x+dx+.5*d*scale*cos(a),y+dy+.5*d*scale*sin(a),d*.055);
    }
  }
  if(night>0){
    ink.save();ink.translate(q,y);ink.rotate(.6*p-.52);
    for(let i=0;i<3;i++){
      ink.globalAlpha=night*(.22-.065*i);
      ink.beginPath();ink.lineWidth=1;
      ink.ellipse(0,0,(.53+i*.073)*d,(.53+i*.031)*d,0,0,PI*2);
      ink.stroke();
      const a=i*2+.06*t+p;
      ink.globalAlpha=night*.9;ink.fillStyle='#2775f2';ink.beginPath();
      ink.arc(cos(a)*(.53+i*.073)*d,sin(a)*(.53+i*.031)*d,i===0?4:2.5,0,PI*2);ink.fill();
    }
    ink.restore();
  }
  ink.globalAlpha=1;
}
let active=-1,lastCaption=-1;
function captions(p){
  if(p===lastCaption)return;
  lastCaption=p;
  const next=Math.round(p);
  if(next!==active){
    active=next;
    copy.forEach((node,i)=>{
      node.inert=i!==active;
      if(i===active)steps[i].setAttribute('aria-current','step');
      else steps[i].removeAttribute('aria-current');
    });
    explore.href=['#offline','#drives','#about'][active];
    explore.lastElementChild.textContent=['Scroll to explore','Keep scrolling','Meet Ilia'][active];
  }
  trail.style.transform='scaleX('+p/2+')';
  copy.forEach((node,i)=>{
    const rel=p-i;
    node.style.opacity=1-smooth(.23,.5,Math.abs(rel));
    node.style.transform='translate3d(0,calc(-50% - '+(Math.max(-.5,Math.min(.5,rel))*(compact?65:125))+'px),0)';
  });
}
let mx=0,my=0,px=0,py=0;
function render(p,t){
  const dive=smooth(.08,.89,p);
  const night=smooth(.36,.76,p);
  const split=smooth(1.13,1.9,p);
  const warp=sin(PI*dive), dx=(w/2-x)*warp,dy=(h/2-y)*warp*.56;
  const scale=1+4.8*dive*dive;
  door.style.visibility=night===1?'hidden':'visible';
  if(night<1){
    door.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
    lake.style.transform='scale('+(1+.92*dive)+')';
  }
  beyond.style.opacity=night;
  document.body.classList.toggle('bright',night>.5);
  captions(p);
  const q=x+(w-2*x)*smooth(.23,.81,p)*(1-smooth(1.24,1.78,p));
  box.style.transform='translate3d('+(q-x)+'px,'+dy+'px,0)';
  particles(t,warp,night,scale,dx,dy,p,q);
  const orbit=.59*warp-.62*sin(PI*split);
  const distance=1450-315*dive+110*warp;
  camera.position.set(sin(orbit)*distance,warp*430+sin(PI*split)*355,cos(orbit)*distance);
  camera.lookAt(0,0,0);
  const float=sin(t*.95)*5;
  // Reveal the smaller workstation during the dive, then clear the stage for the drives.
  const pair=smooth(.46,.93,p)*(1-smooth(1.13,1.52,p));
  tower.position.set(87*pair-96*split,float+warp*32+100*split+10*pair,-960*split-28*pair);
  tower.rotation.set(.195+.04*sin(.57*t)+my*.105-.085*dive,
      .57+px*(.14-.067*pair)+.05*sin(.49*t)-.19*dive+.56*split,
      -.153+.025*sin(.56*t)+dive*.22-.34*split,'ZXY');
  tower.scale.setScalar(1-.28*split-.19*pair);
  z440.visible=pair>.001;
  if(z440.visible){
    z440.position.set(-108-136*(1-pair),-18+sin(t*.95+1.6)*5-58*(1-pair),-235+242*pair);
    z440.rotation.set(.135+.03*cos(.67*t)+my*.07,.33+px*.065+.045*sin(.49*t)-.48*(1-pair),
      -.08+.022*sin(.56*t)-.13*(1-pair),'ZXY');
    z440.scale.setScalar(.52+.28*pair);
    z440.children.forEach(o=>{o.element.style.opacity=smooth(.1,.8,pair)});
  }
  tower.children.forEach(o=>{o.element.style.opacity=1-smooth(.72,.99,split)});
  drives.forEach((unit,i)=>{
    unit.visible=split>.015;
    if(!unit.visible)return;
    const sign=i===0?-1:1;
    unit.position.set((i?81:-32)*split,(-sign*32-1)*split+float,-145+(i?252:125)*split);
    unit.rotation.set(.17+my*.13+.04*sin(t),1.52*(1-split)+sign*.35+px*.23,
        -.04-sign*.29*split+.024*sin(t),'ZXY');
    unit.scale.setScalar(.32+.68*split);
  });
  renderer.render(world,camera);
}
let frame=0,last=-100,dirty=true,progress=null;
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
function loop(now){
  frame=0;
  const position=(scrollY-top)/h;
  header.classList.toggle('solid',position>2.17);
  if(position>3.2){progress=2;return;}
  if(dirty||now-last>=32){
    let p=Math.max(0,Math.min(2,position));
    if(reduced.matches)p=Math.round(p);
    if(!reduced.matches && progress!==null && Math.abs(progress-p)<.6 && Math.abs(progress-p)>.0004){
      const eased=progress+(p-progress)*(1-Math.exp(-Math.max(8,now-last)/47));
      dirty=true;
      p=eased;
    }else dirty=false;
    progress=p;
    px=reduced.matches?0:px+(mx-px)*.086;py=reduced.matches?0:py+(my-py)*.086;
    render(p,reduced.matches?0:now/1000);last=now;
  }
  if(!reduced.matches)request();
}
function update(){dirty=true;request()}
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){mx=(e.clientX/w-.5)*2;my=(e.clientY/h-.5)*2}
},{passive:true});
addEventListener('scroll',update,{passive:true});
document.addEventListener('visibilitychange',update);
reduced.addEventListener('change',update);
new ResizeObserver(()=>{measure();update()}).observe(stage);
measure();render(0,0);update();
Promise.all(['front','side','top'].map(name=>{
  const img=new Image();img.src='assets/'+name+'.webp';return img.decode();
})).then(()=>{$('#objects').style.visibility='visible';$('.poster').hidden=true}).catch(()=>{});
