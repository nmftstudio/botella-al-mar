// data.js — contenido estático de la app: botellas históricas y catálogo de decoración.
// Los textos históricos son ficción original escrita para este proyecto (no citas reales),
// para no reproducir texto de terceros.

export const historicalBottles = [
  {text:"Zarpamos al amanecer. Si esta botella llega a puerto, que sepan que el Santa Elena cruzó el paso sin perder un alma.", meta:"Bitácora de un marinero · 1791"},
  {text:"Aprendí que la ciencia no es la respuesta, es la pregunta que uno se anima a sostener toda la vida.", meta:"Cuaderno de un naturalista · 1834"},
  {text:"Desde esta trinchera solo pido una cosa: que el mar lleve esto lejos de aquí, a un lugar donde todavía haya calma.", meta:"Carta de un soldado · 1917"},
  {text:"El faro se apagó anoche por primera vez en cuarenta años. Alguien más va a tener que cuidar esta costa.", meta:"Diario de un farero · 1958"},
  {text:"Descubrí una isla que no está en ningún mapa. Le puse tu nombre, aunque nunca vayas a saberlo.", meta:"Relato de un explorador · 1889"},
  {text:"Si el mundo se olvida de nosotros, que al menos el mar se acuerde de que estuvimos, de que remamos.", meta:"Mensaje de un balsero · 1943"},
  {text:"No busco que me encuentren. Busco que alguien, en algún lugar, sepa que esta noche no estuve solo.", meta:"Nota anónima recogida en una playa · 1972"},
  {text:"El barco se hunde despacio, con dignidad. Escribo esto no por miedo, sino para que quede algo mío flotando.", meta:"Última anotación de un capitán · 1854"},
  {text:"Aquí abajo el silencio tiene forma. He aprendido a escucharlo como quien escucha una lengua nueva.", meta:"Cuaderno de un buzo de perlas · 1901"},
  {text:"Le prometí al mar que si volvía con vida, le devolvería algo. Esta es mi manera de cumplir.", meta:"Carta de un pescador · 1966"},
  {text:"Cada noche cuento las luces de la costa. Cuando ya no pueda contarlas, sabré que llegué demasiado lejos.", meta:"Diario de un navegante solitario · 1927"},
  {text:"Tallé este mensaje en la corteza de un remo roto. No tenía papel, pero tenía algo que decir.", meta:"Náufrago sin nombre · 1802"},
  {text:"Le enseño a mi hija el nombre de las estrellas que guían al puerto. Algún día ella va a guiar a otros.", meta:"Cuaderno de una timonel · 1988"},
  {text:"El mar no devuelve lo que le dan, pero a veces, si uno insiste, entrega algo distinto a cambio.", meta:"Fragmento de un cuaderno de a bordo · 1849"}
];

export const DECOR_TYPES = ['jelly','kelp','fishschool','gull','island','driftwood','starfish','bubblecol'];

export function decorMarkup(type){
  switch(type){
    case 'jelly': return `<svg viewBox="0 0 40 50"><ellipse cx="20" cy="16" rx="14" ry="12" fill="#8fd8cf" opacity="0.55"/>
      <path d="M8 20 Q10 36 6 46 M14 22 Q15 38 12 48 M20 23 Q20 40 20 49 M26 22 Q25 38 28 48 M32 20 Q30 36 34 46" stroke="#8fd8cf" stroke-width="1.4" fill="none" opacity="0.5"/></svg>`;
    case 'kelp': return `<svg viewBox="0 0 30 90"><path d="M15 90 C 5 70, 25 55, 12 38 C 2 24, 22 12, 15 0" stroke="#1f5a56" stroke-width="5" fill="none" opacity="0.65" stroke-linecap="round"/></svg>`;
    case 'fishschool': return `<svg viewBox="0 0 70 30" opacity="0.7">
      <path d="M6 8 L16 12 L6 16 L9 12 Z" fill="#c9a15c"/>
      <path d="M28 4 L38 8 L28 12 L31 8 Z" fill="#c9a15c"/>
      <path d="M18 18 L28 22 L18 26 L21 22 Z" fill="#c9a15c"/>
      <path d="M48 14 L58 18 L48 22 L51 18 Z" fill="#8fd8cf"/></svg>`;
    case 'gull': return `<svg viewBox="0 0 40 16" opacity="0.55"><path d="M2 12 Q10 0 20 10 Q30 0 38 12" stroke="#ece0c2" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
    case 'island': return `<svg viewBox="0 0 90 40" opacity="0.5"><path d="M0 40 C 10 22, 30 18, 45 26 C 60 16, 75 20, 90 32 L90 40 Z" fill="#0b1e2c"/><path d="M50 26 L54 8 L58 26" stroke="#0b1e2c" stroke-width="2" fill="none"/></svg>`;
    case 'driftwood': return `<svg viewBox="0 0 50 14" opacity="0.6"><rect x="2" y="5" width="46" height="4" rx="2" fill="#5c3c22" transform="rotate(-4 25 7)"/></svg>`;
    case 'starfish': return `<svg viewBox="0 0 30 30" opacity="0.7"><polygon points="15,1 19,11 30,11 21,18 24,29 15,22 6,29 9,18 0,11 11,11" fill="#c9a15c"/></svg>`;
    case 'bubblecol': return `<div style="position:relative;width:100%;height:100%;"></div>`;
    default: return '';
  }
}

export function sizeFor(type){
  switch(type){
    case 'jelly': return [30,38]; case 'kelp': return [18,60]; case 'fishschool': return [55,24];
    case 'gull': return [34,14]; case 'island': return [130,58]; case 'driftwood': return [46,12];
    case 'starfish': return [22,22]; case 'bubblecol': return [24,140]; default: return [30,30];
  }
}

export const bottleSvgTemplate = ()=>`
  <svg viewBox="0 0 60 140" xmlns="http://www.w3.org/2000/svg">
    <rect x="24" y="4" width="12" height="16" rx="2" fill="#c9a15c"/>
    <rect x="22" y="18" width="16" height="6" rx="1" fill="#8a7148"/>
    <path class="glass" d="M22 22 C18 30, 14 40, 14 58 L14 118 C14 128 20 134 30 134 C40 134 46 128 46 118 L46 58 C46 40 42 30 38 22 Z" fill="#3fa7a0" opacity="0.55" stroke="#2c7a74" stroke-width="1.5"/>
    <rect class="glass2" x="19" y="70" width="6" height="46" rx="3" fill="#ece0c2" opacity="0.85" transform="rotate(-6 22 93)"/>
  </svg>`;
