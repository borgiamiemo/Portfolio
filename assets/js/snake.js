(() => {
  const button = document.querySelector('#game');
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const pause = document.querySelector('#pause');
  const score = document.querySelector('#score');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M62 333 C129 494 480 439 458 307 C437 180 106 329 138 164 C155 76 286 89 371 113');
  const size = .76;
  const length = path.getTotalLength();
  const rest = Array.from({length: 401}, (_,i) => {
    const {x,y} = path.getPointAtLength(length*i/400);
    return {x: 300+(x-300)*size, y: 240+(y-240)*size};
  });
  let time = 0, last = 0, points = 0, target, journey, frame;
  let idleStart = -1;
  let body = rest, paused = reduced.matches, visible = true;
  const orange = '#fa702f';
  const blue = '#254fdd';
  const ivory = '#fff6db';
  const ink = '#161a28';

  function oval(x,y,w,h,color,angle=0) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function fly(x,y,size,phase) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    ctx.rotate(.45*Math.sin(phase));
    const flap = .55 + .22*Math.cos(phase*7);
    for(const side of [-1,1]) {
      oval(side*8,-8,6,12,ivory,side*flap);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.shadowColor = '#ff9929';
    ctx.shadowBlur = 12;
    oval(0,4,8,10,orange);
    ctx.shadowBlur = 0;
    oval(0,-3,6,5,ink);
    ctx.restore();
  }

  const diamond = new Path2D('M-11 0 Q-3 -3 0 -15 Q3 -3 11 0 Q3 3 0 15 Q-3 3 -11 0');

  function snake() {
    const radius = i => size*(2+25*Math.min(1,Math.pow(i/150,.75)));
    // Draw the tapered underside first so the silhouette stays continuous.
    for (const [offset,color] of [[4,'#173799'],[0,blue]]) {
      for(let i=0;i<body.length;i++) {
        const {x,y} = body[i];
        oval(x,y+offset,radius(i),radius(i),color);
      }
    }
    for(let i=37;i<385;i+=19){
      const p=body[i], prev=body[i-1];
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.y-prev.y,p.x-prev.x));
      ctx.scale(radius(i)/27,radius(i)/27);
      ctx.fillStyle=ivory;
      ctx.fill(diamond);
      oval(20,-12,3,3,'#91b9ff');
      oval(20,12,3,3,'#91b9ff');
      ctx.restore();
    }
    const head=body[400], neck=body[394];
    ctx.save();
    ctx.translate(head.x,head.y);
    ctx.scale(size,size);
    ctx.rotate(Math.atan2(head.y-neck.y,head.x-neck.x));
    ctx.strokeStyle=orange;
    ctx.lineWidth=4;
    ctx.lineCap='round';
    ctx.translate(Math.sin(time*5)*5,0);
    ctx.stroke(new Path2D('M20 0 Q52 8 68 -5 L81 -15 M68 -5 L82 1'));
    ctx.restore();
    ctx.save();
    ctx.translate(head.x,head.y);
    ctx.scale(size,size);
    ctx.rotate(Math.atan2(head.y-neck.y,head.x-neck.x));
    oval(0,4,44,35,'#173799');
    oval(0,0,44,35,blue);
    for(const side of [-1,1]){
      oval(4,side*22,13,12,ivory);
      oval(9,side*22,6.6,7.5,ink);
      oval(11,side*22-3,2,2,'white');
      oval(33,side*7,3,2,ink);
    }
    ctx.restore();
  }

  // Keep the entire trail, including the current body when a click changes direction.
  // Advancing a fixed-length window along it moves the tail as soon as the head moves.
  function chase(food) {
    const trail = [];
    let distance = 0;
    function append(p) {
      const prev = trail.at(-1);
      const step = prev ? Math.hypot(p.x-prev.x,p.y-prev.y) : 0;
      if (prev && step < .001) return;
      distance += step;
      trail.push({...p,distance});
    }
    function curve(c1,c2,end) {
      const start = trail.at(-1);
      for (let i=1;i<=180;i++) {
        const t=i/180, u=1-t;
        const coord=k=>u**3*start[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t**3*end[k];
        append({x:coord('x'),y:coord('y')});
      }
    }
    const ahead = (a,b,len) => {
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      return {
        x:Math.max(34,Math.min(566,b.x+len*Math.cos(angle))),
        y:Math.max(34,Math.min(446,b.y+len*Math.sin(angle)))
      };
    };
    body.forEach(append);
    const span=distance;
    const head=body.at(-1);
    const turn=Math.min(85,Math.hypot(food.x-head.x,food.y-head.y)*.5);
    const side=food.y>240 ? -1 : 1;
    curve(ahead(body.at(-7),head,turn),{x:food.x,y:food.y+side*turn},food);
    const bite=distance;
    curve({x:food.x,y:Math.max(35,Math.min(445,food.y-side*90))},
          ahead(rest[6],rest[0],95),rest[0]);
    rest.forEach(append);
    journey={trail,span,bite,end:distance,position:span};
    target=food;
  }

  function update(dt) {
    if (!journey) {
      const amplitude=Math.min(1,(time-idleStart)*2);
      body=rest.map(({x,y},i)=>({
        x:x+6*amplitude*Math.sin(time*1.35+i*.025),
        y:y+8*amplitude*Math.sin(time*1.6+i*.03)
      }));
      return;
    }
    const {trail,span,bite,end}=journey;
    const remaining=end-journey.position;
    journey.position+=Math.min(remaining,dt*Math.min(520,115+remaining*3));
    if (target && journey.position>=bite-12) {
      score.textContent=String(++points).padStart(2,'0');
      target=null;
    }
    let j=1;
    body=rest.map((_,i)=>{
      const d=journey.position-span*(1-i/400);
      while(j<trail.length-1 && trail[j].distance<d) j++;
      const a=trail[j-1], b=trail[j];
      const f=(d-a.distance)/(b.distance-a.distance);
      return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
    });
    if (journey.position>=end) {
      journey=null;
      idleStart=time;
    }
  }

  function draw(now) {
    const dt=last ? Math.min((now-last)/1000,.04) : 0;
    last=now;
    time+=dt;
    if (!paused) update(dt);
    ctx.clearRect(0,0,600,480);
    ctx.setLineDash([3,7]);
    ctx.strokeStyle='#948b79';
    ctx.lineWidth=1.5;
    ctx.stroke(new Path2D('M489 133 C591 75 486 15 485 67 S591 113 547 213 M74 215 C23 188 38 93 86 76 M519 338 Q570 342 555 407'));
    ctx.setLineDash([]);
    snake();
    [[494,137,1],[73,214,.78],[516,342,.9]].forEach(([x,y,s],i)=>{
      const phase=time*2+i*4;
      fly(x+8*Math.sin(phase),y+9*Math.cos(phase),s,phase);
    });
    if(target) fly(target.x,target.y,1.15,time*2);
    if(!paused && visible) frame=requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    pause.setAttribute('aria-pressed',paused);
    last=0;
    draw(performance.now());
  }
  pause.onclick=()=>{paused=!paused;refresh()};
  reduced.onchange=()=>{paused=reduced.matches;refresh()};
  button.onclick=event=>{
    const rect=canvas.getBoundingClientRect();
    if (paused) {
      if (!reduced.matches) {
        paused=false;
      } else {
        score.textContent=String(++points).padStart(2,'0');
        return;
      }
    }
    chase(event.detail ? {
      x:Math.max(45,Math.min(555,(event.clientX-rect.left)*600/rect.width)),
      y:Math.max(45,Math.min(435,(event.clientY-rect.top)*480/rect.height))
    } : {x:490,y:140});
    refresh();
  };
  new ResizeObserver(()=>{
    const scale=Math.min(3,canvas.clientWidth*devicePixelRatio/600);
    if(!scale) return;
    canvas.width=600*scale;
    canvas.height=480*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    refresh();
  }).observe(button);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    refresh();
  }).observe(button);
})();
