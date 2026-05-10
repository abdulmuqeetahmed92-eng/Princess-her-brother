// ===== WORLD: Levels, Player, Enemies, Items =====

// ===== LEVEL GENERATION =====
// Tile types: 0=air, 1=ground, 2=dirt, 3=platform
function generateLevel(stage) {
  const h = 15, w = [120, 140, 160, 180, 200][stage] || 160;
  const map = Array.from({length:h}, () => new Array(w).fill(0));
  const entities = []; // {type, x, y, ...}

  // Fill ground (bottom 2 rows)
  const groundY = 13;
  for (let x = 0; x < w; x++) { map[groundY][x] = 1; map[14][x] = 2; }

  // Create gaps and platforms based on stage
  const sections = [];
  let cx = 8; // Start after spawn area

  while (cx < w - 15) {
    const r = Math.random();
    if (stage === 0) { // Enchanted Garden - gentle
      if (r < 0.25) { // Small gap
        const gw = 2 + Math.floor(Math.random()*2);
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        // Bridge platform
        map[groundY-1][cx+Math.floor(gw/2)] = 3;
        cx += gw + 2;
      } else if (r < 0.5) { // Floating platforms with collectible
        const py = 8 + Math.floor(Math.random()*3);
        for (let p=0;p<3;p++) map[py][cx+p] = 3;
        entities.push({type:'star', x:(cx+1)*TILE, y:(py-1)*TILE});
        cx += 5;
      } else if (r < 0.7) { // Enemy on ground
        entities.push({type:'caterpillar', x:cx*TILE, y:(groundY-1)*TILE});
        cx += 4;
      } else { // Staircase platforms
        for (let s=0;s<3;s++) {
          for (let p=0;p<2;p++) map[groundY-2-s*2][cx+s*3+p] = 3;
          if (s===2) entities.push({type:'star', x:(cx+s*3)*TILE, y:(groundY-3-s*2)*TILE});
        }
        cx += 10;
      }
    } else if (stage === 1) { // Crystal Castle - medium
      if (r < 0.2) { // Wider gap
        const gw = 3 + Math.floor(Math.random()*2);
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        map[10][cx+1] = 3; map[10][cx+2] = 3;
        cx += gw + 2;
      } else if (r < 0.4) { // Vertical climb
        for (let s=0;s<4;s++) {
          const px = cx + (s%2)*4;
          map[groundY-2-s*2][px] = 3; map[groundY-2-s*2][px+1] = 3;
          if (s===3) entities.push({type:'gem', x:px*TILE, y:(groundY-3-s*2)*TILE});
        }
        cx += 8;
      } else if (r < 0.55) { // Bat + gap
        const gw = 2;
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        entities.push({type:'bat', x:(cx)*TILE, y:7*TILE});
        cx += gw + 3;
      } else if (r < 0.7) { // Platform sequence
        for (let p=0;p<3;p++) {
          map[9+p][cx+p*4] = 3; map[9+p][cx+p*4+1] = 3;
          if (Math.random()>.5) entities.push({type:'gem', x:(cx+p*4)*TILE, y:(8+p)*TILE});
        }
        cx += 14;
      } else { // Enemy cluster
        entities.push({type:'caterpillar', x:cx*TILE, y:(groundY-1)*TILE});
        if (Math.random()>.4) entities.push({type:'bat', x:(cx+3)*TILE, y:8*TILE});
        cx += 6;
      }
    } else if (stage === 2) { // Starlight Sky - hard
      if (r < 0.25) { // Large gap with cloud platforms
        const gw = 4 + Math.floor(Math.random()*3);
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        map[10][cx+1]=3; map[10][cx+2]=3;
        if(gw>4) { map[8][cx+4]=3; map[8][cx+5]=3; }
        entities.push({type:'moon', x:(cx+2)*TILE, y:9*TILE});
        cx += gw + 2;
      } else if (r < 0.45) { // Cloud staircase
        for (let s=0;s<4;s++) {
          map[groundY-2-s*2][cx+s*3]=3;
          map[groundY-2-s*2][cx+s*3+1]=3;
          if(s%2===0) entities.push({type:'moon', x:(cx+s*3)*TILE, y:(groundY-3-s*2)*TILE});
        }
        cx += 13;
      } else if (r < 0.6) { // Storm cloud enemy
        entities.push({type:'storm', x:(cx+1)*TILE, y:5*TILE});
        cx += 5;
      } else if (r < 0.75) { // Gap gauntlet
        for (let g=0;g<3;g++) {
          map[groundY][cx+g*4]=0; map[groundY][cx+g*4+1]=0;
          map[14][cx+g*4]=0; map[14][cx+g*4+1]=0;
          map[11][cx+g*4]=3;
        }
        cx += 14;
      } else { // Mixed enemies
        entities.push({type:'bat', x:cx*TILE, y:7*TILE});
        entities.push({type:'storm', x:(cx+5)*TILE, y:4*TILE});
        cx += 8;
      }
    } else if (stage === 3) { // Lava Inferno
      if (r < 0.2) { // Lava gap
        const gw = 3 + Math.floor(Math.random()*3);
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        map[10][cx+1]=3; map[10][cx+2]=3;
        if(gw>3) { map[8][cx+3]=3; map[8][cx+4]=3; }
        entities.push({type:'fireopal', x:(cx+2)*TILE, y:9*TILE});
        cx += gw + 2;
      } else if (r < 0.35) { // Rock pillar climb
        for (let s=0;s<4;s++) {
          const px = cx + (s%2)*5;
          map[groundY-2-s*2][px]=3; map[groundY-2-s*2][px+1]=3;
          if(s===3) entities.push({type:'fireopal', x:px*TILE, y:(groundY-3-s*2)*TILE});
        }
        cx += 10;
      } else if (r < 0.5) { // Scorpion patrol
        entities.push({type:'scorpion', x:cx*TILE, y:(groundY-1)*TILE});
        if(Math.random()>.5) entities.push({type:'scorpion', x:(cx+4)*TILE, y:(groundY-1)*TILE});
        cx += 6;
      } else if (r < 0.65) { // Fire imp on platform
        const py = 8 + Math.floor(Math.random()*2);
        for(let p=0;p<3;p++) map[py][cx+p]=3;
        entities.push({type:'fireimp', x:(cx+1)*TILE, y:(py-1)*TILE});
        entities.push({type:'fireopal', x:(cx)*TILE, y:(py-2)*TILE});
        cx += 6;
      } else if (r < 0.8) { // Lava gap gauntlet
        for(let g=0;g<3;g++){
          map[groundY][cx+g*5]=0; map[groundY][cx+g*5+1]=0; map[groundY][cx+g*5+2]=0;
          map[14][cx+g*5]=0; map[14][cx+g*5+1]=0; map[14][cx+g*5+2]=0;
          map[10][cx+g*5+1]=3;
        }
        cx += 16;
      } else { // Mixed lava enemies
        entities.push({type:'scorpion', x:cx*TILE, y:(groundY-1)*TILE});
        entities.push({type:'fireimp', x:(cx+5)*TILE, y:7*TILE});
        cx += 8;
      }
    } else if (stage === 4) { // Shadow Peaks
      if (r < 0.2) { // Cliff drop
        const gw = 5 + Math.floor(Math.random()*3);
        for (let g=0;g<gw;g++) { map[groundY][cx+g]=0; map[14][cx+g]=0; }
        map[9][cx+1]=3; map[9][cx+2]=3;
        if(gw>5) { map[7][cx+4]=3; map[7][cx+5]=3; }
        map[11][cx+gw-2]=3; map[11][cx+gw-1]=3;
        entities.push({type:'shadowcrystal', x:(cx+2)*TILE, y:8*TILE});
        cx += gw + 2;
      } else if (r < 0.35) { // Mountain ascent
        for (let s=0;s<5;s++) {
          map[groundY-2-s*2][cx+s*3]=3; map[groundY-2-s*2][cx+s*3+1]=3;
          if(s%2===0) entities.push({type:'shadowcrystal', x:(cx+s*3)*TILE, y:(groundY-3-s*2)*TILE});
        }
        cx += 16;
      } else if (r < 0.5) { // Shadow bat attack
        entities.push({type:'shadowbat', x:cx*TILE, y:5*TILE});
        if(Math.random()>.4) entities.push({type:'shadowbat', x:(cx+4)*TILE, y:6*TILE});
        cx += 6;
      } else if (r < 0.65) { // Sentinel guard
        const py = 9 + Math.floor(Math.random()*2);
        for(let p=0;p<4;p++) map[py][cx+p]=3;
        entities.push({type:'sentinel', x:(cx+1)*TILE, y:(py-1)*TILE});
        entities.push({type:'shadowcrystal', x:(cx+3)*TILE, y:(py-2)*TILE});
        cx += 7;
      } else if (r < 0.8) { // Narrow ridge walk
        for(let g=0;g<4;g++){
          map[groundY][cx+g*4]=0; map[groundY][cx+g*4+1]=0;
          map[14][cx+g*4]=0; map[14][cx+g*4+1]=0;
          map[11][cx+g*4]=3;
        }
        cx += 18;
      } else { // Mixed shadow enemies
        entities.push({type:'shadowbat', x:(cx)*TILE, y:6*TILE});
        entities.push({type:'sentinel', x:(cx+6)*TILE, y:(groundY-1)*TILE});
        cx += 9;
      }
    }
    // Occasional hearts
    if (Math.random() < 0.12) entities.push({type:'heart', x:cx*TILE, y:(groundY-2)*TILE});
    cx += 1 + Math.floor(Math.random()*2);
  }

  // Checkpoint at middle
  const mid = Math.floor(w/2);
  entities.push({type:'checkpoint', x:mid*TILE, y:(groundY-1)*TILE});

  // Boss area at end (flat ground)
  for (let x = w-12; x < w; x++) { map[groundY][x] = 1; map[14][x] = 2; }
  entities.push({type:'boss', x:(w-8)*TILE, y:(groundY-2)*TILE});

  return { map, entities, w, h, groundY };
}

