// ===== GAME CONTROLLER =====
(function(){
'use strict';
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

// Game state
let state = 'title'; // title, select, select2, intro, play, clear, gameover, victory
let stageNum = 0, stateTimer = 0, globalFrame = 0;
let player, player2, levelData, enemies, items, boss, camX = 0;
let selectedChar = 0, selectedChar2 = 1;
let gameMode = 'solo'; 
let titleAnim = 0;

// ===== BACKGROUND RENDERING =====
function drawBg(stage) {
  const t = THEMES[stage];
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0, t.sky[0]); grd.addColorStop(1, t.sky[1]);
  ctx.fillStyle = grd; ctx.fillRect(0,0,W,H);

  // Parallax elements
  ctx.globalAlpha = 0.3;
  if (stage === 0) { // clouds & hills
    ctx.fillStyle = '#FFF';
    for (let i=0;i<5;i++) {
      const cx2 = ((i*200 - camX*0.1) % (W+200) + W+200) % (W+200) - 100;
      ctx.beginPath();ctx.arc(cx2,60+i*15,30+i*5,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(cx2+25,65+i*15,20+i*3,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle = '#5DA832';
    for (let i=0;i<4;i++) {
      const hx = ((i*250 - camX*0.2) % (W+300) + W+300) % (W+300) - 150;
      ctx.beginPath();ctx.moveTo(hx,H-80);ctx.quadraticCurveTo(hx+60,H-160-i*20,hx+120,H-80);ctx.fill();
    }
  } else if (stage === 1) { // castle walls, crystals
    ctx.fillStyle = '#3D2B6B';
    for (let i=0;i<8;i++) {
      const bx = ((i*120 - camX*0.15) % (W+150) + W+150) % (W+150) - 50;
      ctx.fillRect(bx,50+Math.sin(i)*30,40,H);
    }
    ctx.fillStyle = '#9C27B0';
    for (let i=0;i<6;i++) {
      const cx2 = ((i*170 - camX*0.08)%(W+200)+W+200)%(W+200)-50;
      const cy = 100+i*50; const s = 8+i*3;
      ctx.beginPath();ctx.moveTo(cx2,cy-s);ctx.lineTo(cx2+s*.6,cy);ctx.lineTo(cx2,cy+s);ctx.lineTo(cx2-s*.6,cy);ctx.closePath();ctx.fill();
    }
  } else if (stage === 2) { // stars, aurora
    ctx.fillStyle = '#FFF';
    for (let i=0;i<40;i++) {
      const sx2 = ((i*53+i*i*7)%W + W - camX*0.02)%W;
      const sy = (i*37+i*i*3)%H;
      const r = 0.5+Math.sin(globalFrame*.03+i)*0.5;
      ctx.globalAlpha = 0.3+r*0.5;
      ctx.beginPath();ctx.arc(sx2,sy,0.5+r,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha = 0.1;
    for (let i=0;i<3;i++) {
      ctx.strokeStyle = ['#4CAF50','#00BCD4','#E91E63'][i];
      ctx.lineWidth = 20;
      ctx.beginPath();
      for (let x=0;x<W;x+=10) {
        const y = 60+i*25+Math.sin(x*.008+globalFrame*.01+i)*30;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  } else if (stage === 3) { // Lava - volcanic rocks, embers, boiling lava
    // Volcanic rock silhouettes
    ctx.fillStyle = '#2A1000';
    for (let i=0;i<5;i++) {
      const rx = ((i*200 - camX*0.12)%(W+250)+W+250)%(W+250)-100;
      ctx.beginPath();ctx.moveTo(rx,H-60);ctx.lineTo(rx+30,H-140-i*15);ctx.lineTo(rx+60,H-60);ctx.fill();
    }
    // Boiling lava at bottom
    ctx.fillStyle = '#FF4500';
    for (let x=0;x<W;x+=6) {
      const ly = H-30+Math.sin(x*0.04+globalFrame*0.06)*8;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(x,ly,8,H-ly);
    }
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#FFAB00';
    for (let x=0;x<W;x+=12) {
      const ly = H-25+Math.sin(x*0.06+globalFrame*0.08+2)*6;
      ctx.fillRect(x,ly,10,H-ly);
    }
    // Rising embers
    ctx.fillStyle = '#FF6600';
    for (let i=0;i<15;i++) {
      const ex = (i*67+globalFrame*0.5+i*i*13)%W;
      const ey = H-(globalFrame*0.8+i*40)%H;
      ctx.globalAlpha = 0.4+Math.sin(globalFrame*.05+i)*.3;
      ctx.beginPath();ctx.arc(ex,ey,1.5+Math.sin(globalFrame*.08+i),0,Math.PI*2);ctx.fill();
    }
  } else if (stage === 4) { // Shadow Peaks - mountains, waterfalls, moon
    // Mountain layers (3 parallax depths)
    const mColors = ['#0D0D1E','#151528','#1E1E38'];
    for (let layer=0;layer<3;layer++) {
      ctx.fillStyle = mColors[layer];
      ctx.globalAlpha = 0.5-layer*0.1;
      for (let i=0;i<4;i++) {
        const mx = ((i*250-camX*(0.03+layer*0.04))%(W+300)+W+300)%(W+300)-150;
        const mh = 180-layer*40+i*15;
        ctx.beginPath();ctx.moveTo(mx,H-50);ctx.lineTo(mx+60,H-mh);ctx.lineTo(mx+120,H-50);ctx.fill();
      }
    }
    // Crescent moon
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#C0C0D0';
    ctx.beginPath();ctx.arc(W-100,60,25,0,Math.PI*2);ctx.fill();
    ctx.fillStyle = '#0A0A14';
    ctx.beginPath();ctx.arc(W-90,55,20,0,Math.PI*2);ctx.fill();
    // Waterfall columns
    ctx.globalAlpha = 0.15;
    for (let i=0;i<2;i++) {
      const wx = ((i*350-camX*0.1)%(W+200)+W+200)%(W+200);
      ctx.fillStyle = '#B0C4DE';
      ctx.fillRect(wx,80,8,H-130);
      // Mist at base
      ctx.fillStyle = 'rgba(176,196,222,0.2)';
      ctx.beginPath();ctx.arc(wx+4,H-60,20,0,Math.PI*2);ctx.fill();
    }
    // Drifting mist
    ctx.fillStyle = 'rgba(200,200,230,0.08)';
    for (let i=0;i<8;i++) {
      const fx = (i*120+globalFrame*0.3+i*i*17)%W;
      const fy = 200+i*30+Math.sin(globalFrame*.01+i)*20;
      ctx.beginPath();ctx.arc(fx,fy,30+i*5,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// ===== TILE RENDERING =====
function drawTiles(level, stage) {
  const t = THEMES[stage];
  const startCol = Math.max(0, Math.floor(camX/TILE));
  const endCol = Math.min(level.w, startCol + Math.ceil(W/TILE) + 2);
  for (let y=0;y<level.h;y++) {
    for (let x=startCol;x<endCol;x++) {
      const tile = level.map[y][x];
      if (tile === 0) continue;
      const sx = x*TILE - camX, sy = y*TILE;
      if (tile === 1) { // Ground top
        ctx.fillStyle = t.ground; ctx.fillRect(sx,sy,TILE,TILE);
        ctx.fillStyle = stage===2?'#E8E8E8':t.ground;
        // Grass blades for stage 0
        if (stage===0) { ctx.fillStyle='#5DA832'; for(let g=0;g<4;g++) ctx.fillRect(sx+g*8+2,sy-2,3,4); }
        // Crystal shine for stage 1
        if (stage===1 && Math.random()<0.01) { ctx.fillStyle='rgba(206,147,216,0.4)';ctx.fillRect(sx,sy,TILE,TILE); }
      } else if (tile === 2) { // Dirt
        ctx.fillStyle = t.dirt; ctx.fillRect(sx,sy,TILE,TILE);
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(sx+4,sy+4,6,6);ctx.fillRect(sx+18,sy+12,5,5);
      } else if (tile === 3) { // Platform
        ctx.fillStyle = t.plat; ctx.fillRect(sx,sy,TILE,8);
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(sx+2,sy+1,TILE-4,3);
      }
    }
  }
}

// ===== HUD =====
function drawHUD() {
  // Player 1 HUD (Left)
  drawPlayerHUD(player, 16, 16, 'P1');
  // Player 2 HUD (Right)
  if(player2) drawPlayerHUD(player2, W-140, 16, 'P2');

  // Stage name (Center)
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '14px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(THEMES[stageNum].emoji + ' ' + THEMES[stageNum].name, W/2, 24);
  ctx.textAlign = 'left';
}

function drawPlayerHUD(p, x, y, label) {
  // Label
  ctx.fillStyle = '#FFF'; ctx.font = 'bold 12px Nunito, sans-serif';
  ctx.fillText(label, x, y + 10);
  
  // Hearts
  for (let i=0;i<p.maxHp;i++) {
    const hx = x + 25 + i*22, hy = y;
    if (i < p.hp) {
      ctx.fillStyle='#E53935';
      ctx.beginPath();ctx.moveTo(hx+8,hy+3);ctx.bezierCurveTo(hx+1,hy-3,hx-3,hy+5,hx+8,hy+13);
      ctx.moveTo(hx+8,hy+3);ctx.bezierCurveTo(hx+14,hy-3,hx+19,hy+5,hx+8,hy+13);ctx.fill();
    } else {
      ctx.fillStyle='rgba(255,255,255,0.2)';
      ctx.beginPath();ctx.moveTo(hx+8,hy+3);ctx.bezierCurveTo(hx+1,hy-3,hx-3,hy+5,hx+8,hy+13);
      ctx.moveTo(hx+8,hy+3);ctx.bezierCurveTo(hx+14,hy-3,hx+19,hy+5,hx+8,hy+13);ctx.fill();
    }
  }
  // Score & Lives
  ctx.fillStyle = '#FFD700'; ctx.font = 'bold 14px Nunito, sans-serif';
  ctx.fillText('★ ' + p.score, x, y + 28);
  ctx.fillStyle = '#FFF'; ctx.font = '12px Nunito, sans-serif';
  ctx.fillText('×' + p.lives, x + 80, y + 28);

  // Power-up indicator
  if (p.powerTimer > 0) {
    ctx.fillStyle = 'rgba(255,215,0,0.5)';
    ctx.fillRect(x, y + 32, 80*(p.powerTimer/300), 4);
  }
}

// ===== COLLISION HELPERS =====
function boxOverlap(a, b) {
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}

// ===== LEVEL SETUP =====
function loadStage(n) {
  stageNum = n;
  const data = generateLevel(n);
  levelData = data;
  enemies = [];
  items = [];
  boss = null;

  data.entities.forEach(e => {
    if (['caterpillar','bat','storm','scorpion','fireimp','shadowbat','sentinel'].includes(e.type))
      enemies.push(new Enemy(e.type, e.x, e.y));
    else if (e.type === 'boss')
      boss = new Boss(n, e.x, e.y);
    else
      items.push(new Item(e.type, e.x, e.y));
  });

  player.reset(true);
  if(player2) player2.reset(true);
  player.checkpoint = null;
  if(player2) player2.checkpoint = null;
  camX = 0;
}

// ===== TITLE SCREEN =====
function drawTitle() {
  titleAnim++;
  // Background
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,'#1A0533');grd.addColorStop(0.5,'#2D1B69');grd.addColorStop(1,'#0F0C29');
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);

  // Stars
  for (let i=0;i<30;i++) {
    const sx=(i*67+i*i*13)%W, sy=(i*43+i*i*7)%(H-100);
    ctx.fillStyle=`rgba(255,255,255,${0.3+Math.sin(titleAnim*.02+i)*.3})`;
    ctx.beginPath();ctx.arc(sx,sy,1+Math.sin(titleAnim*.03+i)*.5,0,Math.PI*2);ctx.fill();
  }

  // Title text
  const bounce = Math.sin(titleAnim*.04)*8;
  ctx.textAlign='center';
  ctx.font='bold 42px "Fredoka One", cursive';
  ctx.fillStyle='#FFD700';
  ctx.shadowColor='#FF69B4';ctx.shadowBlur=20;
  ctx.fillText('Princess & Hero', W/2, 100+bounce);
  ctx.font='bold 36px "Fredoka One", cursive';
  ctx.fillStyle='#FF69B4';
  ctx.fillText('Adventure', W/2, 145+bounce);
  ctx.shadowBlur=0;

  // Characters
  drawBoy(ctx, W/2-130, 200+Math.sin(titleAnim*.03)*5, titleAnim, 1, false);
  drawPrincess(ctx, W/2-50, 200+Math.sin(titleAnim*.03+.5)*5, titleAnim, 1, false);
  drawMario(ctx, W/2+30, 200+Math.sin(titleAnim*.03+1)*5, titleAnim, 1, false);
  drawPeach(ctx, W/2+110, 200+Math.sin(titleAnim*.03+1.5)*5, titleAnim, 1, false);

  // Character labels
  ctx.font='bold 11px Nunito, sans-serif';
  ctx.fillStyle='#4169E1'; ctx.fillText('Abdul Muqeet', W/2-114, 260);
  ctx.fillStyle='#FF69B4'; ctx.fillText('Asmal Ahmed', W/2-34, 260);
  ctx.fillStyle='#2E7D32'; ctx.fillText('Mario', W/2+46, 260);
  ctx.fillStyle='#7B1FA2'; ctx.fillText('Princess Peach', W/2+110, 260);

  // Prompt
  ctx.globalAlpha = 0.5+Math.sin(titleAnim*.06)*.5;
  ctx.font='bold 20px Nunito, sans-serif';
  ctx.fillStyle='#FFF';
  ctx.fillText('Tap START or Press SPACE!', W/2, 340);
  ctx.globalAlpha = 1;

  // Controls info
  ctx.font='14px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ctx.fillText('P1: ← → Z  |  P2: A D E  |  SPACE Start', W/2, 420);
  ctx.fillText('A co-op kids game for ages 7-10 ❤️', W/2, 450);
  ctx.textAlign='left';
}

// ===== CHARACTER SELECT =====
function drawSelect() {
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,'#1A0533');grd.addColorStop(1,'#0F0C29');
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);

  ctx.textAlign='center';
  ctx.font='bold 24px "Fredoka One", cursive';
  ctx.fillStyle='#FFD700';
  ctx.fillText('Player 1 — Choose Your Hero!', W/2, 45);
  ctx.font='14px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ctx.fillText('(Arrow keys + Z to attack)', W/2, 65);

  const chars = [
    {name:'Abdul Muqeet',color:'#4169E1',weapon:'⚔️ Golden Sword',desc:'Fast melee',drawFn:drawBoy},
    {name:'Asmal Ahmed',color:'#FF69B4',weapon:'✨ Magic Stick',desc:'Ranged magic',drawFn:drawPrincess},
    {name:'Mario',color:'#2E7D32',weapon:'🏹 Energy Bow',desc:'Long range',drawFn:drawMario},
    {name:'Princess Peach',color:'#7B1FA2',weapon:'🛡️ Shield Bash',desc:'Shield bash',drawFn:drawPeach}
  ];
  const cw=170, gap=12, totalW=chars.length*cw+(chars.length-1)*gap;
  const startX=(W-totalW)/2;

  chars.forEach((ch,i) => {
    const cx2 = startX + i*(cw+gap);
    const sel = selectedChar===i;
    ctx.strokeStyle = sel?ch.color:'rgba(255,255,255,0.1)';
    ctx.lineWidth = sel?3:1;
    ctx.strokeRect(cx2,80,cw,320);
    if(sel){ctx.fillStyle=ch.color+'18';ctx.fillRect(cx2,80,cw,320);}

    ch.drawFn(ctx, cx2+cw/2-16, 130, globalFrame, 1, false);

    ctx.font='bold 13px Nunito, sans-serif';
    ctx.fillStyle=ch.color;
    ctx.fillText(ch.name, cx2+cw/2, 200);
    ctx.font='11px Nunito, sans-serif';
    ctx.fillStyle='rgba(255,255,255,0.7)';
    ctx.fillText(ch.weapon, cx2+cw/2, 222);
    ctx.fillText(ch.desc, cx2+cw/2, 238);
  });

  // Mode Buttons for Touch
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#4169E1'; ctx.fillRect(W/2-180, 420, 170, 40);
  ctx.fillStyle = '#E53935'; ctx.fillRect(W/2+10, 420, 170, 40);
  ctx.fillStyle = '#FFF'; ctx.font = 'bold 16px Nunito, sans-serif';
  ctx.fillText('🎮 PLAY SOLO', W/2-95, 445);
  ctx.fillText('👨‍👩‍👧 ADD P2', W/2+95, 445);
  
  ctx.textAlign='left';
}

// ===== P2 CHARACTER SELECT =====
function drawSelect2() {
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,'#1A0533');grd.addColorStop(1,'#0F0C29');
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);

  ctx.textAlign='center';
  ctx.font='bold 24px "Fredoka One", cursive';
  ctx.fillStyle='#00E676';
  ctx.fillText('Player 2 — Choose Your Hero!', W/2, 45);
  ctx.font='14px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ctx.fillText('(WASD + E to attack)', W/2, 65);

  const chars = [
    {name:'Abdul Muqeet',color:'#4169E1',weapon:'⚔️ Golden Sword',desc:'Fast melee',drawFn:drawBoy},
    {name:'Asmal Ahmed',color:'#FF69B4',weapon:'✨ Magic Stick',desc:'Ranged magic',drawFn:drawPrincess},
    {name:'Mario',color:'#2E7D32',weapon:'🏹 Energy Bow',desc:'Long range',drawFn:drawMario},
    {name:'Princess Peach',color:'#7B1FA2',weapon:'🛡️ Shield Bash',desc:'Shield bash',drawFn:drawPeach}
  ];
  const cw=170, gap=12, totalW=chars.length*cw+(chars.length-1)*gap;
  const startX=(W-totalW)/2;

  chars.forEach((ch,i) => {
    const cx2 = startX + i*(cw+gap);
    const sel = selectedChar2===i;
    const taken = selectedChar===i;
    ctx.strokeStyle = taken?'rgba(255,255,255,0.05)':sel?ch.color:'rgba(255,255,255,0.1)';
    ctx.lineWidth = sel?3:1;
    ctx.strokeRect(cx2,80,cw,320);
    if(sel && !taken){ctx.fillStyle=ch.color+'18';ctx.fillRect(cx2,80,cw,320);}
    if(taken){ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(cx2,80,cw,320);}

    ctx.globalAlpha = taken?0.3:1;
    ch.drawFn(ctx, cx2+cw/2-16, 130, globalFrame, 1, false);
    ctx.globalAlpha = 1;

    ctx.font='bold 13px Nunito, sans-serif';
    ctx.fillStyle=taken?'rgba(255,255,255,0.3)':ch.color;
    ctx.fillText(ch.name, cx2+cw/2, 200);
    if(taken){ctx.font='11px Nunito, sans-serif';ctx.fillStyle='#E53935';ctx.fillText('(P1)', cx2+cw/2, 260);}
    else{ctx.font='11px Nunito, sans-serif';ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillText(ch.weapon, cx2+cw/2, 222);ctx.fillText(ch.desc, cx2+cw/2, 238);}
  });

  ctx.font='bold 16px Nunito, sans-serif';
  ctx.fillStyle='#FFF';
  ctx.globalAlpha=.5+Math.sin(globalFrame*.06)*.5;
  ctx.fillText('← → to choose  |  SPACE to confirm', W/2, 440);
  ctx.globalAlpha=1;
  ctx.textAlign='left';
}

// ===== STAGE INTRO =====
function drawIntro() {
  const t = THEMES[stageNum];
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,t.sky[0]);grd.addColorStop(1,t.sky[1]);
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);

  const progress = Math.min(stateTimer/90, 1);
  ctx.textAlign='center';
  ctx.globalAlpha = progress;
  ctx.font='bold 20px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.6)';
  ctx.fillText('Stage ' + (stageNum+1), W/2, H/2-40);

  ctx.font='bold 40px "Fredoka One", cursive';
  ctx.fillStyle='#FFD700';
  ctx.shadowColor=t.sky[0];ctx.shadowBlur=15;
  ctx.fillText(t.emoji + ' ' + t.name, W/2, H/2+10);
  ctx.shadowBlur=0;

  ctx.font='16px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.5)';
  const tips = ['Collect stars and defeat enemies!','Watch out for bats and moving platforms!','Dodge lightning and reach the Starlight Crown!','Survive the scorching lava and defeat the Golem!','Brave the dark peaks and conquer the Shadow Wraith!'];
  ctx.fillText(tips[stageNum]||'Good luck!', W/2, H/2+60);

  ctx.globalAlpha=1;ctx.textAlign='left';
}

// ===== VICTORY / GAMEOVER =====
function drawVictory() {
  const grd = ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,'#FFD700');grd.addColorStop(1,'#FF69B4');
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);

  ctx.textAlign='center';
  ctx.font='bold 48px "Fredoka One", cursive';
  ctx.fillStyle='#FFF';
  ctx.shadowColor='rgba(0,0,0,0.3)';ctx.shadowBlur=10;
  ctx.fillText('🏆 Victory! 🏆', W/2, 120);
  ctx.shadowBlur=0;

  const names = ['Abdul Muqeet','Asmal Ahmed','Mario','Princess Peach'];
  const n1 = names[player.type]||'Hero';
  const n2 = player2 ? names[player2.type] : '';
  ctx.font='bold 24px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.9)';
  ctx.fillText(n1 + (n2 ? ' & ' + n2 : '') + ' saved the day!', W/2, 180);

  ctx.font='bold 36px "Fredoka One", cursive';
  ctx.fillStyle='#FFF';
  ctx.fillText('Score: ' + (player.score + (player2 ? player2.score : 0)), W/2, 250);

  // Celebration
  [player, player2].forEach((p, i) => {
    if(!p) return;
    const x = W/2 + (player2 ? (i===0?-40:40) : 0) - 16;
    if(p.type===1) drawPrincess(ctx,x,290,globalFrame,1,true);
    else if(p.type===2) drawMario(ctx,x,290,globalFrame,1,true);
    else if(p.type===3) drawPeach(ctx,x,290,globalFrame,1,true);
    else drawBoy(ctx,x,290,globalFrame,1,true);
  });

  ctx.globalAlpha=.5+Math.sin(globalFrame*.06)*.5;
  ctx.font='bold 18px Nunito, sans-serif';
  ctx.fillText('Press SPACE to play again!', W/2, 420);
  ctx.globalAlpha=1;ctx.textAlign='left';
}

function drawGameOver() {
  ctx.fillStyle='rgba(10,10,20,0.95)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  ctx.font='bold 42px "Fredoka One", cursive';
  ctx.fillStyle='#E53935';
  ctx.fillText('Game Over', W/2, 150);

  ctx.font='bold 22px Nunito, sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.7)';
  ctx.fillText('Team Score: ' + (player.score + (player2 ? player2.score : 0)), W/2, 210);
  ctx.fillText("Don't give up! Teamwork makes the dream work! 💪", W/2, 260);

  ctx.globalAlpha=.5+Math.sin(globalFrame*.06)*.5;
  ctx.font='bold 18px Nunito, sans-serif';
  ctx.fillStyle='#FFF';
  ctx.fillText('Press SPACE to try again!', W/2, 350);
  ctx.globalAlpha=1;ctx.textAlign='left';
}

function drawStageClear() {
  ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  const bounce=Math.sin(stateTimer*.08)*5;
  ctx.font='bold 40px "Fredoka One", cursive';
  ctx.fillStyle='#FFD700';
  ctx.shadowColor='#FF69B4';ctx.shadowBlur=15;
  ctx.fillText('Stage Clear! ⭐', W/2, H/2-20+bounce);
  ctx.shadowBlur=0;
  ctx.font='bold 22px Nunito, sans-serif';
  ctx.fillStyle='#FFF';
  ctx.fillText('Score: '+player.score, W/2, H/2+30);
  ctx.textAlign='left';
}

// ===== MAIN UPDATE =====
function update() {
  inputTick();
  globalFrame++;
  stateTimer++;

  if (state === 'title') {
    if (inpAny()) { 
      gameMode = 'solo'; 
      state='select'; 
      stateTimer=0; 
      SFX.sel(); 
      initAudio(); 
    }
  }
  else if (state === 'select') {
    if (jp.ArrowLeft || jp.KeyA) { selectedChar=(selectedChar+3)%4; SFX.sel(); }
    if (jp.ArrowRight || jp.KeyD) { selectedChar=(selectedChar+1)%4; SFX.sel(); }
    
    // Press Start/Space to play solo
    if (inpAny()) {
      gameMode = 'solo';
      player = new Player(selectedChar, {left:p1L, right:p1R, jump:p1J, atk:p1A});
      player2 = null;
      loadStage(0);
      state='intro'; stateTimer=0; SFX.sel();
    }
    // Press P2 Attack (KeyE) to add P2
    if (jp.KeyE) {
      gameMode = 'coop';
      state='select2'; stateTimer=0; SFX.sel();
    }
  }
  else if (state === 'select2') {
    if (jp.ArrowLeft || jp.KeyA) { selectedChar2=(selectedChar2+3)%4; SFX.sel(); }
    if (jp.ArrowRight || jp.KeyD) { selectedChar2=(selectedChar2+1)%4; SFX.sel(); }
    if (inpAny()) {
      // Ensure P2 doesn't pick same as P1
      if(selectedChar2 === selectedChar) {
        selectedChar2 = (selectedChar2 + 1) % 4;
        SFX.hurt();
      } else {
        player = new Player(selectedChar, {left:p1L, right:p1R, jump:p1J, atk:p1A});
        player2 = new Player(selectedChar2, {left:p2L, right:p2R, jump:p2J, atk:p2A});
        loadStage(0);
        state='intro'; stateTimer=0; SFX.sel();
      }
    }
  }
  else if (state === 'intro') {
    if (stateTimer > 150 || (stateTimer > 30 && inpAny())) { state='play'; stateTimer=0; }
  }
  else if (state === 'play') {
    // Update players
    player.update(levelData);
    if(player2) player2.update(levelData);

    // Camera follow midpoint
    let targetCam = player.x;
    if(player2 && !player2.dead) {
      if(player.dead) targetCam = player2.x;
      else targetCam = (player.x + player2.x) / 2;
    }
    targetCam = targetCam - W/2 + 16;
    camX += (targetCam - camX) * 0.1;
    camX = Math.max(0, Math.min(camX, (levelData.w-25)*TILE));

    // Update enemies
    enemies.forEach(e => {
      e.update(player.dead ? player2 : player); // Simple AI targeting

      if (!e.alive) return;
      
      // Check collision for both players
      [player, player2].forEach(p => {
        if (!p || p.dead) return;
        if (boxOverlap({x:p.x+4,y:p.y+4,w:p.w-8,h:p.h-4}, {x:e.x,y:e.y,w:e.w,h:e.h})) {
          if (p.vy > 0 && p.y + p.h - 8 < e.y + 8) {
            e.die(); p.vy = -8; p.score += 15;
          } else {
            p.takeDamage(1);
          }
        }
        const atkBox = p.getAtkBox();
        if (atkBox && boxOverlap(atkBox, {x:e.x,y:e.y,w:e.w,h:e.h})) {
          e.die(); p.score += 15;
        }
      });
    });

    // Enemy projectiles hit players
    enemies.forEach(e => {
      if (!e.alive) return;
      e.projectiles.forEach(pObj => {
        [player, player2].forEach(p => {
          if (!p || p.dead) return;
          if (boxOverlap({x:p.x+4,y:p.y+4,w:p.w-8,h:p.h-4},{x:pObj.x-5,y:pObj.y-5,w:10,h:10})) {
            p.takeDamage(1); pObj.life=0;
          }
        });
      });
    });

    // Update items
    items.forEach(it => {
      if (it.collected) return;
      [player, player2].forEach(p => {
        if (!p || p.dead) return;
        if (boxOverlap({x:p.x,y:p.y,w:p.w,h:p.h}, {x:it.x,y:it.y,w:it.w,h:it.h})) {
          it.collect(p);
        }
      });
    });

    // Boss logic
    if (boss) {
      const activeP = (player2 && !player2.dead && player2.x > player.x) ? player2 : player;
      if (!boss.active && activeP.x > boss.x - 200) { boss.activate(); }
      if (boss.active) {
        boss.update(activeP);
        [player, player2].forEach(p => {
          if (!p || p.dead) return;
          if (boss.alive && boxOverlap({x:p.x+4,y:p.y+4,w:p.w-8,h:p.h-4}, {x:boss.x+8,y:boss.y+8,w:boss.w-16,h:boss.h-16})) {
            p.takeDamage(1);
          }
          boss.projectiles.forEach(pObj => {
            if (boxOverlap({x:p.x+4,y:p.y+4,w:p.w-8,h:p.h-4},{x:pObj.x-6,y:pObj.y-6,w:12,h:12})) {
              p.takeDamage(1); pObj.life=0;
            }
          });
          const atkBox = p.getAtkBox();
          if (atkBox && boss.alive && boxOverlap(atkBox, {x:boss.x,y:boss.y,w:boss.w,h:boss.h})) {
            if (p.atkTimer === 19) {
              if (boss.stage === 4 && boss.state === 'shadow') {}
              else { boss.takeDamage(); p.score += 25; }
            }
          }
        });
        if (!boss.alive) { state = 'clear'; stateTimer = 0; player.score += 100; if(player2) player2.score += 100; }
      }
    }

    // Player deaths
    [player, player2].forEach(p => {
      if (p && p.dead) {
        if (p.lives > 0) {
          if (stateTimer % 1 === 0) {
            setTimeout(() => { p.reset(true); }, 800);
            p.dead = false;
          }
        }
      }
    });
    if (player.dead && (!player2 || player2.dead)) {
      if (player.lives <= 0 && (!player2 || player2.lives <= 0)) {
        state = 'gameover'; stateTimer = 0; SFX.lose();
      }
    }

    // Update particles
    parts.forEach(p => p.tick());
    parts = parts.filter(p => p.l > 0);
  }
  else if (state === 'clear') {
    if (stateTimer > 180) {
      if (stageNum < 4) {
        stageNum++;
        loadStage(stageNum);
        state='intro'; stateTimer=0;
      } else {
        state='victory'; stateTimer=0; SFX.win();
      }
    }
  }
  else if (state === 'gameover' || state === 'victory') {
    if (stateTimer > 60 && inpAny()) {
      state='title'; stateTimer=0; stageNum=0;
    }
  }
}

// ===== MAIN RENDER =====
function render() {
  ctx.clearRect(0,0,W,H);

  if (state === 'title') { drawTitle(); }
  else if (state === 'select') { drawSelect(); }
  else if (state === 'select2') { drawSelect2(); }
  else if (state === 'intro') { drawIntro(); }
  else if (state === 'play' || state === 'clear') {
    drawBg(stageNum);
    drawTiles(levelData, stageNum);
    items.forEach(it => it.draw(ctx, camX, globalFrame));
    enemies.forEach(e => e.draw(ctx, camX));
    if (boss) boss.draw(ctx, camX);
    [player, player2].forEach(p => {
      if(p) p.draw(ctx, camX);
      // Attack visual effect
      if (p && p.atkTimer > 10) {
        const ax = p.x - camX + (p.dir>0?p.w+4:-20);
        const ay = p.y + 8;
        ctx.fillStyle = 'rgba(255,215,0,0.3)';
        ctx.beginPath();ctx.arc(ax+(p.dir>0?10:-10),ay+8,15,0,Math.PI*2);ctx.fill();
      }
    });
    parts.forEach(p => p.draw(ctx, camX));
    drawHUD();
    if (state === 'clear') drawStageClear();
  }
  else if (state === 'gameover') { drawGameOver(); }
  else if (state === 'victory') { drawVictory(); }
}

// ===== GAME LOOP =====
function loop() {
  update();
  render();
  requestAnimationFrame(loop);
}

// ===== INIT =====
setupTouch();
// Handle clicks for character selection
document.addEventListener('pointerdown', (e) => {
  if (!actx) initAudio();
  if (state === 'title') {
    gameMode = 'solo'; state='select'; stateTimer=0; SFX.sel();
  } else if (state === 'select' || state === 'select2') {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);
    // console.log('Click at:', mx, my, 'state:', state); // Debug
    
    // Character card areas
    const cw=170, gap=12, totalW=4*cw+3*gap;
    const startX=(W-totalW)/2;
    for(let i=0; i<4; i++) {
      const cx2 = startX + i*(cw+gap);
      if (mx > cx2 && mx < cx2+cw && my > 80 && my < 400) {
        if (state === 'select') { selectedChar = i; SFX.sel(); }
        else if (state === 'select2' && i !== selectedChar) { selectedChar2 = i; SFX.sel(); }
      }
    }
    
    // Mode buttons
    if (state === 'select') {
      if (my > 420 && my < 460) {
        if (mx > W/2-180 && mx < W/2-10) { // Solo
          gameMode = 'solo';
          player = new Player(selectedChar, {left:p1L, right:p1R, jump:p1J, atk:p1A});
          player2 = null;
          loadStage(0);
          state='intro'; stateTimer=0; SFX.sel();
        } else if (mx > W/2+10 && mx < W/2+180) { // Co-op
          gameMode = 'coop';
          state='select2'; stateTimer=0; SFX.sel();
        }
      }
    }
  }
}, {passive: false});
document.addEventListener('keydown', () => { if(!actx) initAudio(); }, {once:true});

loop();
})();
