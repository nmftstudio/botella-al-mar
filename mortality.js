// mortality.js — botellas que se hunden y desaparecen si nadie las pesca a tiempo.
// Las históricas son inmortales (son parte fija del mar). Las de usuarios envejecen.

export const MORTALITY = {
  freshDays: 4,    // hasta acá: recién tirada, cerca de la superficie, brillo completo
  vanishDays: 25,  // a partir de acá: se la traga el mar, se poda del storage
  ritualVanishDays: 10 // umbral más agresivo que se usa solo durante la temporada de tormenta
};

/**
 * Devuelve el estado visual de una botella según su edad en días.
 * t=0 recién tirada (superficie) -> t=1 a punto de desaparecer (fondo).
 */
export function getDepthStage(ageDays, { immortal=false, vanishDays=MORTALITY.vanishDays } = {}){
  if(immortal){
    return { t:0, topOffsetPct:0, opacity:1, blurPx:0, isDying:false, isDead:false };
  }
  if(ageDays >= vanishDays){
    return { t:1, topOffsetPct:0, opacity:0, blurPx:0, isDying:false, isDead:true };
  }
  const span = Math.max(1, vanishDays - MORTALITY.freshDays);
  const t = Math.max(0, Math.min(1, (ageDays - MORTALITY.freshDays) / span));
  return {
    t,
    topOffsetPct: t * 34,             // se va empujando hacia abajo, más profundo
    opacity: 1 - t * 0.72,            // se va apagando
    blurPx: t * 3.2,                  // se va desenfocando, como perdida en el agua turbia
    isDying: t > 0.72 && t < 1,       // parpadeo sutil en su tramo final
    isDead: false
  };
}

/**
 * Recibe el array crudo de storage y devuelve { alive, diedCount }.
 * `vanishDays` puede pisarse (p. ej. durante la temporada de tormenta anual).
 */
export function pruneBottles(rawBottles, { vanishDays=MORTALITY.vanishDays } = {}){
  const now = Date.now();
  const alive = [];
  const dead = [];
  rawBottles.forEach(b=>{
    const ageDays = (now - b.ts) / 86400000;
    if(ageDays >= vanishDays) dead.push(b);
    else alive.push(b);
  });
  return { alive, dead, diedCount: dead.length };
}