// ===== PLAYER =====
class Player {
  constructor(charType, inputFns) {
    this.type = charType; // 0=boy(Abdul Muqeet), 1=girl(Asmal Ahmed), 2=boy(Mario), 3=girl(Princess Peach)
    this.x = 3*TILE; this.y = 11*TILE;
    this.vx = 0; this.vy = 0;
    this.w = 24; this.h = 32;
    this.dir = 1; this.grounded = false;
    this.hp = 3; this.maxHp = 3;
    this.lives = 3; this.score = 0;
    this.frame = 0; this.atkTimer = 0;
    this.hurtTimer = 0; this.invTimer = 0;
    this.dead = false; this.checkpoint = null;
    this.powerTimer = 0; // invincibility power-up
    // Input bindings (defaults to P1)
    this.inL = (inputFns && inputFns.left) || inpL;
    this.inR = (inputFns && inputFns.right) || inpR;
    this.inJ = (inputFns && inputFns.jump) || inpJ;
    this.inA = (inputFns && inputFns.atk) || inpA;
  }

  reset(full) {
    this.x = this.checkpoint ? this.checkpoint.x : 3*TILE;
    this.y = this.checkpoint ? this.checkpoint.y : 11*TILE;
    this.vx = 0; this.vy = 0; this.dead = false;
    this.hurtTimer = 0; this.atkTimer = 0;
    if (full) { this.hp = this.maxHp; this.invTimer = 60; }
  }

