(() => {
  'use strict';
  // Optional promotional experiences use browser storage; booking is separate.
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const stateKey = 'sprouts-and-lands-adventure-v2';
  const allowedSeeds = ['goldseed', 'bulb', 'seedbag'];
  const seedNames = {goldseed:'Sun seed',bulb:'Moon bulb',seedbag:'Meadow seed'};
  const defaultState = () => ({plots:[null,null,null],stamps:[false,false,false,false],friend:'lily',paused:false});
  let journey = defaultState();
  try {
    const raw = JSON.parse(localStorage.getItem(stateKey) || 'null');
    if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.plots) && raw.plots.length === 3) journey.plots = raw.plots.map(plot => plot && allowedSeeds.includes(plot.seed) && [1,2,3].includes(plot.stage) ? {seed:plot.seed,stage:plot.stage} : null);
      if (Array.isArray(raw.stamps) && raw.stamps.length === 4) journey.stamps = raw.stamps.map(value => value === true);
      if (Object.prototype.hasOwnProperty.call(characters,raw.friend)) journey.friend = raw.friend;
      journey.paused = raw.paused === true;
    }
  } catch { /* browsing without storage is supported for the optional mini-game */ }
  function saveJourney() {
    try { localStorage.setItem(stateKey,JSON.stringify(journey)); } catch { /* optional progress stays in memory */ }
  }
  const motionButton = one('#motion-toggle');
  const hero = one('.hero');
  const motionOff = () => journey.paused || motionMedia.matches;
  function updateMotion() {
    document.documentElement.classList.toggle('motion-paused',motionOff());
    motionButton.setAttribute('aria-pressed',String(motionOff()));
    one('#motion-label').textContent=motionOff()?'Motion off':'Pause motion';
    motionButton.title=motionMedia.matches?'Motion is reduced by your device settings':motionOff()?'Resume animations':'Pause ambient animations';
    if (motionOff()) {hero.style.setProperty('--hero-x','0px');hero.style.setProperty('--hero-y','0px');}
  }
  motionButton.addEventListener('click',()=>{
    journey.paused=!journey.paused;saveJourney();updateMotion();
  });
  motionMedia.addEventListener('change',updateMotion);updateMotion();
  // Cinematic camera movement follows the pointer without moving the text.
  hero.addEventListener('pointermove',event=>{
    if (motionOff() || event.pointerType !== 'mouse') return;
    const rect=hero.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width-.5;
    const y=(event.clientY-rect.top)/rect.height-.5;
    hero.style.setProperty('--hero-x',x*-20+'px');
    hero.style.setProperty('--hero-y',y*-16+'px');
  });
  hero.addEventListener('pointerleave',()=>{
    hero.style.setProperty('--hero-x','0px');hero.style.setProperty('--hero-y','0px');
  });
  for(let i=0;i<12;i++){
    const glow=document.createElement('i');
    glow.style.setProperty('--left',38+(i*17)%61+'%');
    glow.style.setProperty('--top',12+(i*23)%76+'%');
    glow.style.setProperty('--delay',-i*.63+'s');
    one('.fireflies').append(glow);
  }
  let waiting=false;
  function progress() {
    if(waiting)return;waiting=true;
    requestAnimationFrame(()=>{
      const max=document.documentElement.scrollHeight-innerHeight;
      one('#journey-progress').style.transform='scaleX('+Math.max(0,Math.min(1,max ? scrollY/max : 0))+')';
      waiting=false;
    });
  }
  addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
  if ('IntersectionObserver' in window && !motionOff()) {
    const targets=all('.section-heading,.about-copy,.about-art,.garden-intro,.garden-board,.ticket-art,.release-inner,.gameplay-grid,.companion-layout,.companion-roster,.feature-grid,.land-view,.journal-strip');
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');io.unobserve(entry.target);}});
    },{threshold:.10,rootMargin:'0px 0px 45px 0px'});
    targets.forEach(target=>{target.classList.add('reveal-item');io.observe(target);});
  }
  function burst(target,amount=12) {
    if(motionOff())return;
    const rect=target.getBoundingClientRect(), colors=['#f3dc85','#d5ec9d','#f0b4c7','#bde4ed'];
    for(let i=0;i<amount;i++){
      const spark=document.createElement('span');spark.className='burst-particle';spark.setAttribute('aria-hidden','true');
      const angle=i/amount*Math.PI*2,distance=22+Math.random()*58;
      spark.style.setProperty('--spark-x',rect.left+rect.width*.5+'px');
      spark.style.setProperty('--spark-y',rect.top+rect.height*.5+'px');
      spark.style.setProperty('--spark-dx',Math.cos(angle)*distance+'px');
      spark.style.setProperty('--spark-dy',Math.sin(angle)*distance+'px');
      spark.style.setProperty('--spark-color',colors[i%colors.length]);
      document.body.append(spark);setTimeout(()=>spark.remove(),760);
    }
  }
  const greetings={lily:'Hello, little explorer!',bob:'Let’s follow the stream!',bat:'The stars are waiting.',honey:'Here comes the sunshine!',twinkle:'A little sparkle for you!'};
  function updateFriend(key) {
    journey.friend=key;saveJourney();
    one('#garden-avatar').src='assets/'+key+'-front.webp';
    one('#garden-friend').textContent=characters[key].name+'’s garden';
  }
  all('[data-hero-character]').forEach(button=>{
    button.addEventListener('click',()=>{
      const key=button.dataset.heroCharacter;
      selectCharacter(key);updateFriend(key);burst(button);
      one('#companions').scrollIntoView({behavior:motionOff()?'auto':'smooth',block:'start'});
    });
  });
  all('.roster').forEach(button=>{
    button.addEventListener('click',()=>{updateFriend(button.dataset.character);burst(button,7);});
  });
  if(journey.friend!=='lily')selectCharacter(journey.friend);
  updateFriend(journey.friend);
  let greetingTimer;
  one('#stage-pet').addEventListener('click',()=>{
    const reaction=one('#companion-reaction'),stage=one('#stage-character');
    clearTimeout(greetingTimer);
    reaction.textContent=greetings[activeCharacter];reaction.classList.add('show');
    stage.classList.remove('reacting');void stage.offsetWidth;stage.classList.add('reacting');
    burst(one('#companion-preview'));
    greetingTimer=setTimeout(()=>{reaction.classList.remove('show');stage.classList.remove('reacting');},2500);
  });
  // Plant three plots and tend them to bloom.
  let selectedTool='goldseed';
  const plotButtons=all('.garden-plot'),tools=all('.garden-tool');
  function gardenMessage(message){one('#garden-status').textContent=message;}
  function setTool(tool) {
    selectedTool=tool;
    tools.forEach(button=>{const selected=button.dataset.tool===tool;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
    gardenMessage(tool==='water'?'Water a planted plot. Each seed needs two drinks.':seedNames[tool]+' selected. Tap a free plot to plant.');
  }
  function renderGarden() {
    plotButtons.forEach((button,index)=>{
      const plot=journey.plots[index],stage=plot?.stage||0;
      button.dataset.stage=stage;
      const icon=stage===0?'seedbag':stage===1?plot.seed:stage===2?'sprout':'bloom';
      one('.plant-icon img',button).src='assets/icon-'+icon+'.webp';
      const label=['Plant here','Planted · 0/2','Growing · 1/2','Blooming!'][stage];
      one('.plot-label',button).textContent=label;
      one('.plot-water',button).textContent=stage===3?'✦':'';
      button.setAttribute('aria-label','Plot '+(index+1)+', '+(plot?seedNames[plot.seed]+', '+label:'empty. Plant here.'));
    });
    const count=journey.plots.filter(p=>p?.stage===3).length;
    one('#garden-goal').textContent=count+' / 3 blooming';
    one('#garden-rank').textContent=count===3?'Gardener Star earned!':'Keep tending!';
    one('#garden-quest-text').textContent=count===3?'Gardener Star earned!':'Sprout 3 seedlings';
    one('.garden-progress').setAttribute('aria-valuenow',String(count));
    one('#garden-progress-fill').style.width=count/3*100+'%';
  }
  tools.forEach(button=>button.addEventListener('click',()=>setTool(button.dataset.tool)));
  plotButtons.forEach((button,index)=>{
    button.addEventListener('click',()=>{
      const plot=journey.plots[index];
      if(!plot){
        if(selectedTool==='water'){gardenMessage('This plot is empty. Choose a seed first.');return;}
        journey.plots[index]={seed:selectedTool,stage:1};
        gardenMessage(seedNames[selectedTool]+' planted! Select Water to help it sprout.');
      } else if(plot.stage===3){
        gardenMessage('This little sprout is already blooming. Lovely work!');burst(button,7);return;
      } else if(selectedTool!=='water'){
        gardenMessage('This seed needs water! Choose the watering can.');return;
      } else {
        plot.stage++;
        gardenMessage(plot.stage===2?'A little sprout appeared! Water once more.':'Your sprout is blooming!');
      }
      const done=journey.plots.every(item=>item?.stage===3);
      if(done)gardenMessage('Gardener Star earned! Your three sprouts are blooming beautifully.');
      saveJourney();renderGarden();button.classList.remove('growing');void button.offsetWidth;button.classList.add('growing');
      burst(button,done?22:12);setTimeout(()=>button.classList.remove('growing'),700);
    });
  });
  one('#garden-reset').addEventListener('click',()=>{
    journey.plots=[null,null,null];saveJourney();renderGarden();setTool('goldseed');
    gardenMessage('Your garden is ready for a fresh beginning.');
  });
  renderGarden();
  if(journey.plots.every(plot=>plot?.stage===3))gardenMessage('Gardener Star earned! Your little garden is blooming.');
  // Discover each environment and collect a distinct stamp.
  const stampNames=['Meadow','Forest','Valley','Lake'];
  const discoverButton=one('#land-discovery'),journalButtons=all('.journal-stamp');
  function renderJournal() {
    const found=journey.stamps.filter(Boolean).length;
    one('#journal-count').textContent=found+'/4';
    one('#journal-status').textContent=found===4?'All four lands discovered! Your explorer badge is ready.':found===0?'Collect a stamp in each of the four lands.':(4-found)+' more '+(found===3?'land':'lands')+' to discover.';
    journalButtons.forEach((button,index)=>{
      const collected=journey.stamps[index];
      button.classList.toggle('found',collected);
      button.setAttribute('aria-label','Visit '+lands[index].name+(collected?', stamp collected':', stamp not collected'));
    });
    const collected=journey.stamps[landIndex];
    discoverButton.classList.toggle('collected',collected);
    one('#land-discovery-text').textContent=collected?stampNames[landIndex]+' stamp collected':'Collect '+stampNames[landIndex].toLowerCase()+' stamp';
    discoverButton.setAttribute('aria-label',collected?stampNames[landIndex]+' stamp collected':'Collect '+stampNames[landIndex]+' stamp');
    one('#journal-download').hidden=found!==4;
  }
  function landChanged(){
    const view=one('.land-view');view.classList.remove('land-transition');void view.offsetWidth;view.classList.add('land-transition');
    renderJournal();
  }
  all('.land-thumb,#land-prev,#land-next').forEach(button=>button.addEventListener('click',landChanged));
  journalButtons.forEach(button=>button.addEventListener('click',()=>{
    showLand(Number(button.dataset.journalLand));landChanged();one('.land-view').scrollIntoView({behavior:motionOff()?'auto':'smooth',block:'center'});
  }));
  discoverButton.addEventListener('click',()=>{
    if(journey.stamps[landIndex]){one('#journal-status').textContent=stampNames[landIndex]+' stamp is already in your journal.';return;}
    journey.stamps[landIndex]=true;saveJourney();renderJournal();burst(discoverButton,20);
  });
  renderJournal();
  // Download an illustrated souvenir PNG assembled from supplied artwork.
  function loadImage(src) {return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});}
  one('#journal-download').addEventListener('click',async()=>{
    if(!journey.stamps.every(Boolean))return;
    const button=one('#journal-download');button.disabled=true;button.textContent='Creating badge…';
    try {
      await document.fonts.ready;
      const images=await Promise.all(['logo','icon-star','land-1','land-2','land-3','land-4'].map(name=>loadImage('assets/'+name+'.webp')));
      const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=640;const ctx=canvas.getContext('2d');
      ctx.fillStyle='#233e32';ctx.fillRect(0,0,1000,640);ctx.fillStyle='#f0e4bd';ctx.fillRect(20,20,960,600);ctx.strokeStyle='#8a9d6b';ctx.lineWidth=4;ctx.strokeRect(35,35,930,570);
      const logo=images[0],ratio=Math.min(230/logo.width,180/logo.height);ctx.drawImage(logo,(1000-logo.width*ratio)/2,48,logo.width*ratio,logo.height*ratio);
      ctx.fillStyle='#2f5037';ctx.textAlign='center';ctx.font='46px Serif, Georgia, serif';ctx.fillText('Explorer of the Little Lands',500,285);
      ctx.font='19px Pixel, monospace';ctx.fillText('ALL FOUR DISCOVERIES COLLECTED',500,326);
      for(let i=0;i<4;i++){let x=75+i*215;ctx.fillStyle='#7c8b57';ctx.fillRect(x-4,352,208,132);ctx.drawImage(images[i+2],x,356,200,124);ctx.font='18px Pixel, monospace';ctx.fillStyle='#2f5037';ctx.fillText(stampNames[i],x+100,508);}
      ctx.drawImage(images[1],455,528,90,90);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw Error('No image generated');
      const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='Sprouts-and-Lands-Explorer-Badge.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      one('#journal-status').textContent='Your explorer badge is ready to save. Well wandered!';
    } catch { one('#journal-status').textContent='Could not prepare the badge. Please try again.'; }
    finally {button.disabled=false;button.textContent='Save explorer badge';}
  });
  const confirmation=one('#confirmation');
  new MutationObserver(()=>{
    if(!confirmation.hidden)burst(one('.ticket-mascot'),16);
  }).observe(confirmation,{attributes:true,attributeFilter:['hidden']});
})();
