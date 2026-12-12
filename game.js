import {rowAt,clamp} from './data.js';export const STEP=1/120;
export class ShiftGame{
 constructor(){this.state='idle';this.events=[];}
 emit(type,a={}){this.events.push({type,...a});}drain(){return this.events.splice(0);}
 start(config,ghost=null){this.config=config;this.ghost=ghost;this.state='countdown';this.resumeState='running';this.countdown=2.2;this.time=0;this.distance=0;this.score=0;this.candies=0;this.perfect=0;this.near=0;this.hits=0;this.hearts=3;this.phase=0;this.lane=0;this.targetLane=0;this.air=-1;this.jumpBuffer=0;this.inv=0;this.slow=0;this.shield=false;this.combo=0;this.maxCombo=0;this.meter=0;this.fever=0;this.bonus=0;this.secret=0;this.lastShift=-100;this.shiftCD=0;this.laneTilt=0;this.rows=[];this.nextRow=0;this.trace=[];this.nextTrace=0;this.settled=false;this.world=config.world;this.speed=config.speed;this.emit('start');this.fill();return this;}
 fill(){while(90+this.nextRow*22<this.distance+180){this.rows.push(rowAt(this.nextRow,this.config.seed,this.config.difficulty));this.nextRow++;}this.rows=this.rows.filter(r=>r.at>this.distance-34);}
 shift(){if(this.state!=='running'||this.shiftCD>0)return false;this.phase=1-this.phase;this.lastShift=this.time;this.shiftCD=.18;this.emit('shift',{phase:this.phase});return true;}
 move(dir){if(this.state!=='running')return;this.targetLane=clamp(this.targetLane+Math.sign(dir),-1,1);}
 jump(){if(this.state!=='running')return;this.jumpBuffer=.14;if(this.air<0)this.doJump();}
 doJump(){this.air=0;this.jumpBuffer=0;this.emit('jump');}
 get jumpHeight(){return this.air<0?0:Math.max(0,Math.sin(this.air/.88*Math.PI));}
 pause(){if(['running','countdown'].includes(this.state)){this.resumeState=this.state;this.state='paused';}}
 resume(){if(this.state==='paused')this.state=this.resumeState;}
 charge(n){if(this.fever>0)return;this.meter=Math.min(100,this.meter+n);if(this.meter>=100){this.fever=6.5;this.meter=0;this.emit('fever');}}
 hurt(kind){if(this.inv>0||this.fever>0||this.bonus>0)return false;if(this.shield){this.shield=false;this.inv=1.0;this.emit('shieldBreak');return false;}this.hearts--;this.hits++;this.combo=0;this.meter=Math.max(0,this.meter-22);this.inv=1.5;this.slow=.65;this.emit('hit',{kind});if(this.hearts<=0){this.state='lost';this.emit('end');}return true;}
 resolve(row){if(row.done||this.state!=='running')return;row.done=true;const lane=clamp(Math.round(this.lane),-1,1)+1,cell=row.cells[lane],height=this.jumpHeight,fever=this.fever>0||this.bonus>0;let danger=cell.type==='gate'?cell.phase!==this.phase:cell.type==='block'?height<.47:cell.type==='gap'?height<.25:false;
  if(danger&&!fever){this.hurt(cell.type);return;}
  const mult=1+Math.min(4,Math.floor(this.combo/4));let count=cell.candies||0;if(this.bonus>0||fever)count=Math.max(6,count);this.candies+=count;this.score+=count*10*mult;if(count){this.charge(count*.72);this.emit('collect',{count,lane:lane-1});}
  if(cell.type==='gate'&&cell.phase===this.phase){this.combo++;const perfect=this.time-this.lastShift<=.43;if(perfect){this.perfect++;this.combo++;this.score+=150*mult;this.charge(22);this.emit('perfect');}else{this.score+=60*mult;this.charge(8);this.emit('gate');}this.maxCombo=Math.max(this.maxCombo,this.combo);}
  if(cell.type==='bonus'&&height>.15&&this.bonus<=0){this.bonus=5.0;this.secret++;this.score+=500;this.emit('secret');}
  if(cell.power==='shield'){this.shield=true;this.emit('shield');}if(cell.power==='fever'){this.charge(100);}
  if(!danger&&row.cells.some((c,j)=>Math.abs(j-lane)===1&&['block','gap'].includes(c.type))){this.near++;this.score+=25;this.charge(3);if(this.near%3===0)this.emit('near');}
 }
 step(dt){if(this.state==='paused'||['idle','won','lost'].includes(this.state))return;dt=Math.min(.04,dt);if(this.state==='countdown'){this.countdown-=dt;if(this.countdown<=0){this.state='running';this.emit('go');}return;}
  this.time+=dt;for(const k of ['inv','slow','fever','bonus','shiftCD','jumpBuffer'])this[k]=Math.max(0,this[k]-dt);if(this.air>=0){this.air+=dt;if(this.air>=.88){this.air=-1;this.emit('land');if(this.jumpBuffer>0)this.doJump();}}
  const before=this.lane;this.lane+=(this.targetLane-this.lane)*Math.min(1,dt*18);this.laneTilt=(this.lane-before)/Math.max(.001,dt)/8;
  const c=this.config,progress=Number.isFinite(c.goal)?this.distance/c.goal:Math.min(1,this.time/220);this.speed=(c.speed+(c.max-c.speed)*Math.pow(progress,.85))*(this.slow>0?.55:1)*(this.fever>0?1.09:1);const previous=this.distance;this.distance+=this.speed*dt;this.score+=this.speed*dt*.5;
  if(c.mode==='arcade'){const world=(c.world+Math.floor(this.distance/1500))%3;if(world!==this.world){this.world=world;this.emit('world');}}
  this.fill();for(const row of this.rows)if(!row.done&&previous<row.at&&this.distance>=row.at)this.resolve(row);
  if(this.time>=this.nextTrace&&this.trace.length<360){this.trace.push([+this.time.toFixed(3),+this.distance.toFixed(2),+this.lane.toFixed(3),this.phase,+this.jumpHeight.toFixed(2)]);this.nextTrace+=.5;}
  if(this.state==='running'&&this.distance>=c.goal){this.state='won';this.score+=1500+this.hearts*300;this.emit('end');}
 }
}