  update(level) {
    this.frame++;
    if (this.dead) return;

    // Timers
    if (this.hurtTimer > 0) this.hurtTimer--;
    if (this.invTimer > 0) this.invTimer--;
    if (this.atkTimer > 0) this.atkTimer--;
    if (this.powerTimer > 0) this.powerTimer--;

    // Movement
    if (this.inL()) { this.vx = -MOVE_SPEED; this.dir = -1; }
    else if (this.inR()) { this.vx = MOVE_SPEED; this.dir = 1; }
    else this.vx *= 0.7;

    // Jump
    if (this.inJ() && this.grounded) { this.vy = JUMP_FORCE; this.grounded = false; SFX.jump(); }

    // Attack
    if (this.inA() && this.atkTimer <= 0) { this.atkTimer = 20; SFX.atk(); }

    // Gravity
    this.vy += GRAVITY;
    if (this.vy > MAX_FALL) this.vy = MAX_FALL;

    // Move X & collide
    this.x += this.vx;
    this.collideX(level);

    // Move Y & collide
    this.y += this.vy;
    this.grounded = false;
    this.collideY(level);

    // Clamp to level bounds
    if (this.x < 0) this.x = 0;
    if (this.x > (level.w-1)*TILE) this.x = (level.w-1)*TILE;

    // Fall off screen
    if (this.y > H + 64) this.takeDamage(3);
  }

