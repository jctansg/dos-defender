/*
 * DOS Defender — game logic
 *
 * ES module. Imports { t, applyStaticI18n } from ./i18n.js and translates the
 * static markup on boot. All user-facing strings go through t() — HUD labels,
 * start/end screens, level banner, canvas figure labels and the post-mortem
 * summary lines.
 *
 * A retro network-security simulation on a full-screen canvas: red "attacker"
 * figures and green "legit user" figures converge on the server at screen
 * centre. Tap attackers to filter them; let users through — blocking a user
 * costs you. Difficulty ramps automatically across ten levels until the
 * server collapses. Synthesised Web Audio sound effects — no external assets,
 * no backend, no storage.
 */

import { t, applyStaticI18n } from './i18n.js';

applyStaticI18n();

// ═══════════════════════ AUDIO ═══════════════════════
let audioCtx=null, soundOn=true, ambNode=null;
/**
 * Lazily create (and reuse) the shared AudioContext.
 * * @returns {AudioContext} the singleton context
 */
function getAC(){ if(!audioCtx) audioCtx=new(window.AudioContext||window.webkitAudioContext)(); return audioCtx; }
/**
 * Play one synthesised note; no-op when sound is muted.
 * * @param {number} freq - oscillator frequency in Hz
 * * @param {string} type - waveform ('sine', 'square', 'sawtooth', …)
 * * @param {number} dur - duration in seconds
 * * @param {number} [vol=0.14] - peak gain
 * * Side effect: schedules an oscillator on the shared AudioContext.
 */
function tone(freq,type,dur,vol=0.14){
  if(!soundOn) return;
  try{ const ac=getAC(),o=ac.createOscillator(),g=ac.createGain();
    o.connect(g);g.connect(ac.destination);o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(vol,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+dur);
    o.start();o.stop(ac.currentTime+dur); }catch(e){}
}
const sfx={
  filter:  ()=>{ tone(900,'square',0.05,0.16); setTimeout(()=>tone(450,'square',0.07,0.1),36); },
  penalty: ()=>{ tone(200,'sawtooth',0.13,0.2); setTimeout(()=>tone(140,'sawtooth',0.09,0.09),65); },
  request: ()=>  tone(680,'sine',0.04,0.06),
  alarm:   ()=>{ tone(800,'square',0.065,0.09); setTimeout(()=>tone(590,'square',0.065,0.07),85); },
  levelup: ()=>{ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,'sine',0.14,0.09),i*75)); },
  crash:   ()=>{ for(let i=0;i<7;i++) setTimeout(()=>tone(70+Math.random()*200,'sawtooth',0.28,0.22),i*52); },
};
/**
 * Start the low 55 Hz ambient drone, if sound is on.
 * * Side effect: creates the ambNode oscillator; safe to call repeatedly.
 */
function startAmbient(){
  if(!soundOn) return;
  try{ const ac=getAC();ambNode=ac.createOscillator();const g=ac.createGain();
    ambNode.connect(g);g.connect(ac.destination);ambNode.type='sine';ambNode.frequency.value=55;g.gain.value=0.016;ambNode.start(); }catch(e){}
}
/**
 * Stop the ambient drone if it is playing; safe to call repeatedly.
 */
function stopAmbient(){ if(ambNode){try{ambNode.stop();}catch(e){}ambNode=null;} }

// ═══════════════════════ LEVELS ═══════════════════════
// Each level scales the attack: spawnRate = chance per frame to spawn an
// entity, zRatio = fraction of spawns that are attackers (red), speed =
// movement speed, dmg = server load added when an attacker reaches the core.
// `label` is the i18n key suffix (lvl.1 … lvl.10) — see i18n.js.
const LEVELS=[
  {spawnRate:0.010,zRatio:0.38,speed:0.52,dmg:7},
  {spawnRate:0.014,zRatio:0.44,speed:0.63,dmg:8},
  {spawnRate:0.018,zRatio:0.50,speed:0.76,dmg:9},
  {spawnRate:0.024,zRatio:0.54,speed:0.90,dmg:10},
  {spawnRate:0.030,zRatio:0.57,speed:1.06,dmg:11},
  {spawnRate:0.037,zRatio:0.60,speed:1.22,dmg:12},
  {spawnRate:0.044,zRatio:0.63,speed:1.40,dmg:13},
  {spawnRate:0.052,zRatio:0.66,speed:1.60,dmg:14},
  {spawnRate:0.062,zRatio:0.69,speed:1.82,dmg:15},
  {spawnRate:0.076,zRatio:0.72,speed:2.10,dmg:16},
];
const XP_PER_LEVEL=12; // ≈12 served users or 6 filtered attackers per level
// Per-level accent colour (was `color` on each LEVELS entry in the original).
const LEVEL_COLORS=['#00ff88','#00ff88','#44ffaa','#aaff00','#ffee00','#ffaa00','#ff7700','#ff4400','#ff2222','#ff0055'];
let currentLevel=0, xp=0, lvlUpTimer=0;
/**
 * Tuning record of the current level, clamped to the last entry.
 * * @returns {object} the active LEVELS entry
 */
