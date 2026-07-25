// audio.js — toda la capa sonora con Tone.js. Nada grabado: todo generado en el momento.

let audioReady = false;
let muted = false;
let waveNoise, waveGain, waveFilter, waveLfo;
let windNoise, windGain, windFilter;
let popSynth, catchSynth, splashNoise, splashFilter;

export function isAudioReady(){ return audioReady; }

export function initAudio(){
  if(audioReady) return;
  audioReady = true;
  try{
    waveFilter = new Tone.Filter(700, 'lowpass').toDestination();
    waveGain = new Tone.Gain(0.05).connect(waveFilter);
    waveNoise = new Tone.Noise('pink').connect(waveGain);
    waveLfo = new Tone.LFO(0.08, 300, 900);
    waveLfo.connect(waveFilter.frequency);
    waveLfo.start();
    waveNoise.start();

    windFilter = new Tone.Filter(1800, 'highpass').toDestination();
    windGain = new Tone.Gain(0).connect(windFilter);
    windNoise = new Tone.Noise('white').connect(windGain);
    windNoise.start();

    popSynth = new Tone.Synth({ oscillator:{type:'sine'}, envelope:{attack:0.001, decay:0.18, sustain:0, release:0.05} }).toDestination();
    catchSynth = new Tone.Synth({ oscillator:{type:'triangle'}, envelope:{attack:0.005, decay:0.3, sustain:0, release:0.2} }).toDestination();

    splashFilter = new Tone.Filter(1200,'bandpass').toDestination();
    splashNoise = new Tone.NoiseSynth({ noise:{type:'white'}, envelope:{attack:0.001, decay:0.35, sustain:0} });
    splashNoise.connect(splashFilter);

    Tone.Destination.volume.value = -8;
  }catch(e){ console.warn('audio init falló', e); }
}

export function armFirstGesture(){
  const start = ()=>{
    Tone.start().then(initAudio);
    window.removeEventListener('pointerdown', start);
  };
  window.addEventListener('pointerdown', start, { once:true });
}

export function toggleMute(){
  muted = !muted;
  if(audioReady) Tone.Destination.mute = muted;
  return muted;
}
export function isMuted(){ return muted; }

export function playCork(){
  if(!audioReady || muted) return;
  const now = Tone.now();
  popSynth.frequency.setValueAtTime(1400, now);
  popSynth.frequency.exponentialRampToValueAtTime(280, now+0.14);
  popSynth.triggerAttackRelease(1400, 0.16, now);
}
export function playSplash(){
  if(!audioReady || muted) return;
  splashNoise.triggerAttackRelease(0.4);
}
export function playCatch(){
  if(!audioReady || muted) return;
  catchSynth.triggerAttackRelease('A4', 0.25);
  setTimeout(()=>{ if(catchSynth) catchSynth.triggerAttackRelease('E5', 0.2); }, 90);
}

/**
 * Sube o baja la capa de viento según haya tormenta real (0..1 de intensidad).
 */
export function setStormIntensity(intensity){
  if(!audioReady) return;
  const target = Math.max(0, Math.min(1, intensity)) * 0.06;
  windGain.gain.rampTo(target, 1.2);
  waveGain.gain.rampTo(0.05 + intensity*0.05, 1.2);
}