  collideX(level) {
    const left = Math.floor((this.x+4) / TILE);
    const right = Math.floor((this.x+this.w-4) / TILE);
    const top = Math.floor((this.y+4) / TILE);
    const bot = Math.floor((this.y+this.h-1) / TILE);
    for (let ty = top; ty <= bot; ty++) {
      for (let tx = left; tx <= right; tx++) {
        if (tx<0||tx>=level.w||ty<0||ty>=level.h) continue;
        const t = level.map[ty][tx];
        if (t === 1 || t === 2) { // Solid tiles
          if (this.vx > 0) this.x = tx*TILE - this.w;
          else if (this.vx < 0) this.x = (tx+1)*TILE - 4;
          this.vx = 0;
        }
      }
    }
  }

  collideY(level) {
    const left = Math.floor((this.x+4) / TILE);
    const right = Math.floor((this.x+this.w-4) / TILE);
    const top = Math.floor((this.y+4) / TILE);
    const bot = Math.floor((this.y+this.h-1) / TILE);
    for (let ty = top; ty <= bot; ty++) {
      for (let tx = left; tx <= right; tx++) {
        if (tx<0||tx>=level.w||ty<0||ty>=level.h) continue;
        const t = level.map[ty][tx];
        if (t === 1 || t === 2) { // Solid
          if (this.vy > 0) { this.y = ty*TILE - this.h; this.vy = 0; this.grounded = true; }
          else if (this.vy < 0) { this.y = (ty+1)*TILE - 4; this.vy = 0; }
        } else if (t === 3 && this.vy > 0) { // One-way platform
          const platTop = ty*TILE;
          if (this.y+this.h - this.vy <= platTop + 4) {
            this.y = platTop - this.h; this.vy = 0; this.grounded = true;
          }
        }
      }
    }
  }

  takeDamage(amt) {
    if (this.invTimer > 0 || this.powerTimer > 0) return;
    this.hp -= amt;
    this.hurtTimer = 30;
    this.invTimer = 90;
    SFX.hurt();
    spark(this.x+12, this.y+16, '#E53935', 10);
    if (this.hp <= 0) {
      this.lives--;
      this.dead = true;
    }
  }

  getAtkBox() {
    if (this.atkTimer <= 0) return null;
    const ranges = [30, 40, 45, 25]; // sword, magic, bow, shield
    const range = ranges[this.type] || 30;
    return {
      x: this.dir > 0 ? this.x + this.w : this.x - range,
      y: this.y, w: range, h: this.h
    };
  }

  draw(ctx, cx) {
    if (this.hurtTimer > 0 && this.frame % 4 < 2) return; // Blink when hurt
    const sx = this.x - cx, sy = this.y;
    const atk = this.atkTimer > 10;
    if (this.type === 1) drawPrincess(ctx, sx, sy, this.frame, this.dir, atk);
    else if (this.type === 2) drawMario(ctx, sx, sy, this.frame, this.dir, atk);
    else if (this.type === 3) drawPeach(ctx, sx, sy, this.frame, this.dir, atk);
    else drawBoy(ctx, sx, sy, this.frame, this.dir, atk);
  }
}

