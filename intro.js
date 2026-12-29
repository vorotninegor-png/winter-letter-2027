(() => {
  'use strict';
  const sky = document.querySelector('#snow');
  const ctx = sky.getContext('2d');
  const lines = [...document.querySelectorAll('.story p')];
  const heart = document.querySelector('#heart');
  const fire = heart.getContext('2d');
  const source = new Image();
  const parcelLoaders=[];
  const writingTimes = [5.9, 8.8, 3];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cues = reduced
    ? [[.35, 4.65], [6.05, 11.79], [13.19, Infinity]]
    : [[.35, 7.6], [9, 19.14], [20.54, Infinity]];
  const ignition = cues[2][0] + (reduced ? .32 : writingTimes[2] - .12);
  const random = Math.random;
  const smooth = value => {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  };

  // Width and pen strokes in a shared coordinate system. Baseline y = 30.
  const glyphs = {
    "О": [23,"M16 6 C9 -1 -2 17 4 27 C10 36 22 24 20 11 Q19 2 12 5 M15 27 Q20 31 23 25"],
    "ы": [22,"M0 25 Q3 20 4 14 L3 27 C4 35 15 27 11 22 Q9 19 4 23 M9 29 Q16 25 18 14 Q15 38 22 25"],
    "А": [23,"M-2 30 Q2 34 7 20 L14 4 Q16 0 16 6 L17 25 Q18 34 23 25 M3 21 Q10 18 19 19"],
    "р": [17,"M0 25 Q3 20 4 14 L3 41 L4 22 C9 8 17 13 14 23 Q11 34 5 28 Q11 33 17 25"],
    "и": [17,"M0 25 Q3 21 5 14 C1 37 10 32 14 14 Q10 38 17 25"],
    "н": [17,"M0 25 Q3 20 4 14 L3 30 M4 23 Q9 21 13 21 M14 14 Q10 38 17 25"],
    "у": [16,"M0 25 Q3 21 5 14 C1 36 10 32 14 14 Q13 32 9 39 C5 46 -2 40 6 34 L16 25"],
    "м": [21,"M0 25 Q0 32 3 28 L9 14 L11 29 L18 14 Q16 38 21 25"],
    "е": [14,"M0 25 C13 23 13 12 7 15 C-2 20 2 39 14 25"],
    "я": [16,"M0 25 Q0 34 8 23 C-1 24 3 12 13 15 Q9 38 16 25 M8 23 L12 23"],
    "д": [16,"M0 25 C4 14 10 12 13 16 C3 10 -1 32 6 30 Q11 29 13 15 Q13 33 9 39 C5 46 -2 40 6 34 L16 25"],
    "л": [17,"M0 25 Q0 33 4 28 Q8 21 11 14 Q12 38 17 25"],
    "т": [24,"M0 25 Q3 20 4 14 L3 30 C7 10 14 9 11 30 C15 10 22 10 19 24 Q18 35 24 25"],
    "б": [16,"M0 25 Q3 22 4 15 C5 6 12 10 15 3 M4 15 C-3 39 15 31 13 19 C12 11 4 16 3 23 M11 28 Q13 30 16 25"],
    "к": [17,"M0 25 Q3 20 4 14 L3 30 M4 23 C12 21 10 13 15 14 M6 22 C13 20 9 38 17 25"],
    "о": [16,"M0 25 Q2 22 4 18 C8 11 15 14 12 24 C9 34 -1 31 4 18 M11 15 Q10 25 16 25"],
    "ч": [16,"M0 25 Q4 19 4 14 Q1 29 13 21 M14 14 Q10 38 16 25"],
    "с": [14,"M0 25 Q5 11 11 15 Q13 16 11 19 M11 15 C2 11 -3 42 14 25"],
    "В": [22,"M-1 13 C-2 6 13 0 17 5 C21 11 11 16 7 16 C24 12 20 33 3 30 L7 6 M14 28 Q17 31 22 25"],
    "э": [16,"M2 18 C7 9 17 17 11 26 Q6 34 1 27 M5 22 L12 22 M10 28 Q13 29 16 25"],
    "з": [15,"M0 25 Q5 11 10 15 Q15 19 6 24 C17 20 12 39 5 40 C-1 41 1 35 15 25"],
    "ю": [23,"M0 25 Q3 20 4 14 L3 30 M4 23 L10 22 C13 8 23 14 19 25 C16 34 7 31 10 22 M18 15 Q17 24 23 25"],
    "ь": [16,"M0 25 Q3 20 4 14 L3 27 C4 35 16 27 12 22 Q10 19 4 23 M10 28 Q12 30 16 25"],
    "а": [16,"M0 25 C4 14 10 12 13 16 C3 10 -1 32 6 30 Q11 29 13 15 Q10 38 16 25"],
    "х": [17,"M0 25 C8 8 9 14 8 23 Q6 36 17 25 M16 15 Q13 11 8 23 Q4 33 1 29"],
    "п": [17,"M0 25 Q3 20 4 14 L3 30 C7 9 16 10 13 24 Q12 35 17 25"],
    "Э": [22,"M1 10 C9 -3 24 5 17 21 C13 31 3 33 0 25 M7 17 Q12 15 18 16 M14 26 Q17 31 22 25"],
    ",": [8,"M3 28 Q4 31 1 34"],
    ".": [7,"M3 29 L3 30"],
    "…": [18,"M3 29 L3 30 M9 29 L9 30 M15 29 L15 30"],
    "-": [12,"M2 23 L10 22"],
    "ё": [14,"M0 25 C13 23 13 12 7 15 C-2 20 2 39 14 25 M5 9 L5 10 M11 9 L11 10"]
  };
  const svgNode = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
  const strokes = lines.map(() => []);
  const lengths = lines.map(() => 0);

  function writeRow(text, chars) {
    const row = svgNode('svg');
    row.setAttribute('class', 'row');
    row.setAttribute('aria-hidden', 'true');
    let x = 5;
    for (const ch of text) {
      if (ch === ' ') {
        x += 10;
        continue;
      }
      const [width, drawing] = glyphs[ch];
      const letter = svgNode('g');
      letter.setAttribute('transform', 'matrix(1 0 -.2 1 ' + (x + 6) + ' 0)');
      row.append(letter);
      chars.push(letter);
      for (const part of drawing.split('M').slice(1)) {
        const path = svgNode('path');
        path.setAttribute('d', 'M' + part);
        letter.append(path);
      }
      x += width;
    }
    const units = x + 5;
    row.setAttribute('viewBox', '0 0 ' + units + ' 46');
    row.style.width = units / 34 + 'em';
    return row;
  }

  function registerInk(row, i) {
    for (const path of row.querySelectorAll('path')) {
      const length = path.getTotalLength();
      const start = lengths[i];
      strokes[i].push({ path, length, start });
      path.style.visibility = 'hidden';
      lengths[i] += length;
    }
  }

  // Keep the intended line breaks even on narrow screens.
  const breaks = ['кое-что', 'подарить', null];
  const letters = lines.map((line, i) => {
    const phrase = line.firstChild.textContent.trim();
    const cut = breaks[i] ? phrase.indexOf(breaks[i]) : -1;
    const rows = cut < 0 ? [phrase] : [phrase.slice(0, cut).trim(), phrase.slice(cut)];
    line.firstChild.remove();
    line.setAttribute('aria-label', phrase);
    const chars = [];
    for (const text of rows) {
      const row = writeRow(text, chars);
      line.insertBefore(row, i === 2 ? heart : null);
      if (!reduced) {
        registerInk(row, i);
        if (text !== rows[rows.length - 1]) lengths[i] += 30;
      }
    }
    return chars;
  });

  function fitText() {
    const available = document.querySelector('.story').clientWidth - 2;
    const base = parseFloat(getComputedStyle(lines[0].parentElement).fontSize);
    lines.forEach((line, i) => {
      if (line.hidden) return;
      const size = base * (i === 2 ? 1.12 : 1);
      line.style.fontSize = size + 'px';
      line.style.fontSize = size * Math.min(1, available / line.getBoundingClientRect().width) + 'px';
    });
  }

  const lowPower=(window.navigator?.deviceMemory||8)<=3 || (window.navigator?.hardwareConcurrency||8)<=4;
  const density = lowPower ? 6 : 12;
  const nearSnow = [];
  let firstLanding = null;
  let width, height, center, snowColor, flakes = [];
  function resize() {
    fitText();
    const oldWidth = width, oldHeight = height;
    width = sky.clientWidth;
    height = sky.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2);
    sky.width = Math.round(width * scale);
    sky.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const box = heart.getBoundingClientRect();
    center = { x: box.left + box.width / 2, y: box.top + box.height / 2,
      radius: box.width * 2.45 };
    snowColor = ctx.createLinearGradient(0, height * .88, 0, height);
    snowColor.addColorStop(0, '#e1effa');
    snowColor.addColorStop(1, '#93b0cd');
    const count = density * Math.min(440, Math.max(85, Math.round(width * height / 3500)));
    flakes = Array.from({length: count}, (_, i) => flakes[i] ? {
      ...flakes[i], x: flakes[i].x * width / oldWidth, y: flakes[i].y * height / oldHeight
    } : {
      x: random() * width, y: -2 - height * (i + random()) / count,
      r: .55 + random() * 1.35, alpha: .35 + random() * .6,
      speed: 1 / (7 + random() * 8), phase: random() * 6.28, sway: .4 + random() * .7
    });
  }

  function drifts(time) {
    const rise = height * .115 * (1 - Math.exp(-time / 15));
    // Two softer ridges behind the foreground bank.
    function ridge(points, light, shade, top, base) {
      const color = ctx.createLinearGradient(0, height-rise*top, 0, height-rise*base);
      color.addColorStop(0, light);
      color.addColorStop(1, shade);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height - rise*points[0]);
      for (let k=1; k<points.length; k+=6) {
        ctx.bezierCurveTo(width*points[k], height-rise*points[k+1],
          width*points[k+2], height-rise*points[k+3],
          width*points[k+4], height-rise*points[k+5]);
      }
      ctx.lineTo(width, height);
      ctx.fill();
    }
    ridge([1.54, .16,2.1, .32,.92, .54,1.31, .75,1.68, .84,1.84, 1,1.35],
      '#91accb', '#415f85', 1.7, .82);
    ridge([1.12, .17,1.45, .35,1.49, .55,.98, .73,.55, .91,1.64, 1,1.23],
      '#c1d9ee', '#6a8aaf', 1.34, .54);
    ctx.fillStyle = snowColor;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - rise * .84);
    ctx.bezierCurveTo(width * .18, height - rise * 1.24, width * .26,
      height - rise * .24, width * .48, height - rise * .44);
    ctx.bezierCurveTo(width * .72, height - rise * .66, width * .77,
      height - rise * 1.18, width, height - rise * .68);
    ctx.lineTo(width, height);
    ctx.fill();
  }

  // CSS pixels and seconds. The grid stores air velocity on cell faces.
  const windSettings = {
    radius: 94, split: 1.68, follow: .32, strength: 1.44, maxSpeed: 790, decay: 4.05,
    viscosity: 37, turbulence: .12, inertia: .138, gravity: 540,
    cell: lowPower?18:12, cells: lowPower?4800:13500, iterations: lowPower?7:12
  };
  function makeAir(cfg){
    const touches=new Set(),clipStates=new WeakMap(),moves=[];
    let previous=null,cols=0,rows=0,cell=0,u,v,nextU,nextV,curl;
    let active=false,dt=0,lastTime=null,phase=0;
    const step=1/60;
    function sample(e){
      const x=e.clientX,y=e.clientY,t=e.timeStamp*.001,p=previous;
      if(!p||e.pointerId!==p.id||t<p.t||t-p.t>.15){
        previous={x,y,t,id:e.pointerId};return
      }
      const span=t-p.t,dx=x-p.x,dy=y-p.y;
      if(span<.002||dx*dx+dy*dy<.16)return;
      previous={x,y,t,id:e.pointerId};
      moves.push({x:p.x,y:p.y,t:p.t,end:t,vx:dx/span,vy:dy/span});
      if(moves.length>120)moves.shift()
    }
    function move(e){
      if(e.ctrlKey||touches.size>1||!e.isPrimary&&e.pointerType==='touch'){previous=null;return}
      const samples=e.getCoalescedEvents?.();
      if(samples?.length)for(const p of samples)sample(p);
      sample(e);
    }
    const passive={passive:true,capture:true};
    window.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch')touches.add(e.pointerId);
      previous=null;if(!e.ctrlKey&&touches.size<2)sample(e)
    },passive);
    window.addEventListener('pointermove',move,passive);
    function leave(e){touches.delete(e.pointerId);previous=null}
    for(const name of ['pointerup','pointercancel'])window.addEventListener(name,leave,passive);
    window.addEventListener('pointerout',e=>{if(!e.relatedTarget)leave(e)},passive);
    window.addEventListener('blur',()=>{touches.clear();previous=null});
    function setup(w,h){
      const size=Math.max(cfg.cell,Math.ceil(Math.sqrt(w*h/cfg.cells)));
      const nx=Math.ceil(w/size)+6,ny=Math.ceil(h/size)+6;
      if(nx===cols&&ny===rows&&size===cell)return;
      cols=nx;rows=ny;cell=size;
      const grid=()=>new Float32Array(nx*ny);
      u=grid();v=grid();nextU=grid();nextV=grid();curl=grid();active=false;
    }
    function read(field,x,y){
      x=Math.max(0,Math.min(cols-1.001,x));y=Math.max(0,Math.min(rows-1.001,y));
      const i=x|0,j=y|0,k=i+j*cols,a=x-i,b=y-j;
      const top=field[k]+(field[k+1]-field[k])*a;
      return top+(field[k+cols]+(field[k+cols+1]-field[k+cols])*a-top)*b
    }
    // Backtrace the velocity at each face. Air continues moving after touch ends.
    function transport(){
      const s=step/cell,mu=cfg.viscosity*s/cell,damp=Math.exp(-cfg.decay*step),n=cols;
      for(let j=1;j<rows-1;j++)for(let i=1,k=j*n+1;i<n-1;i++,k++){
        const a=u[k],b=v[k];
        const vy=(v[k]+v[k-1]+v[k+n]+v[k+n-1])*.25;
        const ux=(u[k]+u[k+1]+u[k-n]+u[k-n+1])*.25;
        nextU[k]=damp*(read(u,i-s*a,j-s*vy)+mu*(u[k-1]+u[k+1]+u[k-n]+u[k+n]-4*a));
        nextV[k]=damp*(read(v,i-s*ux,j-s*b)+mu*(v[k-1]+v[k+1]+v[k-n]+v[k+n]-4*b));
        curl[k]=(v[k]-v[k-1])-(u[k]-u[k-n]);
      }
      // Restore a little of the vorticity lost to grid interpolation.
      const boost=cfg.turbulence*step*12;
      for(let j=2;j<rows-2;j++)for(let k=j*n+2;k<(j+1)*n-2;k++){
        const x=Math.abs(curl[k+1])-Math.abs(curl[k-1]),y=Math.abs(curl[k+n])-Math.abs(curl[k-n]);
        const gain=boost*curl[k]/Math.sqrt(x*x+y*y+.01);
        nextU[k]+=y*gain;nextV[k]-=x*gain
      }
      let tmp=u;u=nextU;nextU=tmp;tmp=v;v=nextV;nextV=tmp
    }
    // A moving obstacle transfers momentum only within its swept area.
    function hand(m,a,b){
      const speed=Math.hypot(m.vx,m.vy),r=cfg.radius/cell;
      const count=Math.max(1,Math.min(64,Math.ceil(speed*(b-a)/(cfg.radius*.32))));
      const force=(reduced?.23:1)*cfg.strength*cfg.maxSpeed*Math.tanh(speed/cfg.maxSpeed)/(speed+210);
      const momentum=speed*force;
      const nx=m.vx/speed,ny=m.vy/speed;
      // Resolve flow in the moving hand's frame at each staggered grid face.
      function component(dx,dy,forward,normal){
        const along=(dx*nx+dy*ny)/r,side=(dy*nx-dx*ny)/r;
        const lead=Math.min(1,Math.max(0,.5+along*2.4));
        const wake=cfg.follow*(1-lead)*(1-side*side);
        const spread=cfg.split*lead*side/Math.sqrt(.036+side*side);
        return momentum*((wake+1.12*lead)*forward+spread*normal)
      }
      const coupling=(b-a)/count*(26+Math.min(38,speed/cfg.radius*1.6));
      for(let s=0;s<count;s++){
        const t=a+(s+.5)*(b-a)/count-m.t;
        const x=2+(m.x+t*m.vx)/cell+nx*r*.37,y=2+(m.y+t*m.vy)/cell+ny*r*.37;
        const lo=Math.max(1,Math.floor(x-r)),hi=Math.min(cols-2,Math.ceil(x+r));
        const bottom=Math.min(rows-2,Math.ceil(y+r));
        for(let j=Math.max(1,Math.floor(y-r));j<=bottom;j++)for(let i=lo;i<=hi;i++){
          const k=j*cols+i,dx=i-x,dy=j-y;
          const fu=1-(dx*dx+(dy+.5)*(dy+.5))/(r*r);
          const fv=1-((dx+.5)*(dx+.5)+dy*dy)/(r*r);
          if(fu<=0&&fv<=0)continue;
          if(fu>0)u[k]+=(component(dx,dy+.5,nx,-ny)-u[k])*(-Math.expm1(-coupling*fu));
          if(fv>0)v[k]+=(component(dx+.5,dy,ny,nx)-v[k])*(-Math.expm1(-coupling*fv));
        }
      }
    }
    // Pressure projection: balance the flux through every cell. The return
    // flow and wake result from this constraint, without scripted turns.
    function project(){
      const n=cols;
      for(let pass=0;pass<cfg.iterations;pass++)for(let parity=0;parity<2;parity++){
        for(let j=1;j<rows-2;j++){
          const stop=(j+1)*n-2;
          for(let k=j*n+1+((j+parity)&1);k<stop;k+=2){
            const pressure=.375*(u[k+1]-u[k]+v[k+n]-v[k]);
            u[k]+=pressure;u[k+1]-=pressure;v[k]+=pressure;v[k+n]-=pressure
          }
        }
      }
    }
    function tick(end){
      if(active)transport();
      while(moves.length){
        const m=moves[0],a=Math.max(m.t,end-3*step),b=Math.min(m.end,end-2*step);
        if(b>a){hand(m,a,b);active=true}
        if(m.end>end-2*step)break;
        moves.shift()
      }
      if(!active)return;
      project();
      let peak=0;
      for(let k=0;k<u.length;k++)peak=Math.max(peak,Math.abs(u[k]),Math.abs(v[k]));
      if(peak<.035){active=false;u.fill(0);v.fill(0)}
    }
    function advance(now,seconds,w,h){
      dt=Math.min(.09,Math.max(0,seconds));phase=now*.001;
      if(lastTime===null||phase-lastTime>.25||lastTime>phase){
        lastTime=phase-dt;active=false;cols=0
      }
      if(active||moves.length)setup(w,h);
      // A two-step delay allows samples between animation frames to be integrated.
      while(lastTime+step<=phase+.000001){
        lastTime+=step;
        if(active||moves.length)tick(lastTime)
      }
    }
    // Free snow has gravity and air resistance. For directed particles only
    // the perturbation is integrated, preserving the artwork's landing points.
    function carry(f,x,y,r,scale=1,guided=false,terminal=0,seconds=dt){
      if(!seconds||(!terminal&&!active&&!f.airX&&!f.airY&&!f.offsetX&&!f.offsetY))return;
      let ax=0,ay=0;
      if(active){
        const gx=2+(x+(f.offsetX||0)*scale)/cell,gy=2+(y+(f.offsetY||0)*scale)/cell;
        ax=read(u,gx,gy-.5);ay=read(v,gx-.5,gy)
      }
      const seed=f.phase??f.p??0;
      let vx=f.airX||0,vy=f.airY??terminal;
      if(terminal){
        // Shared low-frequency gusts and small, independent flutter.
        const beat=phase*(1.55+.37*r)+seed;
        ax+=3+8*Math.sin(.004*y+.7*phase)+5*Math.sin(.008*x-.49*phase)+4*Math.sin(beat);
        ay+=3*Math.sin(.005*x+.4*phase)+2*Math.cos(beat*1.39)
      }else if(Math.abs(ax)+Math.abs(ay)+Math.abs(vx)+Math.abs(vy)<.001&&(!guided||Math.abs(f.offsetX||0)+Math.abs(f.offsetY||0)<.001))return;
      const mass=.36+.68*r,relax=cfg.inertia*mass;
      const linear=terminal ? .42*cfg.gravity/terminal+.58/relax:1/relax;
      const gravity=terminal*linear;
      const slip=Math.sqrt((vx-ax)**2+(vy-ay)**2);
      const rate=linear*(.64+.36*slip/(terminal||90));
      const targetY=ay+gravity/rate;
      const integral=-Math.expm1(-rate*seconds)/rate;
      const dx=(ax*seconds+(vx-ax)*integral)/scale,dy=(targetY*seconds+(vy-targetY)*integral)/scale;
      f.airX=vx+(ax-vx)*rate*integral;f.airY=vy+(targetY-vy)*rate*integral;
      if(guided){
        const retention=Math.exp(-seconds*2.5);
        f.offsetX=(f.offsetX||0)*retention+dx;f.offsetY=(f.offsetY||0)*retention+dy;
      }else{f.x+=dx;f.y+=dy}
    }
    function fall(f,zoom,seconds,nominal){
      const r=f.r,seed=f.phase??f.p??0;
      const terminal=nominal*(.7+.23*r)*(.97+.06*Math.cos(seed))*zoom;
      carry(f,zoom===1?f.x:width/2+(f.x-width/2)*zoom,zoom===1?f.y:height/2+(f.y-height/2)*zoom,r,zoom,false,terminal,seconds)
    }
    function layer(f,index,x,y,r,zoom){
      let pool=clipStates.get(f);
      if(!pool){pool=[];clipStates.set(f,pool)}
      const flake=pool[index]??={};
      carry(flake,width/2+(x-W/2)*zoom,height/2+(y-H/2)*zoom,r,zoom,true);
      return flake
    }
    return {advance,carry,fall,layer}
  }
  const air=makeAir(windSettings);

  function recycle(f) {
    f.airX=f.airY=undefined;
    f.x = random()*width;
    f.y = -4 - random()*height*.16;
  }

  function snowfall(time, dt, warmth) {
    ctx.clearRect(0, 0, width, height);
    nearSnow.length = 0;
    const skyZoom=pressed!==null&&song.currentTime>=15.1&&song.currentTime<23.17?1-.24*ramp(song.currentTime,15.1,18.68):1;
    const treeVisible = pressed !== null && song.currentTime >= winter.growth;
    const age = time - begin;
    if (!reduced && age >= 0 && age < formation && !streams) gather();
    for (const f of flakes) {
      if (f.route && age >= f.route.delay) {
        if (age < formation) {
          steer(f, age);
          continue;
        }
        f.route = null;
        recycle(f);
        continue;
      }
      const previousY = f.y;
      air.fall(f,skyZoom,dt,height*f.speed);
      if (f.y < -2) continue;
      if (firstLanding === null && f.y >= height - f.r) firstLanding = time;
      if (f.y > height + 2 || (giftsAt !== null && !group.hidden && landOnLid(f, previousY))) {
        recycle(f);
        continue;
      }
      if (f.x > width + 2) f.x = -2;
      if (f.x < -2) f.x = width + 2;
      // Only the near plane is deferred. Far flakes are occluded by the tree's alpha.
      if (treeVisible && f.r > 1.46 && (f.y < height*.88 || f.y < height-groundHeight(f.x/width))) {
        nearSnow.push(f);
        continue;
      }
      const distance = warmth ? Math.hypot(f.x - center.x, f.y - center.y) : center.radius;
      const light = warmth * smooth(1 - distance / center.radius);
      ctx.fillStyle = light > .01
        ? 'rgb(255,' + Math.round(255 - 69 * light) + ',' + Math.round(255 - 165 * light) + ')'
        : '#fff';
      ctx.globalAlpha = f.alpha + (1 - f.alpha) * light;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (firstLanding !== null) drifts(time - firstLanding);
    if (giftsAt !== null && !group.hidden) {
      for (const g of gifts) {
        const opacity = g.opacity;
        if (!opacity) continue;
        ctx.save();
        ctx.translate(g.x * width, height * (1 - g.bottom) - g.pixels * .13);
        ctx.scale(g.pixels * .57, g.pixels * .115);
        const shade = ctx.createRadialGradient(0,0,0,0,0,1);
        shade.addColorStop(0, 'rgba(25,49,82,.48)');
        shade.addColorStop(1, 'rgba(25,49,82,0)');
        ctx.fillStyle = shade;
        ctx.globalAlpha = opacity;
        ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
    }
  }

  // Animate the flame separately from the gentle motion of the heart.
  const layer = document.createElement('canvas');
  layer.width = heart.width;
  layer.height = heart.height;
  const paint = layer.getContext('2d');
  let ready = false;
  function prepare() {
    paint.imageSmoothingQuality = 'high';
    paint.drawImage(source, 7, 5, 250, 225);
    ready = true;
  }
  if (source.complete && source.naturalWidth) prepare();
  else source.onload = prepare;

  function flame(t) {
    if (!ready) return;
    if (!reduced) {
      const lift = .045 * Math.sin(t * 1.9) + .14 * (1 - smooth(t / .85));
      heart.style.transform = 'translateY(' + (lift - .06) + 'em) rotate(' + 1.6 * Math.sin(t * 1.55) + 'deg)';
    }
    fire.clearRect(0, 0, 264, 238);
    for (let y = 0; y < 88; y++) {
      const k = (1 - y / 88) ** 1.6;
      const dx = reduced ? 0 : k * (5 * Math.sin(3.2*t + y*.046) + 2 * Math.sin(5.1*t - y*.08));
      fire.drawImage(layer, 0, y, 264, 1, dx, y, 264, 1);
    }
    fire.drawImage(layer, 0, 88, 264, 150, 0, 88, 264, 150);
    const flash = reduced ? 0 : Math.exp(-(((t - .86) / .34) ** 2));
    heart.style.filter = flash > .005 ? 'brightness(' + (1 + flash * .52) + ')' : 'none';
  }

  const fadeDuration = 1.05;
  const staggerDuration = 1.14;
  // Only the stroke currently under the pen needs a moving dash.
  const cursor = lines.map(() => 0);
  // Ease the pen into and out of each phrase, keeping a steady middle pace.
  function penProgress(time) {
    const t = Math.max(0, Math.min(1, time));
    const ramp = .12;
    const edge = Math.min(t, 1 - t);
    if (edge >= ramp) return (t - ramp / 2) / (1 - ramp);
    const travel = edge * edge / (2 * ramp * (1 - ramp));
    return t < .5 ? travel : 1 - travel;
  }

  function drawInk(i, age) {
    const distance = lengths[i] * penProgress(age / writingTimes[i]);
    while (cursor[i] < strokes[i].length) {
      const {path, length, start} = strokes[i][cursor[i]];
      const ink = distance - start;
      if (ink <= 0) break;
      path.style.visibility = 'visible';
      if (ink < length) {
        path.style.strokeDasharray = ink + ' ' + (length + 1);
        break;
      }
      path.style.strokeDasharray = 'none';
      cursor[i]++;
    }
  }

  function fadeLetters(i, age, leaving) {
    const chars = letters[i];
    const delay = Math.min(.038, staggerDuration / chars.length);
    const duration = fadeDuration + delay * (chars.length - 1);
    if (reduced) {
      lines[i].style.opacity = smooth(age / fadeDuration) *
        (1 - smooth((leaving - duration + fadeDuration) / fadeDuration));
    } else {
      lines[i].style.opacity = 1;
      drawInk(i, age);
      if (leaving >= 0) {
        for (let j = 0; j < chars.length; j++) {
          const offset = j * delay;
          const exit = smooth((leaving - offset) / fadeDuration);
          chars[j].style.opacity = 1 - exit;
        }
      }
    }
    if (leaving >= duration) lines[i].hidden = true;
  }
  // Stage two uses the same pen and the same scene clock as the introduction.
  const openButton = document.querySelector('#open-gifts');
  const group = document.querySelector('#gifts');
  const wave = document.querySelector('#wave');
  const spray = wave.getContext('2d');
  const label = writeRow(openButton.getAttribute('aria-label'), []);
  openButton.append(label);
  const labelIndex = strokes.length;
  strokes.push([]);
  lengths.push(0);
  cursor.push(0);
  writingTimes.push(2.15);
  if (!reduced) registerInk(label, labelIndex);

  const begin = cues[2][0] + writingTimes[2] + 1.25;
  const formation = reduced ? .7 : 3.65;
  let pressed = null, readyToOpen = false, streams, burst;
  let bw, bh, reach, lastPlacement = -1;
  // Centre, width and depth in the snow, in percent of the viewport.
  const positions = [
    [6.3, 10.8, 2.3], [27.6, 10, 2.6], [17.1, 9.8, 4.1], [37.2, 8, 3.8],
    [91.5, 13.2, 2.6], [64.5, 11, 2], [77.4, 13.7, 4.7]
  ];
  const gifts = [...group.querySelectorAll('.gift')].map((node, i) => ({
    node, x: positions[i][0] / 100, size: positions[i][1] / 100, depth: positions[i][2] / 100
  }));


  // Lid profiles measured in the original artwork, scaled to 140 units wide.
  const lids = [
    [184.5, 9,36, 58,54, 133,39], [126.7, 5,28, 48,50, 134,30],
    [136, 5,47, 74,66, 133,51], [172.9, 6,69, 61,98, 134,77],
    [154.6, 6,36, 69,58, 135,33], [127.2, 4,38, 63,53, 134,37],
    [100.5, 5,28, 40,43, 134,31]
  ];
  gifts.forEach((g, index) => {
    g.profile = lids[index];
    g.cover = document.createElement('canvas');
    g.cover.width = 600;
    g.cover.height = 630;
    g.cover.style.cssText = 'position:absolute;pointer-events:none;transform:translateX(-50%);opacity:0';
    g.cover.setAttribute('aria-hidden', 'true');
    group.append(g.cover);
    g.coat = g.cover.getContext('2d');
    g.grains = [];
    g.opacity = 0;
    g.dust = Array.from({length: 84}, () => ({
      u: random(), jitter: random()*3.2, r: .44 + random()*1.14
    }));
  });

  function lidPoint(g, u) {
    const [,x0,y0,x1,y1,x2,y2] = g.profile;
    const x = x0 + u*(x2-x0);
    const y = x < x1 ? y0 + (y1-y0)*(x-x0)/(x1-x0)
                     : y1 + (y2-y1)*(x-x1)/(x2-x1);
    return {x,y};
  }

  function landOnLid(f, previousY) {
    for (const g of gifts) {
      if (g.opacity < .55) continue;
      const [h,x0,,,,x2] = g.profile;
      const x = (f.x - g.x*width)*140/g.pixels + 70;
      if (x < x0 || x > x2) continue;
      const hit = lidPoint(g,(x-x0)/(x2-x0));
      const y = height*(1-g.bottom) - (h-hit.y)*g.pixels/140;
      if (previousY > y || f.y < y) continue;
      if (g.grains.length < 65) {
        g.grains.push({x, y:hit.y-random()*2, r:Math.min(2.2,140*f.r/g.pixels)});
        g.dirty = true;
      }
      return true;
    }
    return false;
  }

  function paintCover(g, age) {
    const count = Math.floor(g.dust.length * (1-Math.exp(-age/15)));
    if (!g.dirty && g.count === count) return;
    g.count = count;
    g.dirty = false;
    const c = g.coat, h = g.profile[0];
    c.setTransform(3,0,0,3,90,3*(195-h));
    c.clearRect(-30,h-195,200,210);
    c.fillStyle = '#f8fcff';
    for (let k=0;k<count;k++) {
      const d = g.dust[k], p = lidPoint(g,d.u);
      circle(c,p.x,p.y-d.jitter,d.r,.86);
    }
    for (const p of g.grains) circle(c,p.x,p.y,p.r,.94);
    c.globalAlpha = 1;

    // A low drift overlaps the base. Its underside fades into the main bank.
    const top = h - 16 - g.depth*110;
    const fill = c.createLinearGradient(0,top-4,0,h+11);
    fill.addColorStop(0,'#e2f0fc');
    fill.addColorStop(.31,'#cbdfef');
    fill.addColorStop(.68,'#b7cee4');
    fill.addColorStop(1,'rgba(169,196,220,0)');
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(-26,h+6);
    c.bezierCurveTo(-9,h-7, 1,top-5, 32,top+1);
    c.bezierCurveTo(70,top+9, 100,top-8, 131,top);
    c.bezierCurveTo(148,top+4, 156,h-4, 166,h+6);
    c.lineTo(166,h+12);
    c.lineTo(-26,h+12);
    c.fill();
  }

  // Match the two Bezier crests drawn in drifts().
  function crest(x) {
    const right = x > .48;
    const xs = right ? [.48, .72, .77, 1] : [0, .18, .26, .48];
    const ys = right ? [.44, .66, 1.18, .68] : [.84, 1.24, .24, .44];
    function cubic([a,b,c,d], t) {
      const u = 1 - t;
      return u*u*u*a + 3*u*u*t*b + 3*u*t*t*c + t*t*t*d;
    }
    let low = 0, high = 1;
    for (let k = 0; k < 14; k++) {
      const mid = (low + high) / 2;
      if (cubic(xs, mid) < x) low = mid;
      else high = mid;
    }
    return cubic(ys, low);
  }
  function positionGifts() {
    const rise = .115 * (1 - Math.exp(-Math.max(0, elapsed - firstLanding) / 15));
    for (const gift of gifts) {
      const footprint = gift.pixels / height * (.105 + gift.depth * .75);
      gift.bottom = Math.max(.014, rise * gift.crest - footprint);
      gift.node.style.bottom = gift.bottom * 100 + '%';
      gift.cover.style.bottom = (gift.bottom*height - 15*gift.pixels/140) + 'px';
    }
  }
  function layoutStage() {
    const box = openButton.getBoundingClientRect();
    bw = box.width;
    bh = box.height;
    reach = Math.hypot(width / 2, height * 2 / 3);
    wave.width = sky.width;
    wave.height = sky.height;
    spray.setTransform(wave.width / width, 0, 0, wave.height / height, 0, 0);
    for (const gift of gifts) {
      gift.crest = crest(gift.x);
      gift.node.style.left = gift.x * 100 + '%';
      const scale = width < 600 ? .86 : .67;
      gift.pixels = Math.min(width * gift.size * scale, height * .17);
      gift.node.style.width = gift.pixels + 'px';
      gift.cover.style.width = gift.pixels * 200/140 + 'px';
      gift.cover.style.left = gift.x * 100 + '%';
    }
    positionGifts();
  }

  function gather() {
    // Divert existing flakes once. Each is drawn by only one branch of snowfall().
    streams = true;
    const available = flakes.filter(f => f.y > 0 && f.y < height * .8);
    for (let i = 0; i < available.length; i++) {
      if (i % 3 === 0) continue;
      const f = available[i];
      const y = random() - .5;
      const inset = bh * (.5 - Math.sqrt(.25 - y*y));
      f.route = {
        side: f.x < width/2 ? -1 : 1,
        delay: 1.37 * i / available.length, spread: random() - .5,
        x: (random() - .5) * (1 - 2*inset/bw), y
      };
    }
  }

  function circle(context, x, y, radius, alpha) {
    context.globalAlpha = alpha;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  function steer(f, age) {
      const p = f.route;
      const cx = width / 2, cy = height * 2 / 3;
      ctx.fillStyle = '#fff';
      const t = Math.min(1, (age - p.delay) / 2.26);
      const join = smooth(t / .34), settle = smooth((t - .61) / .39);
      const turn = Math.max(0, (t - .19) / .81);
      const angle = 2.55 * Math.PI * turn + p.spread * .24;
      const orbit = 1 - smooth(turn);
      const rx = bw * .43 + (Math.min(width * .46, bw * 1.48) - bw * .43) * orbit;
      const ry = bh * .37 + Math.min(height * .13, bh * 1.5) * orbit;
      const spiralX = p.side * Math.cos(angle) * (rx + p.spread * bw * .09);
      const spiralY = p.side * Math.sin(angle) * ry + p.spread * bh * .42;
      const x = f.x * (1 - join) + join * (cx + spiralX * (1-settle) + p.x*bw*settle);
      const y = (f.y + height*f.speed*t*2.26) * (1 - join) + join * (cy + spiralY * (1-settle) + p.y*bh*settle);
      air.carry(p,x,y,f.r,1,true);
      circle(ctx, x+(p.offsetX||0)*(1-settle), y+(p.offsetY||0)*(1-settle), f.r + 1.45*settle, f.alpha + (1-f.alpha)*settle);
  }

  const travelTime = 1.65;

  // Musical intro, seconds on the original MP3 timeline.
  const winter = {
    release: [0, .34, .68, 1.02, 1.38, 1.63, 1.84], crumble: 1.2,
    spiral: 3.05, growth: 6.95, crown: 12.95, finish: 15,
    treeHeight: .855, treeWidth: .94, spin: 3.25, snow: 1,
    perGift: width => density * (width < 650 ? 103 : 235)
  };
  const song = document.querySelector('#song');
  const spruce = document.querySelector('#spruce');
  const story = document.querySelector('.story');
  let pending = false, motes = [], greenery;
  const footprints = ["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"].map(s => atob(s));
  const snowTips = atob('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');
  const order = [3,5,1,6,2,4,0];

  // Separate the snow highlights from the needles for the last two seconds.
  function prepareTree() {
    if (!spruce.naturalWidth || greenery) return;
    greenery = document.createElement('canvas');
    greenery.width = width < 650 ? 640 : 1024;
    greenery.height = greenery.width * 1.5;
    const c = greenery.getContext('2d');
    c.drawImage(spruce,0,0,greenery.width,greenery.height);
    const pixels = c.getImageData(0,0,greenery.width,greenery.height);
    const rgba = pixels.data;
    for (let i=0; i<rgba.length; i+=4) {
      if (!rgba[i+3]) continue;
      const white = smooth((Math.min(rgba[i],rgba[i+2])-65)/106);
      rgba[i] *= 1-.88*white;
      rgba[i+1] *= 1-.71*white;
      rgba[i+2] *= 1-.8*white;
    }
    c.putImageData(pixels,0,0);
  }

  function groundHeight(x) {
    return height*.115*(1-Math.exp(-Math.max(0,elapsed-firstLanding)/15))*crest(x);
  }

  function branchOffset(i) {
    return Math.abs(i-90)*(.37+.08*Math.sin(i*.22))+2*Math.sin(i*.71)+1.2*Math.sin(i*3.1);
  }

  // Invert the same smoothstep and reveal mask that draw the branches.
  function landingTime(tx,ty) {
    const level = Math.max(0,Math.min(1,(270*(1-ty)+branchOffset((tx+.5)*180)+26)/345));
    const progress = .5 - Math.sin(Math.asin(1-2*level)/3);
    return winter.growth + progress*(winter.crown-winter.growth);
  }

  function seedStorm() {
    const n = winter.perGift(width);
    order.forEach((index, rank) => {
      const g = gifts[index], samples = footprints[index];
      g.start = winter.release[rank];
      if (reduced) return;
      for (let j=0;j<n;j++) {
        const u = samples.charCodeAt(2*j)/255, v = samples.charCodeAt(2*j+1)/255;
        const tip = 2*Math.floor(random()*snowTips.length/2);
        const tx = snowTips.charCodeAt(tip)/255-.5, ty = snowTips.charCodeAt(tip+1)/255;
        const phase = random()*Math.PI*2;
        motes.push({g,u,v,tx,ty,phase,
          born: g.start + winter.crumble*(v*.82+random()*.14),
          dx: (u-.5)*.8 + .23*Math.cos(phase), dy: -.35 - random()*.44,
          radius: .55+random()*1.28, speed: .77+random()*.44,
          end: landingTime(tx,ty) + random()*.37
        });
      }
    });
  }

  const startNote=document.createElement('span');
  startNote.setAttribute('role','status');
  startNote.style.cssText='position:absolute;inset:0;display:grid;place-items:center;font:italic .64em Georgia,serif;pointer-events:none';
  openButton.append(startNote);
  const originalName=openButton.getAttribute('aria-label');
  let startId=0, slowTimer, waitingForGifts=false, reloadSong=false;
  function startMessage(text){
    label.style.visibility=text?'hidden':'';
    startNote.textContent=text;
    openButton.setAttribute('aria-label',text||originalName);
  }
  function retrySong(id){
    if(id!==startId||pressed!==null)return;
    clearTimeout(slowTimer);
    pending=waitingForGifts=false;
    reloadSong=!!song.error||song.networkState===3;
    openButton.disabled=false;
    startMessage('Повторить запуск');
  }
  function playGift(id){
    clearTimeout(slowTimer);
    slowTimer=setTimeout(()=>{
      if(id!==startId||!pending)return;
      openButton.disabled=false;
      startMessage('Повторить загрузку');
    },15000);
    try{
      Promise.resolve(song.play()).then(()=>{
        if(id!==startId)return;
        clearTimeout(slowTimer);
        openButton.disabled=true;
        if(!gifts.every(g=>g.opacity===1)){
          song.pause();song.currentTime=0;
          waitingForGifts=true;
          startMessage('Открываю…');
          return;
        }
        startMessage('');
        pressed=elapsed;
        pending=false;
        enableSkip();
        seedStorm();
      },()=>retrySong(id));
    }catch{retrySong(id)}
  }
  openButton.addEventListener('click',()=>{
    if(pressed!==null||openButton.disabled)return;
    const id=++startId;
    const reload=pending||reloadSong||song.error;
    pending=true;waitingForGifts=reloadSong=false;
    openButton.disabled=true;
    startMessage('Загрузка…');
    try{
      unlockFade();
      if(!song.getAttribute('src')&&song.dataset.src)song.src=song.dataset.src;
      if(reload)song.load();
      if(song.currentTime)song.currentTime=0;
      playGift(id);
    }catch{retrySong(id)}
  });

  function dissolve(t) {
    for (const g of gifts) {
      const q = Math.min(1,Math.max(0,(t-g.start)/winter.crumble));
      if (!q || g.gone) continue;
      if (!reduced) {
        const edge = (q*1.22-.21)*100;
        const mask = 'linear-gradient(transparent '+edge+'%, black '+(edge+21)+'%)';
        g.node.style.maskImage = mask;
        g.node.style.webkitMaskImage = mask;
      }
      g.opacity = 1-smooth(q);
      g.node.style.opacity = reduced ? g.opacity : 1-smooth((q-.73)/.27);
      g.cover.style.opacity = 1-smooth(q*1.55);
      g.gone = q===1;
    }
    if (t>=3.05) group.hidden = true;
  }

  function treeBox() {
    const h = Math.min(height*winter.treeHeight,width*winter.treeWidth*1.5);
    const bank = .115*crest(.5)*(1-Math.exp(-Math.max(0,elapsed-firstLanding)/15));
    return {h,w:h/1.5,base:height*(1-bank)+h*.016};
  }

  // Composite a soft, branching reveal mask at a reduced resolution.
  let growing, reveal;
  function emergingTree(grown,snow) {
    if (!growing) {
      growing=document.createElement('canvas');
      growing.width=greenery.width;
      growing.height=greenery.height;
      reveal=document.createElement('canvas');
      reveal.width=180;
      reveal.height=270;
    }
    const mask=reveal.getContext('2d');
    mask.clearRect(0,0,180,270);
    for(let i=0;i<180;i++) {
      const offset=branchOffset(i);
      const y=270-grown*345+offset;
      const fade=mask.createLinearGradient(0,y,0,y+26);
      fade.addColorStop(0,'rgba(0,0,0,0)');
      fade.addColorStop(1,'#000');
      mask.fillStyle=fade;
      mask.fillRect(i,0,1,270);
    }
    const c=growing.getContext('2d');
    c.globalCompositeOperation='copy';
    c.drawImage(greenery,0,0);
    c.globalCompositeOperation='source-atop';
    c.globalAlpha=snow;
    c.drawImage(spruce,0,0,growing.width,growing.height);
    c.globalAlpha=1;
    c.globalCompositeOperation='destination-in';
    c.drawImage(reveal,0,0,growing.width,growing.height);
    return growing;
  }

  function drawSpruce(t, box) {
    const {growth,crown,finish} = winter;
    if (t < growth || !greenery) return;
    const {h,w,base} = box;
    const grown = smooth((t-growth)/(crown-growth));
    const snow = winter.snow*(.74*smooth((t-growth)/(crown-growth))+.26*smooth((t-crown)/(finish-crown)));
    ctx.save();
    ctx.translate(width/2,base);
    ctx.scale(w,h);
    ctx.save();
    ctx.translate(0,-.017);
    ctx.scale(.39,.022);
    const shade = ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(9,27,51,.65)');
    shade.addColorStop(1,'rgba(16,43,69,0)');
    ctx.globalAlpha = Math.min(1, grown*6);
    ctx.fillStyle = shade;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    // An uneven snow lip covers the end of the trunk.
    ctx.beginPath();
    ctx.moveTo(-.52,-1);
    ctx.lineTo(.52,-1);
    ctx.lineTo(.52,-.014);
    ctx.bezierCurveTo(.12,-.009,.06,-.024,-.02,-.018);
    ctx.lineTo(-.52,-.014);
    ctx.clip();
    if (grown<1 && !reduced) {
      ctx.drawImage(emergingTree(grown,snow),-.5,-1,1,1);
    } else {
      ctx.globalAlpha = reduced ? grown : 1;
      if (snow<1) ctx.drawImage(greenery,-.5,-1,1,1);
      if (snow>0) {
        ctx.globalAlpha = reduced ? snow*grown : snow;
        ctx.drawImage(spruce,-.5,-1,1,1);
      }
    }
    ctx.restore();
  }

  const frontStorm = [];
  function drawStorm(t,box,front) {
    if (front) {
      ctx.fillStyle='#f6fbff';
      for (const p of frontStorm) circle(ctx,p.x,p.y,p.size,p.opacity);
      ctx.globalAlpha=1;
      return;
    }
    frontStorm.length=0;
    const heightMix=smooth((t-2.55)/4.4);
    const {w,h,base}=box;
    const axis=width/2;
    ctx.fillStyle='#f6fbff';
    for (const p of motes) {
      const age=t-p.born;
      const rest=t-p.end;
      if (age<=0 || rest>=.85) continue;
      if (rest>=0) {
        p.x=axis+p.tx*w;
        p.y=base-(1-p.ty)*h;
        p.size=p.radius*(.85-.43*smooth(rest/.85));
        p.opacity=.88*(1-smooth(rest/.85));
        frontStorm.push(p);
        continue;
      }
      const g=p.g;
      const local=smooth(age/.73);
      const flow=smooth((age-.28)/(winter.spiral+.82-p.born*.52));
      const angle=(g.x<.5?Math.PI:0)+p.phase*.13+age*winter.spin*p.speed;
      const z=Math.sin(angle);
      const land=smooth(1+rest/1.26);
      const radial=w*(.18+.41*p.ty+.06*Math.cos(p.phase))*(1-.38*heightMix);
      const x0=width*g.x+g.pixels*(p.u-.5+p.dx*local);
      const y0=height*(1-g.bottom)+g.pixels*((p.v-1)*g.profile[0]/140+p.dy*local);
      const x1=axis+radial*Math.cos(angle);
      const y1=base-h*(.095+(.23+.7*heightMix)*(1-p.ty)) + z*radial*.19;
      const x=(x0+(x1-x0)*flow)*(1-land)+(axis+p.tx*w)*land;
      const y=(y0+(y1-y0)*flow)*(1-land)+(base-(1-p.ty)*h)*land;
      const depth=z*flow*(1-land);
      const size=p.radius*(1+.23*depth-.15*land);
      const opacity=smooth(age/.12)*(.8+.19*depth+.08*land);
      air.carry(p,x,y,size,1,true);
      const mx=x+(p.offsetX||0)*local*(1-land),my=y+(p.offsetY||0)*local*(1-land);
      if (z<0 && land<.9) circle(ctx,mx,my,size,opacity);
      else {
        p.x=mx; p.y=my; p.size=size; p.opacity=opacity;
        frontStorm.push(p);
      }
    }
    ctx.globalAlpha=1;
  }


  // Coordinates follow the unscaled 1024 × 1536 spruce artwork.
  const ornaments = [
    [511,128,15,1],[467,205,18,0],[550,248,21,2],[506,290,14,1],
    [404,327,21,1],[607,345,24,0],[486,384,23,3],[544,412,14,1],
    [368,440,16,2],[655,458,18,1],[432,491,27,0],[570,532,25,1],
    [716,577,21,3],[320,571,23,1],[497,603,17,2],[637,638,28,0],
    [263,704,19,0],[385,674,29,3],[530,723,30,0],[746,712,24,1],
    [451,803,21,1],[664,791,17,2],[304,851,32,0],[572,875,23,3],
    [782,881,31,0],[193,925,22,2],[391,944,24,1],[695,960,32,1],
    [530,1002,30,0],[833,1034,23,3],[274,1055,30,1],[428,1096,18,2],
    [626,1123,23,3],[748,1148,35,0],[169,1176,24,0],[354,1195,34,3],
    [506,1222,23,1],[867,1225,20,1],[268,1302,31,0],[665,1311,33,1],
    [442,1363,30,0],[789,1374,24,2],[160,1383,18,1],[563,1394,17,3]
  ];
  const trims = [
    [445,177,577,213,22],[371,298,645,364,42],[315,443,705,492,53],
    [283,633,750,585,57],[206,754,811,807,72],[180,958,844,909,83],
    [135,1095,881,1133,76],[100,1277,911,1265,79]
  ];
  const glass = [
    ['#ffb298','#df343e','#970f26','#410d20'],
    ['#fff5cc','#f7bf55','#be731b','#683014'],
    ['#d3f5ff','#79bacc','#31688d','#122541'],
    ['#ffffff','#fcf0d7','#d2bfa4','#867978']
  ];
  let holiday;
  function makeDecorations() {
    const sheet=document.createElement('canvas');
    sheet.width=1024;
    sheet.height=1536;
    const c=sheet.getContext('2d'), lamps=[];
    let seed=917;
    const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    function line(x,y,X,Y,color,weight) {
      c.strokeStyle=color; c.lineWidth=weight;
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); c.stroke();
    }
    function oval(x,y,a,b,fill,angle=0) {
      c.fillStyle=fill; c.beginPath(); c.ellipse(x,y,a,b,angle,0,Math.PI*2); c.fill();
    }
    function hanging(x,y,r) {
      c.save(); c.translate(x,y);
      line(0,-r*1.88,0,-r,'#e8c38f',1.25);
      c.scale(r,r);
      c.shadowColor='rgba(0,8,20,.7)'; c.shadowBlur=7; c.shadowOffsetY=5;
    }
    function polish(index) {
      const gradient=c.createRadialGradient(-.42,-.51,.025,0,0,1.07);
      glass[index].forEach((color,i)=>gradient.addColorStop([0,.3,.68,1][i],color));
      return gradient;
    }
    // Sparse silver and champagne foil follows three distinct boughs.
    for (const [left,y0,right,y1,sag] of [[351,396,658,305,28],[222,699,795,760,55],[158,1054,832,991,68],[156,1210,878,1277,48]]) {
      const foil=['#805622','#e2b875','#fff5cc','#b7c3c9','#fbdf9d','#92774b'];
      for (let x=left;x<=right;x+=.52) {
        const t=(x-left)/(right-left);
        const y=y0+(y1-y0)*t+Math.sin(t*Math.PI)*sag+2*Math.sin(t*21);
        const angle=rand()*6.28, length=3+rand()*11;
        line(x,y,x+Math.cos(angle)*length,y+Math.sin(angle)*length,foil[Math.floor(rand()*6)],1+rand()*1.6);
      }
    }
    for (const [a,b,d,e,sag] of trims) {
      const count=Math.round((d-a)/38);
      let px=a, py=b;
      for(let i=0;i<=count;i++) {
        const t=i/count;
        const x=a+(d-a)*t,y=b+(e-b)*t+sag*Math.sin(t*Math.PI)+4*Math.sin(t*11);
        line(px,py,x,y,'#423e27',2.3);
        line(px,py-1,x,y-1,'#af9059',.75);
        lamps.push({x,y,phase:rand()*6.28,hz:1.1+rand()*1.35,r:3.2+rand()*1.6});
        px=x; py=y;
      }
    }
    for (const [x,y,r,color] of ornaments) {
      hanging(x,y,r);
      oval(0,0,1,1,polish(color));
      c.shadowColor='transparent';
      c.fillStyle='#dcb167'; c.fillRect(-.22,-1.13,.44,.21);
      line(-.14,-1.1,.13,-1.1,'#fff0bf',.05);
      oval(-.36,-.48,.22,.115,'rgba(255,255,251,.88)',-.56);
      oval(-.1,-.65,.055,.055,'#fff9ea');
      c.strokeStyle='rgba(255,234,181,.53)'; c.lineWidth=.035;
      c.beginPath(); c.arc(0,0,.86,.27,1.66); c.stroke();
      if (r>=28 && color!==3) {
        for(let k=-4;k<=4;k++) oval(k*.2,.28-.009*k*k,.041,.046,'#ffe2a5');
      }
      c.restore();
    }
    for(const [x,y,r,type] of [[531,321,19,0],[365,517,23,1],[595,698,23,0],
      [321,760,21,2],[732,815,22,1],[474,915,26,2],[248,980,23,0],
      [621,1043,28,1],[829,1107,23,2],[248,1192,24,1],[581,1275,26,0],[361,1325,21,2]]) {
      hanging(x,y,r);
      c.rotate((rand()-.5)*.32);
      c.fillStyle=polish(type===2?2:1);
      c.beginPath();
      if(type===0) {
        for(let i=0;i<10;i++) {
          const angle=i*Math.PI/5-Math.PI/2, size=i % 2 ? .47 : 1.14;
          c.lineTo(Math.cos(angle)*size,Math.sin(angle)*size);
        }
      } else if(type===1) {
        c.moveTo(-.92,.61); c.bezierCurveTo(-.43,.07,-.86,-.91,0,-.94);
        c.bezierCurveTo(.86,-.91,.43,.07,.92,.61);
      } else {
        c.moveTo(0,-1); c.bezierCurveTo(-1.04,-.38,-.46,.46,0,1.48);
        c.bezierCurveTo(.46,.46,1.04,-.38,0,-1);
      }
      c.closePath(); c.fill(); c.shadowColor='transparent';
      if(type===1) {
        oval(0,.7,.21,.22,'#ebaf51');
        oval(0,.57,.92,.14,'#704018');
        line(-.74,.34,.74,.34,'#ffdf94',.085);
      }
      oval(-.19,-.34,.078,.19,'#fff4d6',.32);
      c.restore();
    }
    const glow=document.createElement('canvas');
    glow.width=glow.height=96;
    const light=glow.getContext('2d');
    const falloff=light.createRadialGradient(48,48,0,48,48,48);
    falloff.addColorStop(0,'#ffffec');
    falloff.addColorStop(.12,'#ffe597');
    falloff.addColorStop(.32,'rgba(255,169,53,.5)');
    falloff.addColorStop(1,'rgba(255,155,46,0)');
    light.fillStyle=falloff; light.fillRect(0,0,96,96);
    return {sheet,lamps,glow};
  }

  function drawDecorations(t,box) {
    const age=t-winter.finish;
    if (age<0 || !greenery) return;
    if (!holiday) holiday=makeDecorations();
    const {sheet,lamps,glow}=holiday;
    ctx.save();
    ctx.translate((width-box.w)/2,box.base-box.h);
    ctx.scale(box.w/1024,box.h/1536);
    ctx.globalAlpha=reduced ? 1 : smooth(age/1.65);
    ctx.drawImage(sheet,0,0);
    ctx.globalCompositeOperation='lighter';
    const now=song.ended ? t+elapsed-endClock : t;
    for (const bulb of lamps) {
      const {x,y,phase,hz,r}=bulb;
      const on=reduced ? 1 : smooth((age-.55-(1-y/1536)*2.3)/.65);
      if (!on) continue;
      const brightness=reduced ? .82 : .7+.19*Math.sin(now*hz+phase)+.1*Math.sin(now*1.3+y*.009);
      const size=r*(5.1+brightness*3.8);
      ctx.globalAlpha=on*brightness;
      ctx.drawImage(glow,x-size,y-size,2*size,2*size);
      ctx.fillStyle='#fff5c4';
      circle(ctx,x,y,r,on*(.55+brightness*.44));
    }
    ctx.restore();
  }



  // Stage 7. All intervals refer to the unmodified song, in seconds.
  const score=[
    {"id":1,"line":"За окном серебрится снег,","start":15.1,"end":18.68,"scene":0},
    {"id":2,"line":"Город в тысячах тёплых огней.","start":18.68,"end":22.24,"scene":1},
    {"id":3,"line":"Сколько зим, сколько прожитых лет,","start":22.24,"end":25.16,"scene":2},
    {"id":4,"line":"А та встреча всех прочих важней.","start":25.16,"end":29.5,"scene":3},
    {"id":5,"line":"Мы когда-то учились детьми,","start":29.5,"end":32.96,"scene":4},
    {"id":6,"line":"Разошлись, потеряв адреса.","start":32.96,"end":36.77,"scene":4},
    {"id":7,"line":"Но однажды столкнулись пути,","start":36.77,"end":39.55,"scene":5},
    {"id":8,"line":"Словно вспомнила нас судьба.","start":39.55,"end":43.94,"scene":5},
    {"id":9,"line":"Говорят, как ты встретишь Новый год,","start":43.94,"end":47.66,"scene":6},
    {"id":10,"line":"Так и будут лететь за днями дни.","start":47.66,"end":51.2,"scene":6},
    {"id":11,"line":"Пусть декабрь тихо снегом заметёт","start":51.2,"end":54.77,"scene":7},
    {"id":12,"line":"Все тревоги и прошлые мечты.","start":54.77,"end":58.31,"scene":7},
    {"id":13,"line":"Мне не нужно подарков под ёлкой,","start":58.31,"end":61.98,"scene":8},
    {"id":14,"line":"Ни богатства, ни звёзд с высоты.","start":61.98,"end":65.49,"scene":8},
    {"id":15,"line":"Есть желание в полночь одно лишь –","start":65.49,"end":69.94,"scene":9},
    {"id":16,"line":"Чтобы рядом оказалась ты.","start":69.94,"end":75.08,"scene":9},
    {"id":17,"line":"Мне бы слышать твой искренний смех,","start":75.08,"end":78.65,"scene":10},
    {"id":18,"line":"Видеть нежность небесных глаз.","start":78.65,"end":82.22,"scene":10},
    {"id":19,"line":"И среди быстротечных дней","start":82.22,"end":85.84,"scene":11},
    {"id":20,"line":"Сохранять каждый миг про запас.","start":85.84,"end":89.28,"scene":11},
    {"id":21,"line":"Мне бы вместе с тобой открывать","start":89.28,"end":92.95,"scene":12},
    {"id":22,"line":"Этот мир, полный новых чудес.","start":92.95,"end":96.48,"scene":12},
    {"id":23,"line":"Под снежинками рядом стоять,","start":96.48,"end":100.06,"scene":13},
    {"id":24,"line":"Наблюдая сияние небес.","start":100.06,"end":103.08,"scene":13},
    {"id":25,"line":"Говорят, как ты встретишь Новый год,","start":103.08,"end":106.66,"scene":6},
    {"id":26,"line":"Так и будут лететь за днями дни.","start":106.66,"end":110.23,"scene":6},
    {"id":27,"line":"Пусть декабрь тихо снегом заметёт","start":110.23,"end":113.78,"scene":7},
    {"id":28,"line":"Все тревоги и прошлые мечты.","start":113.78,"end":117.35,"scene":7},
    {"id":29,"line":"Мне не нужно подарков под ёлкой,","start":117.35,"end":121.03,"scene":8},
    {"id":30,"line":"Ни богатства, ни звёзд с высоты.","start":121.03,"end":124.54,"scene":8},
    {"id":31,"line":"Есть желание в полночь одно лишь –","start":124.54,"end":128.98,"scene":9},
    {"id":32,"line":"Чтобы рядом оказалась ты.","start":128.98,"end":132.18,"scene":9},
    {"id":33,"line":"С каждым днём любовь во мне всё крепчает,","start":132.18,"end":135.77,"scene":14},
    {"id":34,"line":"Древо любви в сердце сильней прорастает.","start":135.77,"end":139.3,"scene":14},
    {"id":35,"line":"Пусть за окном замерзают цветы,","start":139.3,"end":142.88,"scene":15},
    {"id":36,"line":"В сердце моём расцветают мечты.","start":142.88,"end":148.04,"scene":15},
    {"id":37,"line":"Говорят, как ты встретишь Новый год,","start":148.04,"end":151.62,"scene":6},
    {"id":38,"line":"Так и будут лететь за днями дни.","start":151.62,"end":155.18,"scene":6},
    {"id":39,"line":"Пусть декабрь тихо снегом заметёт","start":155.18,"end":158.77,"scene":7},
    {"id":40,"line":"Все тревоги и прошлые мечты.","start":158.77,"end":162.21,"scene":7},
    {"id":41,"line":"Мне не нужно подарков под ёлкой,","start":162.21,"end":165.9,"scene":8},
    {"id":42,"line":"Ни богатства, ни звёзд с высоты.","start":165.9,"end":169.42,"scene":8},
    {"id":43,"line":"Есть желание в полночь одно лишь –","start":169.42,"end":173.84,"scene":9},
    {"id":44,"line":"Чтобы рядом оказалась ты.","start":173.84,"end":179.1,"scene":9},
    {"id":45,"line":"Знаешь, Арин…","start":179.1,"end":182.04,"scene":16,"inkEnd":180.05},
    {"id":46,"line":"Если бы мне дали прожить всё заново,","start":182.04,"end":186.04,"scene":16,"inkEnd":183.94},
    {"id":47,"line":"я бы ничего не просил у судьбы…","start":186.04,"end":189.63,"scene":16,"inkEnd":187.84},
    {"id":48,"line":"Только чтобы наши дороги","start":189.63,"end":192.87,"scene":16,"inkEnd":191.08},
    {"id":49,"line":"однажды снова пересеклись.","start":192.87,"end":196.39,"scene":16,"inkEnd":194.27},
    {"id":50,"line":"А всё остальное…","start":196.39,"end":200.08,"scene":16,"inkEnd":197.24},
    {"id":51,"line":"пусть идёт своим чередом.","start":200.08,"end":204.02,"scene":16,"inkEnd":201.47},
    {"id":52,"line":"С Новым годом.","start":204.02,"end":206.64,"scene":16,"inkEnd":204.84}
  ];
  let endClock=0;
  const DEBUG_SCENES=false;
  const ramp=(v,a,b)=>smooth((v-a)/(b-a));

  const cabin=document.querySelector('#cabin');
  const frost=document.querySelector('#frost');
  const screen=document.createElement('canvas');
  screen.id='clip-scene'; screen.hidden=true;
  cabin.after(screen);
  const film=screen.getContext('2d');
  const media=JSON.parse(document.querySelector('#clip-assets').textContent);
  const frames=new Map(), prepared=new Map();
  const deps={5:[4],14:[20],15:[21]};
  const W=600,H=338, tau=2*Math.PI;
  let lastSongTime=-1,lastVerseTime=-1,lastIndex=-1;
  const layers=[document.createElement('canvas'),document.createElement('canvas')];
  function sizeClip(){
    const ratio=Math.min(lowPower?1:2,devicePixelRatio||1);
    screen.width=Math.round(width*ratio);screen.height=Math.round(height*ratio);
    film.setTransform(ratio,0,0,ratio,0,0);
    const resolution=Math.max(720,Math.min(lowPower?1280:1920,Math.ceil(Math.min(width,height*W/H)*ratio)));
    for(const l of layers){l.width=resolution;l.height=Math.round(resolution*H/W);}
    lastVerseTime=-1;
  }
  function preload(index){
    if(index===lastIndex)return;
    lastIndex=index;
    const keep=new Set();
    let n=0,prior=-1;
    for(let i=index;i<score.length&&n<2;i++){
      const key=score[i].scene;
      if(key!==prior){n++;keep.add(key);prior=key;}
    }
    if(index)keep.add(score[index-1].scene);
    for(const k of [...keep])for(const dep of deps[k]||[])keep.add(dep);
    for(const k of keep)if(k&&!frames.has(k)){
      const img=new Image();
      img.decoding='async';
      img.onload=()=>{lastVerseTime=-1;};
      img.src=media[k];
      frames.set(k,img);
    }
    for(const k of frames.keys())if(!keep.has(k)){
      frames.delete(k);prepared.delete(k);
    }
  }
  const img=k=>frames.get(k);
  const readyFrame=k=>img(k)?.complete&&img(k).naturalWidth>0;
  function base(f,k){if(readyFrame(k))f.drawImage(img(k),0,0,W,H);}
  function crop(f,k,x,y,w,h,dx=x,dy=y,dw=w,dh=h){
    const im=img(k);
    if(!im?.naturalWidth)return;
    f.drawImage(im,x*im.naturalWidth/W,y*im.naturalHeight/H,w*im.naturalWidth/W,h*im.naturalHeight/H,dx,dy,dw,dh);
  }
  function path(f,d,color,weight=1){
    f.strokeStyle=color; f.lineWidth=weight; f.lineCap='round'; f.stroke(new Path2D(d));
  }
  function oval(f,x,y,rx,ry,color,angle=0){
    f.fillStyle=color; f.beginPath();f.ellipse(x,y,rx,ry,angle,0,tau);f.fill();
  }
  function lights(f,t,points){
    if(reduced)return;
    f.save(); f.globalCompositeOperation='screen';
    for(const [x,y,r] of points){
      const v=.5+.5*Math.sin(2.3*t+x*.67)*Math.cos(t+y);
      const g=f.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(255,226,171,'+(.16+.49*v)+')');
      g.addColorStop(1,'rgba(255,162,58,0)');
      f.fillStyle=g;f.fillRect(x-r,y-r,r*2,r*2);
    }
    f.restore();
  }
  function snowOn(f,t,wind=0,count=180,mask=null){
    f.save();if(mask)f.clip(new Path2D(mask));
    const baseAlpha=f.globalAlpha;
    const time=reduced?0:t,zoom=Math.max(.01,Math.min(width/W,height/H));
    for(let k=0;k<count;k++){
      const p=flakes[k%flakes.length];
      let y=((k*71+time*(16+p.speed*215))%(H+15))-6;
      let x=((k*121.33+7000+wind*time+9*Math.sin(time*.8+p.phase))%620)-10;
      const offset=air.layer(f,k,x,y,p.r,zoom);
      x+=offset.offsetX||0;y+=offset.offsetY||0;
      f.globalAlpha=baseAlpha*(.22+p.alpha*.43);
      if(wind<-16) path(f,'M'+x+' '+y+'l-3 4','#f2f6ff',p.r*.46);
      else oval(f,x,y,p.r*.56,p.r*.56,'#f5f8ff');
    }
    f.restore();
  }
  function tile(w,h){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    return canvas;
  }
  Object.assign(glyphs,{
    'З':[21,'M1 10 C7 -1 25 3 13 14 L7 17 C27 11 16 38 1 28 Q-2 23 4 22 M14 28 Q18 30 21 25'],
    'ш':[24,'M0 25 L5 14 Q0 45 13 14 Q8 45 21 14 Q17 38 24 25'],
    'Е':[21,'M17 9 C18 -1 0 5 7 14 Q9 17 14 14 C-8 15 -1 41 21 25'],
    'ж':[24,'M0 25 Q7 9 8 19 Q9 29 2 30 M8 22 L17 22 M13 14 L11 30 M22 14 Q12 17 19 28 Q21 32 24 25'],
    'в':[16,'M0 25 C21 5 4 -8 3 24 C3 39 22 21 11 19 Q6 19 3 23 M10 28 Q13 30 16 25'],
    'г':[13,'M0 25 C9 6 14 15 7 22 Q0 37 13 25'],
    'Т':[24,'M0 12 Q1 4 10 4 L25 4 M13 4 L10 26 Q9 34 3 29'],
    'С':[21,'M17 11 C24 -4 2 4 2 21 Q2 38 21 25'],
    'Н':[24,'M0 12 Q10 -6 7 13 L4 30 M3 19 L19 15 M22 3 L17 24 Q16 35 24 25'],
    'Д':[26,'M1 11 Q6 1 18 5 C38 12 6 44 0 29 Q11 30 15 5 M13 29 Q20 32 26 25']
  });
  const penCache = new Map();
  function lettering(text) {
    if (penCache.has(text)) return penCache.get(text);
    let x=0, length=0;
    const paths=[];
    for(const ch of text) {
      if(ch===' '){x+=10;continue;}
      const [advance,d]=glyphs[ch];
      for(const segment of d.split('M').slice(1)) {
        const path=svgNode('path');
        path.setAttribute('d','M'+segment);
        const span=path.getTotalLength();
        paths.push({x,span,start:length,shape:new Path2D('M'+segment)});
        length+=span;
      }
      x+=advance;
    }
    const word={paths,width:x,length};
    penCache.set(text,word);
    return word;
  }
  function write(f,text,x,y,width,progress,color,tilt=0) {
    const word=lettering(text);
    const scale=width/word.width;
    f.save(); f.translate(x,y); f.rotate(tilt); f.scale(scale,scale);
    f.strokeStyle=color; f.lineWidth=1.95; f.lineCap=f.lineJoin='round';
    const ink=word.length*penProgress(progress);
    for(const part of word.paths){
      const shown=ink-part.start;
      if (shown<=0) break;
      f.save(); f.transform(1,0,-.2,1,part.x+6,0);
      if(shown<part.span) f.setLineDash([shown,part.span+1]);
      f.stroke(part.shape); f.restore();
    }
    f.restore();
  }


  function notebook(f,t){
    f.save();f.translate(431,265);f.rotate(-.389);
    const shade=f.createLinearGradient(0,0,147,78);
    shade.addColorStop(0,'#f1c38d');shade.addColorStop(.57,'#b18061');shade.addColorStop(1,'#694732');
    f.fillStyle=shade;f.fillRect(0,-1,206,170);
    for(let i=0;i<205;i+=7){
      path(f,'M'+i+' 0v150 M0 '+i+'h205','#56413555',.37);
    }
    const old=ramp(t,33.32,35.64)*(1-ramp(t,36.78,38.45));
    const fresh=ramp(t,39.55,42.16);
    write(f,'До встречи',23,14,114,old,'#382118');
    write(f,'Снова вместе',18,12,127,fresh,'#382118');
    const underline=ramp(t,35.66,36.32)*(1-ramp(t,36.77,37.03))+ramp(t,42.17,42.99);
    if(underline>0)path(f,'M20 36 q'+(59*underline)+' '+(-3*underline)+' '+119*underline+' 0','#4c2d1c',.95);
    f.restore();
    f.save();
    // The left doodle is erased in reverse stroke order.
    f.beginPath();f.ellipse(64,210,24,18,-.1,0,tau);f.clip();
    crop(f,4,41,155,50,39,39,191);
    const amount=1-ramp(t,33.1,36.51)+ramp(t,40.22,42.7);
    f.setLineDash([119*amount,160]);
    path(f,'M64 225 C26 201 55 188 63 205 C78 181 99 202 64 225','#d49c76',1);
    f.restore();
  }
  // Offline exposures. A strip contains consecutive WebP frames of a fixed region.
  const strips = JSON.parse(document.getElementById('exposures').textContent);
  const activeStrips = new Map();
  const sceneStrips = Array.from({length:17},(_,i)=>strips.filter(s=>s.scene===i));
  function exposure(s,take,time) {
    const q=Math.max(0,Math.min(time,take.end)-take.start);
    if(s.blink){
      if(reduced)return -1;
      const dt=Math.min(...(s.scene===9?[1.55,5.24]:[1.79,5.61]).map(t=>Math.abs(t-q)));
      return dt<.045?2:dt<.089?1:dt<.133?0:-1;
    }
    if(s.loop)return reduced?0:Math.floor(q/s.loop*s.n)%s.n;
    const p=q/(take.end-take.start);
    return Math.min(s.n-1,Math.floor(s.n*Math.max(0,(p-(s.lo||0))/((s.hi||1)-(s.lo||0)))));
  }
  function queueStrip(s,n,keep) {
    if(n<0||n>=s.n)return;
    const chunk=Math.floor(n/s.size),key=s.id+'-'+chunk;
    keep.add(key);
    if(activeStrips.has(key))return;

    const image=new Image();image.decoding='async';
    activeStrips.set(key,image);
    image.src='media/cel-'+key+'.webp';
    image.decode().then(()=>{if(activeStrips.has(key))lastVerseTime=-1}).catch(()=>{});
  }
  function bufferFilm(t,n){
    const keep=new Set();
    for(let k=Math.max(0,n-1);k<=Math.min(takes.length-1,n+1);k++){
      const take=takes[k];
      if(take.end<t-1||take.start>t+1.55)continue;
      const movie=reel.get(cutList.find(([id])=>id===take.id)?.[1]);
      if(movie?.readyState>=2&&!movie.blocked)continue;
      for(const s of sceneStrips[take.scene]){
        const p=Math.max(0,exposure(s,take,t));
        queueStrip(s,p,keep);
        if(t>=take.start&&t<take.end&&!s.blink){
          queueStrip(s,p+s.size,keep);
          if(s.loop&&p+s.size>=s.n)queueStrip(s,0,keep);
          if(p>=s.size)queueStrip(s,p-s.size,keep);
        }
      }
    }
    for(const [key,im] of activeStrips)if(!keep.has(key)){
      im.removeAttribute('src');activeStrips.delete(key);
    }
  }
  function projectStrip(f,s,n){
    if(n<0)return;
    const i=Math.floor(n/s.size);
    let im=activeStrips.get(s.id+'-'+i),row=n%s.size;
    if(!im?.complete||!im.naturalWidth){im=activeStrips.get(s.id+'-'+(i-1));row=s.size-1}
    if(!im?.complete||!im.naturalWidth)return;
    f.drawImage(im,0,row*s.h,s.w,s.h,...s.rect);
  }
  function render(f,take,time){
    const k=take.scene;
    const t=Math.min(time,take.end),q=t-take.start;
    base(f,k===5?4:k===14?20:k===15?21:k);
    for(const seq of sceneStrips[k])projectStrip(f,seq,exposure(seq,take,t));
    switch(k){
      case 1:
        lights(f,q,[[82,71,7],[214,202,5],[273,176,7],[403,209,6],[495,187,7]]);
        break;
      case 4:case 5:notebook(f,t);break;
      case 6:
        lights(f,q,[[29,234,12],[448,169,12],[474,188,14],[460,201,8],[428,139,13],[510,122,12]]);
        snowOn(f,q,-3,121);break;
      case 7:snowOn(f,q,-31,165+Math.floor(236*ramp(q,.2,5)));break;
      case 8:
        lights(f,q,[[105,92,14],[176,10,10],[245,32,10],[95,150,18],[177,120,12],[219,136,15],[166,201,9],[146,219,10],[109,230,14],[256,178,12]]);
        f.save();f.globalAlpha=ramp(q,1,6)*.66;
        const dusk=f.createRadialGradient(436,53,4,436,53,54);
        dusk.addColorStop(0,'#091127');dusk.addColorStop(1,'#09112700');
        f.fillStyle=dusk;f.fillRect(376,0,120,112);f.restore();
        snowOn(f,q,-1,151,'M316 32 L357 28 L357 104 L310 109Z M374 28 L484 12 L486 90 L374 101Z M374 114 L488 105 L488 181 L374 188Z M503 0H579V80H503Z');break;
      case 9:lights(f,q,[[110,123,13],[22,108,12],[73,75,9],[79,160,11],[18,270,13],[308,64,3],[408,115,4],[480,68,4],[561,91,4]]);break;
      case 10:
        lights(f,q,[[30,111,20],[162,55,12],[582,98,18]]);
        snowOn(f,q,-7,166,'M0 0H177L68 338H0Z M530 0H600V201L556 180Z');break;
      case 11:lights(f,q,[[11,116,23],[78,17,9],[250,37,13],[567,156,11],[577,85,8]]);break;
      case 12:case 13:
        if(k===13)lights(f,q,[[100,51,3],[242,16,3],[343,70,2],[519,68,4],[568,137,2]]);
        snowOn(f,q,-5,143);break;
      case 14:lights(f,q,[[566,76,10],[538,124,10],[41,183,19],[109,52,10]]);snowOn(f,q,-4,90);break;
      case 16:
        lights(f,q,[[304,20,12],[303,87,11],[325,107,10],[298,136,14],[329,191,12],[311,258,8],[92,148,13],[551,98,14]]);
        snowOn(f,q,-6,130);break;
    }
  }
  const takes=[];
  for(const row of score){
    const previous=takes[takes.length-1];
    if(previous && (previous.scene===row.scene && row.id!==36 && row.id!==34))previous.end=row.end;
    else takes.push({...row});
  }
  // The last calendar page leads into the childhood photo during line four.
  
  
  const transitionTime=[0,.93,.36,.78,.55,0,.73,.53,.84,.99,.66,.64,.68,.95,.85,.83,1.1];
  function compose(take,t,layer,opacity,windowView=false) {
    const k=take.scene;
    if(!opacity)return;
    const master=reel.get(cutList.find(([id])=>id===take.id)?.[1]);
    if(!master||master.readyState<2||!master.videoWidth||master.seeking)return;
    // Draw decoded frames at the display resolution. Only transitions need a scratch canvas.
    const mask=opacity<1&&t<200&&!windowView&&!reduced&&[12,3,11,4].includes(k);
    let f;
    if(mask){
      f=layer.getContext('2d');
      f.setTransform(layer.width/W,0,0,layer.height/H,0,0);
      f.clearRect(0,0,W,H);
      f.imageSmoothingQuality='high';
      f.drawImage(master,0,0,W,H);
    }
    const fit=Math.min(width/W,height/H);
    const cropView=windowView?1-.24*ramp(t,15.1,18.68):1;
    const w=W*fit*cropView,h=H*fit*cropView;
    film.save();
    film.globalAlpha=opacity;
    if(mask){
      if(k===12){
        snowOn(f,Math.max(0,t-take.start),-44,Math.floor(490*(1-opacity)));
      }else if(k===3||k===11||k===4){
        film.globalAlpha=1;
        f.save();f.globalCompositeOperation='destination-in';
        const pigment=f.createLinearGradient(W*(1.4*opacity-.4),0,W*1.4*opacity,37);
        pigment.addColorStop(0,'#fff');pigment.addColorStop(1,'#fff0');
        f.fillStyle=pigment;f.fillRect(0,0,W,H);f.restore();
      }
    }
    const backdrop=film.createLinearGradient(0,0,0,height);
    backdrop.addColorStop(0,'#0b1a2d');backdrop.addColorStop(1,'#050e1a');
    film.fillStyle=backdrop;
    const x=(width-w)/2,y=(height-h)/2;
    const sx=(1-cropView)*width/2,sy=(1-cropView)*height/2;
    film.fillRect(sx,sy,width*cropView,Math.max(0,y-sy));
    film.fillRect(sx,height-y,width*cropView,Math.max(0,y-sy));
    film.fillRect(sx,y,Math.max(0,x-sx),h);
    film.fillRect(width-x,y,Math.max(0,x-sx),h);
    film.imageSmoothingQuality='high';
    film.drawImage(mask?layer:master,x,y,w,h);
    if(k===7&&!reduced){
      film.translate(x,y);film.scale(w/W,h/H);
      film.beginPath();film.rect(0,0,W,H);film.clip();
      const age=Math.max(0,t-take.start);
      film.globalAlpha=opacity*.67;
      snowOn(film,age*1.55,-24,310);
      film.globalAlpha=opacity*.85;
      snowOn(film,age*2.9+8,-30,96);
    }
    film.restore();
  }
  function finalWords(c,t) {
    if(c.id<45)return;
    if(c.id>45&&t>=c.start&&t<c.start+.22)finalWords(score[c.id-2],t);
    const final=c.id===52;
    const text=c.line,limit=width*.89;
    const desired=Math.min(final?2.05:1.48,height/(final?313:418),final?width*.88/lettering(text).width:2);
    let lines=[text];
    if(lettering(text).width*desired>limit&&text.includes(' ')){
      let best=Infinity;
      for(let i=1;i<text.length;i++)if(text[i]===' '){
        const pair=[text.slice(0,i),text.slice(i+1)];
        const size=Math.max(...pair.map(l=>lettering(l).width));
        if(size<best){lines=pair;best=size}
      }
    }
    const words=lines.map(lettering);
    const room=Math.max(46,height*.38-61);
    const scale=Math.min(desired,limit/(Math.max(...words.map(w=>w.width))+10),room/(46*lines.length));
    const y=Math.min(height*.835-23*scale*lines.length,height-67-46*scale*lines.length);
    film.save();
    film.globalAlpha=final?1:1-ramp(t,c.end,c.end+.22);
    const shade=film.createLinearGradient(0,y-35,0,y+scale*47*lines.length);
    shade.addColorStop(0,'rgba(4,12,24,0)');shade.addColorStop(1,'rgba(4,12,24,.75)');
    film.fillStyle=shade;film.fillRect(0,y-35,width,height-y+35);
    film.shadowColor='#130f11';film.shadowBlur=4;
    const total=words.reduce((a,b)=>a+b.length,0);
    let ink=total*(reduced?1:Math.max(0,(t-c.start)/(c.inkEnd-c.start)));
    words.forEach((word,i)=>{
      const w=word.width*scale;
      if(ink>0)write(film,lines[i],(width-w)/2,y+i*46*scale,w,ink/word.length,'#fff5d9');
      ink-=word.length;
    });
    film.restore();
  }

  // Full-frame masters. Activate only delivered silent MP4s, indexed by section 6.x.
  const masters = new Map([[1,"scene-01.mp4"],[2,"city-02.mp4"],[3,"calendar-03.mp4"],[4,"scene-04.mp4"],[5,"photo-05.mp4"],[6,"scene-06.mp4"],[7,"scene-07.mp4"],[8,"scene-08.mp4"],[9,"scene-09.mp4"],[10,"scene-10.mp4"],[11,"arina-11.mp4"],[12,"scene-12.mp4"],[13,"scene-13.mp4"],[14,"scene-14.mp4"],[15,"scene-15.mp4"],[16,"scene-16.mp4"],[17,"scene-17.mp4"],[18,"scene-18.mp4"],[19,"scene-19.mp4"]]);
  const cutList = [
    [1,1],[2,2],[3,3],[4,4],[5,5],[7,6],
    [9,7],[11,8],[13,9],[15,10],[17,11],[19,12],[21,13],[23,14],
    [25,7],[27,8],[29,9],[31,10],[33,15],[34,16],[35,17],[36,18],
    [37,7],[39,8],[41,9],[43,10],[45,19]
  ];
  const shots=cutList.map(([line,key],i)=>({
    key,start:score[line-1].start,end:score[(cutList[i+1]?.[0]||score.length+1)-2].end
  }));
  const reel=new Map();
  // Keep compressed files ahead of playback without allocating extra decoders.
  const bufferedFiles=new Map();
  let pendingFile=null,head=-1;
  function fillQueue(){
    if(head<0||pendingFile||document.hidden||heldForTurn||location.protocol==='file:')return;
    const upcoming=shots.slice(head,head+(lowPower?4:6));
    const candidate=upcoming.find(s=>!bufferedFiles.has(s.key)&&!reel.has(s.key));
    if(!candidate)return;
    const key=candidate.key,req=new XMLHttpRequest();
    pendingFile={key,req};
    req.open('GET',masters.get(key));
    req.responseType='blob';
    let timer;
    const watch=()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>req.abort(),15000);
    };
    req.onprogress=e=>{
      watch();
      if(e.lengthComputable)pendingFile.percent=Math.floor(100*e.loaded/e.total);
    };
    req.onloadend=()=>{
      clearTimeout(timer);
      if(pendingFile?.req!==req)return;
      pendingFile=null;
      const ok=req.status===200&&req.response?.size>0;
      bufferedFiles.set(key,ok?URL.createObjectURL(req.response):null);
      fillQueue();
    };
    watch();req.send();
  }
  function advanceQueue(index){
    if(head===index)return;
    head=index;
    const wanted=new Set(index<0?[]:shots.slice(index,index+6).map(s=>s.key));
    if(pendingFile&&!wanted.has(pendingFile.key)){
      const {req}=pendingFile;pendingFile=null;req.abort();
    }
    for(const [key,url] of bufferedFiles){
      if(wanted.has(key)||reel.has(key))continue;
      if(url)URL.revokeObjectURL(url);
      bufferedFiles.delete(key);
    }
    fillQueue();
  }
  document.addEventListener('visibilitychange',fillQueue);
  function discardVideo(key){
    const v=reel.get(key);
    v.pause();v.removeAttribute('src');v.load();reel.delete(key);
  }
  function cueVideo(t){
    if(!masters.size)return false;
    const found=shots.findIndex(s=>t<s.end);
    const i=found<0?shots.length-1:found;
    const shot=shots[i],next=shots[i+1];
    const previous=shots[i-1];
    const keep=new Set([shot.key]);
    if(next && shot.end-t<=8)keep.add(next.key);
    if(previous)reel.get(previous.key)?.pause();
    if(previous&&t-shot.start<1.2)keep.add(previous.key);
    for(const k of reel.keys())if(!keep.has(k))discardVideo(k);
    advanceQueue(i);
    for(const key of keep){
      if(!masters.has(key)||reel.has(key))continue;
      if(location.protocol!=='file:'&&!bufferedFiles.has(key))continue;
      const v=document.createElement('video');
      v.muted=v.defaultMuted=v.playsInline=true;
      v.preload='auto';v.src=bufferedFiles.get(key)||masters.get(key);reel.set(key,v);v.load();
    }
    const v=reel.get(shot.key);
    if(t<shot.start)return true;
    if(!v||v.error||v.blocked||v.readyState<2||!Number.isFinite(v.duration)||!v.videoWidth)return false;
    const rate=Math.min(shot.key===10?1.04:Infinity,v.duration/(shot.end-shot.start));
    const target=Math.min(v.duration-.002,(t-shot.start)*rate);
    if(!v.seeking&&Math.abs(target-v.currentTime)>.11)v.currentTime=Math.max(0,target);
    if(v.playbackRate!==rate)v.playbackRate=rate;
    if(song.paused||document.hidden)v.pause();
    else if(v.paused&&!v.ended&&!v.blocked)v.play().catch(e=>{if(e.name==='NotAllowedError')v.blocked=true});
    if(v.blocked||v.seeking||v.readyState<2)return false;
    return true;
  }
  function pauseReel(){for(const v of reel.values())v.pause()}
  song.addEventListener('pause',pauseReel);
  song.addEventListener('waiting',pauseReel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseReel()});

  // Hold the music clock during a stall. Never substitute a different take.
  let stalledAt=null,continuing=false;
  const resumeClip=document.createElement('button');
  resumeClip.type='button';resumeClip.hidden=true;
  resumeClip.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:999;padding:12px 20px;border:1px solid #fff6;border-radius:24px;background:#081932d9;color:#fff;font:italic 18px Georgia';
  document.body.append(resumeClip);
  function clearStall(){stalledAt=null;continuing=false;resumeClip.hidden=true}
  function resumeClock(){
    if(continuing||heldForTurn||document.hidden||inWinter)return;
    continuing=true;
    song.play().then(clearStall,()=>{
      continuing=false;
      if(inWinter||heldForTurn)return;
      resumeClip.textContent='Продолжить';resumeClip.hidden=false;
    });
  }
  resumeClip.onclick=()=>{
    const shot=shots.find(s=>song.currentTime<s.end)||shots[shots.length-1];
    const video=reel.get(shot.key);
    if(!video)return;
    if(video.error||video.blocked||video.readyState<2){
      video.blocked=false;
      if(video.error){video.src=masters.get(shot.key);video.load()}
      video.play().catch(()=>{});
      stalledAt=performance.now();resumeClip.hidden=true;
    }else resumeClock();
  };
  function movieReady(now){
    if(document.hidden||heldForTurn)return false;
    const t=song.currentTime;
    if(cueVideo(t)){
      if(stalledAt===null)return true;
      if(resumeClip.textContent!=='Продолжить'||resumeClip.hidden)resumeClock();
    }else{
      if(stalledAt===null){stalledAt=now;song.pause()}
      const delay=now-stalledAt;
      if(delay>650){
        const active=reel.get((shots.find(s=>t<s.end)||shots.at(-1)).key);
        const percent=!active?pendingFile?.percent:null;
        resumeClip.textContent=active?.blocked?'Продолжить':active?.error?'Повторить загрузку':
          percent!=null?'Загружаю видео… '+percent+'%':'Загружаю видео…';
        resumeClip.hidden=false;
      }
    }
    return false;
  }
  function directVerse(t){
    const i=score.findIndex(c=>t<c.end);
    const index=i<0?51:i;
    const c=score[index];
    lastVerseTime=t;

    const framed=t>=15.1&&t<23.17;
    cabin.hidden=!framed;
    sky.style.transform=framed?'scale('+(1-.24*ramp(t,15.1,18.68))+')':'';
    if(framed){
      cabin.style.transform='scale('+((1-.24*ramp(t,15.1,18.68))/.76)+')';
      cabin.style.opacity=ramp(t,15.1,15.8)*(1-ramp(t,22.24,23.17));
      frost.style.opacity=0;
    }
    screen.hidden=t<15.1;
    if(screen.hidden)return;
    film.clearRect(0,0,width,height);
    let n=takes.findIndex(s=>t<s.end);
    if(n<0)n=takes.length-1;
    const current=takes[n],prior=takes[n-1];

    const duration=[7,34,36].includes(current.id)?0:transitionTime[current.scene];
    const blend=duration?ramp(t,current.start,current.start+duration):1;
    if(blend<1&&prior)compose(prior,t,layers[0],1,prior.scene<=1);
    compose(current,t,layers[1],current.scene===0?ramp(t,15.1,15.93):blend,current.scene<=1);
    finalWords(c,t);
  }

  function musicScene() {
    const t=song.currentTime;
    if(!song.ended)endClock=elapsed;
    if (t<lastSongTime && t<winter.finish) {
      if (!motes.length) seedStorm();
      if (t<3.05) {
        group.hidden=false;
        for (const g of gifts) {
          g.gone=false; g.opacity=1;
          g.node.style.opacity=g.cover.style.opacity=1;
          g.node.style.maskImage=g.node.style.webkitMaskImage='';
        }
      }
      openButton.hidden=t>=.74;
      story.hidden=t>=.86;
    }
    lastSongTime=t;

    if (!openButton.hidden) {
      label.style.opacity=1-smooth(t/.34);
      openButton.style.opacity=1-smooth(t/.74);
      if (t>=.74) openButton.hidden=true;
    }
    if (!story.hidden) {
      story.style.opacity=1-smooth(t/.86);
      if (t>=.86) story.hidden=true;
    }
    if (!group.hidden) dissolve(t);
    const box=treeBox();
    if (t>=winter.finish) { motes.length=0; frontStorm.length=0; growing=null; reveal=null; }

    if(t>=23.2){directVerse(t);return;}
    if (motes.length) drawStorm(t,box,false);
    if(t<23.2){
      drawSpruce(t,box);
      drawDecorations(t,box);
    }
    if (motes.length) drawStorm(t,box,true);
    ctx.fillStyle = '#fff';
    for (const f of nearSnow) {
      circle(ctx,f.x,f.y,f.r,f.alpha);
    }
    ctx.globalAlpha=1;
    directVerse(t);
  }

  let giftsAt = null;
  function scheduleGifts() {
    group.hidden = false;
    giftsAt = elapsed;
    positionGifts();
    for (const gift of gifts) {
      // Wait until the trailing edge has crossed the farthest lower corner.
      const distance = Math.hypot(Math.abs(gift.x-.5)*width + gift.pixels/2,
        height*(1/3-gift.bottom));
      gift.arrival = reduced ? 0 : travelTime*(distance/reach + .18);
    }
  }

  function showGifts() {
    const age = elapsed - giftsAt;
    if (elapsed < firstLanding + 125 && Math.floor(age*12) !== lastPlacement) {
      lastPlacement = Math.floor(age*12);
      positionGifts();
    }
    for (const g of gifts) {
      const local = age - g.arrival;
      if (local < 0) continue;
      if (g.opacity < 1) {
        g.opacity = smooth(local/.86);
        g.node.style.opacity = g.cover.style.opacity = g.opacity;
      }
      paintCover(g,local);
    }
  }

  let waveStart = null;
  function launchWave() {
    wave.hidden = false;
    const count = Math.min(2900, Math.round(1.75 * reach));
    burst = Array.from({length: count}, (_, i) => {
      const angle = 2 * Math.PI * (i + random()) / count;
      return {
        dx: Math.cos(angle), dy: Math.sin(angle), alpha: .48 + random()*.52,
        lag: random() ** 2 * .18, radius: .65 + random()*1.55,
        drift: random()*10 - 5, seed: random()*6.28
      };
    });
  }

  function snowWave(age) {
    spray.clearRect(0, 0, width, height);
    spray.fillStyle = '#fff';
    const progress = age / travelTime;
    for (const p of burst) {
      const t = progress - p.lag;
      if (t <= 0) continue;
      const r = reach*t;
      const offset = Math.sin(p.seed + t*8)*p.drift;
      const x = width/2 + r*p.dx + offset*p.dy;
      const y = height*2/3 + r*p.dy - offset*p.dx;
      if (x < -3 || x > width+3 || y < -3 || y > height+3) continue;
      air.carry(p,x,y,p.radius,1,true);
      circle(spray, x+(p.offsetX||0), y+(p.offsetY||0), p.radius, p.alpha * smooth(t/.09));
    }
    spray.globalAlpha = 1;
    if (progress > 1.21) {
      wave.hidden = true;
      burst = null;
    }
  }

  function stageTwo() {
    const age = elapsed - begin;
    if (age < 0) return;
    if (waveStart !== null && elapsed >= waveStart) {
      if (!burst) {
        launchWave();
        scheduleGifts();
      }
      snowWave(elapsed - waveStart);
      if (!burst) waveStart = null;
    }
    if (giftsAt !== null && pressed === null) {
      showGifts();
      if (waitingForGifts && gifts.every(g => g.opacity === 1)) {
        waitingForGifts=false;playGift(startId);
      }
    }
    if (pressed === null) {
      if (readyToOpen) return;

      const inkAge = age - formation;
      openButton.style.opacity = smooth(1 + inkAge / (reduced ? .7 : 1.06));
      if (!pending && inkAge >= -.3) openButton.disabled=false;
      if (inkAge < 0) return;
      streams = null;
      if (!reduced) drawInk(labelIndex, inkAge);
      if (reduced || inkAge >= writingTimes[labelIndex]) {
        readyToOpen = true;
        if (!reduced) waveStart = elapsed + .05;
        else scheduleGifts();
      }
      return;
    }
    musicScene();
  }


  // Stage 6 has its own surface, input handlers and animation loop.
  const introRoot=document.querySelector('#intro');
  introRoot.style.touchAction='pinch-zoom';
  const skip=document.createElement('button');
  skip.id='skip-film';skip.type='button';skip.textContent='Пропустить';skip.hidden=true;
  document.body.append(skip);
  let inWinter=false, switching=false, fadeBus;
  function enableSkip(){
    skip.hidden=false;skip.disabled=false;
    requestAnimationFrame(()=>{if(!inWinter)skip.classList.add('show')});
  }
  // Some touch browsers expose read-only media volume.
  function unlockFade(){
    if(fadeBus)return;
    const level=song.volume;
    try{
      song.volume=.73;
      const fixed=Math.abs(song.volume-.73)>.01;
      song.volume=level;
      if(fixed && (window.AudioContext||window.webkitAudioContext)){
        const ac=new (window.AudioContext||window.webkitAudioContext)();
        const gain=ac.createGain();gain.connect(ac.destination);
        ac.createMediaElementSource(song).connect(gain);
        fadeBus={ac,gain};ac.resume().catch(()=>{});
      }
    }catch{}
  }
  function releaseFilm(){
    for(const key of reel.keys())discardVideo(key);
    advanceQueue(-1);
    for(const im of activeStrips.values())im.removeAttribute('src');
    activeStrips.clear();
    frames.clear();prepared.clear();lastIndex=-1;
    for(const canvas of [...layers,screen,wave,sky])canvas.width=canvas.height=1;
    holiday=null; greenery=null; reveal=null; growing=null;
    motes.length=frontStorm.length=nearSnow.length=0;
    screen.hidden=cabin.hidden=group.hidden=true;
    introRoot.hidden=true;
  }
  function finishFilm(){
    if(inWinter||switching||pressed===null)return;
    pauseReel();
    clearStall();inWinter=true;switching=true;skip.disabled=true;skip.classList.remove('show');
    introRoot.inert=true;
    // The opaque courtyard fades over the last film frame, without a dark gap.
    const soften=song.ended&&!reduced;
    yard.open(soften);
    const start=performance.now(),volume=song.volume;
    function quiet(now){
      const q=smooth((now-start)/(soften?1450:720));
      if(fadeBus)fadeBus.gain.gain.value=1-q;
      else try{song.volume=volume*(1-q)}catch{}
      if(q<1){requestAnimationFrame(quiet);return;}
      song.pause();try{song.volume=volume}catch{}
      if(fadeBus)fadeBus.gain.gain.value=1;
      introRoot.style.opacity='0';releaseFilm();skip.hidden=true;switching=false;
    }
    requestAnimationFrame(quiet);
  }
  skip.addEventListener('click',finishFilm);
  song.addEventListener('ended',finishFilm);
  async function replay(){
    if(switching||!inWinter)return;
    switching=true;
    try{
      if(fadeBus)fadeBus.ac.resume().catch(()=>{});
      song.currentTime=0;
      await song.play();
    }catch{switching=false;yard.note('Нажми «Смотреть снова», чтобы запустить музыку.');return;}
    yard.close();
    introRoot.hidden=false;introRoot.inert=false;
    inWinter=false;last=undefined;lastSongTime=-1;lastVerseTime=-1;
    openButton.hidden=story.hidden=false;layout();prepareTree();
    story.hidden=false;story.style.opacity=1;
    openButton.hidden=false;openButton.disabled=true;group.hidden=false;
    for(const g of gifts){
      g.gone=false;g.opacity=1;
      g.node.style.opacity=g.cover.style.opacity=1;
      g.node.style.maskImage=g.node.style.webkitMaskImage='';
    }
    sky.style.transform='';pressed=elapsed;seedStorm();
    mainFrame=requestAnimationFrame(frame);
    requestAnimationFrame(()=>{introRoot.style.opacity=1;enableSkip();switching=false});
  }

  function makeYard(){
    // Only the courtyard owns these objects. Gift contents live for one page load.
    const wishes=[["Счастье","Арин, пусть в новом году будет как можно больше моментов, когда ты улыбаешься просто потому, что тебе хорошо. И пусть таких моментов будет столько, что их невозможно сосчитать."],["Мечты","Пусть даже самые смелые твои мечты однажды станут воспоминаниями о том, что действительно произошло. Не бойся мечтать о большем."],["Спокойствие","Пусть всё, что заставляло тебя переживать, останется в уходящем году. Желаю тебе душевного спокойствия, тепла и людей, рядом с которыми можно быть собой."],["Приключения","Пусть новый год подарит тебе удивительные путешествия, неожиданные открытия и истории, которые даже спустя много лет ты будешь вспоминать с улыбкой."],["Вера в себя","Никогда не сомневайся в том, какая ты замечательная. Даже если что-то не получается, помни, что одна неудачная страница ещё не определяет всю историю."],["Особенное пожелание","Пусть в новом году у тебя будет больше мгновений, которые захочется остановить, больше встреч, после которых не хочется прощаться, и больше людей, которых хочется видеть рядом. И, возможно, мне тоже найдётся местечко среди них. ❤️"]], soundtrack='';
    const letters=[...wishes.map(([title,text])=>({title,text})),{invite:true}];
    for(let i=6;i;i--){const k=Math.floor(random()*(i+1));[letters[i],letters[k]]=[letters[k],letters[i]]}
    const root=document.createElement('section');
    root.id='winter-play';root.hidden=true;root.setAttribute('aria-label','Зимний двор');
    root.innerHTML=`<canvas aria-label="Зимний двор Арины"></canvas>
      <header><button class="utility" id="again">↻ Смотреть снова</button>
      <button id="home" hidden>К ёлке</button><button class="utility" id="reset-snow">Сбросить</button>
      <p class="hint" aria-live="polite"></p></header>
      <div class="notice" role="status" hidden></div>
      <dialog id="letter"><small></small><p></p><form method="dialog"><button>Закрыть</button></form></dialog>
      <dialog id="confirm-world"><p>Вернуть двор к первому снегу? Снеговики и рисунки исчезнут, а ёлка снова будет нарядной.</p>
      <form method="dialog"><button value="cancel" autofocus>Оставить</button><button value="reset">Восстановить</button></form></dialog>
      <style>
      #winter-play header{padding:calc(10px + env(safe-area-inset-top)) 0 0;background:none;pointer-events:none}
      #winter-play .utility{top:calc(8px + env(safe-area-inset-top));text-shadow:0 1px 5px #05203c}
      #winter-play #home{font:italic 16px Georgia;background:#0b203880;border:1px solid #d2e5ff48;padding:6px 12px}
      #winter-play button[hidden]{display:none}
      #winter-play .hint{margin:8px auto;width:88%;opacity:0;transition:opacity .45s;line-height:1.4;font:italic 16px Georgia;color:#edf6ff}
      #winter-play .notice{font:16px Georgia;bottom:14%;width:max-content;max-width:86%}
      #winter-play #letter{color:#4e3227;background:radial-gradient(ellipse at 30% 20%,#fffaf0,#f5e6c9 80%,#ddbf91);box-shadow:0 22px 70px #08142677,inset 0 0 0 7px #f9eed8,inset 0 0 0 8px #ad805c77;border-radius:4px;width:min(80vw,430px);padding:34px 26px;font:20px/1.5 Georgia}
      #winter-play #letter[open]{animation:unfold .65s ease-out}
      #winter-play #letter small{display:block;color:#875337;letter-spacing:.09em;margin-bottom:14px}
      #winter-play #letter p{white-space:pre-line}
      #winter-play #letter button{background:transparent;border:0;color:#794321;font:italic 16px Georgia}
      @keyframes unfold{from{opacity:0;transform:translateY(24vh) rotate(-4deg) scale(.35)}}
      @media(max-width:450px){#winter-play .utility{font-size:11px;padding:5px}#winter-play #home{font-size:13px;padding:5px 7px}}
      </style>`;
    document.body.append(root);
    const $=s=>root.querySelector(s),surface=$('canvas'),g=surface.getContext('2d'),home=$('#home'),letter=$('#letter'),dialog=$('#confirm-world');
    const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const colors=['#bf233e','#efb450','#559fcb','#f4ece0','#3f967d'],lights=['#ffce72','#eb6373','#93cfff','#fff1dc','#78edcb'];
    const kinds=['ball','bell','star','drop','foil'],parts=['eye','nose','button','arm','scarf','cap','hat'];
    const tree={x:-220,y:58,w:440,h:660},floor=x=>680+10*Math.sin(x/310)+6*Math.cos(x/124);
    const glass={x:950,y:315,w:370,h:260},tool='pen';
    const key='arina.courtyard.v1', seen=new Set(), hands=new Map(),cam={x:0,y:450,z:1};
    const extra=[[531,321,19,0],[365,517,23,1],[595,698,23,0],
      [321,760,21,2],[732,815,22,1],[474,915,26,2],[248,980,23,0],
      [621,1043,28,1],[829,1107,23,2],[248,1192,24,1],[581,1275,26,0],[361,1325,21,2]];
    const foilLines=[[351,396,658,305,28],[222,699,795,760,55],[158,1054,832,991,68],[156,1210,878,1277,48]];
    const lamps=(holiday??=makeDecorations()).lamps.map(b=>({...b,x:b.x*440/1024-220,y:58+b.y*660/1536}));
    const item=(x,y,r,color,kind)=>({x:x*440/1024-220,y:58+y*660/1536,r:r*440/1024,color,kind});
    function fresh(){
      return {v:1,balls:[],marks:[],mode:3,wire:true,bulbs:lamps.map(()=>0),toys:[
        ...ornaments.map(a=>item(...a,'ball')),
        ...extra.map(([x,y,r,k])=>item(x,y,r,k===2?2:1,['star','bell','drop'][k])),
        ...foilLines.map(([a,b,c,e,s])=>item((a+c)/2,(b+e)/2,(c-a)/2,1,'foil')).map((t,i)=>({...t,sag:foilLines[i][4]*440/1024,slope:(foilLines[i][3]-foilLines[i][1])*440/1024}))]};
    }
    let state=fresh(),loadError=false,serial=1,saveTimer,noticeTimer,hintTimer;
    const valid=(o,keys)=>o&&keys.every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<1e7);
    function decode(raw){
      const s=JSON.parse(raw);
      if(s?.v!==1||![s.balls,s.marks,s.toys,s.bulbs].every(Array.isArray)||s.bulbs.length!==lamps.length||
        !s.bulbs.every(i=>lights[i])||![0,1,2,3,4].includes(s.mode)||typeof s.wire!=='boolean'||
        !s.balls.every(b=>valid(b,['id','x','y','r','angle'])&&b.r>=7&&b.r<=85&&Array.isArray(b.parts)&&b.parts.every(p=>valid(p,['x','y'])&&parts.includes(p.kind)&&colors[p.color]))||
        !s.toys.every(t=>valid(t,['x','y','r'])&&t.r>0&&t.r<220&&kinds.includes(t.kind)&&colors[t.color]&&(t.kind!=='foil'||valid(t,['sag','slope'])))||
        !s.marks.every(m=>valid(m,['x','y','a','b','r'])&&Number.isFinite(m.time)))throw Error('save');
      const ids=new Set(s.balls.map(b=>b.id));
      if(ids.size!==s.balls.length||s.balls.some(b=>b.base&&!s.balls.some(a=>a.id===b.base&&a.r>b.r)))throw Error('stack');
      return s;
    }
    for(const suffix of ['','.prev'])try{const raw=localStorage.getItem(key+suffix);if(raw){state=decode(raw);break}}catch{loadError=true}
    for(const b of state.balls)serial=Math.max(serial,b.id+1);
    function note(text){const n=$('.notice');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,3100)}
    function hint(id,text,repeat=false){
      if(!repeat&&seen.has(id))return;
      seen.add(id);const el=$('.hint');el.textContent=text;el.style.opacity=1;
      clearTimeout(hintTimer);hintTimer=setTimeout(()=>el.style.opacity=0,4600);
    }
    function save(){
      clearTimeout(saveTimer);saveTimer=0;
      try{
        const raw=JSON.stringify(state,(k,v)=>k.startsWith('_')?undefined:v);
        decode(raw);localStorage.setItem(key,raw);localStorage.setItem(key+'.prev',raw);
      }catch{note('Браузер не смог сохранить двор. Изменения доступны до закрытия страницы.')}
    }
    function changed(){clearTimeout(saveTimer);saveTimer=setTimeout(save,300)}
    let active=false,w=0,h=0,dpr=1,base=1,clock=0,previous=0,raf,drag=null,pinch=null,travel=null,menu=null;
    let mask=null,ice=null,worn=null,cityView=null,flash=null,opening=null,returnView=null,appeared=0;
    let quality=lowPower?.55:1,tempo=0,paint=0;
    const touch=matchMedia('(pointer:coarse)').matches, scale=()=>base*cam.z;
    const screen=p=>({x:w/2+(p.x-cam.x)*scale(),y:h/2+(p.y-cam.y)*scale()});
    const world=p=>({x:cam.x+(p.x-w/2)/scale(),y:cam.y+(p.y-h/2)/scale()});
    function measure(){
      w=innerWidth;h=innerHeight;base=Math.min(w/790,h/910);
      dpr=Math.min(devicePixelRatio||1,lowPower?1.25:2,2600/Math.max(w,h));
      surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);
      menu=null;ice=worn=null;
    }
    function fly(to,seconds=.85){travel={from:{...cam},to,start:clock,seconds:reduced?.05:seconds};menu=null}
    function camera(){
      if(travel){const q=smooth((clock-travel.start)/travel.seconds);
        for(const k of ['x','y','z'])cam[k]=travel.from[k]+(travel.to[k]-travel.from[k])*q;
        if(q===1)travel=null}
      home.hidden=!!opening||Math.abs(cam.x)<22&&Math.abs(cam.z-1)<.05&&Math.abs(cam.y-450)<22;
    }
    home.onclick=()=>{if(!opening)fly({x:0,y:450,z:1})};
    function zoom(p,z,anchor=world(p)){
      travel=menu=null;cam.z=clamp(z,.68,5);
      cam.x=anchor.x-(p.x-w/2)/scale();cam.y=clamp(anchor.y-(p.y-h/2)/scale(),20,930);
    }
    surface.addEventListener('wheel',e=>{
      e.preventDefault();if(!drag&&!opening&&!pinch)zoom({x:e.clientX,y:e.clientY},cam.z*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-200,200)*.0017));
    },{passive:false});
    const snow=[],dust=[],tracks=[],flying=[],falling=[],piles=[];
    const yardCount=()=>density*Math.min(440,Math.max(85,Math.round(w*h/3500)));
    let boughs;
    function winterCorners(){
      if(!boughs){
        boughs=[0,1].map(side=>{
          const c=tile(900,620),p=c.getContext('2d');
          p.scale(2,2);p.lineCap='round';
          let seed=310+side*971;
          const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
          function line(x,y,u,v,color,width){
            p.strokeStyle=color;p.lineWidth=width;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
          }
          function branch(x,y,a,len,depth){
            let u=x,v=y;
            const n=Math.round(len/(depth?12:2.1)),bend=(rnd()-.32)*.52;
            for(let j=0;j<n;j++){
              const q=j/n,b=a+bend*q;
              x=u;y=v;u+=Math.cos(b)*len/n;v+=Math.sin(b)*len/n;
              line(x,y,u,v,depth?'#4d3c31':'#405447',(depth?5:1.8)*(1-q)+.6);
              if(depth&&j%2===0)branch(x,y,b+(j%4?1:-1)*(.36+.55*rnd()),(1-q*.7)*(52+65*rnd()),0);
              if(!depth)for(let k=0;k<6;k++){
                const d=b+(k%2?1:-1)*(.2+rnd()*1.04)*(1-q*.44),r=(13+rnd()*18)*(1-q*.46);
                const X=x+Math.cos(d)*r,Y=y+Math.sin(d)*r;
                line(x,y,X,Y,['#102f2d','#204738','#33604c','#245545','#42705c','#557b65'][k],.65+rnd()*.77);
                if(k%2===0&&rnd()<.26)line(x,y-1,X,Y-1,'#cde3ed88',.8+rnd()*1.3)
              }
            }
          }
          branch(-27,5,1.24,side?208:238,1);
          branch(0,-20,.59,side?191:212,1);
          branch(-24,-10,.07,side?385:345,1);
          for(let j=0;j<3;j++){
            const x=[62,147,228][j]+rnd()*18,y=[107,56,23][j]+rnd()*19;
            for(let z=0;z<5;z++){
              const a=z*2.4,X=x+Math.cos(a)*Math.sqrt(z)*6,Y=y+Math.sin(a)*Math.sqrt(z)*6;
              const red=p.createRadialGradient(X-2,Y-3,0,X,Y,6);
              red.addColorStop(0,'#ffc9a6');red.addColorStop(.26,'#bc4839');red.addColorStop(1,'#571725');
              p.fillStyle=red;p.beginPath();p.arc(X,Y,5+rnd(),0,tau);p.fill()
            }
          }
          return c
        })
      }
      const size=Math.min(505,w*.36,h*.49);
      for(let i=0;i<2;i++){
        g.save();g.translate(i?w:0,0);g.scale(i?-1:1,1);
        g.drawImage(boughs[i],0,0,size,size*620/900);g.restore()
      }
    }
    function flurry(dt){
      const n=yardCount();
      while(snow.length<n)snow.push({x:random()*w,y:random()*h,r:.55+random()*1.6,p:random()*tau});
      for(let i=0;i<n;i++){
        const f=snow[i];
        air.fall(f,1,dt,29+f.r*13);
        if(f.y>h+4){f.y=-4;f.x=random()*w;f.airX=f.airY=undefined}
        if(f.x>w+3)f.x=-3;if(f.x< -3)f.x=w+3;
      }
    }
    function curtain(front){
      g.fillStyle='#fff';const n=Math.min(snow.length,yardCount());
      for(let i=0;i<n;i++){const f=snow[i];if((f.r>1.66)!==front)continue;g.globalAlpha=.22+.24*f.r;g.beginPath();g.arc(f.x,f.y,f.r,0,tau);g.fill()}
      g.globalAlpha=1;
    }
        function spot(x,y,rx,ry,shade){
      g.save();g.translate(x,y);g.scale(rx,ry);
      const l=g.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,shade);l.addColorStop(1,'transparent');
      g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore();
    }
    function stroke(x,y,a,b,c,r){
      g.beginPath();g.lineCap='round';g.strokeStyle=c;g.lineWidth=r;g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    }
    function background(){
      const l=cam.x-w/scale()/2,r=2*cam.x-l,bt=cam.y+h/scale()/2;
      const sky=g.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#061327');sky.addColorStop(.68,'#17385a');sky.addColorStop(1,'#7091b0');g.fillStyle=sky;g.fillRect(0,0,w,h);
      g.save();g.translate(w/2,h/2);g.scale(scale(),scale());g.translate(-cam.x,-cam.y);
      spot(cam.x*.8,545,1060,660,'#5986ac44');
      for(let k=0;k<3;k++){
        const pos=x=>k===2?floor(x):585+k*62+24*Math.sin(x/246+k)+17*Math.cos(x/167-k);
        if(!k){
          for(let i=Math.floor(l/40)-1;i<r/40+1;i++){
            const x=i*40+18*Math.sin(i*63),y=pos(x)+10,t=45+80*(.5+.5*Math.cos(i*17));
            g.fillStyle=i%2?'#234364':'#254869';g.beginPath();
            for(let j=0;j<15;j++){
              const b=t*(.035+j*.013),yy=y-t+j*t*.064;
              for(const side of [-1,1]){
                const tip=x+b*side*(1+.25*Math.cos(i*7+j*2+side));
                g.moveTo(x,yy);g.quadraticCurveTo((x+tip)*.5,yy+t*.125,tip,yy+t*.128);
                g.lineTo((x+tip)*.5,yy+t*.134);g.lineTo(tip,yy+t*.156);g.lineTo(x,yy+t*.132)
              }
            }g.fill()
          }
        }
        const y0=545+55*k,m=g.createLinearGradient(0,y0,0,y0+175+k*18);
        m.addColorStop(0,['#b1c6dc','#d3e3f2','#f0f7ff'][k]);m.addColorStop(1,['#496786','#6080a6','#95b2ce'][k]);
        g.fillStyle=m;g.beginPath();g.moveTo(l,bt+500);
        for(let x=Math.floor(l/16)*16;x<=r+16;x+=16)g.lineTo(x,pos(x));
        g.lineTo(r+16,bt+500);g.fill();
      }
      for(let i=Math.floor(l/175)-1;i<r/175+1;i++){
        const x=i*175+31*Math.cos(i);
        spot(x,floor(x)+37+Math.sin(i*9)*30,134,9,'#ffffff4f');
      }
      g.restore();
    }
    function season(){}
        function freeze(){
      const scale=Math.min(dpr,1350/glass.w,1100/glass.h);
      ice=tile(Math.ceil(glass.w*scale),Math.ceil(glass.h*scale));
      worn=tile(ice.width,ice.height);
      const c=ice.getContext('2d'),iw=ice.width,ih=ice.height;
      let seed=329;
      const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
      c.fillStyle='#bcdaefed';c.fillRect(0,0,iw,ih);
      function frond(x,y,a,len,depth){
        const bend=(rnd()-.5)*.65;
        c.lineCap='round';c.lineWidth=.45+depth*.36;
        c.strokeStyle=depth?'#f5fcffad':'#f9ffff85';
        c.beginPath();c.moveTo(x,y);
        for(let i=0;i<7;i++){
          a+=bend/7;x+=Math.cos(a)*len/7;y+=Math.sin(a)*len/7;c.lineTo(x,y);
        }
        c.stroke();
        if(!depth)return;
        for(let i=0;i<7;i++){
          x-=Math.cos(a)*len/7;y-=Math.sin(a)*len/7;a-=bend/7;
          for(const side of [-1,1])frond(x,y,a+side*(.57+rnd()*.28),len*(.12+i*.046),depth-1);
        }
      }
      const size=Math.min(iw,ih);
      for(let i=0;i<64;i++){
        const x=rnd()*iw,y=rnd()*ih;
        const a=rnd()*tau;
        for(let k=0;k<6;k++)frond(x,y,a+k*tau/6,size*(.024+.061*rnd()),1);
      }
      for(let i=0;i<42;i++){
        const side=i%4;
        frond(side===0?0:side===1?iw:rnd()*iw,side===2?0:side===3?ih:rnd()*ih,
          [0,Math.PI,Math.PI/2,-Math.PI/2][side]+rnd()-.5,size*(.1+.24*rnd()),2);
      }
      for(let i=0;i<iw*ih*.038;i++){
        c.fillStyle=i%2?'#ffffff74':'#709ab634';c.fillRect(rnd()*iw,rnd()*ih,1,1);
      }
      iceTick=-1;
    }
    let iceTick=-1;
    function wipe(p){
      const m={x:p.x/glass.w-glass.x/glass.w,y:(p.y-glass.y)/glass.h,r:tool==='brush'?.071:.025,time:Date.now()};
      const old=drag.last||m;
      m.a=old.x;m.b=old.y;
      if(drag.last&&Math.hypot((m.x-m.a)*glass.w,(m.y-m.b)*glass.h)<2)return;
      drag.last=m;state.marks.push(m);
      if(state.marks.length>1350)state.marks.splice(0,state.marks.length-1350);
      iceTick=-1;changed();
    }
    function pane(){
      if(!ice)freeze();
      const {x,y,w:gw,h:gh}=glass;
      const t=Date.now();
      if(iceTick<0||t-iceTick>95){
        const c=worn.getContext('2d'),iw=ice.width,ih=ice.height;
        c.globalCompositeOperation='copy';c.drawImage(ice,0,0);
        c.globalCompositeOperation='destination-out';c.lineCap='round';
        while(state.marks.length&&t-state.marks[0].time>39000)state.marks.shift();
        for(const m of state.marks){
          const age=t-m.time;
          const amt=1-smooth((age-11500)/27500);
          c.strokeStyle='rgba(0,0,0,'+amt+')';
          c.lineWidth=Math.max(1,2*m.r*Math.min(iw,ih)*(.18+.82*amt));
          c.beginPath();c.moveTo(m.a*iw,m.b*ih);c.lineTo(m.x*iw+.001,m.y*ih);c.stroke();
        }
        iceTick=t;
      }
      const wood=g.createLinearGradient(x,y,x+gw,y+gh);
      for(const [a,b] of [[0,'#392014'],[.2,'#aa6d3c'],[.6,'#60371f'],[1,'#bc895b']])wood.addColorStop(a,b);
      g.fillStyle=wood;g.fillRect(x-13,y-13,gw+26,gh+26);
      g.strokeStyle='#d8a36b';g.lineWidth=1.3;g.strokeRect(x-7,y-7,gw+14,gh+14);
      g.save();g.beginPath();g.rect(x,y,gw,gh);g.clip();
      if(cityView?.naturalWidth){
        const ratio=Math.max(gw/cityView.naturalWidth,gh/cityView.naturalHeight);
        const sw=cityView.naturalWidth*ratio,sh=cityView.naturalHeight*ratio;
        g.drawImage(cityView,x+(gw-sw)/2,y+(gh-sh)/2,sw,sh);
      }
      season();
      g.drawImage(worn,x,y,gw,gh);
      g.strokeStyle='#1d15118c';g.lineWidth=9;g.strokeRect(x,y,gw,gh);g.restore();
      g.fillStyle='#99613b';g.fillRect(x-24,y+gh+8,gw+48,9);
      g.fillStyle='#edc08d';g.fillRect(x-24,y+gh+8,gw+48,2);
    }
    function cabin(){
      if(!cityView){cityView=new Image();cityView.src=media[1]}
      const {x,y,w:a,h:b}=glass;
      for(let i=0;i<13;i++){
        const top=y-58+i*34;
        const q=g.createLinearGradient(0,top,0,top+34);
        q.addColorStop(0,'#36261e');q.addColorStop(.32,'#74503c');q.addColorStop(1,'#392519');
        g.fillStyle=q;g.fillRect(x-70,top,a+140,34)
      }
      pane();
      g.fillStyle='#5d3a2c';g.beginPath();g.moveTo(x-100,y-44);g.lineTo(x+a/2,y-174);g.lineTo(x+a+100,y-44);g.fill();
      for(const side of [-1,1]){
        stroke(x+a/2,y-174,x+a/2+side*295,y-43,'#382b27',24);
        stroke(x+a/2,y-187,x+a/2+side*295,y-56,'#e2eefc',21)
      }
      oval(g,x+a/2,692,312,36,'#d6e7f6')
    }
    function onBranch(x,y){
      const u=(x+220)/440,v=(y-58)/660;
      if(u<=0||u>=1||v<0||v>.94)return false;
      if(!mask&&spruce.naturalWidth){const c=tile(256,384).getContext('2d');c.drawImage(spruce,0,0,256,384);mask=c.getImageData(0,0,256,384).data}
      return mask?mask[(Math.floor(v*384)*256+Math.floor(u*256))*4+3]>100:Math.abs(u-.5)<v*.46;
    }
    function nearest(p){
      for(let r=0;r<=28;r+=3)for(let i=0;i<14;i++){
        const x=p.x+r*Math.cos(tau*i/14),y=p.y+r*Math.sin(tau*i/14);
        if(onBranch(x,y))return {x,y};
      }
    }
    const sway=y=>reduced?0:(1.3*Math.sin(clock*1.12+y*.023)+.5*Math.sin(clock*1.7+y*.038))*(1-y/850);
    const glows=lights.map(c=>{
      const a=tile(64,64),b=a.getContext('2d'),l=b.createRadialGradient(32,32,0,32,32,32);
      l.addColorStop(0,'#fffbe6');l.addColorStop(.12,c);l.addColorStop(.4,c+'60');l.addColorStop(1,c+'00');b.fillStyle=l;b.fillRect(0,0,64,64);return a
    });
    const foilCache=new Map();
    function foil(t){
      const id=[t.r,t.sag,t.slope,t.color].join('/');
      if(!foilCache.has(id)){
        const a=tile(Math.ceil((t.r+12)*4),210),c=a.getContext('2d');c.scale(2,2);c.translate(t.r+12,45);
        for(let i=0;i<t.r*6;i++){
          const u=i/(t.r*6),x=(u*2-1)*t.r,y=(u-.5)*t.slope+t.sag*Math.sin(Math.PI*u);
          c.strokeStyle=['#fff5cb','#986632',lights[t.color],'#cacdd4'][i%4];c.lineWidth=.85;
          c.beginPath();c.moveTo(x,y);c.lineTo(x+5*Math.sin(27*i),y+6*Math.cos(32*i));c.stroke()
        }
        if(foilCache.size>40)foilCache.clear();foilCache.set(id,a)
      }
      const a=foilCache.get(id);g.drawImage(a,-t.r-12,-45,a.width/2,105)
    }
    function jewel(t,held=false){
      const {r,kind}=t,age=clock-(t._at??-20);
      const landing=held||reduced?0:1-smooth(age/.24);
      g.save();g.translate(t.x+(held?0:sway(t.y))+(t._dx||0)*landing,t.y+(t._dy||0)*landing);
      if(kind==='foil'){foil(t);g.restore();return}
      g.translate(0,-1.7*r);g.rotate(reduced?0:held?.15*Math.sin(clock*7):.028*Math.sin(clock*1.2+t.y)+.38*Math.sin(age*9)*Math.exp(-age*2.5));
      stroke(0,0,0,r,'#c9ac75',.7);g.translate(0,r*1.7);g.scale(r,r);
      const q=g.createRadialGradient(-.4,-.49,.02,0,0,1.12);
      q.addColorStop(0,'#fffceb');q.addColorStop(.29,lights[t.color]);q.addColorStop(.67,colors[t.color]);q.addColorStop(1,'#1c1321');
      g.shadowColor='#0613298f';g.shadowBlur=3;g.shadowOffsetY=2;g.fillStyle=q;
      if(kind==='ball')oval(g,0,0,1,1,q);
      if(kind==='star'){g.beginPath();for(let i=0;i<10;i++){const a=tau*i/10-Math.PI/2,b=i%2?.48:1.2;g.lineTo(Math.cos(a)*b,Math.sin(a)*b)}g.fill()}
      if(kind==='drop'||kind==='bell'){
        g.fill(new Path2D(kind==='bell'?'M-.96 .61 C-.52 .08 -.93 -1 0 -.98 C.93 -1 .52 .08 .96 .61Z':'M0 -1.1 C-1.53 .2 -.47 .85 0 1.36 C.47 .85 1.53 .2 0 -1.1'));
        if(kind==='bell'){oval(g,0,.65,.23,.23,'#eeb959');stroke(-.8,.45,.8,.45,'#ffe996',.11)}
      }
      g.shadowColor='transparent';oval(g,-.32,-.43,.16,.08,'#ffffffd9',-.55);
      if(kind==='ball'&&r>11)for(let i=-4;i<=4;i++)oval(g,i*.2,.29-.012*i*i,.04,.045,'#ffe2a5');
      g.fillStyle='#e2ba6b';g.fillRect(-.17,-1.16,.34,.24);g.restore()
    }
    const modes=['Постоянный свет','Пульсация','Бегущие огоньки','Мерцание','Выключено'];
    function fir(){
      spot(0,705,251,21,'#183450aa');
      if(spruce.naturalWidth){
        const rows=reduced?1:100;
        for(let i=0;i<rows;i++){
          const y=58+660*i/rows;
          g.drawImage(spruce,0,spruce.naturalHeight*i/rows,spruce.naturalWidth,spruce.naturalHeight/rows,-220+sway(y),y,440,660/rows+.37)
        }
      }
      if(state.wire){
        let prev;
        lamps.forEach((b,i)=>{
          const x=b.x+sway(b.y),y=b.y;
          if(prev&&x>prev.x)stroke(prev.x,prev.y,x,y,'#b99555',.83);
          prev={x,y};
          const k=state.bulbs[i],power=state.mode===4?0:reduced?.8:[.83,.68+.31*Math.sin(clock*1.8),.17+.82*(.5+.5*Math.cos(i*.46-clock*3))**3,.72+.22*Math.sin(clock*b.hz+b.phase)][state.mode];
          if(power){const r=6+power*12;g.globalAlpha=power;g.drawImage(glows[k],x-r,y-r,2*r,2*r);g.globalAlpha=1}
          oval(g,x,y,2.05,2.05,power?lights[k]:'#686153');if(power)oval(g,x,y,1.45*power,1.45*power,'#fffae7');
        })
      }
      for(const t of state.toys)if(!drag?.moved||t!==drag.original)jewel(t)
    }
    const grain=tile(220,220);
    {const c=grain.getContext('2d');for(let i=0;i<9000;i++)oval(c,random()*220,random()*220,.2+random()*1.45,.4+random(),i%3?'#ffffff66':'#476b9b24')}
    function snowball(b){
      const {x,y,r}=b;
      g.save();g.translate(x,y);g.rotate(b.angle);g.beginPath();
      for(let i=0;i<48;i++){const a=i*tau/48,q=r*(1+.019*Math.cos(a*5)+.011*Math.sin(9*a+x*.008));g.lineTo(q*Math.cos(a),q*Math.sin(a))}
      g.closePath();g.clip();g.rotate(-b.angle);
      const l=g.createRadialGradient(-r*.31,-r*.53,0,0,-r*.13,r*1.2);
      l.addColorStop(0,'#fffdf6');l.addColorStop(.47,'#e6f0fa');l.addColorStop(.8,'#b0c8de');l.addColorStop(1,'#7294b7');g.fillStyle=l;g.fillRect(-r*1.1,-r*1.1,r*2.2,r*2.2);
      g.rotate(b.angle);g.drawImage(grain,-r,-r,r*2,r*2);g.restore()
    }
    function partPos(p){const b=p._b;return {x:b.x+p.x*b.r,y:b.y+p.y*b.r,r:b.r}}
        function coal(x,y,r){
      const q=g.createRadialGradient(x-r*.28,y-r*.5,0,x,y,r);
      q.addColorStop(0,'#71655f');q.addColorStop(.45,'#2a2b31');q.addColorStop(1,'#101720');
      oval(g,x,y,r,r*.94,q);
    }
    function paintPart(p){
      const {x,y,r}=partPos(p);
      g.save();g.translate(x,y);g.scale(r,r);
      const pigment=colors[p.color];
      if(p.kind==='arm'){
        if(p.x<0)g.scale(-1,1);
        path(g,'M-.32 .08 Q.28 -.06 .55 -.43 L.92 -.66 M.48 -.33 L.56 -.78 M.66 -.51 L.98 -.44','#422c27',.076);
        path(g,'M-.32 .06 Q.28 -.09 .55 -.46 L.92 -.68','#986848',.024);
      }else if(p.kind==='eye'||p.kind==='button')coal(0,0,p.kind==='eye'?.097:.12);
      else if(p.kind==='nose'){
        const q=g.createLinearGradient(0,-.13,0,.17);
        q.addColorStop(0,'#ffcf71');q.addColorStop(.5,'#e57b2f');q.addColorStop(1,'#a43e1a');
        g.fillStyle=q;g.fill(new Path2D('M-.04 -.13 Q-.23 -.04 -.06 .15 L.76 .07 Q.55 -.05 -.04 -.13'));
        for(let i=0;i<3;i++)stroke(.08+i*.14,-.02,.11+i*.14,.044,'#bc4d22',.022);
      }else if(p.kind==='scarf'){
        path(g,'M.48 0 Q.51 .52 .78 1.06',pigment,.32);
        for(let i=0;i<5;i++)stroke(.63+i*.06,1.05,.68+i*.06,1.29,pigment,.035);
        path(g,'M-.84 -.02 Q0 .31 .84 -.03','#15294366',.39);
        path(g,'M-.84 -.09 Q0 .21 .84 -.09',pigment,.34);
        for(let i=-7;i<=7;i++)stroke(i*.11,-.07-i*i*.002,i*.11,.19-i*i*.002,'#fff6e531',.025);
      }else{
        g.rotate(-.09);
        if(p.kind==='cap'){
          g.fillStyle=pigment;g.fill(new Path2D('M-.96 .05 C-.85 -1.18 .26 -1.07 .48 -.96 Q.88 -.74 .96 .08 Z'));
          oval(g,.36,-1,.23,.23,'#fdf8eb');
          path(g,'M-.91 -.05 Q0 .09 .91 -.05','#eee9dc',.24);
        }else{
          g.fillStyle='#152334';g.fillRect(-.73,-1.02,1.46,1.04);
          g.fillStyle=pigment;g.fillRect(-.73,-.31,1.46,.23);
          oval(g,0,0,1.13,.15,'#0a1524');oval(g,0,-1,.73,.12,'#384858');
        }
      }
      g.restore();
    }
    function powder(p,n=18,v=1){
      for(let i=0;i<n*quality;i++)dust.push({x:p.x,y:p.y,u:(random()-.5)*130*v,v:-(30+random()*85)*v,r:1+random()*2.6,life:.65+random()*.57,land:Math.max(floor(p.x),p.y+5)});
      if(dust.length>550)dust.splice(0,dust.length-550)
    }
    const by=id=>state.balls.find(b=>b.id===id), child=b=>state.balls.find(a=>a.base===b.id);
    function collapse(b){
      while(b.base)b=by(b.base);
      let i=0;
      const x=b.x,y=b.y+b.r*.88,r=b.r;
      while(b){
        const c=child(b);
        falling.push({...b,u:(i%2?1:-1)*(24+i*35),v:0,land:y,delay:i*.07});
        state.balls.splice(state.balls.indexOf(b),1);b=c;i++
      }
      piles.push({x,y,r,at:clock+.26});changed()
    }
    function impact(p){
      powder(p,22);piles.push({x:p.x,y:Math.max(floor(p.x),p.land),r:p.r*.72,at:clock+Math.max(0,p.land-p.y)/640})
    }
    function simulate(dt){
      for(const b of [...flying,...falling]){
        if(b.delay>0){b.delay-=dt;continue}
        const thrown=flying.includes(b),steps=Math.ceil(dt*180);
        for(let i=0;i<steps;i++){
          const e=dt/steps;b.v+=860*e;b.x+=b.u*e;b.y+=b.v*e;b.angle+=e*b.u/b.r;
          const target=thrown&&state.balls.find(a=>dist(a,b)<a.r+b.r);
          const hit=thrown&&(onBranch(b.x,b.y)||giftAt(b)||inside(b,glass)||containers.some(c=>dist(b,c)<43));
          if(target||hit||b.y+b.r>=b.land&&b.v>0){
            if(target){
              target.damage=(target.damage||0)+Math.hypot(b.u,b.v)/720;
              if(target.damage>=1)collapse(target);else changed()
            }
            if(thrown){impact(b);flying.splice(flying.indexOf(b),1)}
            else{powder(b,28);falling.splice(falling.indexOf(b),1)}
            break
          }
        }
      }
      for(let i=dust.length-1;i>=0;i--){
        const f=dust[i],at=screen(f);
        air.carry(f,at.x,at.y,f.r,scale());
        f.life-=dt;f.v+=265*dt;f.u*=Math.exp(-2.4*dt);f.x+=f.u*dt;f.y+=f.v*dt;
        if(f.life<=0||f.y>f.land)dust.splice(i,1)
      }
      while(piles.length&&clock-piles[0].at>13)piles.shift();
      while(tracks.length&&clock-tracks[0].at>18)tracks.shift()
    }
    function print(p,r,angle){
      tracks.push({x:p.x,y:p.y,r,angle,at:clock});if(tracks.length>330)tracks.shift()
    }
    function terrain(){
      for(const t of tracks){
        g.globalAlpha=.55*(1-smooth((clock-t.at)/18));g.save();g.translate(t.x,t.y);g.rotate(t.angle);
        g.scale(t.r,t.r*.45);
        const printShade=g.createRadialGradient(0,-.15,0,0,0,1);
        printShade.addColorStop(0,'#94c9ed');printShade.addColorStop(.65,'#99cfeeaa');printShade.addColorStop(1,'#bbe1ff00');
        g.fillStyle=printShade;g.fillRect(-1,-1,2,2);
        g.strokeStyle='#f6fbff99';g.lineWidth=.08;g.beginPath();g.arc(0,0,.83,.48,Math.PI-.48);g.stroke();g.restore()
      }g.globalAlpha=1;
      for(const b of piles){
        const t=clock-b.at;if(t<0)continue;
        const q=smooth(t/12);g.globalAlpha=1-q;
        oval(g,b.x,b.y,b.r*(1+q*2),b.r*.37*(1-q)*smooth(t/.42),'#e1eef9');g.globalAlpha=1
      }
      for(const b of state.balls)if(!b.base&&visible(b.x,110))spot(b.x,b.y+b.r*.88,b.r*1.55,b.r*.29,'#25457299')
    }
    function people(){
      for(const b of [...state.balls,...falling,...flying]){
        if(!visible(b.x,210)||drag?.tmp&&drag.group.includes(b))continue;
        g.save();
        if(b._start){const q=1-smooth((clock-b._start)/.26);g.translate(b._dx*q,b._dy*q)}
        snowball(b);for(const p of b.parts||[])if(!drag?.moved||drag.part!==p)paintPart({...p,_b:b});g.restore()
      }
      for(const f of dust){g.globalAlpha=Math.min(1,f.life*2);oval(g,f.x,f.y,f.r,f.r,'#f5fbff')}g.globalAlpha=1
    }
    const inside=(p,b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
    const visible=(x,pad=300)=>Math.abs(cam.x-x)<w/(2*scale())+pad;
    const parcels=[[-209,739,77],[-126,754,82],[-42,755,74],[26,764,60],[101,744,78],[195,746,91],[143,786,73]].map(([cx,y,a],i)=>{
      const im=new Image(),h=lids[i][0]*a/140;
      const b={i,im,x:cx-a/2,y:y-h,w:a,h,open:false,bits:[]};
      im.onload=()=>{
        const c=tile(70,Math.ceil(h/a*70)).getContext('2d');
        c.drawImage(im,0,0,70,c.canvas.height);b.pixels=c.getImageData(0,0,70,c.canvas.height).data;
        for(let n=0;n<440;n++){
          const x=random()*70|0,y=random()*c.canvas.height|0;
          if(b.pixels[(y*70+x)*4+3]>120)b.bits.push({x:x*2,y:y*2,a:random()*tau,d:random()})
        }
      };
      parcelLoaders.push(()=>{im.src=getComputedStyle(gifts[i].node).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'');});
      return b
    });
    function cut(b){
      const [height,x,y,c,v,z,t]=lids[b.i],gap=height*.097;
      return [[x+4,y+gap],[c,v+gap],[z-4,t+gap],[x+z-c,y+t-v+gap]]
    }
    function giftAt(p){
      return parcels.findLast(b=>{
        if(!inside(p,b))return false;
        const x=(p.x-b.x)/b.w*140,y=(p.y-b.y)/b.w*140;
        if(b.open&&y<cut(b)[3][1])return false;
        return !b.pixels||b.pixels[(Math.floor(y/2)*70+Math.floor(x/2))*4+3]>45
      })
    }
    function parcel(b){
      if(!b.im.naturalWidth)return;
      const t=opening===b?clock-b.start:0;
      const lift=b.open?1:smooth((t-.64-meeting.delay)/.49),gone=b.open?1:smooth((t-1.02-meeting.delay)/.74);
      const age=reduced||b.open||opening?1:smooth((clock-appeared-.06*b.i)/1.45);
      g.save();g.translate(b.x,b.y);g.scale(b.w/140,b.w/140);
      const [H]=lids[b.i], [a,c,d,e]=cut(b);
      g.globalAlpha=age;spot(70,H-5,83,12,'#214365ac');
      const loose=opening===b&&!b.open?smooth((t-.64)/meeting.delay):0;
      const art=()=>{
        if(!loose){g.drawImage(b.im,0,0,140,H);return}
        const knot=[24,26,23,48,25,19,17][b.i],top=knot+7;
        g.drawImage(b.im,0,top/H*b.im.naturalHeight,b.im.naturalWidth,(1-top/H)*b.im.naturalHeight,0,top,140,H-top);
        for(const side of [-1,1]){
          g.save();g.translate(70+side*loose*33,knot-loose*10);
          g.rotate(side*loose*.54);g.scale(1,1-.9*loose);
          g.globalAlpha*=1-smooth((loose-.7)/.3);
          g.drawImage(b.im,side<0?0:b.im.naturalWidth/2,0,b.im.naturalWidth/2,top/H*b.im.naturalHeight,side<0?-70:0,-knot,70,top);
          g.restore()
        }
        if(loose<1){
          g.save();g.globalAlpha*=Math.sin(Math.PI*loose);g.lineCap='round';
          for(const dir of [-1,1]){
            g.beginPath();g.moveTo(70,top);g.bezierCurveTo(70+dir*20,knot-28,70+dir*43,knot+24,70+dir*(32+loose*61),knot-loose*32);
            g.strokeStyle=['#212f51','#821c31','#ae8254','#c8a479','#c28d43','#b89065','#eed5c5'][b.i];g.lineWidth=6;g.stroke();
            g.lineWidth=1.2;g.strokeStyle='#fff3d589';g.stroke()
          }
          g.restore()
        }
      };
      function line(){g.moveTo(0,a[1]);g.lineTo(...a);g.lineTo(...c);g.lineTo(...d);g.lineTo(140,d[1])}
      if(!lift)art();
      else{
        g.save();g.beginPath();line();g.lineTo(140,H);g.lineTo(0,H);g.clip();art();g.restore();
        g.beginPath();g.moveTo(...a);for(const v of [c,d,e])g.lineTo(...v);g.closePath();
        const q=g.createLinearGradient(0,e[1],0,c[1]);q.addColorStop(0,'#20131a');q.addColorStop(.65,'#674032');q.addColorStop(1,'#ba8960');
        g.fillStyle=q;g.fill();g.save();g.clip();
        const rim=new Path2D();rim.moveTo(...a);rim.lineTo(...c);rim.lineTo(...d);rim.lineTo(...e);rim.closePath();
        g.fillStyle='#ffcf8e31';g.beginPath();g.moveTo(...e);g.lineTo(e[0],c[1]+3);g.lineTo(139,c[1]);g.lineTo(...d);g.fill();
        g.strokeStyle='#e8c28955';g.lineWidth=1;g.beginPath();g.moveTo(...e);g.lineTo(e[0],e[1]+26);g.stroke();
        for(let i=0;i<14;i++){
          const x=17+8*i,y=c[1]-9-10*Math.sin(i*7+b.i)**2;
          g.fillStyle=['#ae7d51','#f8d799','#eac79a','#fff2d3'][i%4];g.beginPath();
          g.moveTo(x-17,c[1]+2);g.lineTo(x,y);g.lineTo(x+4,y+6);g.lineTo(x+15,c[1]);g.fill()
        }
        g.restore();g.strokeStyle='#f2d6a9';g.lineWidth=2;g.stroke(rim);
        if(gone<1){
          g.save();g.translate(0,-lift*35);g.beginPath();line();g.lineTo(140,-1);g.lineTo(0,-1);g.clip();
          g.globalAlpha=1-gone;art();g.restore()
        }
      }
      if(age<1||gone>0&&gone<1){
        for(const v of b.bits){
          if(age===1&&v.y>c[1]-Math.abs(v.x-c[0])*.32)continue;
          const f=age<1?1-age:gone,r=(40+v.d*94)*f;
          g.globalAlpha=Math.sin(Math.PI*f)*.9;
          oval(g,v.x+Math.cos(v.a)*r,v.y+Math.sin(v.a)*r*.61-r*.7-35*lift,1+v.d,1+v.d,'#f5fbff')
        }
      }
      g.restore()
    }

    // The seventh parcel uses the same camera, artwork, ink and air as the courtyard.
    const meeting=(()=>{
      const cfg={
        endpoint:'https://formsubmit.co/ajax/9e37a4aa4b15fb5984699bd017eaae97',
        unwrap:.85, rise:1.24, flap:.58, unfold:.88, hold:.55, erosion:2.15,
        density:1, speed:1, grain:6, ink:52,
        // perimeter source, two controls, destination, spread, travel time, relative density
        streams:[
          [.05,.03,-.04,-.34,-.46,-.27,-.64,-.85,17,2.3,1],
          [.53,0,.91,-.08,.82,-.67,.95,-1.14,11,2.15,.85],
          [.9,.04,1.07,-.52,1.71,-.21,1.96,-.65,22,2.7,1],
          [1,.42,1.17,-.14,1.61,.19,2.15,-.28,10,2.4,.7],
          [1,.82,1.3,1.44,1.72,.76,2.19,1.52,19,2.9,1],
          [.71,1,.99,1.52,1.49,1.2,1.94,1.39,14,2.5,.8],
          [.15,1,.4,1.63,1.19,.99,1.77,1.35,10,3.45,.65],
          [0,.74,-.27,.72,-.29,1.26,-.71,1.4,20,2.05,1],
          [0,.39,-.31,.26,-.44,.64,-.92,.32,13,2.55,.65]
        ]
      };
      const mail={
        subject:'Арина приняла приглашение ❤️',
        body(d){return ['Место — '+d.place,'Дата — '+d.date,'Время — '+d.time,'Часовой пояс — '+d.timeZone].join('\r\n')},
        compose(d){return 'mailto:vorotninegor@gmail.com?subject='+encodeURIComponent(this.subject)+'&body='+encodeURIComponent(this.body(d))},
        async send(data,id){
          if(location.protocol==='file:')throw Error('local');
          const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),100000);
          try{
            const response=await fetch(cfg.endpoint,{method:'POST',redirect:'error',signal:controller.signal,
              headers:{'Content-Type':'application/json',Accept:'application/json'},
              body:JSON.stringify({_subject:this.subject,message:this.body(data),request:id})});
            const r=await response.json();
            if(!response.ok||String(r.success)!=='true'||/activat|confirm|captcha/i.test(r.message||''))throw Error('unconfirmed')
          }finally{clearTimeout(timeout)}
        }
      };
      const months='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
      const days=m=>new Date(2027,m+1,0).getDate(),mod=(x,n)=>(x%n+n)%n;
      const now=new Date(),initial=new Date(clamp(+now,+new Date(2027,0,1),+new Date(2027,11,31)));
      let day=initial.getDate(),month=initial.getMonth(),hour=now.getHours(),minute=now.getMinutes();
      let place='',picked=false,sent=false,busy=false,locked=false,phase='',start=0,request='',signature='';
      const draftKey='arina.invitation.v1',zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
      try{
        const a=JSON.parse(sessionStorage.getItem(draftKey));
        if(a&&typeof a.place==='string'&&[a.day,a.month,a.hour,a.minute].every(Number.isInteger)&&
          a.month>=0&&a.month<12&&a.day>0&&a.day<=days(a.month)&&a.hour>=0&&a.hour<24&&a.minute>=0&&a.minute<60){
          ({day,month,hour,minute,place,request,signature}=a);picked=true;sent=a.sent===true
        }
      }catch{}
      function saveDraft(){
        try{sessionStorage.setItem(draftKey,JSON.stringify({day,month,hour,minute,place,request,signature,sent}))}catch{}
      }
      const pad=n=>String(n).padStart(2,'0'),time=()=>pad(hour)+':'+pad(minute);
      const ms=n=>reduced?1:n,curve='cubic-bezier(.45,0,.55,1)';
      const el=(tag,parent,cls='')=>{const n=document.createElement(tag);n.className=cls;parent.append(n);return n};
      const svg=(tag,parent,props)=>{const n=svgNode(tag);for(const k in props)n.setAttribute(k,props[k]);parent.append(n);return n};
      const paper=el('dialog',root);paper.tabIndex=-1;paper.id='meeting';paper.setAttribute('aria-label','Письмо для Арины');
      const page=el('div',paper,'leaf');
      const exit=el('button',paper,'exit');
      exit.setAttribute('aria-label','Закрыть письмо');exit.type='button';exit.onclick=()=>finish();
      const cross=svg('svg',exit,{width:15,height:15,viewBox:'0 0 20 20'});
      svg('path',cross,{d:'M4 4L16 16M4 16L16 4',stroke:'currentColor','stroke-width':1.5,'stroke-linecap':'round'});
      const style=el('style',root);
      style.textContent=`
#winter-play #meeting{
  --ink:#54372c;--rose:#863a34;--rule:#b38b5e80;
  margin:auto;box-sizing:border-box;color:var(--ink);width:min(540px,94vw);max-width:94vw;max-height:94dvh;
  padding:clamp(24px,4vw,44px) clamp(17px,5vw,46px);overscroll-behavior:contain;
  background:linear-gradient(92deg,#b48a5010,transparent 8%,transparent 94%,#b48a501a),
    radial-gradient(ellipse at 36% 18%,#fffdf3,#fff4dd 58%,#efdbb9);
  border:1px solid #e0c294;border-radius:4px;
  box-shadow:0 20px 65px #07172c66,inset 0 0 0 8px #fff3db,inset 0 0 0 9px #bd95588a;
  font:italic clamp(20px,4.8vw,26px) Georgia,serif;line-height:1.3;scrollbar-width:thin
}
#winter-play #meeting::backdrop{background:#08142665;animation:softVeil .75s ease-in-out}
@keyframes softVeil{from{background:#08142600}}
#meeting .leaf{display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.3vh,13px)}
#meeting .leaf:before,#meeting .leaf:after{content:'';width:74px;height:7px;background:radial-gradient(circle at center,#b68c56 2px,transparent 2.7px),linear-gradient(90deg,transparent,#b68c56 39%,transparent 40% 60%,#b68c56 61%,transparent) center/100% 1px no-repeat}
#meeting .script{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:.32em;max-width:100%}
#meeting .word{display:inline-flex;flex-wrap:wrap;max-width:100%;justify-content:center}
#meeting .nib{display:inline-flex;justify-content:center;align-items:center;height:1.3em;flex-shrink:0}
#meeting .nib svg{overflow:visible;stroke:currentColor;fill:none;stroke-linejoin:round;stroke-linecap:round;stroke-width:1.85}
#meeting .heading{font-size:clamp(25px,6vw,34px);margin:4px 0 8px}
#meeting .prose{font-size:clamp(19px,4.6vw,23px);row-gap:.22em}
#meeting .fine{font-size:18px;color:#704537}
#meeting .fine:empty{display:none}
#meeting .pair{display:flex;justify-content:center;align-items:center;gap:clamp(10px,4vw,32px);width:100%}
#winter-play #meeting button{flex:0 1 auto;min-width:64px;min-height:44px;padding:5px 9px;background:none;border:0;
  border-radius:0;border-bottom:1px solid var(--rule);color:var(--rose);font:inherit;cursor:pointer;transition:color .32s,border-color .32s}
#winter-play #meeting button:hover{color:#ac3c32;border-color:currentColor}
#winter-play #meeting button:disabled{opacity:.45}
#winter-play #meeting :focus-visible{outline:1px dashed #985b3b;outline-offset:3px}
#meeting .place{position:relative;width:90%;height:52px;border-bottom:1px solid var(--rule);overflow:hidden;font:26px monospace}
#meeting input,#meeting .copy{position:absolute;inset:0;width:100%;height:52px;box-sizing:border-box;border:0;background:none;padding:0;margin:0;font:inherit;font-kerning:none;letter-spacing:0}
#meeting input{color:transparent;caret-color:var(--rose);user-select:text;touch-action:manipulation}
#meeting input::selection{background:#9c663641;color:transparent}
#meeting .copy{pointer-events:none}
#meeting .copy .nib{position:absolute;top:9px}
#meeting .copy svg{max-width:99%}
#meeting .dial{position:relative;width:min(240px,65vw,32vh);min-width:152px;aspect-ratio:1;touch-action:none;user-select:none;cursor:grab;container-type:inline-size}
#meeting .dial>svg{display:block;width:100%;height:100%}
#meeting .digit{position:absolute;pointer-events:none;transform:translate(-50%,-50%);font-size:10cqw}
#meeting .drums{display:flex;position:relative;width:min(100%,328px);align-items:center;justify-content:center;
  background:linear-gradient(var(--rule),var(--rule)) center calc(50% - 18px)/100% 1px no-repeat,linear-gradient(var(--rule),var(--rule)) center calc(50% + 18px)/100% 1px no-repeat}
#meeting .wheel{width:45%;position:relative;height:103px;display:grid;place-items:center;overflow:hidden;touch-action:none;user-select:none;cursor:ns-resize}
#meeting .wheel:first-child{width:22%}
#meeting .year{width:30%}
#meeting .cell{position:absolute;pointer-events:none}
@media(max-width:365px){#winter-play #meeting button{font-size:18px;padding-inline:4px}}
@media(max-height:630px){#winter-play #meeting{padding-block:15px;font-size:19px}#meeting .leaf{gap:4px}#meeting .heading{font-size:23px}}

#winter-play #meeting .exit{position:absolute;right:7px;top:7px;min-width:40px;min-height:40px;line-height:1;border:0;color:#986745}
#meeting .heading{max-width:94%}
#meeting .copy .nib svg{height:1.15em}
#meeting .leaf .location{white-space:pre-wrap}
#meeting .pair button{white-space:normal}
#winter-play #meeting{height:min(730px,94dvh);width:min(590px,94vw);max-width:94vw;scrollbar-gutter:stable both-edges}
#meeting .leaf{min-height:100%;justify-content:center}
#meeting .leaf:has(.dial){gap:clamp(4px,1vh,9px)}
@media(orientation:landscape) and (max-height:620px){
 #winter-play #meeting{width:min(94vw,840px);height:94dvh;padding:14px 22px;font-size:clamp(17px,5vh,23px)}
 #meeting .leaf:before,#meeting .leaf:after{display:none}
 #meeting .leaf:has(.dial){display:grid;grid-template-columns:40% 60%;grid-template-rows:auto auto auto auto;align-content:center;justify-items:center;gap:2px}
 #meeting .dial{grid-area:1/1/5/2;width:min(31vw,68vh);min-width:110px}
 #meeting .leaf:has(.dial) .heading{grid-area:1/2;margin:0;font-size:clamp(18px,6.1vh,25px)}
 #meeting .leaf:has(.dial) .pair,#meeting .drums{grid-column:2}
 #meeting .wheel{height:min(26vh,98px)}
 #meeting .prose{font-size:clamp(16px,4.7vh,21px)}
 #meeting .heading{margin:0}
 #meeting .leaf{gap:3px}
 #meeting .script.location{max-height:21vh;overflow-y:auto}
 #winter-play #meeting button{padding:1px 6px;min-height:39px}
 #meeting .fine{display:flex;align-items:center;gap:8px;font-size:16px}
 #meeting .fine:empty{display:none}
}
#winter-play #meeting .backup{font-size:16px}
`;
      // Additional strokes share the introduction's 30-unit baseline.
      const alphabet=Object.assign(Object.create(glyphs),{
        '–':[17,'M1 21 L16 21'],'/':[15,'M15 3 L1 33'],
        'Ф':[29,'M14 9 C0 5 -4 28 13 25 C30 28 34 6 14 9 M17 2 L12 32'],
        'Ч':[23,'M0 9 Q8 -3 5 10 Q0 25 18 16 M21 4 L17 26 Q16 33 23 25'],
        'Ж':[32,'M0 6 Q6 2 9 11 Q12 25 1 29 M10 17 L22 17 M18 4 L14 30 M31 4 Q19 8 23 23 Q26 34 32 25'],
        'Ш':[31,'M0 10 Q7 -2 5 12 Q-2 50 16 5 Q8 51 29 5 L25 25 Q24 34 31 25'],
        'Х':[22,'M0 10 Q7 -1 10 11 Q13 38 22 25 M22 7 Q19 0 12 15 Q3 35 0 28'],
        'Ю':[32,'M1 11 Q10 -5 7 12 L4 30 M6 18 L14 18 C18 -4 34 2 29 18 C23 37 10 35 14 18'],
        'Ц':[25,'M0 10 Q8 -4 6 12 Q-1 50 22 4 L17 28 Q30 24 19 38'],
        'Ё':[21,'M17 9 C18 -1 0 5 7 14 Q9 17 14 14 C-8 15 -1 41 21 25 M8 0 L8 1 M14 0 L14 1'],
        '0':[19,'M11 5 C0 4 -2 32 9 30 C18 30 21 3 10 5'],
        '1':[13,'M1 12 L9 5 L8 30 M2 30 L13 30'],
        '2':[18,'M1 12 C3 1 21 2 14 15 L1 29 Q9 27 17 30'],
        '3':[17,'M1 10 C4 1 22 4 11 15 L6 17 C22 14 15 37 1 28'],
        '4':[18,'M11 4 L1 21 L17 21 M14 10 L12 30'],
        '5':[18,'M16 5 L4 5 L2 17 C19 6 20 36 1 29'],
        '6':[18,'M15 6 C6 0 -5 30 7 30 C18 32 20 9 3 18'],
        '7':[18,'M1 7 Q6 4 17 6 Q8 16 5 30 M4 17 L14 17'],
        '8':[18,'M10 16 C-8 9 15 -2 16 8 C16 17 1 15 1 25 C1 36 27 28 10 16'],
        '9':[18,'M15 16 C-2 26 -1 4 10 5 Q20 4 10 30'],
        ':':[8,'M4 16 L4 17 M3 28 L3 29'],'?':[17,'M1 11 C4 -2 25 6 11 16 Q7 18 7 22 M7 29 L7 30'],
        '!':[9,'M6 4 L4 22 M4 29 L4 30'],'❤':[29,'M14 30 C-13 11 10 1 14 15 C22 -2 39 13 14 30'],
        'й':[17,'M0 25 L5 14 Q-1 46 14 14 Q10 38 17 25 M5 7 Q9 13 14 7'],
        'щ':[27,'M0 25 L5 14 Q0 45 13 14 Q8 45 21 14 Q17 33 24 29 Q24 45 19 39 L27 25'],
        'ц':[20,'M0 25 L5 14 Q0 45 14 14 Q10 32 17 29 Q17 44 12 39 L20 25'],
        'ф':[23,'M0 25 C0 11 13 9 10 24 C7 37 -1 29 1 23 M13 4 L8 40 M11 20 C26 1 23 40 11 28 Q17 34 23 25'],
        'ъ':[19,'M0 19 Q1 13 7 14 L6 29 C17 35 21 16 7 22 M13 28 Q16 30 19 25'],
        'К':[23,'M0 12 Q10 -7 7 12 L4 30 M23 5 Q18 3 15 11 Q13 17 6 17 Q15 15 16 25 Q18 34 23 25'],
        'П':[25,'M0 29 Q5 33 7 6 M0 10 Q5 3 22 5 L18 25 Q18 34 25 25'],
        'У':[23,'M1 10 Q6 -1 6 11 Q4 37 21 5 Q19 35 6 31 Q1 30 3 25'],
        'И':[25,'M0 11 Q9 -4 6 13 Q-2 50 22 4 L18 25 Q18 34 25 25'],
        'М':[31,'M0 28 Q5 39 9 5 L14 30 L28 4 L24 25 Q24 34 31 25'],
        'Я':[23,'M0 29 Q6 32 12 18 C-3 23 4 2 20 5 L16 25 Q16 34 23 25'],
        'Р':[22,'M0 12 Q9 -6 6 14 L4 30 M6 8 C28 -6 24 23 6 18'],
        'Б':[22,'M0 10 Q4 4 21 5 M7 6 L3 29 C18 36 26 9 6 17'],
        'Г':[20,'M0 11 Q4 4 20 5 M9 5 L5 25 Q4 32 1 29'],
        'Л':[24,'M0 28 Q6 37 17 5 L19 25 Q20 33 24 25']
      });
      for(const [latin,ru] of Object.entries({a:'а',c:'с',e:'е',k:'к',o:'о',p:'р',x:'х',y:'у',u:'и',m:'т',n:'п',
        A:'А',B:'В',C:'С',E:'Е',H:'Н',K:'К',M:'М',O:'О',P:'Р',T:'Т',X:'Х'}))alphabet[latin]=alphabet[ru];
      Object.assign(alphabet,{
        b:[16,'M0 25 C15 0 4 -5 3 23 Q13 6 14 21 Q11 36 3 28 M10 29 L16 25'],
        d:[17,'M0 25 C2 9 16 13 12 23 Q3 37 2 26 M12 22 C26 -4 13 -6 11 26 Q11 35 17 25'],
        f:[14,'M0 25 C21 -3 6 -8 4 27 Q3 46 8 37 Q10 32 4 26 L14 25'],
        g:[16,'M0 25 Q4 11 13 16 Q2 9 2 26 Q3 36 13 17 C12 50 -3 41 2 37 L16 25'],
        h:[17,'M0 25 C16 -3 5 -2 3 30 Q14 4 13 25 Q12 35 17 25'],
        i:[9,'M0 25 L5 15 Q1 37 9 25 M5 9 L5 10'],
        j:[10,'M0 25 L7 15 Q9 44 -1 39 Q-4 36 10 25 M7 9 L7 10'],
        l:[10,'M0 25 C19 -7 1 0 3 26 Q4 34 10 25'],
        q:[17,'M0 25 Q4 10 14 16 Q3 10 2 26 Q3 36 13 17 L12 39 Q16 39 17 25'],
        r:[13,'M0 25 L5 15 L3 30 Q7 10 13 17'],
        s:[14,'M0 25 L9 14 Q18 31 2 29 L14 25'],
        t:[12,'M0 25 L8 7 Q0 40 12 25 M2 16 L12 16'],
        v:[15,'M0 25 Q5 5 6 26 Q8 37 14 14 Q11 22 15 25'],
        w:[23,'M0 25 Q5 4 5 25 Q6 38 12 15 Q13 44 22 14 Q19 23 23 25'],
        z:[15,'M0 19 Q6 13 13 16 L1 29 Q10 32 15 25']
      });
      const penPace=1000*(writingTimes[0]+writingTimes[1])/(lines[0].getAttribute('aria-label')+lines[1].getAttribute('aria-label')).replace(/\s/g,'').length;
      let inkDelay=0;
      function trace(parent,ch,delay,duration){
        const lower=ch.toLowerCase(),shape=alphabet[ch]||alphabet[lower];
        const box=el('span',parent,'nib');box.setAttribute('aria-hidden','true');
        if(!shape){
          box.textContent=ch;
          box.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:ms(duration),delay:ms(delay),fill:'backwards',easing:curve});
          return box
        }
        const [width,d]=shape,tall=!alphabet[ch]&&alphabet[lower];
        const art=svg('svg',box,{viewBox:'0 0 '+width+' 44',width:width/34+'em',height:'1.294em'});
        if(ch==='❤')box.style.color='#a23840';
        const group=svg('g',art,{transform:'matrix(1 0 -.2 1 6 0)'+(tall?' translate(0 -11) scale(1 1.36)':'')});
        const paths=d.split('M').slice(1).map(piece=>svg('path',group,{d:'M'+piece}));
        const lengths=paths.map(p=>p.getTotalLength()),sum=lengths.reduce((x,y)=>x+y,0);
        let pos=0;
        paths.forEach((p,i)=>{
          if(!duration)return;const len=lengths[i];p.style.strokeDasharray=(len+.5)+' '+(len+1);
          p.animate([{strokeDashoffset:String(len+.5)},{strokeDashoffset:'0'}],
            {delay:ms(delay+duration*pos/sum),duration:ms(duration*len/sum),fill:'backwards',easing:'ease-in-out'});
          pos+=len
        });
        return box
      }
      function ink(parent,text,cls='',pace=cfg.ink){
        if(pace&&cls!=='digit'&&!parent.closest('.drums,.dial'))pace=penPace;
        const line=el('span',parent,'script '+cls);line.setAttribute('aria-label',text);
        for(const word of text.replace(/\ufe0f/g,'').split(/\s+/)){
          const group=el('span',line,'word');
          for(const ch of word){const start=inkDelay;trace(group,ch,start,pace?Math.max(1,pace):0);inkDelay+=pace}
          inkDelay+=pace*.4
        }
        return line
      }
      function action(parent,text,fn){
        const b=el('button',parent);b.type='button';b.setAttribute('aria-label',text);
        b.onclick=()=>{if(!locked&&!busy)fn()};ink(b,text,'',40);return b
      }
      function pair(){return el('div',page,'pair')}
      function field(){
        ink(page,'Куда пойдём?','heading');
        const line=el('div',page,'place'),overlay=el('div',line,'copy');
        const input=el('input',line);input.type='text';input.autocomplete='off';input.enterKeyHint='next';
        input.setAttribute('aria-label','Место или занятие');input.value=place;
        const next=()=>{if(!input.value.trim()){input.focus();return}place=input.value;change('when')};
        const bar=pair();action(bar,'Назад',()=>change('ask'));const go=action(bar,'Дальше',next);
        let previous='',marks=[];
        const measure=document.createElement('canvas').getContext('2d');
        const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ru',{granularity:'grapheme'}):null;
        function paint(){
          const value=input.value;place=value;go.disabled=!value.trim();
          const split=t=>segmenter?Array.from(segmenter.segment(t),v=>v.segment):Array.from(t);
          const old=split(previous),chars=split(value);let a=0,b=0;
          while(a<Math.min(old.length,chars.length)&&old[a]===chars[a])a++;
          while(b<Math.min(old.length,chars.length)-a&&old[old.length-1-b]===chars[chars.length-1-b])b++;
          for(const n of marks.splice(a,old.length-a-b)){
            n.animate([{opacity:1},{opacity:0}],{duration:ms(210),fill:'forwards'}).onfinish=()=>n.remove()
          }
          const inserted=chars.slice(a,chars.length-b).map((ch,i)=>trace(overlay,ch,i*Math.min(penPace,350/Math.max(1,chars.length-a-b)),penPace));
          marks=marks.slice(0,a).concat(inserted,marks.slice(a));
          measure.font=getComputedStyle(input).fontSize+' monospace';
          let x=0;marks.forEach((n,i)=>{const width=measure.measureText(chars[i]).width;n.style.left=x+'px';n.style.width=width+'px';x+=width});
          previous=value;sync()
        }
        function sync(){overlay.style.transform='translateX('+(-input.scrollLeft)+'px)'}
        input.oninput=paint;input.onscroll=sync;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)next()};
        input.onfocus=()=>input.scrollIntoView({block:'nearest'});paint();input.focus({preventScroll:true});
        line.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:ms(430),easing:curve});
      }

      let dispose=()=>{};
      function calendar(){
        if(!picked){const t=new Date();hour=t.getHours();minute=t.getMinutes();picked=true}
        ink(page,'А когда встретимся?','heading',41);
        const face=el('div',page,'dial'),dial=svg('svg',face,{viewBox:'-110 -110 220 220'});
        const ring=svg('circle',dial,{r:103,transform:'rotate(-90)',stroke:'#9d7044','stroke-width':1.5,fill:'none'});
        const draw=(n,len,delay,duration)=>{
          n.style.strokeDasharray=len+' '+(len+1);
          n.animate([{strokeDashoffset:String(len)},{strokeDashoffset:'0'}],{duration:ms(duration),delay:ms(delay),fill:'backwards',easing:curve})
        };
        const base=inkDelay*.65;
        draw(ring,648,base,2560);
        for(let i=0;i<60;i++){
          const angle=i*tau/60,len=i%5?4:9;
          const tick=svg('line',dial,{y1:-103,y2:-103+len,stroke:'#875939','stroke-width':i%5?.8:1.9,transform:'rotate('+i*6+')'});
          const at=base+2560*Math.acos(1-i/30)/Math.PI;
          draw(tick,len,at+190,410);
          if(i%5===0){
            inkDelay=at+490;
            const digit=ink(face,String(i/5||12),'digit',176);
            digit.style.left=(50+36*Math.sin(angle))+'%';digit.style.top=(50-36*Math.cos(angle))+'%'
          }
        }
        const hands=[49,72].map((len,i)=>{
          const group=svg('g',dial,{}),hand=svg('line',group,{y2:-len,stroke:i?'#9a472f':'#452e28','stroke-width':i?2.6:4,'stroke-linecap':'round'});
          draw(hand,len+4,base+2560+i*180,880);return group
        });
        svg('circle',dial,{r:4,fill:'#9e6e35',stroke:'#ffe3b6'});
        const digital=pair(),readout=el('div',digital),period=el('button',digital);
        period.setAttribute('aria-label','Переключить половину суток');
        const angles=()=>[(hour%12+minute/60)*30,minute*6];
        function rotate(q=1){
          angles().forEach((a,i)=>hands[i].setAttribute('transform','rotate('+a*q+')'))
        }
        let shownTime='',half=null;
        function display(first=false){
          if(shownTime===time())return;
          shownTime=time();
          inkDelay=first?base+3320:0;readout.replaceChildren();ink(readout,time(),'',first?55:0);
          if(half!==(hour<12)){half=hour<12;period.replaceChildren();ink(period,half?'00–11':'12–23','',first?52:0)}
          period.title=hour<12?'До полудня':'После полудня';
          face.setAttribute('aria-label','Время '+time()+'. Стрелки влево и вправо меняют часы, вверх и вниз — минуты.')
        }
        face.tabIndex=0;face.setAttribute('role','group');display(true);rotate(0);
        let frame=0,activeHand=-1,auto=true,origin=performance.now();
        function turn(t){
          if(!auto)return;
          const q=reduced?1:smooth((t-origin-base-3580)/1700);rotate(q);
          if(q<1)frame=requestAnimationFrame(turn);else auto=false
        }
        frame=requestAnimationFrame(turn);
        function update(){auto=false;rotate();display()}
        function moveMinutes(delta){const total=mod(hour*60+minute+delta,1440);hour=Math.floor(total/60);minute=total%60}
        period.onclick=()=>{hour=(hour+12)%24;update()};
        face.onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
          e.preventDefault();
          if(e.key==='ArrowLeft'||e.key==='ArrowRight')hour=mod(hour+(e.key==='ArrowLeft'?-1:1),24);
          else moveMinutes(e.key==='ArrowUp'?1:-1);
          update()
        };
        function pointer(e){
          const r=face.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)*220/r.width,y=(e.clientY-r.top-r.height/2)*220/r.height;
          return {x,y,a:mod(Math.atan2(x,-y)/tau,1),r:Math.hypot(x,y)}
        }
        face.onpointerdown=e=>{
          if(activeHand>=0||e.button!==0)return;
          const p=pointer(e);if(p.r<6)return;
          const gaps=angles().map((a,i)=>{
            const dx=Math.sin(a*tau/360),dy=-Math.cos(a*tau/360),u=clamp(dx*p.x+dy*p.y,0,i?72:49);
            return Math.hypot(dx*u-p.x,dy*u-p.y)
          });
          activeHand=Math.abs(gaps[0]-gaps[1])<3?(p.r<55?0:1):gaps[0]<gaps[1]?0:1;
          face.setPointerCapture(e.pointerId);face.onpointermove(e)
        };
        face.onpointermove=e=>{
          if(activeHand<0||!face.hasPointerCapture(e.pointerId))return;
          const p=pointer(e);if(p.r<6)return;
          if(activeHand)moveMinutes(mod(Math.round(p.a*60)-minute+30,60)-30);
          else hour=Math.floor(hour/12)*12+mod(Math.round(p.a*12-minute/60),12);
          update();hands[activeHand].setAttribute('transform','rotate('+p.a*360+')')
        };
        face.onlostpointercapture=()=>{activeHand=-1;rotate()};
        const drums=el('div',page,'drums'),clean=[];
        function drum(label,index,count,format,select){
          const wheel=el('div',drums,'wheel');wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label',label);
          let initializing=true;
          const cells=Array.from({length:5},()=>el('span',wheel,'cell'));
          let x=index,goal=x,y=0,v=0,last=0,raf=0,dragging=false,step=35;
          function render(){
            const n=count(),center=Math.round(x),selected=mod(center,n);
            select(selected);
            wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax',n);
            wheel.setAttribute('aria-valuenow',selected+1);wheel.setAttribute('aria-valuetext',format(selected));
            cells.forEach((cell,i)=>{
              const offset=center+i-2-x,str=format(mod(center+i-2,n));
              if(cell.dataset.s!==str){cell.dataset.s=str;cell.replaceChildren();inkDelay=initializing?base+3980:0;ink(cell,str,'',initializing?38:0)}
              cell.style.opacity=String(Math.max(0,1-Math.abs(offset)*.59));
              cell.style.transform='translateY('+offset*step+'px) scale('+(1-.11*Math.abs(offset))+')'
            })
          }
          function glide(to,fling=false){
            cancelAnimationFrame(raf);const from=x,t0=performance.now();goal=Math.round(to);
            const duration=ms(clamp(230+Math.abs(goal-x)*62,245,750));
            function move(t){
              const q=clamp((t-t0)/duration,0,1);
              x=from+(goal-from)*(fling?1-(1-q)**3:smooth(q));render();
              if(q<1)raf=requestAnimationFrame(move);else raf=0
            }
            raf=requestAnimationFrame(move)
          }
          wheel.onwheel=e=>{e.preventDefault();if(e.deltaY)glide(clamp(goal+Math.sign(e.deltaY),x-5,x+5))};
          wheel.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();glide(goal+(e.key==='ArrowDown'?1:-1))}};
          wheel.onpointerdown=e=>{
            if(dragging)return;
            cancelAnimationFrame(raf);dragging=true;wheel.setPointerCapture(e.pointerId);y=e.clientY;last=e.timeStamp;v=0
          };
          wheel.onpointermove=e=>{
            if(!dragging||!wheel.hasPointerCapture(e.pointerId))return;
            const dy=(y-e.clientY)/step;v=.55*v+.45*dy/Math.max(8,e.timeStamp-last);
            last=e.timeStamp;y=e.clientY;x+=dy;render()
          };
          wheel.onlostpointercapture=e=>{dragging=false;glide(x+(e.timeStamp-last>100?0:clamp(v*130,-7,7)),true)};
          clean.push(()=>cancelAnimationFrame(raf));render();initializing=false;
          return i=>{cancelAnimationFrame(raf);goal=x=i;render()}
        }
        const resetDay=drum('День',day-1,()=>days(month),i=>String(i+1),i=>day=i+1);
        drum('Месяц',month,()=>12,i=>months[i],i=>{if(i!==month){month=i;resetDay(Math.min(day,days(month))-1)}});
        inkDelay=base+4020;ink(drums,'2027','year',55);
        [digital,drums].forEach((n,i)=>n.animate([{clipPath:'inset(50% 0)'},{clipPath:'inset(0)'}],
          {duration:ms(1040),delay:ms(base+3400+i*520),easing:curve,fill:'backwards'}));
        inkDelay=base+4840;
        const row=pair();action(row,'Назад',()=>change('place'));action(row,'Создать',()=>change('review'));
        dispose=()=>{cancelAnimationFrame(frame);clean.forEach(f=>f())}
      }
      async function send(button,status){
        if(busy||sent||locked)return;
        busy=true;button.disabled=true;page.inert=true;
        const data={place:place.trim(),date:'2027-'+pad(month+1)+'-'+pad(day),time:time(),timeZone:zone()};
        try{
          const key=JSON.stringify(data);
          if(key!==signature||!request){request=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');signature=key}
          saveDraft();status.replaceChildren();inkDelay=0;ink(status,'Отправляю…','',30);
          await mail.send(data,request);
          sent=true;saveDraft()
        }catch(err){
          status.replaceChildren();inkDelay=0;
          ink(status,'Нет подтверждения. Попробовать ещё раз?','',24);
          const backup=action(status,'Открыть почту',()=>{location.href=mail.compose(data)});backup.className='backup';
          button.replaceChildren();button.setAttribute('aria-label','Повторить');inkDelay=0;ink(button,'Повторить','',32);
          saveDraft()
        }finally{busy=false;button.disabled=false;page.inert=false}
        if(sent)finish()
      }
      function contents(name){
        exit.hidden=name==='no'||sent;inkDelay=0;page.replaceChildren();paper.scrollTop=0;
        if(name==='ask'){
          ink(page,'Арин, как насчёт встречи в новом году?','heading');
          const bar=pair();const at=inkDelay;
          action(bar,'Да',()=>change('place'));inkDelay=at;action(bar,'Нет',()=>change('no'))
        }else if(name==='no'){
          ink(page,'Тогда просто будь счастлива. Пусть этот Новый год подарит тебе столько прекрасных мгновений, сколько снежинок падает сегодня с неба. Улыбайся, мечтай и наслаждайся каждым моментом. И пусть эта зима оставит в твоём сердце самые тёплые воспоминания. ❤️','prose',32);
          action(pair(),'Закрыть',finish)
        }else if(name==='place')field();
        else if(name==='when')calendar();
        else{
          ink(page,'Наша встреча','heading');ink(page,place.trim(),'location',35);
          ink(page,day+' '+months[month]+' 2027 года');ink(page,'В '+time());ink(page,'❤️','heart');
          if(sent){action(pair(),'Закрыть',finish);return}

          const status=el('div',page,'fine');status.setAttribute('role','status');
          const bar=pair();action(bar,'Изменить',()=>change('place'));
          const button=action(bar,'Отправить',()=>send(button,status));
          saveDraft()
        }
      }
      async function change(next){
        if(locked||busy)return;
        locked=true;dispose();dispose=()=>{};page.inert=true;
        await page.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 0 100%)'}],{duration:ms(530),easing:curve}).finished;
        page.inert=false;contents(next);

        locked=false
      }
      function finish(){
        if(locked||busy)return;
        locked=true;dispose();dispose=()=>{};
        const box=paper.getBoundingClientRect(),k=envelopeWidth()/box.width;
        paper.animate([{transform:'none'},{transform:'perspective(950px) rotateX(48deg) scale('+k+',.48)',offset:.58},
          {transform:'translateY(12px) scale('+(k*.91)+',.04)',opacity:0}],
          {duration:ms(cfg.unfold*1000),easing:curve}).onfinish=()=>{
          paper.close();phase='seal';start=clock
        }
      }
      paper.oncancel=e=>{e.preventDefault();finish()};

      const envelopeWidth=()=>Math.min(415,w*.74,h*1.02);
      let sheet=null,chips=[],origin=null;
      const flakes=[],pool=[];
      function envelope(c,open,front=false){
        function polygon(points,a,b){
          c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
          const q=c.createLinearGradient(0,0,0,250);q.addColorStop(0,a);q.addColorStop(1,b);
          c.fillStyle=q;c.fill();c.strokeStyle='#9d673e73';c.lineWidth=.95;c.stroke()
        }
        polygon([[0,0],[400,0],[400,250],[0,250]],front?'#fffaeb':'#ac7956','#e5bf8d');
        if(front){
          c.strokeStyle='#c49761';c.strokeRect(11,11,378,228);
          write(c,'Арине',139,91,122,1,'#704535');return
        }
        const flap=()=>{
          const y=155*Math.cos(Math.PI*open);
          polygon([[0,0],[400,0],[211,y],[189,y]],open>.5?'#e4bf94':'#fff6df','#eacda5');
          if(open<.5){
            c.save();c.translate(200,y-5);c.scale(1,Math.cos(Math.PI*open));
            const wax=c.createRadialGradient(-6,-9,1,0,0,23);
            wax.addColorStop(0,'#c76651');wax.addColorStop(.62,'#992f2e');wax.addColorStop(1,'#591e20');
            c.fillStyle=wax;c.beginPath();c.arc(0,0,21,0,tau);c.fill();
            c.strokeStyle='#efb287';c.beginPath();c.arc(0,0,16,0,tau);c.stroke();
            c.fillStyle='#f6c99e';c.font='19px Georgia';c.textAlign='center';c.fillText('♥',0,7);c.restore()
          }
        };
        if(open>.5)flap();
        polygon([[0,0],[208,144],[0,250]],'#f6e5c6','#e9c799');
        polygon([[400,0],[192,144],[400,250]],'#f9ead1','#e9c99f');
        polygon([[0,250],[185,113],[215,113],[400,250]],'#fffae9','#efd5af');
        if(open<=.5)flap()
      }
      function fragment(){
        sheet=tile(800,500);const c=sheet.getContext('2d');c.scale(2,2);envelope(c,0);
        const size=envelopeWidth(),cols=Math.max(8,Math.round(size/cfg.grain*Math.sqrt(quality*cfg.density))),rows=Math.max(8,Math.round(cols*.625));
        chips=[];
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const x=(i+.5)/cols,y=(j+.5)/rows;
          let best=Infinity,stream;
          for(const s of cfg.streams){
            const d=((x-s[0])**2+(y-s[1])**2*.52)/s[10]+random()*.012;
            if(d<best){stream=s;best=d}
          }
          const edge=2*Math.min(x,1-x,y,1-y);
          chips.push({x,y,stream,i,j,cols,rows,at:clamp(edge*.9+.04*Math.sin(x*24+y*13)+random()*.1,0,1)})
        }
        chips.sort((a,b)=>b.at-a.at)
      }
      function release(chip,size){
        const {x,y,stream:s,i,j,cols,rows}=chip;
        const u=size/400;
        sheet.getContext('2d').clearRect(Math.floor(i*800/cols)/2,Math.floor(j*500/rows)/2,
          (Math.floor((i+1)*800/cols)-Math.floor(i*800/cols))/2,(Math.floor((j+1)*500/rows)-Math.floor(j*500/rows))/2);
        const px=w/2+(x-.5)*size,py=h/2+(y-.5)*size*.625;
        const sx=Math.min(w*.38,size*1.32),sy=Math.min(h*.38,size*.78);
        const f=pool.pop()||{},spread=s[8]*u;
        Object.assign(f,{x:px,y:py,r:.65+random()*1.38,p:random()*tau,airX:0,airY:0,
          age:0,life:s[9]*(.86+random()*.32)/cfg.speed,spread,
          ax:(s[2]-s[0])*sx,ay:(s[3]-s[1])*sy,
          bx:(s[4]-s[0])*sx,by:(s[5]-s[1])*sy,
          cx:(s[6]-s[0])*sx+(random()-.5)*spread*5,cy:(s[7]-s[1])*sy+(random()-.5)*spread*5,
          dx:0,dy:0});
        flakes.push(f)
      }
      function drift(dt){
        for(let i=flakes.length-1;i>=0;i--){
          const f=flakes[i],a=f.age/f.life;
          f.age+=dt;
          if(a<1){
            const t=smooth(f.age/f.life),v=1-t,k=3*v*v*t,m=3*v*t*t,n=t*t*t;
            const bend=Math.sin(9*t+f.p)*f.spread*t;
            const x=k*f.ax+m*f.bx+n*f.cx+bend*.6,y=k*f.ay+m*f.by+n*f.cy+bend;
            f.x+=x-f.dx;f.y+=y-f.dy;f.dx=x;f.dy=y
          }
          // The same flake retains its velocity as the guiding displacement eases to zero.
          air.fall(f,1,dt*(.12+.88*smooth(a)),29+f.r*13);
          if(f.y>h+5&&a>=1){pool.push(f);flakes[i]=flakes[flakes.length-1];flakes.pop()}
        }
      }
      function paintSnow(){
        if(!flakes.length)return;
        g.fillStyle='#fff';
        for(const f of flakes){
          if(f.x< -3||f.x>w+3||f.y< -3)continue;
          g.globalAlpha=.22+.24*f.r;g.beginPath();g.arc(f.x,f.y,f.r,0,tau);g.fill()
        }
        g.globalAlpha=1
      }
      function begin(b){
        origin=b;phase='rise';start=clock;locked=false;
        if(!sent&&!place)picked=false
      }
      function draw(){
        if(!phase)return;
        const age=clock-start,size=envelopeWidth(),s=size/400;
        if(phase==='snow'){
          const t=smooth(age/cfg.erosion);
          while(chips.length&&chips[chips.length-1].at<=t)release(chips.pop(),size);
          if(chips.length)g.drawImage(sheet,(w-size)/2,h/2-size*.3125,size,size*.625);
          else{sheet=null;phase='';origin=null;locked=false;letter.onclose()}
          return
        }
        const rise=reduced?.14:cfg.rise,flap=reduced?.12:cfg.flap;
        const q=phase==='rise'?smooth(age/rise):1;
        const at=screen({x:origin.x+origin.w/2,y:origin.y+cut(origin)[1][1]*origin.w/140});
        const x=at.x+(w/2-at.x)*q,y=at.y+(h/2-at.y)*q-Math.sin(Math.PI*q)*size*.23;
        const spin=Math.cos(Math.PI*smooth((q-.16)/.82));
        const open=phase==='seal'?1-smooth(age/flap):phase==='rise'?smooth((age-rise)/flap):1;
        g.save();
        if(phase==='rise'&&q<.42){
          g.beginPath();g.rect(0,0,w,at.y+size*smooth(q/.42));g.clip()
        }
        g.translate(x,y);g.scale(s*(.035+.965*q),s*(.035+.965*q));g.rotate(-.16*(1-q));
        g.scale(Math.abs(spin),1);g.translate(-200,-125);envelope(g,open,spin>0);g.restore();
        if(phase==='rise'&&age>rise+flap){
          phase='read';locked=true;
          contents(sent?'review':'ask');paper.showModal();paper.focus({preventScroll:true});
          const rect=paper.getBoundingClientRect(),k=size/rect.width;
          paper.animate([{transform:'translateY(20px) scale('+(k*.92)+',.03)',opacity:0},
            {transform:'perspective(950px) translateY(-8%) rotateX(45deg) scale('+k+',.52)',offset:.5},
            {transform:'none',opacity:1}],{duration:ms(cfg.unfold*1000),easing:curve}).onfinish=()=>{locked=false};
          for(const a of page.getAnimations({subtree:true}))a.currentTime=-ms(cfg.unfold*900)
        }
        if(phase==='seal'&&age>flap+cfg.hold){fragment();phase='snow';start=clock}
      }
      return {begin,draw,drift,paintSnow,delay:cfg.unwrap,get active(){return !!phase}}
    })();

    function unwrap(b){
      returnView={...cam};opening=b;b.start=clock;menu=null;
      fly({x:b.x+b.w/2,y:b.y+b.h*.25,z:clamp(Math.min(w,h)/base/250,cam.z,5)},.73);
      $('#again').disabled=$('#reset-snow').disabled=true
    }
    function showNote(){
      const b=opening;if(!b||letter.open||meeting.active||clock-b.start<(reduced?.1:b.open?.74:1.78+meeting.delay))return;
      b.open=true;const content=letters[b.i];
      if(content.invite){meeting.begin(b);return}
      letter.querySelector('small').textContent=content.title;
      letter.querySelector('p').textContent=content.text||'';
      letter.showModal()
    }
    letter.onclose=()=>{
      opening=null;fly(returnView);$('#again').disabled=$('#reset-snow').disabled=false
    };
    const containers=[{x:-302,y:735,basket:true},{x:303,y:738,basket:false}];
    function container(c){
      g.save();g.translate(c.x,c.y);
      spot(0,28,70,12,'#1734569c');
      const q=g.createLinearGradient(-48,0,48,0);
      (c.basket?['#5f3720','#dda663','#966338','#552b19']:['#452526','#923a3b','#712434','#361b24']).forEach((v,i)=>q.addColorStop(i/3,v));
      if(c.basket){
        oval(g,0,-11,47,11,'#402819');
        g.strokeStyle=q;g.lineWidth=6;g.beginPath();g.ellipse(0,-12,36,43,0,Math.PI,tau);g.stroke();
        paintPart({kind:'arm',color:0,x:0,y:0,_b:{x:-22,y:-10,r:44}});
        paintPart({kind:'cap',color:0,x:0,y:0,_b:{x:7,y:-8,r:30}})
      }else{
        g.fillStyle='#633138';g.fillRect(-48,-48,96,44);g.fillStyle='#d2af74';g.fillRect(-44,-44,88,36);
        g.fillStyle='#3d2027';g.fillRect(-42,-42,84,32);
        for(let i=0;i<4;i++)jewel({kind:kinds[i],color:i,r:12,x:i*21-31,y:-16},true)
      }
      g.fillStyle=q;g.beginPath();g.roundRect(-48,-12,96,41,c.basket?[3,3,21,21]:3);g.fill();
      if(c.basket){
        g.save();g.clip();
        for(let i=-47;i<=47;i+=7)stroke(i,-15,i*.81,31,'#42251465',2);
        for(let j=0;j<8;j++)stroke(-49,j*5-10,49,j*5-10,'#2c170f66',1);
        for(let j=0;j<7;j++)for(let i=0;i<10;i++)stroke(i*11-52+j%2*5,j*6-9,i*11-43+j%2*5,j*6-8,'#fff1b447',2.8);
        g.restore();paintPart({kind:'nose',color:0,x:0,y:0,_b:{x:-29,y:-15,r:50}})
      }else{for(let i=-39;i<=41;i+=12)for(let j=0;j<3;j++){
          const x=i+(j%2)*4,y= -3+j*10;
          stroke(x-2,y,x+2,y,'#e9c7908c',.82);stroke(x,y-2,x,y+2,'#e9c7908c',.82)
        }
        stroke(0,-9,0,26,'#ce9b4a',12);stroke(-45,22,45,22,'#dbb575',1)}
      stroke(-47,-11,47,-11,'#c78c51',4);stroke(-43,-14,45,-14,'#e7f1fe',4);g.restore()
    }
    const labels={eye:'Уголёк',nose:'Морковка',button:'Пуговица',arm:'Ветка',cap:'Шапка',hat:'Цилиндр',scarf:'Шарф',star:'Звезда',bell:'Колокольчик',drop:'Подвеска',foil:'Мишура',ball:'Шар'};
    function reveal(c){
      if(menu?.c===c){menu=null;return}
      const p=screen(c),a=Math.min(51,(w-26)/7),x=clamp(p.x,a*3+12,w-a*3-12),y=clamp(p.y-86,115,h-64);
      const set=c.basket?parts:kinds;
      menu={c,items:set.map((kind,i)=>({kind,x:x+(i-(set.length-1)/2)*a,y,r:a*.48})),start:clock};
      for(let i=0;i<5;i++)menu.items.push({color:i,x:x+(i-2)*a*.86,y:y-47,r:18});
      if(!c.basket)for(const [i,title] of ['Свет','Нить','Снять всё'].entries())menu.items.push({action:i,title,x:x+(i-1)*82,y:y+43,r:36});
      hint('shelf'+c.basket,c.basket?'Выбери цвет и перетащи деталь на снеговика':'Перетащи игрушку на ветку · Коснись огонька для смены цвета',true)
    }
    function shelf(){
      if(!menu)return;
      g.save();g.globalAlpha=smooth((clock-menu.start)/.23);
      for(const p of menu.items){
        const {x,y}=p;
        if(p.action!==undefined){
          g.font='15px Georgia';g.textAlign='center';g.fillStyle='#10233c';g.fillText(p.action===1?(state.wire?'Снять нить':'Гирлянда'):p.title,x,y+5);continue
        }
        if('color'in p){oval(g,x,y,paint===p.color?15:11,paint===p.color?15:11,'#fff1cd');oval(g,x,y,10,10,colors[p.color]);continue}
        spot(x,y,p.r*1.55,p.r*1.55,'#fffdf1');
        if(menu.c.basket){
          const s=['eye','button'].includes(p.kind)?56:['arm','nose'].includes(p.kind)?34:15;
          paintPart({...p,x:0,y:0,color:paint,_b:{x:x-(p.kind==='nose'?12:p.kind==='arm'?9:0),y:y+(['cap','hat','arm'].includes(p.kind)?8:0),r:s}})
        }else jewel({...p,color:paint,r:14,sag:6,slope:0},true)
      }
      g.restore()
    }
    function action(p){
      if('color'in p){paint=p.color;return}
      if(p.action===0){state.wire=true;state.mode=(state.mode+1)%5;note(modes[state.mode])}
      if(p.action===1){state.wire=!state.wire;if(state.wire&&state.mode===4)state.mode=3}
      if(p.action===2){state.toys=[];state.wire=false;menu=null;powder({x:0,y:355},35)}
      changed()
    }
    const pt=e=>({x:e.clientX,y:e.clientY}),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
    const above=(p,b)=>dist(p,b)<b.r+Math.min(14,6/scale());
    function groupOf(b){const a=[];while(b){a.push(b);b=child(b)}return a}
    function target(p){return state.balls.findLast(b=>dist(p,b)<b.r*1.45)}
    function pick(p,s){
      if(menu){
        const choice=menu.items.find(i=>i.action!==undefined?Math.abs(i.x-s.x)<39&&Math.abs(i.y-s.y)<18:dist(i,s)<i.r);
        if(choice)return choice.kind?{kind:menu.c.basket?'part':'toy',item:{kind:choice.kind,color:paint,r:12,sag:18,slope:4}}:{kind:'action',choice};
      }
      for(const b of [...state.balls].reverse()){
        const part=b.parts.findLast(a=>{
          const v=partPos({...a,_b:b}),u=(p.x-v.x)/b.r,y=(p.y-v.y)/b.r;
          if(a.kind==='arm')return Math.hypot(u-Math.sign(a.x)*.4,y+.28)<.52;
          if(a.kind==='hat'||a.kind==='cap')return Math.abs(u)<1&&y<.15&&y> -1.15;
          if(a.kind==='scarf')return Math.abs(u)<.93&&Math.abs(y)<.24;
          if(a.kind==='nose')return u>-.09&&u<.74&&Math.abs(y)<.16;
          return dist(v,p)<Math.max(b.r*.14,Math.min(13,6/scale()))
        });
        if(part)return {kind:'part',part,b,item:{...part}};
        if(above(p,b))return {kind:'roll',b,group:groupOf(b),ox:b.x-p.x,oy:b.y-p.y};
      }
      const c=containers.find(c=>Math.abs(c.x-p.x)<52&&Math.abs(c.y-10-p.y)<46);
      if(c)return {kind:'box',c};
      const gift=giftAt(p);if(gift)return {kind:'gift',gift};
      if(inside(p,glass))return {kind:'wipe'};
      const hit=state.toys.findLast(a=>a.kind!=='foil'&&dist(a,p)<Math.max(a.r,Math.min(16,9/scale())));
      const lamp=state.wire&&lamps.reduce((v,b,i)=>dist(p,b)<(v<0?Math.min(13,9/scale()):dist(p,lamps[v]))?i:v,-1);
      if(lamp!==false&&lamp>=0&&(!hit||dist(p,lamps[lamp])<dist(p,hit)))return {kind:'lamp',lamp};
      const original=hit||state.toys.findLast(a=>{
        const t=(p.x-a.x)/a.r;
        return a.kind==='foil'&&Math.abs(t)<1&&Math.abs(p.y-a.y-t*a.slope/2-a.sag*Math.cos(t*Math.PI/2))<Math.max(6,7/scale())
      });
      if(original)return {kind:'toy',original,item:{...original}};
      if(onBranch(p.x,p.y))return {kind:'tree'};
      if(p.y>=floor(p.x)-3)return {kind:'roll',group:[],ox:0,oy:0};
      return {kind:'sky'}
    }
    function down(e){
      if(opening||dialog.open||flash||e.button>0)return;
      const s=pt(e);surface.setPointerCapture(e.pointerId);hands.set(e.pointerId,s);
      if(hands.size>1){
        cancelDrag();const [a,b]=hands.values();pinch={anchor:world(mid(a,b)),span:Math.max(8,dist(a,b)),z:cam.z};return
      }
      if(pinch)return;
      travel=null;const p=world(s);
      drag={...(e.ctrlKey?{kind:'pan',cx:cam.x}:pick(p,s)),id:e.pointerId,s,p,start:e.timeStamp,prev:p,now:p,history:[{...p,t:e.timeStamp}],moved:false};
      if(drag.kind==='wipe')drag.originalMarks=state.marks.slice();
    }
    function cancelDrag(){
      if(drag?.originalMarks){state.marks=drag.originalMarks;iceTick=-1;changed()}
      if(drag?.prints)tracks.splice(drag.prints.index);
      drag=null
    }
    function roll(d,p){
      const b=d.b;
      if(!d.tmp){
        d.tmp=b?{...b}:{x:d.p.x,y:d.p.y-9,r:10,parts:[],angle:0,id:serial++};
        d.land=b&&!b.base?b.y+b.r*.88:d.p.y;
        d.prints={index:tracks.length}
      }
      const a=d.tmp,was=a.x;
      a.x=p.x+d.ox;
      const line=clamp(p.y,floor(a.x),Math.max(890,world({x:0,y:h-5}).y));
      if(p.y<floor(a.x)-7||p.y<d.p.y-Math.max(22,a.r*.8)||b?.base&&p.y<floor(a.x))d.lift=true;
      if(p.y>=floor(a.x)+12&&p.y>=d.p.y-14)d.lift=false;
      if(!d.lift){
        const level=b?Math.max(floor(a.x),p.y+d.oy+b.r*.88):line;
        const step=Math.min(110,Math.hypot(was-a.x,level-d.land));
        if(d.group.length<=1){
          a.angle+=(a.x-was)/a.r;
          a.r=Math.min(80,a.r+step*.093);
          if(step>1)print({x:a.x,y:level},a.r*.88,0)
        }
        d.land=level;a.y=d.land-a.r*.88;
      }else a.y=p.y+(b?d.oy:0);
      d.snap=null;
      for(const other of state.balls){
        if(d.group.includes(other)||other.r<a.r*1.045||child(other)&&child(other)!==b)continue;
        const place={x:other.x,y:other.y-(other.r+a.r)*.87};
        if(dist(place,a)<Math.max(27,other.r*.79)){
          d.snap=other;d.place=place;break
        }
      }
    }
    function move(e){
      if(!hands.has(e.pointerId))return;
      const s=pt(e);hands.set(e.pointerId,s);
      if(pinch){
        if(hands.size>=2){const [a,b]=hands.values();zoom(mid(a,b),pinch.z*dist(a,b)/pinch.span,pinch.anchor)}
        return
      }
      const d=drag;if(!d||d.id!==e.pointerId)return;
      if(!d.moved&&dist(s,d.s)<(touch?7:4))return;
      d.moved=true;const p=world(s);d.now=p;
      d.history.push({...p,t:e.timeStamp});while(d.history.length>2&&e.timeStamp-d.history[0].t>116)d.history.shift();
      if(d.kind==='pan'){cam.x=d.cx-(s.x-d.s.x)/scale();menu=null}
      if(d.kind==='wipe'&&inside(p,glass))wipe(p);
      if(d.kind==='roll'){menu=null;selected=null;roll(d,p);hint('rolling','Катай по снегу, подними на другой ком или брось быстрым взмахом')}
      if(d.item)menu=null;
      d.prev=p
    }
    function finishRoll(d,e){
      const a=d.tmp,b=d.b,u=d.history[0],end=d.history.at(-1),speed=1000/Math.max(25,end.t-u.t);
      const vx=(end.x-u.x)*speed,vy=(end.y-u.y)*speed;
      const shot=a.r<=31&&!a.parts.length&&d.group.length<2&&!d.snap&&e.timeStamp-end.t<90&&Math.hypot(vx,vy)>480&&(vy< -90||d.lift);
      if(shot){
        if(b)state.balls.splice(state.balls.indexOf(b),1);
        flying.push({...a,u:clamp(vx,-1400,1400),v:clamp(vy,-1150,650),land:Math.max(floor(a.x)+30,d.land)});changed();return
      }
      const original=b||a,from={...a};
      const pos=d.snap?d.place:{x:a.x,y:(d.lift?floor(a.x)+36:d.land)-a.r*.88};
      if(!d.snap&&(giftAt(pos)||containers.some(c=>dist(c,pos)<a.r+34))){
        note('Выбери свободное место рядом');return
      }
      if(!d.snap&&state.balls.some(c=>!d.group.includes(c)&&dist(c,pos)<.8*(c.r+a.r))){
        note('Оставь немного места или поставь меньший ком сверху');return
      }
      const dx=pos.x-original.x,dy=pos.y-original.y;
      for(const c of d.group.slice(1)){c.x+=dx;c.y+=dy;c._dx=from.x-pos.x;c._dy=from.y-pos.y;c._start=clock}
      Object.assign(original,a,pos,{base:d.snap?.id||0,_start:clock,_dx:from.x-pos.x,_dy:from.y-pos.y});
      if(!b)state.balls.push(original);changed();
      hint('stack','Детали лежат в корзинке слева от ёлки · Двойное касание разбирает снеговика')
    }
    function finishItem(d){
      const p=d.now,t=d.item;
      if(d.kind==='toy'){
        const top=t.kind==='star'&&dist(p,{x:0,y:58})<39;
        const point=top?{x:0,y:55}:nearest(p);
        if(point&&t.kind==='foil'){
          const span=Math.max(0,(point.y-55)*.31-Math.abs(point.x));
          if(span<18){note('Для мишуры выбери ветку пошире');return}
        }
        if(d.original)state.toys.splice(state.toys.indexOf(d.original),1);
        if(point){
          const r=t.kind==='foil'?Math.min(t.r===12?82:t.r,Math.max(13,(point.y-55)*.31-Math.abs(point.x))):top?18:t.r;
          if(top)state.toys=state.toys.filter(a=>a.y>64);
          state.toys.push({...t,...point,r,_at:clock,_dx:p.x-point.x,_dy:p.y-point.y})
        }else if(d.original)powder(p,9);
        else note('Перетащи украшение на ветку')
      }else{
        const b=target(p);
        if(d.part)d.b.parts.splice(d.b.parts.indexOf(d.part),1);
        if(b){
          const kind=t.kind;
          let x=clamp((p.x-b.x)/b.r,-.87,.87),y=clamp((p.y-b.y)/b.r,-.84,.85);
          if(['cap','hat','scarf','nose'].includes(kind))b.parts=b.parts.filter(a=>kind==='cap'||kind==='hat'?!['cap','hat'].includes(a.kind):a.kind!==kind);
          if(kind==='cap'||kind==='hat'){x*=.2;y=-.76}
          if(kind==='scarf'){x=0;y=.64}
          if(kind==='arm')x=x<0?-.93:.93;
          if(kind==='eye'&&Math.abs(x)<.14)x=x<0?-.28:.28;
          b.parts.push({x,y,kind,color:t.color})
        }else if(!d.part)note('Перетащи деталь на снежный ком')
      }
      changed()
    }
    let lastTap=null,selected=null;
    function tap(d,e){
      const p=d.p,double=lastTap&&e.timeStamp-lastTap.t<370&&dist(lastTap,d.s)<25;
      lastTap=double?null:{...d.s,t:e.timeStamp};
      if(d.kind==='action')return action(d.choice);
      if(d.kind==='box'){selected=null;return reveal(d.c)}
      if(selected){
        const item=selected;selected=null;
        if(d.kind!=='sky')finishItem({kind:parts.includes(item.kind)?'part':'toy',item,now:p});
        return
      }
      if(menu&&!d.item){menu=null;return}
      if(d.kind==='gift')return unwrap(d.gift);
      if(d.kind==='wipe'){wipe(p);return}
      if(d.kind==='lamp'){state.bulbs[d.lamp]=(state.bulbs[d.lamp]+1)%5;changed();hint('lamp','Режим света меняется в коробке справа');return}
      if(d.kind==='toy'&&d.original){d.original.color=(d.original.color+1)%5;d.original._at=clock;changed();hint('toy','Потяни игрушку за край ёлки, чтобы снять');return}
      if(d.item){
        if(d.part){hint('movePart','Перетащи деталь в сторону, чтобы снять',true);return}
        selected=d.item;menu=null;
        hint('carry',labels[selected.kind]+(parts.includes(selected.kind)?' · Коснись комка':' · Коснись ветки')+' или неба для отмены',true);return
      }
      if(d.kind==='roll'){
        if(d.b){if(double||e.timeStamp-d.start>650)collapse(d.b);else hint('destroy','Двойное нажатие на ком разберёт снеговика');return}
        if(double){powder(p,26);return}
        if(e.timeStamp-d.start>320){roll(d,p);finishRoll(d,e)}
        else {print(p,15,.3);hint('begin','Проведи по снегу, чтобы скатать ком')}
      }
      if(d.kind==='tree')hint('tree','Потяни игрушку или коснись огонька');
      if(d.kind==='sky')hint('cam',touch?'Двумя пальцами двигай двор и меняй масштаб':'Ctrl и перетаскивание — движение · Колёсико — масштаб',true)
    }
    function up(e){
      if(!hands.delete(e.pointerId))return;
      if(pinch){if(!hands.size)pinch=null;return}
      const d=drag;drag=null;if(!d)return;
      if(!d.moved){
        if(d.kind==='wipe'){drag=d;tap(d,e);drag=null}else tap(d,e)
      }else if(d.tmp)finishRoll(d,e);else if(d.item)finishItem(d);
    }
    function cancel(){cancelDrag();pinch=null;hands.clear();lastTap=null}
    surface.addEventListener('pointerdown',down);surface.addEventListener('pointermove',move);
    surface.addEventListener('pointerup',up);surface.addEventListener('pointercancel',cancel);
    surface.addEventListener('lostpointercapture',e=>{if(hands.has(e.pointerId))cancel()});
    function held(){
      const d=drag;if(!d?.moved)return;
      if(d.tmp){
        if(d.snap)spot(d.place.x,d.place.y,d.tmp.r*1.5,d.tmp.r,'#fff9');
        for(const b of [d.tmp,...d.group.slice(1)]){
          const a=b===d.tmp?b:{...b,x:b.x+d.tmp.x-d.b.x,y:b.y+d.tmp.y-d.b.y};
          snowball(a);for(const part of a.parts)paintPart({...part,_b:a})
        }
      }
      if(d.kind==='toy')jewel({...d.item,...d.now},true);
      if(d.kind==='part')paintPart({...d.item,x:0,y:0,_b:{...d.now,r:target(d.now)?.r||35}})
    }
    function reset(){
      cancel();selected=null;flash={at:clock};fly({x:0,y:450,z:1},1);
      for(const b of state.balls)if(visible(b.x))powder(b,14);
      state=fresh();ice=worn=null;iceTick=-1;
      for(const a of [piles,tracks,falling,flying])a.length=0;
      clearTimeout(saveTimer);saveTimer=0;try{localStorage.removeItem(key);localStorage.removeItem(key+'.prev')}catch{note('Не удалось очистить сохранение')}
    }
    $('#reset-snow').onclick=()=>{dialog.returnValue='';dialog.showModal()};
    dialog.onclose=()=>{if(dialog.returnValue==='reset')reset()};
    const music=soundtrack?new Audio():null;
    if(music){music.preload='none';music.src=soundtrack}
    if(music)music.loop=true;
    $('#again').onclick=()=>{if(!switching){music?.pause();replay()}};
    function draw(now){
      if(!active||document.hidden||heldForTurn)return;
      const elapsed=previous?(now-previous)*.001:0,dt=clamp(elapsed,0,.05);previous=now;clock+=dt;
      tempo+=((elapsed||.016)-tempo)*.03;
      if(tempo>.027)quality=Math.max(.34,quality-.012);else if(tempo<.019)quality=Math.min(lowPower?.65:1,quality+.005);
      air.advance(now,elapsed,w,h);
      camera();flurry(dt);meeting.drift(dt);simulate(dt);
      if(!travel&&!opening&&!drag&&!menu){
        const t=clock-appeared;
        if(t>5.4&&t<6.2)hint('gift','Под ёлкой семь подарков · Открой любой');
        if(t>11&&t<12)hint('side','Справа за ёлкой есть окно для рисования');
        if(t>17&&t<18)hint('snow','Быстро взмахни от снега вверх, чтобы бросить снежок')
      }
      g.setTransform(dpr,0,0,dpr,0,0);background();curtain(false);
      g.save();g.translate(w/2,h/2);g.scale(scale(),scale());g.translate(-cam.x,-cam.y);
      if(visible(1135,315))cabin();
      terrain();
      if(visible(0,390)){
        if(flash)g.globalAlpha=smooth((clock-flash.at)/.75);
        fir();g.globalAlpha=1;
        for(const b of parcels)parcel(b);
        for(const c of containers)container(c)
      }
      if(flash&&clock-flash.at>.8)flash=null;
      people();held();g.restore();winterCorners();curtain(true);shelf();showNote();meeting.draw();meeting.paintSnow();
      raf=requestAnimationFrame(draw)
    }
    function open(soften=false){
      root.style.transitionDuration=soften?'1.35s':'';root.hidden=false;active=true;measure();previous=0;appeared=clock;
      root.getBoundingClientRect();root.classList.add('active');music?.play().catch(()=>{});
      if(loadError)note('Сохранение повреждено. Загружена доступная версия двора.');
      hint('start',touch?'Двигай и приближай двумя пальцами · Катай снег одним':'Ctrl и перетаскивание — движение · Колёсико — масштаб');
      cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)
    }
    function close(){
      cancel();active=false;menu=null;music?.pause();if(saveTimer)save();
      cancelAnimationFrame(raf);root.style.transitionDuration='';root.classList.remove('active');
      setTimeout(()=>{if(!active){root.hidden=true;surface.width=surface.height=1;ice=worn=cityView=null}},720)
    }
    window.addEventListener('resize',()=>{if(active){cancel();measure()}});
    window.addEventListener('pagehide',()=>{if(saveTimer)save()});
    document.addEventListener('visibilitychange',()=>{
      cancelAnimationFrame(raf);if(!active)return;cancel();previous=0;
      if(document.hidden||heldForTurn){music?.pause();if(saveTimer)save()}else{music?.play().catch(()=>{});raf=requestAnimationFrame(draw)}
    });
    return {open,close,note,orientation(stop){if(!active)return;cancelAnimationFrame(raf);previous=0;if(stop){cancel();music?.pause()}else if(!document.hidden){music?.play().catch(()=>{});raf=requestAnimationFrame(draw)}}}
  }
  const yard=makeYard();

  let elapsed = 0, last, drawn = -1,mainFrame=0;
  let lastBoot=document.getElementById('boot');
  const handset=matchMedia('(pointer:coarse), (hover:none) and (max-width:1024px)');
  const portrait=matchMedia('(orientation:portrait)');
  const turn=document.createElement('dialog');
  turn.id='rotate-phone';
  turn.innerHTML='<svg viewBox="0 0 100 90" width="105" fill="none" stroke="#f1d7ae" stroke-width="2.4" stroke-linecap="round"><rect x="14" y="38" width="72" height="39" rx="7"/><path d="M78 54v7 M24 29Q39 4 70 21l-4-11 M70 21l-12 3"/></svg><p>Поверни телефон горизонтально</p><button hidden>Продолжить</button>';
  turn.style.cssText='inset:0;box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;padding:15vh 7vw 0;border:0;text-align:center;background:radial-gradient(ellipse at center,#17334c,#07152c);color:#fff9ef;font:italic 24px Georgia;margin:0;touch-action:none';
  document.body.append(turn);
  turn.oncancel=e=>e.preventDefault();
  const playAgain=turn.querySelector('button');
  playAgain.style.cssText='border:1px solid #dfc392;background:none;color:inherit;padding:10px 20px;border-radius:25px;font:inherit';
  let heldForTurn=false,resumeSong=false,pausedMotion=[];
  const needsTurn=()=>portrait.matches&&(handset.matches||navigator.maxTouchPoints>0&&window.screen.width<=1024);
  function orientation(){
    if(needsTurn()){
      turn.querySelector('p').textContent='Поверни телефон горизонтально';playAgain.hidden=true;
      if(!turn.open)turn.showModal();
      if(!heldForTurn){
        heldForTurn=true;resumeSong=!song.paused&&!song.ended;
        song.pause();pauseReel();yard.orientation(true);
        pausedMotion=(document.getAnimations?.()||[]).filter(a=>a.playState==='running'&&a.effect?.target?.closest('#winter-play,#intro'));
        pausedMotion.forEach(a=>a.pause())
      }
    }else if(heldForTurn){
      const run=resumeSong&&!inWinter;
      heldForTurn=false;resumeSong=false;turn.close();last=undefined;
      fillQueue();
      pausedMotion.forEach(a=>{if(a.playState==='paused')a.play()});pausedMotion=[];
      yard.orientation(false);
      if(!inWinter){cancelAnimationFrame(mainFrame);mainFrame=requestAnimationFrame(frame)}
      if(run)song.play().catch(()=>{
        if(inWinter||needsTurn())return;
        turn.querySelector('p').textContent='Продолжим?';playAgain.hidden=false;
        if(!turn.open)turn.showModal()
      })
    }
  }
  playAgain.onclick=()=>{if(!needsTurn())song.play().then(()=>turn.close()).catch(()=>{})};
  if(portrait.addEventListener)portrait.addEventListener('change',orientation);
  else portrait.addListener(orientation);
  window.addEventListener('resize',orientation);
  song.addEventListener('play',()=>{if(heldForTurn){resumeSong=true;song.pause()}});
  orientation();

  // Use the intro clock so rotating or hiding the phone also holds the queue.
  const steps=[
    [1,()=>{source.src='heart_high_quality.png'}],
    [2,()=>{song.preload='auto';song.src=song.dataset.src;song.load()}],
    [2.5,()=>advanceQueue(0)],
    ...parcelLoaders.map((load,i)=>[3+i*.82,load]),
    [9,()=>{spruce.src=spruce.dataset.src}],

  ];
  let nextStep=0;
  function warmIntro(){
    if(document.hidden||pressed!==null)return;
    while(nextStep<steps.length && elapsed>=steps[nextStep][0]*(reduced?.58:1)){
      steps[nextStep++][1]();
    }
  }
  function frame(now) {
    if(inWinter||heldForTurn)return;
    const dt = last == null ? 0 : Math.min(.08, (now - last) / 1000);
    last = now;
    if(pressed!==null&&!song.ended&&!movieReady(now)){mainFrame=requestAnimationFrame(frame);return}
    if (pressed!==null && !song.ended && song.currentTime===lastSongTime && lastVerseTime===lastSongTime && !DEBUG_SCENES) {
      mainFrame=requestAnimationFrame(frame);
      return;
    }
    if(lastBoot){lastBoot.remove();lastBoot=null}
    air.advance(now,dt,width,height);
    elapsed += dt;
    warmIntro();
    if(elapsed>=2.5&&pressed===null&&location.protocol==='file:'&&!reel.size)cueVideo(0);
    cues.forEach(([start, end], i) => {
      if (elapsed < start || lines[i].hidden) return;
      fadeLetters(i, elapsed - start, elapsed - end);
    });
    const age = elapsed - ignition;
    if (age >= 0 && age < 1) heart.style.opacity = smooth(age / .7);
    if (!story.hidden && age >= 0 && elapsed - drawn >= 1/30) {
      flame(age);
      drawn = elapsed;
    }
    const snowDt=pressed===null || song.ended ? dt : Math.max(0,Math.min(.08,song.currentTime-lastSongTime));
    const speed=pressed===null ? 1 : 1-.63*ramp(song.currentTime,177,181);
    if(pressed===null || song.currentTime<23.2 || song.currentTime>=204) snowfall(elapsed, snowDt*speed*(reduced?.4:1), smooth(age / 1.3) * (pressed === null ? 1 : 1-smooth(song.currentTime/.86)));
    stageTwo();
    mainFrame=requestAnimationFrame(frame);
  }
  function layout() { if(inWinter)return; resize(); layoutStage(); sizeClip(); }
  layout();

  spruce.addEventListener('load',prepareTree,{once:true});
  window.addEventListener('resize', layout);
  document.addEventListener('visibilitychange', () => { last = undefined; });
  if (DEBUG_SCENES) {
    for(const [,load] of steps)load();nextStep=steps.length;
    const selected=score.find(item=>item.id===DEBUG_SCENES);
    if (selected) {
      const preview=()=>{
        pressed=0;
        group.hidden=story.hidden=openButton.hidden=true;
        firstLanding=0; elapsed=60; readyToOpen=true;
        song.currentTime=(selected.start+selected.end)/2;
        seedStorm();
      };
      if (song.readyState) preview();
      else song.addEventListener('loadedmetadata',preview,{once:true});
    }
  }
  mainFrame=requestAnimationFrame(frame);
})();
