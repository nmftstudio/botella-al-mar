// weather.js — el mar responde al clima y a la luna reales.
// Clima: Open-Meteo (gratis, sin API key) según la ubicación del usuario.
// Luna: fórmula astronómica local (mismo criterio que Bitácora Serrana), sin depender de ningún servicio.

// Coordenadas de referencia si el usuario no comparte ubicación (Calamuchita, Córdoba, AR).
const FALLBACK_COORDS = { lat:-32.42, lon:-64.55 };

// Códigos de clima WMO que Open-Meteo devuelve como "tormenta" o lluvia fuerte.
const STORM_WEATHER_CODES = new Set([65,67,82,95,96,99]);
const WINDY_THRESHOLD_KMH = 38;

function getPosition(){
  return new Promise((resolve)=>{
    if(!navigator.geolocation){ resolve(FALLBACK_COORDS); return; }
    const timeout = setTimeout(()=> resolve(FALLBACK_COORDS), 4000);
    navigator.geolocation.getCurrentPosition(
      (pos)=>{ clearTimeout(timeout); resolve({ lat:pos.coords.latitude, lon:pos.coords.longitude }); },
      ()=>{ clearTimeout(timeout); resolve(FALLBACK_COORDS); },
      { maximumAge:600000, timeout:3500 }
    );
  });
}

async function fetchWeather(lat, lon){
  try{
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('weather fetch failed');
    const data = await res.json();
    const code = data?.current?.weather_code;
    const wind = data?.current?.wind_speed_10m ?? 0;
    const isStorm = STORM_WEATHER_CODES.has(code) || wind >= WINDY_THRESHOLD_KMH;
    return { ok:true, code, wind, isStorm };
  }catch(e){
    return { ok:false, code:null, wind:0, isStorm:false };
  }
}

/**
 * Fase lunar calculada localmente (sin API): 0 = luna nueva, 0.5 = luna llena, 1 = nueva otra vez.
 * Basada en el ciclo sinódico medio (29.53058867 días) desde una luna nueva de referencia conocida.
 */
export function getMoonPhase(date = new Date()){
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14); // 2000-01-06 18:14 UTC
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  let phase = (daysSince % synodicMonth) / synodicMonth;
  if(phase < 0) phase += 1;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const isFullMoon = phase > 0.47 && phase < 0.53;
  const isNewMoon = phase < 0.03 || phase > 0.97;
  let name;
  if(isNewMoon) name = 'luna nueva';
  else if(isFullMoon) name = 'luna llena';
  else if(phase < 0.5) name = 'luna creciente';
  else name = 'luna menguante';
  return { phase, illumination, isFullMoon, isNewMoon, name };
}

/**
 * Ventana ritual: solsticios de junio y diciembre, ±3 días.
 * Una vez al año el mar entero se revuelve — ver sea.js para el efecto visual y mortality.js para la poda.
 */
export function isStormSeasonWindow(date = new Date()){
  const month = date.getUTCMonth(); // 0-indexed
  const day = date.getUTCDate();
  const nearJuneSolstice = month === 5 && day >= 18 && day <= 24;
  const nearDecSolstice = (month === 11 && day >= 18) || (month === 0 && day <= 1);
  return nearJuneSolstice || nearDecSolstice;
}

/**
 * Punto de entrada único: junta clima real + luna real + ventana de temporada.
 * Soporta overrides de debug vía window.BOTELLA_DEBUG para probar sin esperar al clima/luna real.
 */
export async function getSeaConditions(){
  const debug = (typeof window !== 'undefined' && window.BOTELLA_DEBUG) || {};

  const coords = await getPosition();
  const weather = await fetchWeather(coords.lat, coords.lon);
  const moon = getMoonPhase();

  const isStorm = debug.forceStorm ?? weather.isStorm;
  const isFullMoon = debug.forceFullMoon ?? moon.isFullMoon;
  const isStormSeason = debug.forceStormSeason ?? isStormSeasonWindow();

  return {
    coords,
    weather,
    moon,
    isStorm: !!isStorm,
    isFullMoon: !!isFullMoon,
    isStormSeason: !!isStormSeason
  };
}