// ===== ENEMIES =====
class Enemy {
  constructor(type, x, y) {
    this.type = type; this.x = x; this.y = y;
    this.alive = true; this.frame = 0;
    this.startX = x; this.startY = y; this.dir = -1;
    this.projectiles = [];
    this.diving = false; this.diveTimer = 0;
    // Per-type config
    const cfg = {caterpillar:{vx:1,w:24,h:24,mr:80},bat:{vx:1.5,w:24,h:24,mr:120},storm:{vx:0.8,w:32,h:24,mr:100},
      scorpion:{vx:1.2,w:28,h:20,mr:90},fireimp:{vx:0.6,w:20,h:24,mr:60},
      shadowbat:{vx:2,w:28,h:20,mr:140},sentinel:{vx:0,w:24,h:32,mr:0}};
    const c = cfg[type]||cfg.caterpillar;
    this.vx=c.vx; this.w=c.w; this.h=c.h; this.moveRange=c.mr;
  }

  update(playerRef) {
    this.frame++;
    if (!this.alive) return;
    if (this.type === 'caterpillar' || this.type === 'scorpion') {
      this.x += this.vx * this.dir;
      if (Math.abs(this.x - this.startX) > this.moveRange) this.dir *= -1;
    } else if (this.type === 'bat') {
      this.x += this.vx * this.dir;
      this.y = this.startY + Math.sin(this.frame * 0.05) * 30;
      if (Math.abs(this.x - this.startX) > this.moveRange) this.dir *= -1;
    } else if (this.type === 'storm') {
      this.x += this.vx * this.dir;
      if (Math.abs(this.x - this.startX) > this.moveRange) this.dir *= -1;
    } else if (this.type === 'fireimp') {
      this.x += this.vx * this.dir;
      if (Math.abs(this.x - this.startX) > this.moveRange) this.dir *= -1;
      if (this.frame % 90 === 0 && playerRef) {
        const dx = playerRef.x - this.x;
        this.projectiles.push({x:this.x+10,y:this.y+8,vx:Math.sign(dx)*3,vy:-2,life:90});
        SFX.fireball();
      }
    } else if (this.type === 'shadowbat') {
      if (!this.diving) {
        this.x += this.vx * this.dir * 0.5;
        this.y = this.startY + Math.sin(this.frame * 0.04) * 20;
        if (Math.abs(this.x - this.startX) > this.moveRange) this.dir *= -1;
        if (playerRef && Math.abs(playerRef.x - this.x) < 120 && this.diveTimer <= 0) {
          this.diving = true; this.diveTimer = 60; SFX.dive();
        }
      } else {
        this.y += 3; this.x += this.dir * 2;
        this.diveTimer--;
        if (this.diveTimer <= 0) { this.diving = false; this.y = this.startY; this.diveTimer = 120; }
      }
    } else if (this.type === 'sentinel') {
      if (playerRef && Math.abs(playerRef.x - this.x) < 160 && this.frame % 80 === 0) {
        const dx = playerRef.x - this.x;
        this.projectiles.push({x:this.x+12,y:this.y+16,vx:Math.sign(dx)*4,vy:0,life:80,returning:false,startX:this.x+12});
        SFX.blade();
      }
    }
    // Update projectiles
    this.projectiles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life--;
      if (this.type === 'fireimp') p.vy += 0.15; // gravity on fireballs
      if (this.type === 'sentinel' && !p.returning && Math.abs(p.x - p.startX) > 120) {
        p.vx *= -1; p.returning = true; // boomerang
      }
    });
    this.projectiles = this.projectiles.filter(p => p.life > 0);
  }

  draw(ctx, cx) {
    if (!this.alive) return;
    const sx = this.x - cx;
    if (sx < -50 || sx > W + 50) return;
    if (this.type === 'caterpillar') drawCaterpillar(ctx, sx, this.y, this.frame);
    else if (this.type === 'bat') drawBatE(ctx, sx, this.y, this.frame);
    else if (this.type === 'storm') drawCloud(ctx, sx, this.y, this.frame);
    else if (this.type === 'scorpion') drawScorpion(ctx, sx, this.y, this.frame);
    else if (this.type === 'fireimp') drawFireImp(ctx, sx, this.y, this.frame);
    else if (this.type === 'shadowbat') drawShadowBat(ctx, sx, this.y, this.frame);
    else if (this.type === 'sentinel') drawSentinel(ctx, sx, this.y, this.frame);
    // Draw enemy projectiles
    this.projectiles.forEach(p => {
      const px = p.x - cx;
      if (this.type === 'fireimp') {
        ctx.fillStyle='#FF4500';ctx.beginPath();ctx.arc(px,p.y,5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#FFAB00';ctx.beginPath();ctx.arc(px,p.y,2,0,Math.PI*2);ctx.fill();
      } else {
        ctx.save();ctx.translate(px,p.y);ctx.rotate(this.frame*0.2);
        ctx.fillStyle='#B0BEC5';for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.fillRect(-1,-6,2,6);ctx.restore();}
        ctx.restore();
      }
    });
  }

  die() {
    this.alive = false;
    spark(this.x+12, this.y+12, '#FFD700', 12);
    SFX.coin();
  }
}

