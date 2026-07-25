// seal.js — escribir el mensaje y la escena de sellado (pergamino -> botella -> tirada).

import { playCork, playSplash } from './audio.js';
import { saveBottle } from './storage.js';

export function initSeal({ goTo }){
  const msgEl = document.getElementById('msg');
  const countEl = document.getElementById('count');
  const sealBtn = document.getElementById('btn-seal');

  const sealParchment = document.getElementById('seal-parchment');
  const sealText = document.getElementById('seal-text');
  const sealBottle = document.getElementById('seal-bottle');
  const sealGlow = document.getElementById('seal-glow');
  const sealCaption = document.getElementById('seal-caption');
  const sealThrowHint = document.getElementById('seal-throw-hint');
  const sealSplash = document.getElementById('seal-splash');
  const sealStage = document.querySelector('.seal-stage');

  let pendingText = '';
  let motionArmed = false, lastAccel = null, thrown = false;

  function resetWrite(){
    msgEl.value=''; countEl.textContent='0'; sealBtn.disabled=true;
  }
  msgEl.addEventListener('input', ()=>{
    countEl.textContent = msgEl.value.length;
    sealBtn.disabled = msgEl.value.trim().length===0;
  });
  sealBtn.addEventListener('click', ()=>{
    pendingText = msgEl.value.trim();
    if(!pendingText) return;
    goTo('seal');
    runSealAnimation();
  });

  function runSealAnimation(){
    sealParchment.classList.remove('rolling');
    sealParchment.style.display = '';
    sealParchment.style.opacity = '1';
    sealBottle.classList.remove('formed','thrown');
    sealBottle.style.opacity = '0';
    sealGlow.classList.remove('pulse');
    sealThrowHint.classList.remove('show');
    sealSplash.classList.remove('go');
    sealText.textContent = pendingText;
    sealCaption.textContent = 'Sellando tu mensaje…';
    thrown = false;

    requestAnimationFrame(()=> sealParchment.classList.add('rolling'));

    setTimeout(()=>{
      sealParchment.style.display = 'none';
      sealBottle.classList.add('formed');
      sealGlow.classList.add('pulse');
      playCork();
      spawnBubbles();
      sealCaption.textContent = 'Lista para tirar al mar';
      sealThrowHint.classList.add('show');
      armMotion();
    }, 1700);
  }

  function spawnBubbles(){
    for(let i=0;i<10;i++){
      const b = document.createElement('div');
      b.className='seal-bubble';
      const size = 3+Math.random()*6;
      b.style.width = size+'px'; b.style.height = size+'px';
      b.style.left = (48+Math.random()*10-5)+'%';
      b.style.animationDelay = (Math.random()*0.4)+'s';
      sealStage.appendChild(b);
      setTimeout(()=>b.remove(), 2200);
    }
  }

  function armMotion(){
    if(motionArmed) return;
    motionArmed = true;
    if(typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function'){
      DeviceMotionEvent.requestPermission().then(state=>{
        if(state==='granted') window.addEventListener('devicemotion', onMotion);
      }).catch(()=>{});
    } else if(typeof DeviceMotionEvent !== 'undefined'){
      window.addEventListener('devicemotion', onMotion);
    }
  }
  function onMotion(e){
    const a = e.accelerationIncludingGravity || e.acceleration;
    if(!a) return;
    const mag = Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0);
    if(lastAccel!==null && Math.abs(mag-lastAccel) > 28) throwBottle();
    lastAccel = mag;
  }
  sealStage.addEventListener('click', ()=>{
    if(sealBottle.classList.contains('formed') && !thrown) throwBottle();
  });

  function throwBottle(){
    if(thrown || !sealBottle.classList.contains('formed')) return;
    thrown = true;
    sealBottle.classList.add('thrown');
    sealSplash.classList.add('go');
    sealCaption.textContent = 'Se aleja mar adentro…';
    sealThrowHint.classList.remove('show');
    playSplash();
    window.removeEventListener('devicemotion', onMotion);
    saveBottle(pendingText);
    setTimeout(()=>{ motionArmed=false; goTo('sea'); }, 1300);
  }

  return { resetWrite };
}
