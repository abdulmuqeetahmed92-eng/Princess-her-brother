// ===== ENGINE: Constants, Input, Audio, Particles, Sprites =====
'use strict';
const W = 800, H = 480, TILE = 32;
const GRAVITY = 0.55, JUMP_FORCE = -11, MAX_FALL = 10, MOVE_SPEED = 3.5;
const THEMES = [
  { sky:['#87CEEB','#E0F7FA'], ground:'#7EC850', dirt:'#8B6914', plat:'#6B8E23', name:'Enchanted Garden', emoji:'🌳', starCol:'#FFD700', enemyCol:'#4CAF50' },
  { sky:['#2D1B69','#4A2B8A'], ground:'#696969', dirt:'#505050', plat:'#6A0DAD', name:'Crystal Castle', emoji:'🏰', starCol:'#CE93D8', enemyCol:'#7B1FA2' },
  { sky:['#0F0C29','#1A1A4E'], ground:'#2C2C54', dirt:'#1A1A3E', plat:'#E8E8E8', name:'Starlight Sky', emoji:'🌌', starCol:'#FFD700', enemyCol:'#546E7A' },
  { sky:['#1A0500','#8B2500'], ground:'#3D1C00', dirt:'#2A1000', plat:'#CC4400', name:'Lava Inferno', emoji:'🌋', starCol:'#FF4500', enemyCol:'#FF6600' },
  { sky:['#0A0A14','#1A1A3A'], ground:'#3A3A4A', dirt:'#2A2A3A', plat:'#5A5A7A', name:'Shadow Peaks', emoji:'🏔️', starCol:'#B0C4DE', enemyCol:'#4A4A6A' }
];

// ===== INPUT =====
const keys = {}, jp = {}; let pk = {};
document.addEventListener('keydown', e => { keys[e.code]=true; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW'].includes(e.code)) e.preventDefault(); });
document.addEventListener('keyup', e => { keys[e.code]=false; });
const touch = {left:false,right:false,jump:false,spec:false,start:false};
function setupTouch(){
  [['btn-left','left'],['btn-right','right'],['btn-jump','jump'],['btn-special','spec'],['btn-start','start']].forEach(([id,k])=>{
    const el=document.getElementById(id); if(!el) return;
    el.addEventListener('pointerdown', e=>{e.preventDefault();touch[k]=true;});
    el.addEventListener('pointerup', e=>{e.preventDefault();touch[k]=false;});
    el.addEventListener('pointerleave', e=>{e.preventDefault();touch[k]=false;});
    // Support mouse click as well
    el.addEventListener('click', e=>{e.preventDefault();});
  });
}
function inputTick(){ for(let k in keys) jp[k]=keys[k]&&!pk[k]; pk={...keys}; }
// P1: Arrow keys + Z attack
function p1L(){ return keys.ArrowLeft; }
function p1R(){ return keys.ArrowRight; }
function p1J(){ return jp.ArrowUp||jp.Space; }
function p1A(){ return jp.KeyZ||jp.KeyX; }
// P2: WASD + E attack
function p2L(){ return keys.KeyA; }
function p2R(){ return keys.KeyD; }
function p2J(){ return jp.KeyW; }
function p2A(){ return jp.KeyE; }
// Menu inputs (combined)
function inpL(){ return keys.ArrowLeft||keys.KeyA||touch.left; }
function inpR(){ return keys.ArrowRight||keys.KeyD||touch.right; }
function inpJ(){ return jp.Space||jp.ArrowUp||jp.KeyW||touch.jump; }
function inpA(){ return jp.KeyX||jp.KeyE||jp.KeyZ||touch.spec; }
let globalTouch = false;
window.addEventListener('pointerdown', () => { globalTouch = true; setTimeout(() => globalTouch = false, 100); });
function inpAny(){ return jp.Space||jp.Enter||jp.KeyX||touch.start||globalTouch; }

// ===== AUDIO =====
let actx;
function initAudio(){ actx=new(window.AudioContext||window.webkitAudioContext)(); }
function tone(f,d,t='square',v=0.08){
  if(!actx)return; const o=actx.createOscillator(),g=actx.createGain();
  o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+d);
  o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+d);
}
const SFX={
  jump:()=>{tone(400,.08);setTimeout(()=>tone(600,.08),40);},
  coin:()=>{tone(988,.08);setTimeout(()=>tone(1319,.12),60);},
  hurt:()=>tone(200,.3,'sawtooth',.12),
  atk:()=>{tone(300,.04);tone(500,.08);},
  power:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.12),i*60));},
  boss:()=>tone(100,.4,'sawtooth',.08),
  win:()=>{[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.15,'square',.06),i*100));},
  lose:()=>{[400,350,300,200].forEach((f,i)=>setTimeout(()=>tone(f,.25,'sawtooth',.06),i*150));},
  sel:()=>tone(660,.08,'square',.05),
};

