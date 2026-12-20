'use strict';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 900px)');
const menuToggle = document.querySelector('#menu-toggle');
const header = document.querySelector('.site-header');
function setMenu(open) {
  header.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', e => {
  if (!menuToggle.contains(e.target)) setMenu(false);
});
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget)) setMenu(false);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (header.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }

});
if ('IntersectionObserver' in window) {
  const appear = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      appear.unobserve(el);
      if (!motion.matches) {
        el.animate([{opacity: .3, transform: 'translateY(18px)'}, {opacity: 1, transform: 'translateY(0)'}],
          {duration: 620, easing: 'cubic-bezier(.15,.55,.3,1)'});
      }
    }
  }, {threshold: 0.12});
  document.querySelectorAll('.section-copy, .plans article, .portrait, .contact .wrap').forEach(el => appear.observe(el));
}

// Enquiry
const form = document.querySelector('#enquiry');
const thanks = document.querySelector('#thanks');
const failure = form.querySelector('.failure');
const submit = form.querySelector('[type=submit]');
const plan = form.querySelector('[name=system]');
const endpoint = 'https://script.google.com/macros/s/AKfycbx_141aM2ScfatbVVNIKuMaOFJqYnDo011RJGpwKUIs0l6BhMWX7W-MrhPDPx0a0gZr/exec';

function showEnquiry() {
  form.hidden = false;
  thanks.hidden = true;
}
document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  showEnquiry();
  if (link.dataset.contact && !submit.disabled) plan.value = link.dataset.contact;
}));
thanks.querySelector('button').addEventListener('click', () => {
  showEnquiry();
  form.elements.namedItem('name').focus();
});
form.querySelectorAll('[name=name],[name=details]').forEach(input => {
  input.addEventListener('input', () => input.setCustomValidity(input.value.trim() ? '' : 'Please fill in this field.'));
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (submit.disabled || !form.reportValidity()) return;
  const data = new FormData(form);
  const message = 'AI consultation: ' + data.get('system') + '\n\n' + data.get('details').trim();
  data.set('details', message);
  data.delete('system');
  data.set('gclid', new URLSearchParams(location.search).get('gclid') || '');
  const emailText = [message, data.get('name'), data.get('email'), data.get('website'), data.get('phone')].filter(Boolean).join('\n');
  document.querySelector('#alternate').href = 'mailto:ilia@relevantify.com?subject=Offline%20AI%20consultation&body=' + encodeURIComponent(emailText);
  failure.hidden = true;
  submit.disabled = true;
  submit.textContent = 'Sending…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(endpoint, {method: 'POST', body: data, signal: controller.signal});
    if (!response.ok) throw new Error('Submission failed');
    const text = await response.text();
    if (/^\s*</.test(text) || /^\s*(error|failure)/i.test(text)) throw new Error('Unexpected reply');
    if (/^\s*\{/.test(text)) {
      const result = JSON.parse(text);
      if (result.success === false || result.error || /^(error|failed|failure)$/i.test(result.result || result.status)) throw new Error('Rejected');
    }
    form.reset();
    form.hidden = true;
    thanks.hidden = false;
    thanks.querySelector('button').focus();
  } catch {
    failure.hidden = false;
    failure.scrollIntoView({block: 'nearest'});
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
    submit.textContent = 'Send my enquiry';
  }
});

// The gallery loads only the photo the visitor opens.
const photos = [
 ['mist','Cloud settling between two green hills'],
 ['sun','Sunbeams over fields along the Irish coast'],
 ['light','The old lighthouse above the coast at Wicklow Head'],
 ['20241028_145747','The stone lighthouse seen across the fields'],
 ['DSC09696','Two sheep above a quiet sea'],
 ['DSC09730','Towering clouds over a farmhouse and pasture'],
 ['DSC09810','A patchwork of fields beyond a forest'],
 ['DSC09814','An upland valley framed by heather'],
 ['DSC09826','Woodland and a sandy lakeshore'],
 ['lake','A view of the lake between the ferns'],
 ['DSC09834','A white farmhouse at the bottom of a valley'],
 ['IMG_20210707_113441','Sunlight on a hillside beneath the mist'],
 ['IMG_20210730_181951','Sheep on a lane overlooking the coast'],
 ['IMG_20220820_191449','A view across the bay beneath the clouds'],
 ['IMG_20251221_150809','A farm on a winter afternoon']
];
const gallery=document.querySelector('#photos');
let currentPhoto=0;
function selectPhoto(n) {
  currentPhoto=(n+photos.length)%photos.length;
  const [file,description]=photos[currentPhoto];
  const img=gallery.querySelector('img');
  img.alt=description;
  img.src='assets/ireland/'+file+'.webp';
  gallery.querySelector('span').textContent=(currentPhoto+1)+' / '+photos.length;
}
document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{
  selectPhoto(Number(button.dataset.gallery));
  gallery.showModal();
}));
gallery.querySelector('.close').onclick=()=>gallery.close();
gallery.querySelector('#next').onclick=()=>selectPhoto(currentPhoto+1);
gallery.querySelector('#prev').onclick=()=>selectPhoto(currentPhoto-1);
gallery.onkeydown=e=>{
  if(e.key==='ArrowRight')selectPhoto(currentPhoto+1);
  if(e.key==='ArrowLeft')selectPhoto(currentPhoto-1);
};
let touchX;
gallery.ontouchstart=e=>{touchX=e.changedTouches[0].clientX};
gallery.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-touchX;
  if(Math.abs(delta)>56)selectPhoto(currentPhoto-Math.sign(delta));
};
gallery.addEventListener('click',e=>{
  if(e.target!==gallery)return;
  const rect=gallery.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)gallery.close();
});