function getLvl(){ return LEVELS[Math.min(currentLevel,LEVELS.length-1)]; }
/**
 * Accent colour for a level index, clamped to the palette length.
 * * @param {number} i - 0-based level index
 * * @returns {string} hex colour
 */
function lvlColor(i){ return LEVEL_COLORS[Math.min(i,LEVEL_COLORS.length-1)]; }
/**
 * Localized display name of a level (lvl.N i18n key).
 * * @param {number} i - 0-based level index
 * * @returns {string}
 */
function lvlLabel(i){ return t('lvl.'+(i+1)); }
/**
 * Add XP and roll over level-ups (each level costs XP_PER_LEVEL).
 * * Side effects: may call doLevelUp, updates xpBar/levelDisplay/lvlBadge DOM.
 * * @param {number} n - XP to add (1 per served user, 2 per filtered attacker)
 */
function gainXP(n){
  xp+=n;
  while(xp>=XP_PER_LEVEL && currentLevel<LEVELS.length-1){
    xp-=XP_PER_LEVEL; currentLevel++;
    doLevelUp();
  }
  document.getElementById('xpBar').style.width=(currentLevel>=LEVELS.length-1?100:xp/XP_PER_LEVEL*100)+'%';
  document.getElementById('levelDisplay').textContent=currentLevel+1;
  const c=lvlColor(currentLevel);
  const b=document.getElementById('lvlBadge');
  b.style.color=c; b.style.borderColor=c;
}
/**
 * Flash the level-up banner in the new level's colour, arm its auto-hide
 * * timer and play the fanfare.
 * * Side effects: DOM (lvlBanner) and sfx.levelup().
 */
function doLevelUp(){
  const lvl=getLvl();
  const el=document.getElementById('lvlBanner');
  el.textContent=t('lvl.banner',{n:currentLevel+1,label:lvlLabel(currentLevel)});
  const c=lvlColor(currentLevel);
  el.style.color=c; el.style.borderColor=c;
  el.style.textShadow=`0 0 18px ${c}`;
  el.classList.add('show'); lvlUpTimer=130;
  sfx.levelup();
}

// ═══════════════════════ CANVAS / STATE ═══════════════════════
const canvas=document.getElementById('canvas');
const ctx=canvas.getContext('2d');
let entities=[],particles=[],gameRunning=false;
let serverLoad=0,score=0,penalties=0,filtered=0;
let peakLoad=0,startTime=0,shakeFrames=0,frameId=null;

const TOPBAR_H=56;
/**
 * Size the canvas backing store to the window minus the HUD and top bar.
 * * JS measures the live DOM because the HUD height changes with wrapping;
 * * CSS size must equal pixel size so pointer coords map 1:1 to game coords.
 */
function resizeCanvas(){
  // Canvas CSS size must match its pixel size so game coords == screen coords;
  // JS measures the live DOM because the HUD height changes with wrapping.
  canvas.width=window.innerWidth;
  const hudH=document.querySelector('.hud').offsetHeight;
  canvas.height=Math.max(200,window.innerHeight-hudH-TOPBAR_H);
}

// ═══════════════════════ PERSON ICON DRAWING ═══════════════════════
// Draws a detailed person figure at (cx,cy) with total height ~2r.
// (cx,cy) anchors the HEAD centre — the body is drawn below it.
/**
 * Draw a person figure at (cx,cy) with total height ~2r.
 * * (cx,cy) anchors the HEAD centre — the body is drawn below it.
 * * @param {number} cx - head centre x
 * * @param {number} cy - head centre y
 * * @param {number} r - figure scale (≈4.4% of the short side at spawn)
 * * @param {boolean} isZombie - true = red attacker skull, false = green user
 * * @param {number} [alpha=1] - overall opacity
 */