// ===== PARTICLES =====
let parts=[];
class Part{
  constructor(x,y,vx,vy,c,l,s){this.x=x;this.y=y;this.vx=vx;this.vy=vy;this.c=c;this.l=this.ml=l;this.s=s;}
  tick(){this.x+=this.vx;this.y+=this.vy;this.vy+=0.08;this.l--;}
  draw(ctx,cx){const a=this.l/this.ml;ctx.globalAlpha=a;ctx.fillStyle=this.c;
    ctx.fillRect(this.x-cx-this.s/2,this.y-this.s/2,this.s*a,this.s*a);ctx.globalAlpha=1;}
}
function spark(x,y,c,n=8){for(let i=0;i<n;i++) parts.push(new Part(x,y,(Math.random()-.5)*4,(Math.random()-1)*3,c,20+Math.random()*15,3+Math.random()*3));}

// ===== CHARACTER SPRITES =====
function drawPrincess(ctx,x,y,f,dir,atk){
  ctx.save();ctx.translate(x+16,y+16);if(dir<0)ctx.scale(-1,1);
  const b=Math.sin(f*.15)*1.5;
  // Dress
  ctx.fillStyle='#FF69B4';ctx.beginPath();ctx.moveTo(-10,2+b);ctx.lineTo(10,2+b);ctx.lineTo(13,18);ctx.lineTo(-13,18);ctx.closePath();ctx.fill();
  ctx.fillStyle='#FFB6D9';ctx.fillRect(-4,8+b,2,6);ctx.fillRect(3,8+b,2,6);
  // Head
  ctx.fillStyle='#FDDCB5';ctx.beginPath();ctx.arc(0,-6+b,10,0,Math.PI*2);ctx.fill();
  // Hair
  ctx.fillStyle='#5C3317';ctx.beginPath();ctx.arc(0,-10+b,10,Math.PI*1.1,Math.PI*1.9);ctx.fill();
  ctx.fillRect(-10,-10+b,4,18);ctx.fillRect(6,-10+b,4,18);
  // Crown
  ctx.fillStyle='#FFD700';ctx.beginPath();ctx.moveTo(-6,-16+b);ctx.lineTo(-4,-21+b);ctx.lineTo(-2,-16+b);ctx.lineTo(0,-23+b);ctx.lineTo(2,-16+b);ctx.lineTo(4,-21+b);ctx.lineTo(6,-16+b);ctx.closePath();ctx.fill();
  ctx.fillStyle='#FF69B4';ctx.beginPath();ctx.arc(0,-20+b,1.5,0,Math.PI*2);ctx.fill();
  // Eyes
  ctx.fillStyle='#3D2B1F';ctx.beginPath();ctx.arc(-4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(-3,-8+b,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(5,-8+b,1,0,Math.PI*2);ctx.fill();
  // Cheeks & smile
  ctx.fillStyle='rgba(255,150,150,0.4)';ctx.beginPath();ctx.arc(-7,-4+b,2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(7,-4+b,2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#3D2B1F';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,-4+b,3,.1,Math.PI-.1);ctx.stroke();
  // Feet
  ctx.fillStyle='#FF69B4';ctx.fillRect(-8,18,5,3);ctx.fillRect(3,18,5,3);
  // Magic stick attack
  if(atk){
    ctx.fillStyle='#FFD700';ctx.fillRect(12,-8+b,3,22);
    ctx.fillStyle='rgba(255,215,0,0.6)';ctx.beginPath();ctx.arc(13.5,-12+b,6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#FFF';
    for(let i=0;i<5;i++){const a=f*.3+i*Math.PI*2/5;ctx.beginPath();ctx.arc(13.5+Math.cos(a)*8,-12+b+Math.sin(a)*8,2,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

function drawBoy(ctx,x,y,f,dir,atk){
  ctx.save();ctx.translate(x+16,y+16);if(dir<0)ctx.scale(-1,1);
  const b=Math.sin(f*.15)*1.5;
  // Shirt
  ctx.fillStyle='#4169E1';ctx.fillRect(-9,0+b,18,12);
  ctx.fillStyle='#FFF';ctx.fillRect(-5,2+b,10,8);
  // Pants
  ctx.fillStyle='#8B7355';ctx.fillRect(-8,12+b,7,8);ctx.fillRect(1,12+b,7,8);
  // Shoes
  ctx.fillStyle='#666';ctx.fillRect(-9,19,7,3);ctx.fillRect(2,19,7,3);
  ctx.fillStyle='#FFF';ctx.fillRect(-7,19,2,1);ctx.fillRect(4,19,2,1);
  // Head
  ctx.fillStyle='#FDDCB5';ctx.beginPath();ctx.arc(0,-6+b,10,0,Math.PI*2);ctx.fill();
  // Hair
  ctx.fillStyle='#2C1810';ctx.beginPath();ctx.arc(0,-10+b,10,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillRect(-8,-14+b,3,4);ctx.fillRect(0,-16+b,3,4);ctx.fillRect(5,-14+b,3,4);
  // Eyes
  ctx.fillStyle='#3D2B1F';ctx.beginPath();ctx.arc(-4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(-3,-8+b,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(5,-8+b,1,0,Math.PI*2);ctx.fill();
  // Smile
  ctx.strokeStyle='#3D2B1F';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,-3+b,3,.2,Math.PI-.2);ctx.stroke();
  // Golden sword attack
  if(atk){
    ctx.fillStyle='#8B6914';ctx.fillRect(12,-1+b,6,10);
    ctx.fillStyle='#FFD700';ctx.fillRect(13,-20+b,4,20);
    ctx.fillStyle='#FFF8DC';ctx.fillRect(14,-18+b,2,4);
    ctx.strokeStyle='rgba(255,215,0,0.4)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(14,-4+b,18,-.6,.6);ctx.stroke();
  }
  ctx.restore();
}

// ===== ENEMY SPRITES =====
function drawCaterpillar(ctx,x,y,f){
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#66BB6A':'#4CAF50';ctx.beginPath();ctx.arc(x+6+i*7,y+14+Math.sin(f*.1+i)*2,5,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#2E7D32';ctx.beginPath();ctx.arc(x+6,y+10,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(x+4,y+9,2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+9,y+9,2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(x+5,y+9,1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+9,y+9,1,0,Math.PI*2);ctx.fill();
}
function drawBatE(ctx,x,y,f){
  const wy=Math.sin(f*.3)*4;
  ctx.fillStyle='#7B1FA2';
  ctx.beginPath();ctx.moveTo(x+12,y+8);ctx.lineTo(x-2,y+4+wy);ctx.lineTo(x+4,y+12);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x+12,y+8);ctx.lineTo(x+26,y+4+wy);ctx.lineTo(x+20,y+12);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.arc(x+12,y+10,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFD700';ctx.beginPath();ctx.arc(x+10,y+8,2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+14,y+8,2,0,Math.PI*2);ctx.fill();
}
function drawCloud(ctx,x,y,f){
  ctx.fillStyle='rgba(80,80,100,0.85)';
  ctx.beginPath();ctx.arc(x+16,y+12,12,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+6,y+14,8,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+26,y+14,8,0,Math.PI*2);ctx.fill();
  if(f%60<5){ctx.strokeStyle='#FFD700';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+16,y+22);ctx.lineTo(x+12,y+32);ctx.lineTo(x+18,y+30);ctx.lineTo(x+14,y+40);ctx.stroke();}
}

// ===== COLLECTIBLE SPRITES =====
function drawStar(ctx,x,y,f){
  ctx.save();ctx.translate(x+12,y+12);ctx.rotate(f*.05);
  ctx.fillStyle='#FFD700';ctx.beginPath();
  for(let i=0;i<5;i++){const a=(i*4*Math.PI/5)-Math.PI/2;ctx.lineTo(Math.cos(a)*8,Math.sin(a)*8);const a2=a+2*Math.PI/5;ctx.lineTo(Math.cos(a2)*3,Math.sin(a2)*3);}
  ctx.closePath();ctx.fill();ctx.restore();
}
function drawHeart(ctx,x,y,f){
  const s=1+Math.sin(f*.1)*.1;ctx.save();ctx.translate(x+12,y+14);ctx.scale(s,s);
  ctx.fillStyle='#E53935';ctx.beginPath();ctx.moveTo(0,-3);ctx.bezierCurveTo(-8,-12,-14,-2,0,8);ctx.moveTo(0,-3);ctx.bezierCurveTo(8,-12,14,-2,0,8);ctx.fill();ctx.restore();
}
function drawGem(ctx,x,y,f){
  const b=Math.sin(f*.08)*2;ctx.fillStyle='#9C27B0';
  ctx.beginPath();ctx.moveTo(x+12,y+2+b);ctx.lineTo(x+22,y+10+b);ctx.lineTo(x+12,y+22+b);ctx.lineTo(x+2,y+10+b);ctx.closePath();ctx.fill();
  ctx.fillStyle='#CE93D8';ctx.beginPath();ctx.moveTo(x+12,y+2+b);ctx.lineTo(x+17,y+10+b);ctx.lineTo(x+12,y+14+b);ctx.lineTo(x+7,y+10+b);ctx.closePath();ctx.fill();
}
function drawMoonC(ctx,x,y,f){
  const b=Math.sin(f*.06)*3;ctx.fillStyle='#FFD700';ctx.beginPath();ctx.arc(x+12,y+12+b,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=THEMES[2].sky[0];ctx.beginPath();ctx.arc(x+16,y+10+b,6,0,Math.PI*2);ctx.fill();
}

// ===== BOSS SPRITES =====
function drawFrog(ctx,x,y,f,hp){
  const b=Math.sin(f*.05)*2;
  ctx.fillStyle='#4CAF50';ctx.beginPath();ctx.ellipse(x+32,y+38+b,28,20,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(x+20,y+18+b,9,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+44,y+18+b,9,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(x+22,y+18+b,4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+42,y+18+b,4,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#2E7D32';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+32,y+34+b,10,.1,Math.PI-.1);ctx.stroke();
  ctx.fillStyle='#333';ctx.fillRect(x+8,y-6,48,5);ctx.fillStyle='#E53935';ctx.fillRect(x+8,y-6,48*(hp/5),5);
}
function drawKnight(ctx,x,y,f,hp){
  ctx.fillStyle='#90A4AE';ctx.fillRect(x+14,y+16,36,28);
  ctx.fillStyle='#78909C';ctx.beginPath();ctx.arc(x+32,y+14,14,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#546E7A';ctx.fillRect(x+20,y+10,24,4);
  ctx.fillStyle='#333';ctx.fillRect(x+24,y+8,16,5);
  ctx.fillStyle='#FFD700';ctx.beginPath();ctx.arc(x+28,y+10,1.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+36,y+10,1.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#78909C';ctx.fillRect(x+18,y+44,9,12);ctx.fillRect(x+37,y+44,9,12);
  ctx.save();ctx.translate(x+52,y+24);ctx.rotate(Math.sin(f*.08)*.5);
  ctx.fillStyle='#8B6914';ctx.fillRect(-2,-2,6,10);ctx.fillStyle='#C0C0C0';ctx.fillRect(0,-22,3,22);ctx.restore();
  ctx.fillStyle='#333';ctx.fillRect(x+8,y-6,48,5);ctx.fillStyle='#E53935';ctx.fillRect(x+8,y-6,48*(hp/5),5);
}
function drawDragon(ctx,x,y,f,hp){
  const fly=Math.sin(f*.04)*4,wy=Math.sin(f*.15)*6;
  ctx.fillStyle='rgba(100,180,255,0.5)';
  ctx.beginPath();ctx.moveTo(x+30,y+20+fly);ctx.lineTo(x-5,y+5+fly+wy);ctx.lineTo(x+10,y+30+fly);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x+40,y+20+fly);ctx.lineTo(x+75,y+5+fly+wy);ctx.lineTo(x+60,y+30+fly);ctx.closePath();ctx.fill();
  ctx.fillStyle='#64B5F6';ctx.beginPath();ctx.ellipse(x+35,y+28+fly,18,14,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#42A5F5';ctx.beginPath();ctx.arc(x+35,y+18+fly,12,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(x+28,y+16+fly,4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+42,y+16+fly,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#E53935';ctx.beginPath();ctx.arc(x+30,y+16+fly,2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+40,y+16+fly,2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.fillRect(x+10,y-6,50,5);ctx.fillStyle='#E53935';ctx.fillRect(x+10,y-6,50*(hp/5),5);
}

// ===== NEW CHARACTER SPRITES =====
function drawMario(ctx,x,y,f,dir,atk){
  ctx.save();ctx.translate(x+16,y+16);if(dir<0)ctx.scale(-1,1);
  const b=Math.sin(f*.15)*1.5;
  // Green hoodie
  ctx.fillStyle='#2E7D32';ctx.fillRect(-9,0+b,18,12);
  ctx.fillStyle='#4CAF50';ctx.fillRect(-7,1+b,14,4);
  // Hood
  ctx.fillStyle='#4CAF50';ctx.beginPath();ctx.arc(0,-2+b,11,Math.PI,Math.PI*2);ctx.fill();
  // Pants
  ctx.fillStyle='#5D4037';ctx.fillRect(-8,12+b,7,8);ctx.fillRect(1,12+b,7,8);
  // Shoes
  ctx.fillStyle='#333';ctx.fillRect(-9,19,7,3);ctx.fillRect(2,19,7,3);
  ctx.fillStyle='#4CAF50';ctx.fillRect(-7,19,2,1);ctx.fillRect(4,19,2,1);
  // Head
  ctx.fillStyle='#FDDCB5';ctx.beginPath();ctx.arc(0,-6+b,10,0,Math.PI*2);ctx.fill();
  // Spiky hair
  ctx.fillStyle='#1A1A1A';ctx.beginPath();ctx.arc(0,-10+b,10,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillRect(-6,-18+b,3,6);ctx.fillRect(-1,-20+b,3,6);ctx.fillRect(4,-17+b,3,5);
  // Eyes
  ctx.fillStyle='#3D2B1F';ctx.beginPath();ctx.arc(-4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(-3,-8+b,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(5,-8+b,1,0,Math.PI*2);ctx.fill();
  // Smile
  ctx.strokeStyle='#3D2B1F';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,-3+b,3,.2,Math.PI-.2);ctx.stroke();
  // Energy bow attack
  if(atk){
    ctx.strokeStyle='#4CAF50';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(14,-10+b);ctx.quadraticCurveTo(20,0+b,14,10+b);ctx.stroke();
    ctx.strokeStyle='#81C784';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(14,-10+b);ctx.lineTo(10,0+b);ctx.lineTo(14,10+b);ctx.stroke();
    ctx.fillStyle='#76FF03';ctx.fillRect(10,-2+b,18,2);
    ctx.fillStyle='rgba(118,255,3,0.4)';ctx.beginPath();ctx.arc(28,-1+b,5,0,Math.PI*2);ctx.fill();
    for(let i=0;i<3;i++){const a=f*.4+i*Math.PI*2/3;ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(28+Math.cos(a)*6,-1+b+Math.sin(a)*6,1.5,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

function drawPeach(ctx,x,y,f,dir,atk){
  ctx.save();ctx.translate(x+16,y+16);if(dir<0)ctx.scale(-1,1);
  const b=Math.sin(f*.15)*1.5;
  // Purple tunic
  ctx.fillStyle='#7B1FA2';ctx.beginPath();ctx.moveTo(-10,2+b);ctx.lineTo(10,2+b);ctx.lineTo(12,16);ctx.lineTo(-12,16);ctx.closePath();ctx.fill();
  ctx.fillStyle='#CE93D8';ctx.fillRect(-12,14,24,3);
  // Leggings
  ctx.fillStyle='#4A148C';ctx.fillRect(-7,16+b,6,6);ctx.fillRect(1,16+b,6,6);
  // Boots
  ctx.fillStyle='#333';ctx.fillRect(-8,19,6,3);ctx.fillRect(2,19,6,3);
  // Head
  ctx.fillStyle='#FDDCB5';ctx.beginPath();ctx.arc(0,-6+b,10,0,Math.PI*2);ctx.fill();
  // Hair with braid
  ctx.fillStyle='#3E2723';ctx.beginPath();ctx.arc(0,-10+b,10,Math.PI*1.05,Math.PI*1.95);ctx.fill();
  ctx.fillRect(-10,-8+b,4,20);
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#3E2723':'#5D4037';ctx.fillRect(-10,0+i*4+b,4,4);}
  // Headband
  ctx.fillStyle='#FFD700';ctx.fillRect(-10,-12+b,20,3);
  ctx.fillStyle='#E040FB';ctx.beginPath();ctx.arc(0,-11+b,2,0,Math.PI*2);ctx.fill();
  // Eyes
  ctx.fillStyle='#3D2B1F';ctx.beginPath();ctx.arc(-4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(4,-7+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(-3,-8+b,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(5,-8+b,1,0,Math.PI*2);ctx.fill();
  // Cheeks & smile
  ctx.fillStyle='rgba(255,150,150,0.3)';ctx.beginPath();ctx.arc(-7,-4+b,2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(7,-4+b,2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#3D2B1F';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,-4+b,3,.1,Math.PI-.1);ctx.stroke();
  // Shield attack
  if(atk){
    ctx.fillStyle='#9C27B0';ctx.beginPath();ctx.arc(16,2+b,10,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#FFD700';ctx.lineWidth=2;ctx.beginPath();ctx.arc(16,2+b,10,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#E040FB';ctx.beginPath();ctx.arc(16,2+b,4,0,Math.PI*2);ctx.fill();
    for(let i=0;i<4;i++){const a=f*.5+i*Math.PI/2;ctx.fillStyle='#CE93D8';ctx.beginPath();ctx.arc(16+Math.cos(a)*14,2+b+Math.sin(a)*14,2,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}

// ===== NEW ENEMY SPRITES =====
function drawScorpion(ctx,x,y,f){
  ctx.fillStyle='#8B0000';ctx.beginPath();ctx.ellipse(x+14,y+14,10,6,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF4500';ctx.beginPath();ctx.arc(x+2,y+10,4,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+26,y+10,4,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#FF4500';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x-3,y+5);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+28,y+8);ctx.lineTo(x+31,y+5);ctx.stroke();
  const ta=Math.sin(f*0.08)*0.5;ctx.save();ctx.translate(x+14,y+10);ctx.rotate(ta-0.3);
  ctx.fillStyle='#8B0000';ctx.fillRect(-2,-16,4,12);
  ctx.fillStyle='#FFD700';ctx.beginPath();ctx.moveTo(-3,-16);ctx.lineTo(0,-22);ctx.lineTo(3,-16);ctx.closePath();ctx.fill();
  ctx.restore();
  ctx.fillStyle='#FFF';ctx.beginPath();ctx.arc(x+10,y+11,2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+18,y+11,2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(x+10,y+11,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+18,y+11,1,0,Math.PI*2);ctx.fill();
}

function drawFireImp(ctx,x,y,f){
  const b=Math.sin(f*.12)*1;
  ctx.fillStyle='#FF6600';ctx.beginPath();ctx.ellipse(x+10,y+14+b,8,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF8800';ctx.beginPath();ctx.arc(x+10,y+6+b,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#CC0000';
  ctx.beginPath();ctx.moveTo(x+4,y+2+b);ctx.lineTo(x+2,y-6+b);ctx.lineTo(x+7,y+2+b);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x+13,y+2+b);ctx.lineTo(x+18,y-6+b);ctx.lineTo(x+16,y+2+b);ctx.closePath();ctx.fill();
  ctx.fillStyle='#FFFF00';ctx.beginPath();ctx.arc(x+7,y+5+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+13,y+5+b,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(x+7,y+5+b,1,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+13,y+5+b,1,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,100,0,0.2)';ctx.beginPath();ctx.arc(x+10,y+10+b,14,0,Math.PI*2);ctx.fill();
  for(let i=0;i<3;i++){const fx=x+6+i*4,fy=y-4+b+Math.sin(f*.15+i)*3;ctx.fillStyle=i%2?'#FF4400':'#FFAA00';ctx.beginPath();ctx.arc(fx,fy,2,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#CC4400';ctx.fillRect(x+4,y+20,4,3);ctx.fillRect(x+12,y+20,4,3);
}

function drawShadowBat(ctx,x,y,f){
  const wy=Math.sin(f*.25)*5;
  ctx.fillStyle='#2D2D4A';
  ctx.beginPath();ctx.moveTo(x+14,y+10);ctx.lineTo(x-4,y+4+wy);ctx.lineTo(x+2,y+14);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x+14,y+10);ctx.lineTo(x+32,y+4+wy);ctx.lineTo(x+26,y+14);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1A1A2E';ctx.beginPath();ctx.arc(x+14,y+10,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF0044';
  ctx.beginPath();ctx.arc(x+11,y+8,2.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+17,y+8,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,0,68,0.3)';
  ctx.beginPath();ctx.arc(x+11,y+8,4,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+17,y+8,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFF';ctx.fillRect(x+12,y+13,2,3);ctx.fillRect(x+15,y+13,2,3);
}

function drawSentinel(ctx,x,y,f){
  ctx.fillStyle='#37474F';ctx.fillRect(x+4,y+10,16,16);
  ctx.fillStyle='#263238';ctx.beginPath();ctx.arc(x+12,y+8,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#1A1A1A';ctx.fillRect(x+6,y+6,12,4);
  ctx.fillStyle='#FF1744';ctx.beginPath();ctx.arc(x+9,y+7,1.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+15,y+7,1.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#37474F';ctx.fillRect(x+5,y+26,5,8);ctx.fillRect(x+14,y+26,5,8);
  ctx.fillStyle='#263238';ctx.fillRect(x+4,y+32,7,3);ctx.fillRect(x+13,y+32,7,3);
  ctx.fillStyle='#455A64';ctx.fillRect(x,y+10,6,6);ctx.fillRect(x+18,y+10,6,6);
  const ba=f*0.15;ctx.save();ctx.translate(x+12,y+20);ctx.rotate(ba);
  ctx.fillStyle='#B0BEC5';for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.fillRect(-1,-8,2,8);ctx.restore();}
  ctx.fillStyle='#FF1744';ctx.beginPath();ctx.arc(0,0,2,0,Math.PI*2);ctx.fill();ctx.restore();
}

// ===== NEW BOSS SPRITES =====
function drawLavaGolem(ctx,x,y,f,hp){
  const b=Math.sin(f*.04)*3;
  ctx.fillStyle='#5D4037';ctx.beginPath();ctx.ellipse(x+32,y+35+b,24,22,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#FF4500';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x+20,y+28+b);ctx.lineTo(x+28,y+40+b);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+40,y+25+b);ctx.lineTo(x+36,y+38+b);ctx.stroke();
  ctx.fillStyle='#4E342E';ctx.beginPath();ctx.arc(x+32,y+14+b,14,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF6D00';ctx.beginPath();ctx.arc(x+26,y+12+b,4,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+38,y+12+b,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FFD600';ctx.beginPath();ctx.arc(x+26,y+12+b,2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+38,y+12+b,2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF4500';ctx.beginPath();ctx.arc(x+32,y+20+b,5,0,Math.PI);ctx.fill();
  ctx.fillStyle='#6D4C41';ctx.beginPath();ctx.arc(x+8,y+32+b+Math.sin(f*.06)*3,10,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+56,y+32+b+Math.sin(f*.06+2)*3,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,69,0,0.4)';ctx.beginPath();ctx.arc(x+8,y+32+b,12,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+56,y+32+b,12,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4E342E';ctx.fillRect(x+20,y+50+b,10,12);ctx.fillRect(x+34,y+50+b,10,12);
  ctx.fillStyle='#333';ctx.fillRect(x+8,y-6,48,5);ctx.fillStyle='#FF4500';ctx.fillRect(x+8,y-6,48*(hp/5),5);
}

function drawShadowWraith(ctx,x,y,f,hp){
  const fly=Math.sin(f*.03)*6;
  ctx.fillStyle='rgba(20,20,40,0.4)';ctx.beginPath();ctx.arc(x+32,y+30+fly,30,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#1A1A2E';
  ctx.beginPath();ctx.moveTo(x+16,y+16+fly);ctx.lineTo(x+48,y+16+fly);
  ctx.lineTo(x+52,y+55+fly);ctx.lineTo(x+44,y+58+fly+Math.sin(f*.08)*3);
  ctx.lineTo(x+36,y+55+fly);ctx.lineTo(x+28,y+58+fly+Math.sin(f*.08+1)*3);
  ctx.lineTo(x+20,y+55+fly);ctx.lineTo(x+12,y+55+fly);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0D0D1A';ctx.beginPath();ctx.arc(x+32,y+14+fly,14,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(x+18,y+8+fly);ctx.lineTo(x+32,y-2+fly);ctx.lineTo(x+46,y+8+fly);ctx.closePath();ctx.fill();
  ctx.fillStyle='#FF0044';ctx.beginPath();ctx.arc(x+27,y+14+fly,3,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+37,y+14+fly,3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,0,68,0.3)';ctx.beginPath();ctx.arc(x+27,y+14+fly,5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+37,y+14+fly,5,0,Math.PI*2);ctx.fill();
  // Wispy trails
  ctx.strokeStyle='rgba(26,26,46,0.5)';ctx.lineWidth=3;
  for(let i=0;i<3;i++){ctx.beginPath();const sx2=x+20+i*8;ctx.moveTo(sx2,y+55+fly);ctx.quadraticCurveTo(sx2+Math.sin(f*.05+i)*8,y+65+fly,sx2+Math.sin(f*.03+i)*5,y+75+fly);ctx.stroke();}
  ctx.fillStyle='#333';ctx.fillRect(x+8,y-6,48,5);ctx.fillStyle='#9C27B0';ctx.fillRect(x+8,y-6,48*(hp/5),5);
}

// ===== NEW COLLECTIBLE SPRITES =====
function drawFireOpal(ctx,x,y,f){
  const b=Math.sin(f*.08)*2;const glow=0.4+Math.sin(f*.1)*0.2;
  ctx.fillStyle='rgba(255,69,0,'+glow+')';ctx.beginPath();ctx.arc(x+12,y+12+b,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#FF4500';ctx.beginPath();ctx.moveTo(x+12,y+2+b);ctx.lineTo(x+20,y+14+b);ctx.lineTo(x+16,y+22+b);ctx.lineTo(x+12,y+18+b);ctx.lineTo(x+8,y+22+b);ctx.lineTo(x+4,y+14+b);ctx.closePath();ctx.fill();
  ctx.fillStyle='#FFAB00';ctx.beginPath();ctx.moveTo(x+12,y+6+b);ctx.lineTo(x+16,y+14+b);ctx.lineTo(x+12,y+16+b);ctx.lineTo(x+8,y+14+b);ctx.closePath();ctx.fill();
}

function drawShadowCrystal(ctx,x,y,f){
  const b=Math.sin(f*.06)*2;const glow=0.3+Math.sin(f*.08)*0.15;
  ctx.fillStyle='rgba(176,196,222,'+glow+')';ctx.beginPath();ctx.arc(x+12,y+12+b,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4A4A6A';
  ctx.beginPath();ctx.moveTo(x+12,y+2+b);ctx.lineTo(x+22,y+12+b);ctx.lineTo(x+12,y+22+b);ctx.lineTo(x+2,y+12+b);ctx.closePath();ctx.fill();
  ctx.fillStyle='#B0C4DE';ctx.beginPath();ctx.moveTo(x+12,y+5+b);ctx.lineTo(x+17,y+12+b);ctx.lineTo(x+12,y+15+b);ctx.lineTo(x+7,y+12+b);ctx.closePath();ctx.fill();
}

// ===== ADDITIONAL SFX =====
SFX.fireball=()=>{tone(250,.15,'sawtooth',.06);tone(400,.1,'square',.04);};
SFX.dive=()=>{tone(600,.05);tone(300,.15);};
SFX.blade=()=>{tone(800,.06);setTimeout(()=>tone(600,.06),30);};
SFX.phase=()=>{[200,300,400].forEach((f,i)=>setTimeout(()=>tone(f,.1,'sine',.04),i*40));};