// ===== BOSS =====
class Boss {
  constructor(stage, x, y) {
    this.stage = stage; this.x = x; this.y = y;
    this.hp = 5; this.maxHp = 5;
    this.alive = true; this.active = false;
    this.w = 64; this.h = 60;
    this.frame = 0; this.atkTimer = 0;
    this.state = 'idle'; this.stateTimer = 0;
    this.startX = x; this.startY = y;
    this.projectiles = [];
  }

  activate() { this.active = true; SFX.boss(); }

  update(player) {
    if (!this.alive || !this.active) return;
    this.frame++;
    this.stateTimer++;

    // Boss AI per stage
    if (this.stage === 0) { // Frog - jump around
      if (this.stateTimer > 90) {
        this.stateTimer = 0;
        this.state = this.state === 'idle' ? 'jump' : 'idle';
      }
      if (this.state === 'jump') {
        this.y = this.startY + Math.sin(this.stateTimer * 0.1) * -40;
        this.x = this.startX + Math.sin(this.stateTimer * 0.05) * 50;
      } else {
        this.y += (this.startY - this.y) * 0.1;
        this.x += (this.startX - this.x) * 0.05;
      }
    } else if (this.stage === 1) { // Knight - charge and swing
      if (this.stateTimer > 120) {
        this.stateTimer = 0;
        this.state = this.state === 'idle' ? 'charge' : 'idle';
      }
      if (this.state === 'charge') {
        const dx = player.x - this.x;
        this.x += Math.sign(dx) * 2;
      } else {
        this.x += (this.startX - this.x) * 0.03;
      }
    } else if (this.stage === 2) { // Dragon - fly and shoot
      this.y = this.startY + Math.sin(this.frame * 0.03) * 30;
      this.x = this.startX + Math.sin(this.frame * 0.02) * 40;
      if (this.frame % 100 === 0) {
        this.projectiles.push({x: this.x, y: this.y + 30, vx: -3, vy: 1, life: 120});
        SFX.atk();
      }
    } else if (this.stage === 3) { // Lava Golem - stomp and throw
      if (this.stateTimer > 100) {
        this.stateTimer = 0;
        this.state = this.state === 'idle' ? 'stomp' : this.state === 'stomp' ? 'throw' : 'idle';
      }
      if (this.state === 'stomp') {
        this.y = this.startY + Math.sin(this.stateTimer * 0.12) * -50;
        this.x = this.startX + Math.sin(this.stateTimer * 0.06) * 60;
      } else if (this.state === 'throw') {
        this.y += (this.startY - this.y) * 0.1;
        if (this.stateTimer % 40 === 0) {
          const dx = player.x - this.x;
          this.projectiles.push({x:this.x+32,y:this.y,vx:Math.sign(dx)*3,vy:-4,life:120});
          SFX.fireball();
        }
      } else {
        this.y += (this.startY - this.y) * 0.1;
        this.x += (this.startX - this.x) * 0.05;
      }
    } else if (this.stage === 4) { // Shadow Wraith - phase and teleport
      if (this.stateTimer > 80) {
        this.stateTimer = 0;
        if (this.state === 'visible') { this.state = 'shadow'; SFX.phase(); }
        else { this.state = 'visible'; this.x = player.x + (Math.random()>.5?80:-80); this.y = this.startY; SFX.phase(); }
      }
      this.y = this.startY + Math.sin(this.frame * 0.03) * 20;
      if (this.state === 'visible' && this.frame % 60 === 0) {
        const dx = player.x - this.x, dy = player.y - this.y;
        const dist = Math.sqrt(dx*dx+dy*dy)||1;
        this.projectiles.push({x:this.x+32,y:this.y+30,vx:(dx/dist)*2.5,vy:(dy/dist)*2.5,life:100});
        SFX.atk();
      }
    }

    // Update projectiles
    this.projectiles.forEach(p => { p.x += p.vx; p.y += p.vy; p.life--; if(this.stage===3) p.vy+=0.2; });
    this.projectiles = this.projectiles.filter(p => p.life > 0);
  }

