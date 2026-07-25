// sea.js — el mundo explorable: scroll infinito, oleaje real, botellas que se hunden,
// y la respuesta del mar al clima/luna reales.

import { historicalBottles, DECOR_TYPES, decorMarkup, sizeFor, bottleSvgTemplate } from './data.js';
import { getAliveUserBottles } from './storage.js';
import { getDepthStage, MORTALITY } from './mortality.js';
import { getSeaConditions } from './weather.js';
import { playCatch, setStormIntensity } from './audio.js';

function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

export function initSea({ onOpenBottle }){
  const seaScroll = document.getElementById('sea-scroll');
  const seaWorld = document.getElementById('sea-world');
  const scrollHint = document.getElementById('scroll-hint');
  const seaCount = document.getElementById('sea-count');
  const seaConditionsEl = document.getElementById('sea-conditions');
  const stormBanner = document.getElementById('storm-banner');
  const rainLayer = document.getElementById('rain-layer');
  const moonLabel = document.getElementById('moon-label');

  let observer = null;
  let singleWidth = 0;
  let activeBottles = []; // { el, baseX, baseTopPct, depth }
  let waveRAF = null, waveTime = 0;
  let hintHidden = false;
  let conditions = null; // resultado de getSeaConditions(), cacheado por sesión

  function buildRain(){
    if(rainLayer.childElementCount > 0) return;
    for(let i=0;i<60;i++){
      const d = document.createElement('div');
      d.className='raindrop';
      d.style.left = (Math.random()*100)+'%';
      d.style.animationDuration = (0.5+Math.random()*0.5)+'s';
      d.style.animationDelay = (Math.random()*1.5)+'s';
      rainLayer.appendChild(d);
    }
  }

  async function applyConditions(){
    if(!conditions){
      conditions = await getSeaConditions().catch(()=>null);
    }
    if(!conditions) return;

    const { isStorm, isFullMoon, isStormSeason, moon } = conditions;
    document.body.classList.toggle('storm-mode', isStorm || isStormSeason);
    document.body.classList.toggle('storm-season', isStormSeason);

    if(isStorm || isStormSeason){
      buildRain();
      setStormIntensity(isStormSeason ? 1 : 0.65);
    } else {
      setStormIntensity(0);
    }

    stormBanner.textContent = isStormSeason
      ? 'Temporada de tormentas · el mar se revuelve y suelta lo más viejo'
      : (isStorm ? 'Hay temporal en la costa · el mar está agitado' : '');
    stormBanner.classList.toggle('show', isStorm || isStormSeason);

    const glowStrength = 0.22 + moon.illumination * 0.45;
    document.documentElement.style.setProperty('--moon-glow-strength', glowStrength.toFixed(2));
    document.documentElement.style.setProperty('--moon-shadow-offset', ((1-moon.illumination)*72)+'%');
    document.documentElement.style.setProperty('--moon-shadow-opacity', (0.92 - moon.illumination*0.5).toFixed(2));
    moonLabel.textContent = moon.name + (isFullMoon ? ' · marea fuerte' : '');
    moonLabel.classList.add('show');

    // amplitud de ola: base 1, más fuerte con tormenta y con luna llena (marea)
    let amp = 1;
    if(isStorm) amp += 0.9;
    if(isStormSeason) amp += 1.4;
    if(isFullMoon) amp += 0.5;
    document.documentElement.style.setProperty('--wave-amp', amp.toFixed(2));
    document.documentElement.style.setProperty('--wave-speed', (1 + (isStorm?0.6:0) + (isStormSeason?0.9:0)).toFixed(2));

    const bits = [];
    if(conditions.weather.ok) bits.push(isStorm ? 'temporal en la costa' : 'cielo tranquilo en la costa');
    bits.push(moon.name);
    if(isFullMoon) bits.push('marea alta');
    seaConditionsEl.textContent = bits.join(' · ');
  }

  async function loadSea(){
    seaWorld.querySelectorAll('.decor, .sea-bottle').forEach(el=>el.remove());
    activeBottles = [];
    hintHidden = false;
    scrollHint.classList.remove('hide');

    await applyConditions();
    const vanishDays = conditions?.isStormSeason ? MORTALITY.ritualVanishDays : MORTALITY.vanishDays;

    const { bottles: userBottles, diedCount } = await getAliveUserBottles(
      conditions?.isStormSeason ? { vanishDays } : {}
    );

    const now = Date.now();
    const userItems = userBottles.map(b=>({
      type:'user', text:b.text, ts:b.ts,
      depth: getDepthStage((now-b.ts)/86400000, { vanishDays })
    }));
    const histItems = historicalBottles.map(b=>({
      type:'historic', text:b.text, meta:b.meta,
      depth: getDepthStage(0, { immortal:true })
    }));
    let items = shuffle(userItems.concat(histItems));
    if(items.length===0){
      items = [{ type:'historic', text:historicalBottles[0].text, meta:historicalBottles[0].meta, depth:getDepthStage(0,{immortal:true}) }];
    }

    const countPieces = [`${items.length} mensaje${items.length===1?'':'s'} en el agua`];
    if(diedCount > 0) countPieces.push(`${diedCount} se ${diedCount===1?'hundió':'hundieron'} para siempre desde tu última visita`);
    countPieces.push('el mar se reordena cada vez que entrás');
    seaCount.textContent = countPieces.join(' · ');

    singleWidth = Math.max(window.innerWidth*1.4, items.length*190);

    const slot = singleWidth / items.length;
    const bottleFracs = items.map((b,i)=>{
      const x = (i*slot) + slot*0.15 + Math.random()*slot*0.7;
      return x / singleWidth;
    });
    const bottleTops = items.map(()=> 34 + Math.random()*8); // %, arranca cerca de la línea de agua

    const decorCount = Math.max(16, Math.round(singleWidth/150));
    const decorDefs = [];
    for(let i=0;i<decorCount;i++){
      const type = DECOR_TYPES[Math.floor(Math.random()*DECOR_TYPES.length)];
      const [w,h] = sizeFor(type);
      const scale = 0.7 + Math.random()*0.9;
      let topPct;
      if(type==='gull') topPct = 4+Math.random()*10;
      else if(type==='island') topPct = 34+Math.random()*5;
      else topPct = 47+Math.random()*44; // todo lo demás vive bajo la línea de agua
      decorDefs.push({ type, w:w*scale, h:h*scale, fracX: Math.random(), topPct });
    }

    seaWorld.style.width = (singleWidth*3)+'px';

    function renderCopy(copyIndex){
      const offset = copyIndex*singleWidth;
      decorDefs.forEach(d=>{
        const el = document.createElement('div');
        el.className = 'decor '+d.type;
        el.style.width = d.w+'px';
        el.style.height = d.h+'px';
        el.style.left = (d.fracX*singleWidth + offset)+'px';
        el.style.top = d.topPct+'%';
        const depthFactor = d.type==='gull' || d.type==='island' ? 0 : Math.max(0,(d.topPct-47)/44);
        el.style.setProperty('--target-op', Math.max(0.28, 0.85 - depthFactor*0.5).toFixed(2));
        el.style.filter = depthFactor>0 ? `blur(${(depthFactor*2.2).toFixed(1)}px)` : '';
        el.style.animationDelay = (Math.random()*3)+'s';
        if(d.type==='bubblecol'){
          for(let k=0;k<4;k++){
            const bp = document.createElement('div');
            bp.className='bubble-p';
            const s = 3+Math.random()*5;
            bp.style.width=s+'px'; bp.style.height=s+'px';
            bp.style.left=(Math.random()*80)+'%';
            bp.style.animationDuration=(3+Math.random()*3)+'s';
            bp.style.animationDelay=(Math.random()*3)+'s';
            el.appendChild(bp);
          }
        } else {
          el.innerHTML = decorMarkup(d.type);
        }
        seaWorld.appendChild(el);
      });

      items.forEach((b, i)=>{
        const el = document.createElement('div');
        const depth = b.depth;
        el.className = 'sea-bottle' + (b.type==='historic' ? ' historic' : '') + (depth.isDying ? ' dying' : '');
        const baseX = bottleFracs[i]*singleWidth + offset;
        const topPct = bottleTops[i] + depth.topOffsetPct;
        el.style.left = baseX+'px';
        el.style.top = topPct+'%';
        el.style.setProperty('--bottle-op', depth.opacity.toFixed(2));
        if(depth.blurPx > 0) el.style.filter = `drop-shadow(0 6px 10px rgba(0,0,0,.4)) blur(${depth.blurPx.toFixed(1)}px)`;
        el.innerHTML = bottleSvgTemplate();
        el.addEventListener('click', ()=>{ playCatch(); onOpenBottle(b); });
        seaWorld.appendChild(el);
        activeBottles.push({ el, baseX: bottleFracs[i]*singleWidth, baseTopPct: topPct });
      });
    }
    renderCopy(0); renderCopy(1); renderCopy(2);

    seaScroll.scrollLeft = singleWidth;

    if(observer) observer.disconnect();
    observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting) entry.target.classList.add('revealed');
      });
    }, { root: seaScroll, threshold:0.1, rootMargin:'0px 200px' });
    seaWorld.querySelectorAll('.decor, .sea-bottle').forEach(el=>observer.observe(el));

    startWaveLoop();
  }

  function startWaveLoop(){
    if(waveRAF) cancelAnimationFrame(waveRAF);
    function tick(){
      const amp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wave-amp')) || 1;
      const speed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wave-speed')) || 1;
      waveTime += 0.018 * speed;
      const seaWorldH = seaScroll.clientHeight;
      for(let i=0;i<activeBottles.length;i++){
        const b = activeBottles[i];
        if(!b.el.classList.contains('revealed')) continue;
        const y = Math.sin((b.baseX/210) + waveTime) * (seaWorldH*0.018) * amp;
        const tilt = Math.cos((b.baseX/210) + waveTime) * 6 * amp;
        b.el.style.transform = `translateY(${y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      }
      waveRAF = requestAnimationFrame(tick);
    }
    waveRAF = requestAnimationFrame(tick);
  }

  seaScroll.addEventListener('scroll', ()=>{
    if(!hintHidden && seaScroll.scrollLeft !== singleWidth){
      hintHidden = true;
      scrollHint.classList.add('hide');
    }
    if(!singleWidth) return;
    if(seaScroll.scrollLeft < singleWidth*0.5){
      seaScroll.scrollLeft += singleWidth;
    } else if(seaScroll.scrollLeft > singleWidth*1.5){
      seaScroll.scrollLeft -= singleWidth;
    }
  });

  return { loadSea };
}