function drawPerson(cx, cy, r, isZombie, alpha){
  if(alpha===undefined) alpha=1;
  ctx.save();
  ctx.globalAlpha=alpha;

  const headR = r*0.36;
  const bodyW = r*0.54;
  const bodyH = r*0.46;
  const bodyY = cy + headR*0.65;

  if(isZombie){
    // Red glow
    ctx.shadowColor='#ff2244'; ctx.shadowBlur=12+Math.sin(Date.now()/300)*4;

    // Body gradient
    const bg=ctx.createLinearGradient(cx-bodyW/2,bodyY,cx+bodyW/2,bodyY+bodyH);
    bg.addColorStop(0,'#cc1133'); bg.addColorStop(1,'#770018');
    ctx.fillStyle=bg;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(cx-bodyW/2,bodyY,bodyW,bodyH,[3,3,r*0.25,r*0.25]);
    else ctx.rect(cx-bodyW/2,bodyY,bodyW,bodyH);
    ctx.fill();

    // Arms suggestion (shoulders)
    ctx.fillStyle='#aa1128';
    ctx.beginPath(); ctx.ellipse(cx-bodyW/2-r*0.08, bodyY+bodyH*0.25, r*0.12, bodyH*0.32, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+bodyW/2+r*0.08, bodyY+bodyH*0.25, r*0.12, bodyH*0.32, 0, 0, Math.PI*2); ctx.fill();

    // Head
    const hg=ctx.createRadialGradient(cx,cy-headR*0.15,0,cx,cy,headR);
    hg.addColorStop(0,'#ff4466'); hg.addColorStop(1,'#aa1133');
    ctx.shadowBlur=16; ctx.fillStyle=hg;
    ctx.beginPath(); ctx.arc(cx,cy,headR,0,Math.PI*2); ctx.fill();

    // Face — skull
    ctx.shadowBlur=0;
    // Eye sockets
    ctx.fillStyle='rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.ellipse(cx-headR*0.28,cy-headR*0.06,headR*0.2,headR*0.24,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+headR*0.28,cy-headR*0.06,headR*0.2,headR*0.24,0,0,Math.PI*2); ctx.fill();
    // Nose hole
    ctx.beginPath(); ctx.arc(cx,cy+headR*0.15,headR*0.09,0,Math.PI*2);
    ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fill();
    // Teeth
    const ty=cy+headR*0.4;
    ctx.strokeStyle='rgba(0,0,0,0.55)'; ctx.lineWidth=headR*0.06;
    ctx.beginPath(); ctx.moveTo(cx-headR*0.32,ty); ctx.lineTo(cx+headR*0.32,ty); ctx.stroke();
    const tw=headR*0.13, th=headR*0.12;
    ctx.fillStyle='rgba(255,255,255,0.9)';
    for(let ti=-1;ti<=1;ti++){
      ctx.fillRect(cx+ti*headR*0.2-tw/2, ty-th, tw, th);
    }

    // Label
    ctx.font=`bold ${Math.max(7,r*0.18)}px 'Share Tech Mono',monospace`;
    ctx.fillStyle='rgba(255,100,110,0.9)'; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.fillText(t('fig.atck'), cx, bodyY+bodyH+2);

  } else {
    // Green glow
    ctx.shadowColor='#00ff88'; ctx.shadowBlur=10;

    // Body gradient
    const bg=ctx.createLinearGradient(cx-bodyW/2,bodyY,cx+bodyW/2,bodyY+bodyH);
    bg.addColorStop(0,'#00aa55'); bg.addColorStop(1,'#005530');
    ctx.fillStyle=bg;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(cx-bodyW/2,bodyY,bodyW,bodyH,[3,3,r*0.25,r*0.25]);
    else ctx.rect(cx-bodyW/2,bodyY,bodyW,bodyH);
    ctx.fill();

    // Arms
    ctx.fillStyle='#008844';
    ctx.beginPath(); ctx.ellipse(cx-bodyW/2-r*0.08, bodyY+bodyH*0.25, r*0.11, bodyH*0.3, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+bodyW/2+r*0.08, bodyY+bodyH*0.25, r*0.11, bodyH*0.3, 0, 0, Math.PI*2); ctx.fill();

    // Head
    const hg=ctx.createRadialGradient(cx,cy-headR*0.15,0,cx,cy,headR);
    hg.addColorStop(0,'#00ff99'); hg.addColorStop(1,'#00aa55');
    ctx.shadowBlur=12; ctx.fillStyle=hg;
    ctx.beginPath(); ctx.arc(cx,cy,headR,0,Math.PI*2); ctx.fill();

    // Face
    ctx.shadowBlur=0;
    ctx.fillStyle='#003322';
    ctx.beginPath(); ctx.arc(cx-headR*0.28,cy-headR*0.08,headR*0.13,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+headR*0.28,cy-headR*0.08,headR*0.13,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#003322'; ctx.lineWidth=Math.max(1.2,headR*0.14); ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(cx,cy+headR*0.06,headR*0.27,0.1,Math.PI-0.1); ctx.stroke();

    // Label
    ctx.font=`bold ${Math.max(7,r*0.18)}px 'Share Tech Mono',monospace`;
    ctx.fillStyle='rgba(0,255,136,0.85)'; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.fillText(t('fig.user'), cx, bodyY+bodyH+2);
  }

  ctx.restore();
}

// ═══════════════════════ SPAWN ═══════════════════════
// Entities spawn just off-screen on a random edge and walk toward the
// server at screen centre. isZombie marks attackers (red) vs users (green).
/**
 * Create an entity just off a random canvas edge, walking toward the server.
 * * @returns {object} entity record {x,y,isZombie,speed,r,wobble,wSpd,dying,
 * *   deathT,opacity,trail}
 */
function spawnEntity(){
  const cfg=getLvl();
  const isZombie=Math.random()<cfg.zRatio;
  const edge=Math.floor(Math.random()*4);
  let x,y;
  if(edge===0){x=Math.random()*canvas.width;y=-55;}
  else if(edge===1){x=canvas.width+55;y=Math.random()*canvas.height;}
  else if(edge===2){x=Math.random()*canvas.width;y=canvas.height+55;}
  else{x=-55;y=Math.random()*canvas.height;}
  const base=Math.min(canvas.width,canvas.height)*0.044; // r ≈ 4.4% of the short side
  const r=base*(0.82+Math.random()*0.32);
  return{
    x,y,isZombie,speed:cfg.speed*(0.72+Math.random()*0.52),r,
    wobble:Math.random()*Math.PI*2,wSpd:0.04+Math.random()*0.04,
    dying:false,deathT:0,opacity:1,trail:[]
  };
}

/**
 * Server position — screen centre, where every entity converges.
 * * @returns {{x:number,y:number}} canvas coords
 */
function serverPos(){ return{x:canvas.width/2,y:canvas.height/2}; }

// ═══════════════════════ PARTICLES ═══════════════════════
/**
 * Emit n explosion particles at (x,y).
 * * @param {number} x - spawn x
 * * @param {number} y - spawn y
 * * @param {string} color - CSS colour
 * * @param {number} [n=12] - particle count
 */
function burst(x,y,color,n){
  n=n||12;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,s=1.5+Math.random()*3.5;
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,
      life:1,decay:0.04+Math.random()*0.04,color,size:2.5+Math.random()*5});
  }
}
/**
 * Advance all particles one frame (velocity, drag, life) and cull dead ones.
 * * Side effect: mutates and splices the particles array.
 */