  takeDamage() {
    this.hp--;
    spark(this.x+32, this.y+20, '#FFD700', 15);
    SFX.hurt();
    if (this.hp <= 0) { this.alive = false; SFX.win(); }
  }

  draw(ctx, cx) {
    if (!this.alive || !this.active) return;
    const sx = this.x - cx;
    if (this.stage === 4 && this.state === 'shadow') ctx.globalAlpha = 0.3;
    if (this.stage === 0) drawFrog(ctx, sx, this.y, this.frame, this.hp);
    else if (this.stage === 1) drawKnight(ctx, sx, this.y, this.frame, this.hp);
    else if (this.stage === 2) drawDragon(ctx, sx, this.y, this.frame, this.hp);
    else if (this.stage === 3) drawLavaGolem(ctx, sx, this.y, this.frame, this.hp);
    else if (this.stage === 4) drawShadowWraith(ctx, sx, this.y, this.frame, this.hp);
    ctx.globalAlpha = 1;

    // Draw projectiles
    this.projectiles.forEach(p => {
      const px = p.x - cx;
      if (this.stage === 3) { // Lava balls
        ctx.fillStyle='#FF4500';ctx.beginPath();ctx.arc(px,p.y,7,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#FFAB00';ctx.beginPath();ctx.arc(px,p.y,4,0,Math.PI*2);ctx.fill();
      } else if (this.stage === 4) { // Shadow orbs
        ctx.fillStyle='rgba(100,0,150,0.6)';ctx.beginPath();ctx.arc(px,p.y,8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#FF0044';ctx.beginPath();ctx.arc(px,p.y,3,0,Math.PI*2);ctx.fill();
      } else {
        ctx.fillStyle='#FF6B35';ctx.beginPath();ctx.arc(px,p.y,6,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#FFD700';ctx.beginPath();ctx.arc(px,p.y,3,0,Math.PI*2);ctx.fill();
      }
    });
  }
}

// ===== COLLECTIBLES =====
class Item {
  constructor(type, x, y) {
    this.type = type; this.x = x; this.y = y;
    this.w = 24; this.h = 24;
    this.collected = false; this.frame = 0;
  }

  draw(ctx, cx, f) {
    if (this.collected) return;
    const sx = this.x - cx;
    if (sx < -30 || sx > W + 30) return;
    if (this.type === 'star') drawStar(ctx, sx, this.y, f);
    else if (this.type === 'heart') drawHeart(ctx, sx, this.y, f);
    else if (this.type === 'gem') drawGem(ctx, sx, this.y, f);
    else if (this.type === 'moon') drawMoonC(ctx, sx, this.y, f);
    else if (this.type === 'fireopal') drawFireOpal(ctx, sx, this.y, f);
    else if (this.type === 'shadowcrystal') drawShadowCrystal(ctx, sx, this.y, f);
    else if (this.type === 'checkpoint') {
      ctx.fillStyle = '#FFD700'; ctx.fillRect(sx+10, this.y-8, 4, 32);
      ctx.fillStyle = '#E53935'; ctx.fillRect(sx+14, this.y-8, 14, 10);
    }
  }

  collect(player) {
    if (this.collected) return;
    this.collected = true;
    if (this.type === 'heart') {
      player.hp = Math.min(player.hp+1, player.maxHp);
      SFX.power();
    } else if (this.type === 'checkpoint') {
      player.checkpoint = {x: this.x, y: this.y};
      SFX.power();
    } else {
      const scores = {gem:20, moon:25, fireopal:30, shadowcrystal:35};
      player.score += scores[this.type] || 10;
      SFX.coin();
    }
    spark(this.x+12, this.y+12, '#FFD700', 8);
  }
}