// Keep natural, readable sections for short screens and reduced motion.
const work = document.querySelector('.work');
const frame = work.querySelector('.work-frame');
const episodes = [...frame.querySelectorAll('.episode')];
const links = [...frame.querySelectorAll('.work-steps a')];
const lens = frame.querySelector('.portal-lens');
const ticket = lens.querySelector('.invoice');
const advance = frame.querySelector('.explore');
const cameraButton = frame.querySelector('.camera');
const scenes = episodes.map((section,i) => {
  const marker = document.createElement('div');
  marker.className = 'chapter-stop';
  marker.style.top = (i*100)+'svh';
  work.append(marker);
  return {section,marker,id:section.id,scenery:section.querySelector('.scenery'),
    photo:section.querySelector('.scenery img'), copy:section.querySelector('.work-copy'),
    visual:section.querySelector('.work-visual')};
});
const ease = n => {const t=Math.min(1,Math.max(0,n));return t*t*(3-2*t)};
let pinned=false, active=-1, paintId=0, previous=-1;
function drawWork() {
  paintId=0;
  if (!pinned) return;
  const h=frame.offsetHeight, y=-work.getBoundingClientRect().top;
  const p=Math.min(scenes.length-1,Math.max(0,y/h));
  if (p===previous) return;
  previous=p;
  const index=Math.round(p);
  if (active!==index){
    active=index;
    scenes.forEach(({section},i)=>{
      section.inert=i!==index;
      if (i===index) links[i].setAttribute('aria-current','step');
      else links[i].removeAttribute('aria-current');
    });
    cameraButton.dataset.gallery=episodes[index].dataset.photo;
    advance.href=links[index+1]?.hash || '#faq';
    advance.lastElementChild.textContent=index===scenes.length-1?'Common questions':index===3?'Follow the file':'Keep scrolling';
  }
  scenes.forEach(({section,scenery,photo,copy,visual},i)=>{
    const delta=p-i, distance=Math.abs(delta);
    section.style.visibility=distance>=1?'hidden':'visible';
    if (distance>=1) return;
    // A widening circular window opens onto the next landscape.
    const arrival=i===4?ease((delta+.78)/.31):ease((delta+.8)/.61);
    scenery.style.clipPath=arrival===1?'none':'circle('+(arrival*105)+'vmax at var(--window) 50%)';
    photo.style.transform='scale('+(1+.14*distance)+')';
    const amount=ease((distance-.30)/.40);
    const shift=Math.sign(delta)*amount;
    copy.style.transform='translate3d(0,'+(-54*shift)+'px,0)';
    if(i===3){
      // Keep the landscape in the lens continuous as we pass through it.
      const dive=ease((delta-.06)/.6);
      const zoom=delta>=.7?1:1+4*dive*dive;
      const offset=mobile.matches?'0,'+(-17*dive)+'svh':(-22*dive)+'vw,0';
      lens.style.transform='translate3d('+offset+',0) scale('+zoom+')';
      lens.style.opacity=(1-ease((delta-.38)/.32))*ease((delta+.6)/.22);
      ticket.style.opacity=1-ease((delta-.08)/.25);
      copy.style.opacity=1-ease((distance-.2)/.26);
      return;
    }
    if(i>3){
      visual.style.setProperty('--shift',(-delta*2.7)+'s');
      visual.style.transform='scale('+(1-.16*amount)+') translateY('+(-shift*24)+'px)';
      return;
    }
    visual.style.transform='perspective(1100px) translate3d(0,'+(52*shift)+'px,'+(-210*amount)+'px) rotateY('+(shift*19)+'deg)';
  });
}
function requestWork() {
  if (pinned && !paintId) paintId=requestAnimationFrame(drawWork);
}
function fitWork() {
  // The natural height includes header clearance and room for the story controls.
  const fits=!motion.matches && episodes.every(s=>s.offsetHeight<=frame.querySelector('.measure-screen').offsetHeight+1);
  if (fits!==pinned) {
    pinned=fits;
    work.classList.toggle('pinned',pinned);
    for(const {section,marker,id,photo,copy,visual,scenery} of scenes) {
      (pinned?section:marker).removeAttribute('id');
      (pinned?marker:section).id=id;
      section.inert=false;
      for(const node of [section,photo,copy,visual,scenery])node.removeAttribute('style');
    }
    lens.removeAttribute('style');
    ticket.removeAttribute('style');
    active=-1;
  }
  previous=-1;
  requestWork();
}
const measureScreen=document.createElement('div');
measureScreen.className='measure-screen';
frame.append(measureScreen);
const workSize=new ResizeObserver(fitWork);
workSize.observe(measureScreen);
episodes.forEach(s=>workSize.observe(s));
addEventListener('scroll',requestWork,{passive:true});
motion.addEventListener('change',fitWork);
fitWork();
drawWork();

for(const button of document.querySelectorAll('.file-preview')) {
  const doc=document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click',()=>doc.showModal());
  doc.addEventListener('click',e=>{
    if (e.target!==doc) return;
    const r=doc.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) doc.close();
  });
}