function tickParticles(){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.x+=p.vx;p.y+=p.vy;p.vx*=0.93;p.vy*=0.93;
    p.life-=p.decay;if(p.life<=0)particles.splice(i,1);
  }
}
/**
 * Render every live particle; alpha and radius shrink with remaining life.
 */
function drawParticles(){
  particles.forEach(p=>{
    ctx.globalAlpha=p.life*0.85;
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=1;
}

// ═══════════════════════ BG / SERVER ═══════════════════════
/**
 * Faint 36 px grid backdrop.
 */
function drawGrid(){
  ctx.strokeStyle='rgba(0,255,136,0.033)'; ctx.lineWidth=1;
  for(let x=0;x<canvas.width;x+=36){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,canvas.height);ctx.stroke();}
  for(let y=0;y<canvas.height;y+=36){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(canvas.width,y);ctx.stroke();}
}

/**
 * Danger overlay: pulsing red vignette from 60→100 load, plus a "CRITICAL"
 * * banner once load passes 80 (near collapse).
 */
function drawDanger(){
  if(serverLoad<60) return; // red vignette fades in from 60→100 load
  const tt=Date.now()/300;
  const i=(serverLoad-60)/40*0.12*(Math.sin(tt)*0.45+0.55); // pulsing alpha, never fully steady
  ctx.fillStyle=`rgba(255,51,85,${i})`;ctx.fillRect(0,0,canvas.width,canvas.height);
  if(serverLoad>80){ // "CRITICAL" banner only near collapse
    const fl=Math.sin(tt*2.2)*0.28+0.62;
    ctx.font=`bold ${Math.min(10,canvas.width*0.022)}px 'Orbitron',sans-serif`;
    ctx.fillStyle=`rgba(255,51,85,${fl})`;ctx.textAlign='center';ctx.textBaseline='top';
    ctx.fillText(t('canvas.critical'),canvas.width/2,4);
  }
}

/**
 * Draw the pulsing server core at (cx,cy): danger halo, outer + spinning
 * * rings, monitor icon and blinking status light; palette turns red above
 * * 65 load.
 * * @param {number} cx - centre x
 * * @param {number} cy - centre y
 */
function drawServer(cx,cy){
  const tt=Date.now()/1000;
  const pulse=1+Math.sin(tt*2)*0.032;
  const r=Math.min(canvas.width,canvas.height)*0.068*pulse;
  const danger=serverLoad>65;

  // Danger halo
  if(danger){
    const glow=ctx.createRadialGradient(cx,cy,r*0.5,cx,cy,r*2.3);
    glow.addColorStop(0,'rgba(255,51,85,0.18)');glow.addColorStop(1,'rgba(255,51,85,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,r*2.3,0,Math.PI*2);ctx.fill();
  }

  // Outer ring
  ctx.strokeStyle=danger?'rgba(255,51,85,0.45)':'rgba(0,255,136,0.28)';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(cx,cy,r+r*0.38,0,Math.PI*2);ctx.stroke();

  // Spin ring
  ctx.save();ctx.translate(cx,cy);ctx.rotate(tt*0.65);
  ctx.strokeStyle='rgba(0,170,255,0.28)';ctx.lineWidth=1.5;ctx.setLineDash([6,11]);
  ctx.beginPath();ctx.arc(0,0,r+r*0.66,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);ctx.restore();

  // Circle body
  ctx.shadowColor=danger?'#ff3355':'#00ff88';ctx.shadowBlur=22;
  ctx.fillStyle='#030f1a';ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;

  // Monitor icon inside
  const sw=r*0.98,sh=r*0.68;
  const mx=cx-sw/2, my=cy-sh/2-r*0.07;
  ctx.strokeStyle=danger?'#ff6677':'#00ff88';ctx.lineWidth=Math.max(1.4,r*0.055);
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(mx,my,sw,sh,r*0.1);
  else ctx.rect(mx,my,sw,sh);
  ctx.fillStyle=danger?'rgba(255,51,85,0.12)':'rgba(0,255,136,0.09)';ctx.fill();ctx.stroke();
  // Stand
  ctx.beginPath();
  ctx.moveTo(cx,my+sh);ctx.lineTo(cx,my+sh+r*0.22);
  ctx.moveTo(cx-sw*0.22,my+sh+r*0.22);ctx.lineTo(cx+sw*0.22,my+sh+r*0.22);
  ctx.stroke();
  // Status blink
  const blinkOn=Math.floor(Date.now()/500)%2===0;
  ctx.fillStyle=danger?(blinkOn?'#ff3355':'#880018'):'#00ff88';
  ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=blinkOn?10:4;
  ctx.beginPath();ctx.arc(cx,my+sh*0.5,r*0.1,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
}

// ═══════════════════════ ENTITY DRAW ═══════════════════════
/**
 * Draw one entity with a wobble offset and a 5-frame ghost trail; fades out
 * * while dying.
 * * @param {object} e - entity record
 */
function drawEntity(e){
  e.wobble+=e.wSpd;
  const px=e.x+Math.sin(e.wobble)*2.2;
  const py=e.y+Math.cos(e.wobble*0.75)*2.2;
  e.trail.push({x:px,y:py});
  if(e.trail.length>5)e.trail.shift(); // 5-frame ghost trail behind each figure
  if(!e.dying){
    e.trail.forEach((tp,i)=>{
      drawPerson(tp.x,tp.y,e.r*0.65,e.isZombie,(i/e.trail.length)*0.1);
    });
  }
  drawPerson(px,py,e.r,e.isZombie,e.dying?e.opacity:1);
}

/**
 * Dashed "connection" lines from the server to each entity within 190 px,
 * * alpha fading with distance; skipped for dying entities.
 */
function drawLines(){
  const sp=serverPos();
  entities.forEach(e=>{
    if(e.dying)return;
    const d=Math.hypot(e.x-sp.x,e.y-sp.y);
    if(d>190)return; // faint "connection" dashes only near the server, fading with distance
    const a=(1-d/190)*0.11;
    ctx.strokeStyle=e.isZombie?`rgba(255,51,85,${a})`:`rgba(0,255,136,${a})`;
    ctx.lineWidth=1;ctx.setLineDash([4,9]);
    ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(e.x,e.y);ctx.stroke();
    ctx.setLineDash([]);
  });
}

// ═══════════════════════ LOOP ═══════════════════════════════
/**
 * Main rAF frame: spawn, move, resolve collisions, draw, decay server load,
 * * then reschedule itself. Attacker breaches add load (collapse at 100),
 * * user arrivals score +1 XP.
 * * Side effects: mutates all game state, canvas and HUD DOM.
 */
function loop(){
  if(!gameRunning)return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  let shaking=false;
  if(shakeFrames>0){ctx.save();ctx.translate((Math.random()-.5)*7,(Math.random()-.5)*7);shakeFrames--;shaking=true;}
  drawGrid();drawDanger();
  if(lvlUpTimer>0){lvlUpTimer--;if(lvlUpTimer===0)document.getElementById('lvlBanner').classList.remove('show');}

  const cfg=getLvl();
  if(Math.random()<cfg.spawnRate) entities.push(spawnEntity());

  const sp=serverPos();
  const hitR=Math.min(canvas.width,canvas.height)*0.092; // breach radius ≈9% of short side
  for(let i=entities.length-1;i>=0;i--){
    const e=entities[i];
    if(e.dying){e.deathT++;e.opacity=Math.max(0,1-e.deathT/14);if(e.deathT>14)entities.splice(i,1);continue;}
    const dx=sp.x-e.x,dy=sp.y-e.y,dist=Math.hypot(dx,dy);
    if(dist<hitR){
      e.dying=true;e.deathT=0;
      if(e.isZombie){
        // Attacker breached the server: big load spike, may trigger collapse.
        serverLoad=Math.min(100,serverLoad+cfg.dmg);shakeFrames=7;
        burst(sp.x,sp.y,'#ff3355',14);sfx.alarm();
        if(serverLoad>=100){crashServer();return;}
      }else{
        // Legitimate user served: +1 score and +1 XP.
        score++;burst(sp.x,sp.y,'#00ff88',8);sfx.request();gainXP(1);
        document.getElementById('scoreDisplay').textContent=score;
      }
      updateHUD();continue;
    }
    e.x+=(dx/dist)*e.speed;e.y+=(dy/dist)*e.speed;
  }
  drawLines();drawParticles();tickParticles();
  entities.forEach(e=>drawEntity(e));
  drawServer(sp.x,sp.y);
  if(shaking)ctx.restore();
  // Server load slowly recovers every frame — the player must filter
  // attackers faster than they accumulate, or the server collapses.
  // 0.042/frame ≈ 2.5 load/sec at 60fps vs. 7–16 per breach.
  serverLoad=Math.max(0,serverLoad-0.042);
  peakLoad=Math.max(peakLoad,serverLoad);
  updateHUD();
  frameId=requestAnimationFrame(loop);
}

/**
 * Push serverLoad and counters into the HUD DOM; load-bar colour follows
 * * thresholds (<40 green, <70 amber, else red).
 */
function updateHUD(){
  const l=Math.round(serverLoad);
  document.getElementById('loadPct').textContent=l+'%';
  const bar=document.getElementById('loadBar');
  bar.style.width=l+'%';
  bar.style.background=l<40?'#00ff88':l<70?'#ffcc00':'#ff3355';
  document.getElementById('penaltyDisplay').textContent=penalties;
  document.getElementById('filteredDisplay').textContent=filtered;
}

// ═══════════════════════ TAP / CLICK ═══════════════════════
// Tapping an entity "filters" it. Correct call = red attacker (+score/XP).
// Wrong call = green user blocked: penalty, small load increase, run may end.
/**
 * Filter the tapped entity if it is inside its hit zone. Attacker = +2 XP
 * * and +score; blocking a legit user = penalty and +5 load, which may
 * * trigger a delayed crash.
 * * @param {number} cx - clientX of the tap
 * * @param {number} cy - clientY of the tap
 */
function handleTap(cx,cy){
  if(!gameRunning)return;
  const rect=canvas.getBoundingClientRect();
  const mx=(cx-rect.left)*(canvas.width/rect.width);
  const my=(cy-rect.top)*(canvas.height/rect.height);
  for(let i=entities.length-1;i>=0;i--){
    const e=entities[i];if(e.dying)continue;
    // Generous hit zone: minimum 30px radius for fingertip accuracy
    const hitR=Math.max(e.r*1.45,30);
    if(Math.hypot(mx-e.x,my-e.y)<hitR){
      e.dying=true;e.deathT=0;
      if(e.isZombie){filtered++;burst(e.x,e.y,'#ff8800',14);sfx.filter();gainXP(2);}
      else{penalties++;burst(e.x,e.y,'#aa44ff',10);sfx.penalty();serverLoad=Math.min(100,serverLoad+5);if(serverLoad>=100)setTimeout(crashServer,150);}
      updateHUD();return;
    }
  }
}
canvas.addEventListener('click',ev=>{ev.preventDefault();handleTap(ev.clientX,ev.clientY);});
canvas.addEventListener('touchstart',ev=>{ev.preventDefault();Array.from(ev.changedTouches).forEach(tp=>handleTap(tp.clientX,tp.clientY));},{passive:false});

// ═══════════════════════ CRASH ═══════════════════════
/**
 * End the run: stop audio and the rAF loop, fill the post-mortem report
 * * fields, pick a summary tier from penalties/score/level/uptime and show
 * * the end screen.
 */
function crashServer(){
  gameRunning=false;stopAmbient();sfx.crash();
  if(frameId)cancelAnimationFrame(frameId);
  document.getElementById('lvlBanner').classList.remove('show');
  const elapsed=Math.round((Date.now()-startTime)/1000);
  const lvl=currentLevel+1;
  document.getElementById('r-score').textContent=score;
  document.getElementById('r-filtered').textContent=filtered;
  document.getElementById('r-penalty').textContent=penalties;
  document.getElementById('r-level').textContent=lvl;
  document.getElementById('r-peakload').textContent=Math.round(peakLoad)+'%';
  document.getElementById('r-uptime').textContent=elapsed+'s';
  const vars={penalties,score,lvl,label:lvlLabel(lvl-1),filtered};
  let s;
  // Post-mortem summary tiers: tuned on penalties / score / level reached.
  if(penalties>6) s=t('sum.falsePos',vars);
  else if(score<4) s=t('sum.lowScore',vars);
  else if(lvl>=9) s=t('sum.high',vars);
  else if(lvl>=6) s=t('sum.mid',vars);
  else s=t('sum.low',vars);
  if(elapsed<10) s+=t('sum.fast');
  document.getElementById('r-summary').textContent=s;
  showScreen('endScreen');
}

// ═══════════════════════ SCREENS / START ═══════════════════════
/**
 * Switch the visible .screen overlay.
 * * @param {string} id - element id of the screen to activate
 */
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');}

/**
 * Reset all run state (entities, score, level, XP, timers) and start the
 * * game screen with a fresh rAF loop.
 */
function startGame(){
  entities=[];particles=[];
  serverLoad=0;score=0;penalties=0;filtered=0;
  peakLoad=0;shakeFrames=0;startTime=Date.now();
  currentLevel=0;xp=0;lvlUpTimer=0;
  showScreen('gameScreen');resizeCanvas();
  document.getElementById('scoreDisplay').textContent='0';
  document.getElementById('xpBar').style.width='0%';
  document.getElementById('levelDisplay').textContent='1';
  const c0=lvlColor(0);
  const badge=document.getElementById('lvlBadge');
  badge.style.color=c0; badge.style.borderColor=c0;
  document.getElementById('lvlBanner').classList.remove('show');
  updateHUD();gameRunning=true;stopAmbient();startAmbient();
  frameId=requestAnimationFrame(loop);
}

document.getElementById('startBtn').addEventListener('click',startGame);
document.getElementById('retryBtn').addEventListener('click',startGame);
document.getElementById('menuBtn').addEventListener('click',()=>{
  gameRunning=false;stopAmbient();if(frameId)cancelAnimationFrame(frameId);showScreen('startScreen');
});

const sToggle=document.getElementById('soundToggle');
const tTrack=document.getElementById('toggleTrack');
const soundLabel=document.getElementById('soundLabel');
sToggle.addEventListener('click',()=>{
  soundOn=!soundOn;tTrack.classList.toggle('on',soundOn);
  soundLabel.textContent=t(soundOn?'sound.on':'sound.off');
  if(!soundOn)stopAmbient();else if(gameRunning)startAmbient();
});

window.addEventListener('resize',()=>{if(gameRunning)resizeCanvas();});
// Block pull-to-refresh/scroll while playing so taps always hit entities.
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

/* ---------- Language selector ---------- */
// Each language is a separate HTML file; picking one navigates to it.
const langSelect = document.getElementById('langSelect');
if (langSelect) {
  const langBtn = langSelect.querySelector('.lang-btn');
  const langMenu = langSelect.querySelector('.lang-menu');
  const langItems = [...langMenu.querySelectorAll('li')];
  const langFull = langBtn.querySelector('.lang-full');
  const langCode = langBtn.querySelector('.lang-code');
  const curFile = location.pathname.split('/').pop() || 'index.html';
  /**
   * Highlight the menu item matching the current page file (aria-selected)
   * * and sync the button's full name and code label.
   */
  const markLang = () => {
    langItems.forEach(li => {
      const on = li.dataset.value === curFile;
      li.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) { langFull.textContent = li.dataset.full; langCode.textContent = li.dataset.code; }
    });
  };
  /**
   * Hide the language menu and reset the button's aria-expanded state.
   */
  const closeLang = () => { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); };
  markLang();
  langBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', String(open));
  });
  langItems.forEach(li => li.addEventListener('click', () => { location.href = li.dataset.value; }));
  document.addEventListener('click', e => { if (!langSelect.contains(e.target)) closeLang(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLang(); });
}

