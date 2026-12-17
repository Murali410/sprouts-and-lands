'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const menu = $('#menu-toggle'), nav = $('#navigation');
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
$$('a',nav).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
window.addEventListener('resize',()=>{if(innerWidth>1050)setMenu(false);});
if('IntersectionObserver' in window){
  const observed=$$('main section[id]');
  const io=new IntersectionObserver(entries=>{
    const current=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(!current)return;
    $$('nav a[href^="#"]').forEach(a=>a.classList.toggle('active',a.hash==='#'+current.target.id && !a.dataset.bookingTab));
  },{rootMargin:'-20% 0px -50% 0px'});
  observed.forEach(el=>io.observe(el));
}
// A visitor can change the mood of the hero using the official day and night artwork.
const timeToggle=$('#time-toggle');
timeToggle.addEventListener('click',()=>{
  const twilight=$('.hero').classList.toggle('twilight');
  timeToggle.setAttribute('aria-pressed',String(twilight));
  $('#time-label').textContent=twilight?'Return to daylight':'Visit at twilight';
  $('.sun-mark').textContent=twilight?'☾':'☀';
});
const characters={
  lily:{name:'Lily',color:'Pink',accent:'#d4779f',description:'A gentle little optimist who sees a reason to smile in every sprouting flower. A lovely friend for a slow, sunny adventure.'},
  bob:{name:'Bob',color:'Light Blue',accent:'#6cafd1',description:'A calm and curious little traveler, happiest beside a winding stream. Bob reminds you that every small discovery matters.'},
  bat:{name:'Bat',color:'Black',accent:'#766a9a',description:'Quiet, thoughtful and full of curiosity, Bat finds beauty in the stillness of the forest and the glow of twilight.'},
  honey:{name:'Honey',color:'Yellow',accent:'#dbab48',description:'A bright little ray of sunshine, Honey brings warmth and cheer to the quietest meadow. Every outing feels a little sweeter.'},
  twinkle:{name:'Twinkle',color:'Rainbow',accent:'#a875c4',description:'A wonderfully colorful dreamer with a playful spirit. Twinkle brings a dash of wonder to every path and new discovery.'}
};
let activeCharacter='lily', activePose='front', position=50, flip=false;
function applyPose(pose){
  activePose=pose;
  const config=characters[activeCharacter];
  const img=$('#companion-preview');
  img.src='assets/'+activeCharacter+'-'+pose+'.webp';
  img.alt=config.name+', '+config.color+' companion, '+pose+' pose';
  $('#stage-status').textContent=pose==='walk'?'WALKING':pose.toUpperCase()+' VIEW';
  $('#stage-character').classList.toggle('walk',pose==='walk');
  $('#stage-character').classList.toggle('left',flip&&pose!=='front');
  $$('.pose').forEach(b=>{
    const selected=b.dataset.pose===pose;
    b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
  });
}
function selectCharacter(key){
  activeCharacter=key;position=50;flip=false;
  const c=characters[key];
  $('#companion-name').textContent=c.name;$('#companion-type').textContent=c.color.toUpperCase()+' COMPANION';
  $('#companion-description').textContent=c.description;
  $('#character-info').style.setProperty('--character-accent',c.accent);
  $('#stage-character').style.left=position+'%';
  $$('.roster').forEach(b=>{
    let selected=b.dataset.character===key;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
  });
  $$('.pose').forEach(b=>{$('img',b).src='assets/'+key+'-'+b.dataset.pose+'.webp';});
  applyPose('front');
}
$$('.roster').forEach(b=>b.addEventListener('click',()=>selectCharacter(b.dataset.character)));
$$('.pose').forEach(b=>b.addEventListener('click',()=>applyPose(b.dataset.pose)));
function stroll(direction){
  flip=direction<0;position=Math.max(20,Math.min(80,position+direction*10));
  applyPose('walk');$('#stage-character').style.left=position+'%';
}
$('#walk-left').addEventListener('click',()=>stroll(-1));$('#walk-right').addEventListener('click',()=>stroll(1));
$('#character-stage').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stroll(e.key==='ArrowLeft'?-1:1);}
});
// Environment names are descriptive promotional nicknames, based on supplied art.
const lands=[
 {name:'Sunlit Meadow',description:'A bright, welcoming place where a winding stream carries you toward rolling green hills.',alt:'Sunlit meadow with stream, grassy hills, and a large tree'},
 {name:'Lanternwood',description:'A forest path at twilight, lit by golden lanterns and the gentle glow of hidden seedlings.',alt:'Moonlit forest with lanterns, garden plots, and a stone bridge'},
 {name:'Windmill Valley',description:'Winding trails, carefully tended gardens, and an old windmill beneath an endless blue sky.',alt:'Sunny farming valley with windmill, crop fields, and paths'},
 {name:'Willowmere',description:'A quiet waterside retreat beneath a willow tree, where the day is slowly turning to dusk.',alt:'Twilight lake with willow tree, dock, and waterfalls'}
];
let landIndex=0;
function showLand(index){
  landIndex=(index+lands.length)%lands.length;
  const land=lands[landIndex], image=$('#land-image');
  image.src='assets/land-'+(landIndex+1)+'.webp';image.alt=land.alt;
  $('#land-name').textContent=land.name;$('#land-description').textContent=land.description;
  $('#land-count').textContent=String(landIndex+1).padStart(2,'0')+' / 04';
  $$('.land-thumb').forEach((b,i)=>{b.classList.toggle('active',i===landIndex);b.setAttribute('aria-pressed',String(i===landIndex));});
}
$$('.land-thumb').forEach(b=>b.addEventListener('click',()=>showLand(+b.dataset.land)));
$('#land-prev').addEventListener('click',()=>showLand(landIndex-1));$('#land-next').addEventListener('click',()=>showLand(landIndex+1));
// Native dialog keeps focus in the lightbox while it is open.
const dialog=$('#lightbox'), shotNames=['Meadow days','Plant & grow','Moonlit magic','Everyday wonders'];
let shotIndex=0, opener=null, scrollStyle='', touchStart=null;
shotNames.forEach((name,i)=>{
  const button=document.createElement('button');button.type='button';button.dataset.index=i;button.setAttribute('aria-label','Show '+name);
  const image=document.createElement('img');image.src='assets/gameplay-'+(i+1)+'.webp';image.alt='';
  button.append(image);button.addEventListener('click',()=>showShot(i));$('.lightbox-thumbs').append(button);
});
function showShot(index){
  shotIndex=(index+shotNames.length)%shotNames.length;
  $('#lightbox-image').src='assets/gameplay-'+(shotIndex+1)+'.webp';
  $('#lightbox-image').alt=$$('.shot img')[shotIndex].alt;
  $('#lightbox-title').textContent=shotNames[shotIndex];$('#lightbox-counter').textContent=(shotIndex+1)+' / 4';
  $$('.lightbox-thumbs button').forEach((b,i)=>{b.classList.toggle('active',i===shotIndex);b.setAttribute('aria-pressed',String(i===shotIndex));});
}
function openGallery(index,button){
  opener=button;showShot(index);scrollStyle=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.showModal();$('#lightbox-close').focus();
}
$$('.shot').forEach(b=>b.addEventListener('click',()=>openGallery(+b.dataset.shot,b)));
$('#lightbox-close').addEventListener('click',()=>dialog.close());
$('#shot-prev').addEventListener('click',()=>showShot(shotIndex-1));
$('#shot-next').addEventListener('click',()=>showShot(shotIndex+1));
dialog.addEventListener('close',()=>{document.body.style.overflow=scrollStyle;if(opener)opener.focus();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showShot(shotIndex+(e.key==='ArrowLeft'?-1:1));}});
$('#lightbox-image').addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX;},{passive:true});
$('#lightbox-image').addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;touchStart=null;if(Math.abs(dx)>40)showShot(shotIndex+(dx<0?1:-1));},{passive:true});
const releaseTime=Date.parse('2027-02-24T15:30:00+05:30');
let countdownTimer;
function updateCountdown(){
  const remaining=Math.max(0,Math.floor((releaseTime-Date.now())/1000));
  const values=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
  ['days','hours','minutes','seconds'].forEach((id,i)=>{$('#'+id).textContent=String(values[i]).padStart(2,'0');});
  if(remaining===0){$('#countdown-message').textContent='The adventure has arrived!';if(countdownTimer)clearInterval(countdownTimer);}
}
updateCountdown();if(Date.now()<releaseTime)countdownTimer=setInterval(updateCountdown,1000);
// All bookings are local to this browser. No backend, payment, or email services.
const STORAGE_KEY='sprouts-and-lands-bookings-v1';
const BOOKING_PLATFORMS=['Steam','Epic Games Store'];
let activeTab='reserve', receipt=null, submitting=false;
const form=$('#booking-form'), lookup=$('#lookup-form');
function readBookings(){
  const raw=localStorage.getItem(STORAGE_KEY);
  if(!raw)return [];
  const records=JSON.parse(raw);
  if(!Array.isArray(records))throw new Error('Invalid storage format');
  return records;
}
function generateReference(records){
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const used=new Set(records.map(r=>String(r.id).toUpperCase()));
  let id;
  do{
    const values=new Uint8Array(8);
    if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(values);else for(let i=0;i<8;i++)values[i]=Math.floor(Math.random()*256);
    id='SL-'+Array.from(values,v=>alphabet[v%alphabet.length]).join('');
  }while(used.has(id));
  return id;
}
function switchTab(tab,{focus=false}={}){
  activeTab=tab;
  $('#confirmation').hidden=true;
  ['reserve','lookup'].forEach(key=>{
    const selected=tab===key;
    $('#'+key+'-tab').setAttribute('aria-selected',String(selected));
    $('#'+key+'-tab').tabIndex=selected?0:-1;
    $('#'+key+'-panel').hidden=!selected;
  });
  if(focus)$('#'+tab+'-tab').focus();
}
$$('[data-tab]').forEach(b=>{
  b.addEventListener('click',()=>switchTab(b.dataset.tab));
  b.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Home'||e.key==='End'){
      e.preventDefault();switchTab(e.key==='Home'?'reserve':e.key==='End'?'lookup':activeTab==='reserve'?'lookup':'reserve',{focus:true});
    }
  });
});
$$('[data-booking-tab]').forEach(a=>a.addEventListener('click',()=>switchTab(a.dataset.bookingTab)));
function error(field,message){
  $('#'+field+'-error').textContent=message;
  const input=field==='name'?$('#full-name'):field==='email'?$('#email'):field==='lookup'?$('#lookup-id'):null;
  if(input)input.setAttribute('aria-invalid',String(Boolean(message)));
  if(field==='platform')$$('input[name="platform"]').forEach(el=>el.setAttribute('aria-invalid',String(Boolean(message))));
}
$('#full-name').addEventListener('input',()=>error('name',''));
$('#email').addEventListener('input',()=>error('email',''));
$$('input[name="platform"]').forEach(el=>el.addEventListener('change',()=>error('platform','')));
$('#lookup-id').addEventListener('input',()=>error('lookup',''));
function bookingDate(value){
  return new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(value))+' IST';
}
function displayReceipt(record,retrieved){
  receipt=record;
  $('#reserve-panel').hidden=true;$('#lookup-panel').hidden=true;$('#confirmation').hidden=false;
  $('#confirmation-title').textContent=retrieved?'Adventure pass found!':'You’re all set!';
  $('#confirmation-message').textContent=retrieved?'Here are your saved booking details.':'A little magic is on its way. Your booking is saved.';
  $('#confirmation-id').textContent=record.id;$('#confirmation-name').textContent=record.name;$('#confirmation-email').textContent=record.email;
  $('#confirmation-platform').textContent=record.platform;$('#confirmation-date').textContent=bookingDate(record.createdAt);
  $('#copy-status').textContent='';$('#copy-id').textContent='Copy ID';
  $('#confirmation-title').tabIndex=-1;$('#confirmation-title').focus({preventScroll:true});
  if($('#confirmation').getBoundingClientRect().top<0||$('#confirmation').getBoundingClientRect().top>innerHeight-100)$('#confirmation').scrollIntoView({block:'start',behavior:'smooth'});
}
form.addEventListener('submit',e=>{
  e.preventDefault();if(submitting)return;
  const name=$('#full-name').value.trim(),email=$('#email').value.trim(),platform=$('input[name="platform"]:checked')?.value;
  const validation={
    name:name?'':'Please enter your full name.',
    email:!email?'Please enter your email address.':!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||!$('#email').validity.valid?'Please enter a valid email address.':'',
    platform:BOOKING_PLATFORMS.includes(platform)?'':'Please choose a platform.'
  };
  for(const [field,message] of Object.entries(validation))error(field,message);
  $('#booking-error').textContent='';
  const invalid=Object.entries(validation).find(([,v])=>v);
  if(invalid){(invalid[0]==='name'?$('#full-name'):invalid[0]==='email'?$('#email'):$('input[name="platform"]')).focus();return;}
  submitting=true;$('#book-btn').disabled=true;
  try{
    const records=readBookings();
    const record={id:generateReference(records),name,email,platform,createdAt:new Date().toISOString()};
    localStorage.setItem(STORAGE_KEY,JSON.stringify([...records,record]));
    form.reset();displayReceipt(record,false);
  }catch(e){$('#booking-error').textContent='Your browser could not save this booking. Please allow local storage and try again.';}
  finally{submitting=false;$('#book-btn').disabled=false;}
});
lookup.addEventListener('submit',e=>{
  e.preventDefault();const id=$('#lookup-id').value.trim().toUpperCase();
  if(!id){error('lookup','Enter your booking reference ID.');$('#lookup-id').focus();return;}
  try{
    const record=readBookings().find(r=>String(r.id).toUpperCase()===id);
    if(!record){error('lookup','No booking found. Check your ID and use the browser you originally booked on.');return;}
    error('lookup','');displayReceipt(record,true);
  }catch(e){error('lookup','Your saved bookings could not be accessed. Please allow local storage and try again.');}
});
$('#reset-booking').addEventListener('click',()=>switchTab(activeTab,{focus:true}));
$('#copy-id').addEventListener('click',async()=>{
  if(!receipt)return;
  try{
    if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(receipt.id);
    else {
      const el=document.createElement('textarea');el.value=receipt.id;document.body.append(el);el.select();const copied=document.execCommand('copy');el.remove();if(!copied)throw Error('Copy unavailable');
    }
    $('#copy-status').textContent='Booking ID copied.';$('#copy-id').textContent='Copied!';
  }catch(e){$('#copy-status').textContent='Copy unavailable. Select the reference ID to copy it manually.';}
});
$('#download-pass').addEventListener('click',()=>{
  if(!receipt)return;
  const content=['SPROUTS AND LANDS — ADVENTURE PASS','Mosslight Studio','', 'Booking ID: '+receipt.id,'Explorer: '+receipt.name,'Email: '+receipt.email,'Platform: '+receipt.platform,'Booked: '+bookingDate(receipt.createdAt),'Release: 24 February 2027, 3:30 PM IST','Price: Free','','Simulated pre-booking. Saved locally in your browser. No actual email is sent.'].join('\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=receipt.id+'-adventure-pass.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
switchTab('reserve');
