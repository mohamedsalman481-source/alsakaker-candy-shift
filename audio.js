/* Original Candy Shift score + synthesized arcade effects.
 * Local Web Audio only: no borrowed music, samples, speech, dependencies or
 * external requests. Original audio material is dedicated under CC0 1.0.
 */
const MAJOR=[0,2,4,5,7,9,11],MIXOLYDIAN=[0,2,4,5,7,9,10];
const SCORES=[
 {name:'Sugar Circuit',bpm:114,root:65,scale:MAJOR,voice:'marimba',swing:.11,chords:[0,3,5,4,0,2,3,4],melody:[[0,null,2,4,null,5,4,2],[3,5,null,7,5,3,null,2],[5,null,7,6,4,null,2,4],[4,2,null,1,2,null,0,null],[0,2,4,null,7,6,4,null],[2,null,5,4,2,0,null,1],[3,5,null,6,5,3,2,null],[4,null,2,1,0,null,null,null]]},
 {name:'Neon Taffy',bpm:124,root:62,scale:MIXOLYDIAN,voice:'pluck',swing:.045,chords:[0,6,3,0,5,3,1,4],melody:[[0,2,null,4,6,4,null,2],[6,null,4,2,3,null,1,2],[3,5,7,null,6,5,3,null],[0,null,4,7,6,4,2,null],[5,7,null,9,7,5,4,null],[3,null,5,4,2,1,null,0],[1,3,null,5,4,2,1,null],[4,2,1,null,2,null,0,null]]},
 {name:'Sky Candy Rush',bpm:132,root:60,scale:MAJOR,voice:'chime',swing:.025,chords:[0,4,5,3,0,2,3,4],melody:[[4,7,null,6,4,2,null,0],[4,null,6,7,9,7,4,null],[5,7,9,null,7,6,5,4],[3,null,5,7,5,3,null,1],[0,2,4,7,null,6,4,2],[2,null,5,4,2,1,0,null],[3,5,7,null,6,5,3,2],[4,2,null,1,2,1,0,null]]}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
const hz=m=>440*2**((m-69)/12),pitch=(s,d,base=s.root)=>base+s.scale[((d%7)+7)%7]+Math.floor(d/7)*12;
const EFFECTS=new Set(['collect','perfect','shift','jump','land','hit','shield','fever','win','lose','unlock','click','mission']);
export const CANDY_THEMES=SCORES.map(({name,bpm,voice})=>({name,bpm,voice,bars:16}));
export const FEVER_THEME={name:'Sugar Rush Fever',bpm:144,bars:16,remix:true};

export class CandyAudio{
 constructor(){this.context=null;this.master=null;this.music=null;this.effects=null;this.voices=new Set();this.fxTimes=new Map();this.theme=0;this.active=true;this.paused=false;this.muted=false;this.volume=.32;this.timer=null;this.step=0;this.nextTime=0;this.unlockPromise=null;this.noise=null;this.fever=false;this.feverMix=0;this.cycle=0;}
 _create(){if(this.context)return this.context.state!=='closed';const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return false;const c=this.context=new C({latencyHint:'interactive'});this.master=c.createGain();this.music=c.createGain();this.effects=c.createGain();this.master.gain.value=0;this.music.gain.value=.65;this.effects.gain.value=.9;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=17;comp.ratio.value=4.5;comp.attack.value=.006;comp.release.value=.15;this.music.connect(this.master);this.effects.connect(this.master);this.master.connect(comp);comp.connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=this.noise.getChannelData(0);let seed=731998;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;a[i]=(seed>>>0)/2147483648-1;}return true;}
 async unlock(){try{if(!this._create())return false;const c=this.context;if(c.state!=='running'){if(!this.unlockPromise)this.unlockPromise=Promise.resolve(c.resume()).finally(()=>{this.unlockPromise=null;});await this.unlockPromise;}if(this.context!==c||c.state!=='running')return false;this._volume();this._maybeStart();return true;}catch{this.unlockPromise=null;return false;}}
 setTheme(index=0){const next=Math.floor(clamp(index,0,2));this.active=true;if(next!==this.theme){this._stopTimer();this._stopVoices('music',.085);this.theme=next;this.step=0;this.cycle=0;}this._maybeStart();}
 setFever(value=false){this.fever=Boolean(value);}
 get effectiveBpm(){const base=SCORES[this.theme].bpm;return base+(144-base)*this.feverMix;}
 setMuted(value){this.muted=Boolean(value);this._volume();if(this.muted){this._stopTimer();this._stopVoices();}else this._maybeStart();}
 pause(value=true){this.paused=Boolean(value);this._volume();if(this.paused){this._stopTimer();this._stopVoices();}else this._maybeStart();}
 stop(){this.active=false;this._stopTimer();this._stopVoices();this.step=0;this.cycle=0;this.fever=false;this.feverMix=0;this._volume();}
 _volume(){if(!this.context||!this.master)return;const t=this.context.currentTime;this.master.gain.cancelScheduledValues(t);this.master.gain.setTargetAtTime(this.muted||this.paused?0:this.volume,t,.025);}
 _maybeStart(){if(!this.active||this.paused||this.muted||this.context?.state!=='running'||this.timer!==null)return;this.nextTime=this.context.currentTime+.03;this.timer=setInterval(()=>this._schedule(),25);this._schedule();}
 _stopTimer(){if(this.timer!==null)clearInterval(this.timer);this.timer=null;}
 _schedule(){if(!this.active||this.paused||this.muted||this.context?.state!=='running'){this._stopTimer();return;}const c=this.context,s=SCORES[this.theme];this.feverMix+=((this.fever?1:0)-this.feverMix)*.1;const tick=60/this.effectiveBpm/4;if(this.nextTime<c.currentTime-.12)this.nextTime=c.currentTime+.025;while(this.nextTime<c.currentTime+.125){const sub=this.step%16;this._score(s,this.step,this.nextTime+(sub%4===2?s.swing*tick*(1-this.feverMix*.6):0),tick);this.nextTime+=tick;this.step++;if(this.step>=256){this.step=0;this.cycle++;}}}
 _score(s,step,t,tick){const bar=Math.floor(step/16),sub=step%16,chord=s.chords[bar%8],answer=bar>=8,f=this.feverMix;let d=s.melody[bar%8][Math.floor(sub/2)];
  if(sub%2===0&&d!==null&&d!==undefined){if(answer&&bar%8!==7&&sub===0)d+=2;if(f<.98)this._note(pitch(s,d),t,tick*1.65,.145*(1-f),s.voice,'music',-.08);if(f>.02)this._note(pitch(s,d),t,tick*1.45,.15*f,'arcade','music',.08);if(answer&&sub===8&&bar%2===1)this._note(pitch(s,d-2),t,tick*1.7,.029,'marimba','music',.24);}
  // Syncopated warm bass stays distinct from the short lead notes.
  const bassAt=this.theme===0?[0,3,7,10,14]:this.theme===1?[0,6,8,11]:[0,3,8,14];if(bassAt.includes(sub)){const degree=chord+(sub===7||sub===8?4:sub===14?6:0);this._note(pitch(s,degree,s.root-24),t,tick*(sub===0?2.5:1.65),.125,'bass','music',-.13);}
  const comps=this.theme===0?[4,11]:this.theme===1?[3,10]:[4,12];if(comps.includes(sub))for(const n of [2,4])this._note(pitch(s,chord+n,s.root-12),t,tick*2,.033+f*.006,'keys','music',.2);
  const kicks=this.theme===0?[0,6,8]:this.theme===1?[0,7,10]:[0,6,8,14];if(kicks.includes(sub)||f>.5&&sub%4===0)this._drum(t,'kick',.09+f*.018);
  if(sub===4||sub===12){this._drum(t,'snare',.052);if(this.theme>0||f>.3)this._drum(t+.014,'clap',.025+f*.012);}
  if(sub%2===0)this._drum(t,'hat',.013);if(f>.25&&sub%2===1)this._drum(t,'hat',.009+f*.009);
  if(this.theme===0&&(sub===3||sub===14))this._drum(t,'wood',.027);
  if(this.theme===1&&sub===15)this._drum(t,'clap',.022);
  if(f>.4&&[2,6,10,14].includes(sub)){const degree=chord+([2,6].includes(sub)?7:4);this._note(pitch(s,degree),t,tick*.75,.037*f,'marimba','music',.28);}
  if(f>.7&&bar%4===3&&sub===15)this._note(pitch(s,7),t,tick*.8,.042,'arcade','music',-.2);
  if(bar%8===7&&sub===15)this._drum(t,'wood',.035);
 }
 _track(source,nodes,gain,t,end,channel){if(this.voices.size>=72){if(channel==='fx'){const old=[...this.voices].find(v=>v.channel==='music');if(old)this._dispose(old,true);}if(this.voices.size>=72){for(const n of nodes)try{n.disconnect();}catch{}return false;}}const v={source,nodes,gain,start:t,channel};this.voices.add(v);source.onended=()=>this._dispose(v,false);try{source.start(t);source.stop(end);return true;}catch{this._dispose(v,true);return false;}}
 _dispose(v,stop){if(!this.voices.has(v))return;this.voices.delete(v);v.source.onended=null;if(stop)try{v.source.stop();}catch{}for(const n of v.nodes)try{n.disconnect();}catch{}}
 _stopVoices(channel,fade=0){const now=this.context?.currentTime||0;for(const v of [...this.voices]){if(channel&&v.channel!==channel)continue;if(fade>0&&v.start<=now&&v.gain){try{v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(.0001,now,fade/3);v.source.stop(now+fade);}catch{this._dispose(v,true);}}else this._dispose(v,true);}}
 _route(g,channel,pan){const bus=channel==='music'?this.music:this.effects;if(pan&&this.context.createStereoPanner){const p=this.context.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);return p;}g.connect(bus);return null;}
 _note(midi,t,length,volume,voice='chime',channel='fx',pan=0){if(!this.context)return;const c=this.context,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),frequency=hz(midi);let attack=.004,release=.095,cutoff=3300;o.type=['pluck','bass','arcade'].includes(voice)?'triangle':'sine';if(voice==='bass'){cutoff=500;release=.07;}if(voice==='arcade'){cutoff=3200;release=.075;attack=.008;}if(voice==='chime'){release=.235;volume*=.7;}if(voice==='pluck'||voice==='arcade'){o.frequency.setValueAtTime(frequency*1.006,t);o.frequency.exponentialRampToValueAtTime(frequency,t+.022);}else o.frequency.setValueAtTime(frequency,t);f.type='lowpass';f.frequency.setValueAtTime(cutoff,t);if(['pluck','arcade','keys'].includes(voice))f.frequency.exponentialRampToValueAtTime(voice==='arcade'?1250:700,t+Math.max(.06,length));length=Math.max(.04,length);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+attack);g.gain.exponentialRampToValueAtTime(Math.max(.00015,volume*.14),t+Math.max(attack+.01,length));g.gain.exponentialRampToValueAtTime(.0001,t+length+release);o.connect(f);f.connect(g);const p=this._route(g,channel,pan);this._track(o,[o,f,g,...(p?[p]:[])],g,t,t+length+release+.02,channel);if(voice==='chime'||voice==='marimba')this._sweep(frequency*(voice==='chime'?2.002:4.01),frequency*(voice==='chime'?2:4),t,Math.min(.17,length),volume*.14,'sine',channel);}
 _sweep(from,to,t,length,volume,type='sine',channel='fx'){if(!this.context)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(25,from),t);o.frequency.exponentialRampToValueAtTime(Math.max(25,to),t+length);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(g);g.connect(channel==='music'?this.music:this.effects);this._track(o,[o,g],g,t,t+length+.02,channel);}
 _noise(t,length,volume,frequency,type='highpass',channel='fx'){if(!this.context||!this.noise)return;const c=this.context,o=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();o.buffer=this.noise;f.type=type;f.frequency.value=frequency;f.Q.value=type==='bandpass'?1.2:.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.015,length));o.connect(f);f.connect(g);g.connect(channel==='music'?this.music:this.effects);this._track(o,[o,f,g],g,t,t+length+.02,channel);}
 _drum(t,kind,volume){if(kind==='kick'){this._sweep(138,48,t,.13,volume,'sine','music');this._noise(t,.025,volume*.2,500,'lowpass','music');}else if(kind==='snare'){this._noise(t,.1,volume,1700,'bandpass','music');this._sweep(190,125,t,.07,volume*.35,'triangle','music');}else if(kind==='clap'){this._noise(t,.038,volume,1100,'bandpass','music');this._noise(t+.024,.043,volume*.7,1800,'bandpass','music');}else if(kind==='wood')this._sweep(830,630,t,.04,volume,'triangle','music');else this._noise(t,.028,volume,5900,'highpass','music');}
 play(name){if(!EFFECTS.has(name)||!this.context||this.context.state!=='running'||this.paused||this.muted)return false;const clock=this.context.currentTime,gap=name==='collect'?.03:name==='perfect'?.055:name==='fever'?1:.085;if(clock-(this.fxTimes.get(name)??-99)<gap)return false;this.fxTimes.set(name,clock);const at=clock+.003,run=(notes,spacing=.06,voice='chime',v=.13)=>notes.forEach((n,i)=>this._note(n,at+i*spacing,i===notes.length-1?.2:.065,v,voice));
  if(name==='collect')run([86,93],.026,'marimba',.085);
  if(name==='perfect')run([88,95,100],.035,'chime',.105);
  if(name==='shift'){this._noise(at,.075,.047,1800,'bandpass');this._sweep(410,680,at,.085,.075,'sine');}
  if(name==='jump'){this._sweep(250,720,at,.16,.105,'sine');this._noise(at,.07,.023,1300,'bandpass');}
  if(name==='land'){this._noise(at,.095,.065,570,'lowpass');this._sweep(130,75,at,.065,.035,'sine');}
  if(name==='hit'){this._sweep(380,125,at,.19,.135,'triangle');this._noise(at,.16,.08,1000,'lowpass');}
  if(name==='shield')run([76,83,88,95],.06,'chime',.13);
  if(name==='fever'){this._noise(at,.35,.06,2000,'bandpass');this._sweep(220,1050,at,.32,.095,'triangle');run([72,76,79,84,91],.075,'arcade',.15);}
  if(name==='win')run([72,76,79,84,79,88,91],.08,'chime',.15);
  if(name==='lose'){run([72,69,65,60],.13,'pluck',.12);this._sweep(210,85,at+.34,.22,.06,'triangle');}
  if(name==='unlock')run([76,81,85,88,93],.075,'marimba',.145);
  if(name==='click')this._note(82,at,.035,.065,'keys');
  if(name==='mission')run([79,83,86,91,95],.075,'chime',.13);
  return true;
 }
}
export default CandyAudio;