/* ---------- Share ---------- */
/**
 * Share the page via the Web Share API, falling back to clipboard copy.
 * * User-cancel and other share errors are swallowed silently.
 */
async function sharePage(){
  const data = { title: document.title, url: location.href };
  try {
    if (navigator.share) { await navigator.share(data); }
    else { await navigator.clipboard.writeText(location.href); }
  } catch (e) {}
}
const shareBtn = document.getElementById('shareBtn');
if (shareBtn) shareBtn.addEventListener('click', sharePage);
document.querySelectorAll('[data-foot-share]').forEach(b => b.addEventListener('click', sharePage));

/* ---------- Contact dialog ---------- */
const contactSheet = document.getElementById('contactSheet');
const contactBtns = document.querySelectorAll('[data-contact-open]');
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');
const cfSend = document.getElementById('cfSend');

/**
 * Hide the contact sheet dialog.
 */
function closeContact(){ if (contactSheet) contactSheet.hidden = true; }
contactBtns.forEach(btn => btn.addEventListener('click', () => {
  if (!contactSheet) return;
  contactStatus.hidden = true; contactStatus.textContent = '';
  contactStatus.className = 'cStatus';
  contactSheet.hidden = false;
  const n = document.getElementById('cfName'); if (n) n.focus();
}));
document.querySelectorAll('[data-close-contact]').forEach(el => el.addEventListener('click', closeContact));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && contactSheet && !contactSheet.hidden) closeContact(); });

