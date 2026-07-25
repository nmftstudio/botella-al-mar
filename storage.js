// storage.js — persistencia del mar compartido (window.storage de artifacts, no localStorage).

import { pruneBottles, MORTALITY } from './mortality.js';

const KEY = 'bottles-collection';

export async function saveBottle(text){
  try{
    let arr = [];
    try{
      const res = await window.storage.get(KEY, true);
      if(res && res.value) arr = JSON.parse(res.value);
    }catch(e){ arr = []; }
    arr.push({ id:'b'+Date.now()+Math.floor(Math.random()*1000), text, ts:Date.now() });
    await window.storage.set(KEY, JSON.stringify(arr), true);
  }catch(e){ console.error('no se pudo guardar la botella', e); }
}

/**
 * Trae todas las botellas de usuarios vivas, podando (y re-guardando) las que ya deberían
 * haberse hundido del todo. `vanishDays` se puede pisar durante la temporada de tormenta anual
 * para que la poda ritual sea más agresiva ese día.
 */
export async function getAliveUserBottles({ vanishDays } = {}){
  let raw = [];
  try{
    const res = await window.storage.get(KEY, true);
    if(res && res.value) raw = JSON.parse(res.value);
  }catch(e){ raw = []; }

  const { alive, diedCount } = pruneBottles(raw, vanishDays ? { vanishDays } : {});

  if(diedCount > 0){
    try{ await window.storage.set(KEY, JSON.stringify(alive), true); }
    catch(e){ /* si falla el guardado de la poda no es grave, se reintenta la próxima vez */ }
  }
  return { bottles: alive, diedCount };
}
