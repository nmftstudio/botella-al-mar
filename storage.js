// storage.js — persistencia del mar compartido.
//
// GitHub Pages es hosting 100% estático: no puede correr PHP ni ningún backend propio.
// Por eso el mar compartido se guarda en Firebase Realtime Database, que se consume acá
// directo con fetch() vía su API REST — sin SDK, sin servidor propio, gratis.
//
// CÓMO ACTIVARLO (5 minutos, sin tarjeta):
//   1. Andá a https://console.firebase.google.com → "Agregar proyecto" (cualquier nombre).
//   2. En el menú lateral: Build → Realtime Database → "Crear base de datos".
//      Elegí la ubicación más cercana y arrancá en "modo de prueba" (público, sin login).
//   3. Copiá la URL que te muestra arriba de los datos, algo como:
//      https://tu-proyecto-default-rtdb.firebaseio.com
//   4. Pegala en FIREBASE_DB_URL acá abajo. Listo — el mar ya es compartido de verdad.
//
// Hasta que la configures, la app funciona igual: cada botella se guarda en localStorage,
// visible solo en tu propio navegador (no compartido entre visitantes). Es un fallback
// para que nada se rompa mientras armás el backend, no la versión final.

const FIREBASE_DB_URL = ''; // <- pegar acá la URL de tu Realtime Database cuando la tengas
const LOCAL_KEY = 'botella-al-mar-bottles-local';

function hasFirebase(){ return !!FIREBASE_DB_URL; }

// ---------- Firebase (REST, sin SDK) ----------
async function firebaseGetAll(){
  const res = await fetch(`${FIREBASE_DB_URL}/bottles.json`);
  if(!res.ok) throw new Error('firebase get failed');
  const data = await res.json();
  if(!data) return [];
  return Object.entries(data).map(([key, val])=>({ key, id:val.id, text:val.text, ts:val.ts }));
}
async function firebaseSave(text){
  const body = { id:'b'+Date.now()+Math.floor(Math.random()*1000), text, ts:Date.now() };
  const res = await fetch(`${FIREBASE_DB_URL}/bottles.json`, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
  if(!res.ok) throw new Error('firebase save failed');
}
async function firebaseDelete(key){
  await fetch(`${FIREBASE_DB_URL}/bottles/${key}.json`, { method:'DELETE' });
}

// ---------- window.storage (solo existe dentro del entorno de artifacts de Claude) ----------
function hasClaudeStorage(){ return typeof window !== 'undefined' && !!window.storage; }
async function claudeGetAll(){
  const res = await window.storage.get('bottles-collection', true);
  if(!res || !res.value) return [];
  return JSON.parse(res.value).map(b=>({ key:b.id, ...b }));
}
async function claudeSaveAll(list){
  await window.storage.set('bottles-collection', JSON.stringify(list.map(({key, ...b})=>b)), true);
}

// ---------- localStorage (fallback local, no compartido) ----------
function localGetAll(){
  try{
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw).map(b=>({ key:b.id, ...b })) : [];
  }catch(e){ return []; }
}
function localSaveAll(list){
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(list.map(({key, ...b})=>b))); }
  catch(e){ /* localStorage lleno o bloqueado: no es crítico */ }
}

/**
 * Guarda una botella nueva en el backend que esté disponible, en orden de preferencia:
 * Firebase (compartido, producción) > window.storage (compartido, solo dentro de Claude) >
 * localStorage (local, fallback de emergencia).
 */
export async function saveBottle(text){
  try{
    if(hasFirebase()){ await firebaseSave(text); return; }
    if(hasClaudeStorage()){
      const list = await claudeGetAll();
      list.push({ key:'b'+Date.now(), id:'b'+Date.now()+Math.floor(Math.random()*1000), text, ts:Date.now() });
      await claudeSaveAll(list);
      return;
    }
    const list = localGetAll();
    list.push({ key:'b'+Date.now(), id:'b'+Date.now()+Math.floor(Math.random()*1000), text, ts:Date.now() });
    localSaveAll(list);
  }catch(e){ console.error('no se pudo guardar la botella', e); }
}

/**
 * Trae todas las botellas vivas y poda (borrando de verdad en el backend) las que ya
 * deberían haberse hundido del todo. `vanishDays` se puede pisar durante la temporada
 * de tormenta anual para que la poda ritual sea más agresiva ese día.
 */
export async function getAliveUserBottles({ vanishDays } = {}){
  const { pruneBottles } = await import('./mortality.js');
  let raw = [];
  let backend = 'local';
  try{
    if(hasFirebase()){ raw = await firebaseGetAll(); backend = 'firebase'; }
    else if(hasClaudeStorage()){ raw = await claudeGetAll(); backend = 'claude'; }
    else { raw = localGetAll(); backend = 'local'; }
  }catch(e){ raw = []; }

  const { alive, dead, diedCount } = pruneBottles(raw, vanishDays ? { vanishDays } : {});

  if(diedCount > 0){
    try{
      if(backend==='firebase') await Promise.all(dead.map(b=>firebaseDelete(b.key)));
      else if(backend==='claude') await claudeSaveAll(alive);
      else localSaveAll(alive);
    }catch(e){ /* si falla la poda no es grave, se reintenta la próxima vez */ }
  }
  return { bottles: alive, diedCount };
}