if (contactForm) contactForm.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (cfSend.disabled) return;
  /**
   * Show a validation or result message in the contact sheet.
   * * @param {string} msg - localized message text
   * * @param {boolean} ok - true = success styling, false = error styling
   */
  const status = (msg, ok) => {
    contactStatus.hidden = false;
    contactStatus.textContent = msg;
    contactStatus.className = 'cStatus ' + (ok ? 'ok' : 'err');
  };
  const name = document.getElementById('cfName').value.trim();
  const email = document.getElementById('cfEmail').value.trim();
  const message = document.getElementById('cfMessage').value.trim();
  if (!name) { status(t('contact.errName'), false); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status(t('contact.errEmail'), false); return; }
  if (message.length < 10) { status(t('contact.errMessage'), false); return; }
  cfSend.disabled = true;
  const sendLabel = cfSend.querySelector('span');
  const oldLabel = sendLabel ? sendLabel.textContent : '';
  if (sendLabel) sendLabel.textContent = t('contact.sending');
  try {
    const body = new URLSearchParams({
      name, email, message,
      website: document.querySelector('#contactForm [name="website"]').value || ''
    });
    const res = await fetch('https://jctansg.alwaysdata.net/contact/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      contactForm.reset();
      status(t('contact.success'), true);
      setTimeout(closeContact, 2200);
    } else {
      status(t('contact.error'), false);
    }
  } catch (e) {
    status(t('contact.error'), false);
  } finally {
    cfSend.disabled = false;
    if (sendLabel) sendLabel.textContent = oldLabel;
  }
});

updateHUD();
