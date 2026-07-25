// main.js — arma la app: navegación entre pantallas y conecta los módulos.

import { armFirstGesture, toggleMute, isAudioReady } from './audio.js';
import { initSeal } from './seal.js';
import { initSea } from './sea.js';

// ---------- estrellas de fondo ----------
const starsEl = document.getElementById('stars');
for(let i=0;i<60;i++){
  const s=document.createElement('div');
  s.className='star';
  s.style.left=Math.random()*100+'%';
  s.style.top=Math.random()*100+'%';
  s.style.animationDelay=(Math.random()*3.5)+'s';
  starsEl.appendChild(s);
}

// ---------- sonido: arranca con el primer toque, botón de mute ----------
armFirstGesture();
const soundToggle = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');
const soundWaves = document.getElementById('sound-waves');
soundToggle.addEventListener('click', (e)=>{
  e.stopPropagation();
  const muted = toggleMute();
  soundIcon.style.opacity = muted ? '0.35' : '1';
  soundWaves.style.display = muted ? 'none' : 'block';
});

// ---------- navegación ----------
const screens = {
  welcome: document.getElementById('screen-welcome'),
  write: document.getElementById('screen-write'),
  seal: document.getElementById('screen-seal'),
  sea: document.getElementById('screen-sea')
};
function goTo(name){
  Object.values(screens).forEach(s=>s.classList.remove('active'));
  screens[name].classList.add('active');
  if(name==='sea') sea.loadSea();
  if(name==='write') sealScene.resetWrite();
}
document.getElementById('btn-goto-write').onclick=()=>goTo('write');
document.getElementById('btn-goto-sea').onclick=()=>goTo('sea');
document.getElementById('btn-back-write').onclick=()=>goTo('welcome');
document.getElementById('btn-back-sea').onclick=()=>goTo('welcome');

// ---------- módulos ----------
const sealScene = initSeal({ goTo });
const sea = initSea({ onOpenBottle: openRead });

// ---------- modal de lectura ----------
const modal = document.getElementById('modal-read');
const readTag = document.getElementById('read-tag');
const readText = document.getElementById('read-text');
const readMeta = document.getElementById('read-meta');

function openRead(b){
  readText.textContent = b.text;
  if(b.type==='historic'){
    readTag.textContent = 'Botella de la historia';
    readMeta.textContent = b.meta;
  } else {
    readTag.textContent = 'Arrojada por alguien, en algún lugar';
    const days = b.ts ? Math.max(0, Math.floor((Date.now()-b.ts)/86400000)) : null;
    readMeta.textContent = days===null ? '' : (days===0 ? 'llegó hoy' : `lleva ${days} día${days===1?'':'s'} en el agua`);
  }
  modal.classList.add('show');
}
document.getElementById('btn-close-read').onclick=()=> modal.classList.remove('show');
modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.classList.remove('show'); });
