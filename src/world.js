// A renderer-independent, deterministic procedural world. Units are meters.
export const DEFAULTS = { seed: 421, density: 1, foliage: 1, warmth: 1 };
const TAU = Math.PI * 2;
export function random(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export function makeWorld(options = {}) {
  const o = {...DEFAULTS, ...options};
  o.density = clamp(Number(o.density) || 1, .25, 2);
  o.foliage = clamp(Number(o.foliage) || 1, .25, 2);
  o.warmth = clamp(Number(o.warmth) || 1, .5, 1.6);
  const r = random(Number(o.seed) || 0), splats = [], anchors = [];
  const uniform = (a,b) => a+(b-a)*r();
  const n = x => Math.max(1, Math.round(x*o.density));
  const pick = a => a[Math.floor(r()*a.length)];
  const earth = ['#373d2b','#55513c','#656044','#302f25','#747053'];
  const leaves = ['#344a30','#43543a','#57633c','#697548','#818553','#263b2b','#a3a16b'];
  const bark = ['#332f27','#52483a','#655b44','#817357'];
  const metal = ['#5a6357','#7d8774','#414a42','#8c9580'];
  const rust = ['#5d4231','#8a6945','#a1865e','#4b3c30'];
  const grass = ['#536443','#82905a','#a5a36a','#c5ba83','#637650'];
  const add = (x,y,z,sx,sy,sz,color,alpha=1,rot=[0,0,0]) => {
    splats.push({p:[x,y,z], s:[sx,sy,sz], c:color, a:alpha, r:rot});
  };
  const height = (x,z) => .07*Math.sin(x*.9)*Math.cos(z*.6);
  // A hard-surface object is represented by oriented surface Gaussians.
  function box(x,y,z,w,h,d,palette,step=.13) {
    const faces = [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
    const dims=[w,h,d], center=[x,y,z];
    for(const [axis,sgn] of faces){
      const u=(axis+1)%3,v=(axis+2)%3, nu=Math.max(1,Math.ceil(dims[u]/step*Math.sqrt(o.density))), nv=Math.max(1,Math.ceil(dims[v]/step*Math.sqrt(o.density)));
      for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){
        const p=[...center], s=[step*.70,step*.70,step*.70];
        p[axis]+=sgn*dims[axis]/2; p[u]+=((i+.5)/nu-.5)*dims[u]+uniform(-.014,.014);p[v]+=((j+.5)/nv-.5)*dims[v]+uniform(-.014,.014);
        s[axis]=.035; s[u]=Math.max(.025,dims[u]/nu*.75); s[v]=Math.max(.025,dims[v]/nv*.75);
        add(...p,...s,pick(palette),.92);
      }
    }
  }
  function strand(a,b,color,width=.035,count=30,sag=0){
    for(let i=0;i<=count;i++){const t=i/count; add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t,width,width,width,color,.95);}
  }
  function tree(x,z,h){
    const y=height(x,z), radius=uniform(.11,.27);
    for(let i=0;i<n(h*38);i++){
      const t=r(), a=r()*TAU, rr=radius*(1-.55*t);
      add(x+Math.cos(a)*rr+.12*Math.sin(t*3),y+t*h,z+Math.sin(a)*rr,.07,.18,.07,pick(bark),.94,[0,0,uniform(-.13,.13)]);
    }
    for(let b=0;b<5;b++){
      const a=r()*TAU, t=uniform(.58,.9), length=uniform(.8,1.6), end=[x+Math.cos(a)*length,y+h*t+.65,z+Math.sin(a)*length];
      strand([x,y+h*t,z],end,pick(bark),.05,18);
      for(let i=0;i<n(100*o.foliage);i++){
        const angle=r()*TAU, rad=Math.sqrt(r())*1.1;
        add(end[0]+Math.cos(angle)*rad,end[1]+uniform(-.6,.6),end[2]+Math.sin(angle)*rad,uniform(.09,.21),uniform(.045,.13),uniform(.09,.22),pick(leaves),uniform(.65,.96),[uniform(-1,1),r()*TAU,uniform(-1,1)]);
      }
    }
    anchors.push({kind:'tree',x,z});
  }
  // Terrain, gravel and undergrowth. The tracks remain clear.
  for(let i=0;i<n(14000);i++){
    const x=uniform(-8,8),z=uniform(-6,6), track=Math.abs(z-2.8)<1.05;
    add(x,height(x,z)-.045,z,uniform(.10,.25),.04,uniform(.10,.25),track?pick(['#56554b','#6b6555','#3b3931']):pick(earth),.96,[0,r()*TAU,0]);
  }
  for(let i=0;i<n(5000*o.foliage);i++){
    const x=uniform(-7.8,7.8),z=uniform(-5.8,5.8);
    if(Math.abs(z-2.8)<1.12 || (Math.abs(x)<2.8&&z>-1.6&&z<1.6))continue;
    const y=height(x,z),h=uniform(.12,.48);
    add(x,y+h*.45,z,uniform(.018,.045),h*.55,.025,pick(grass),.9,[uniform(-.35,.35),r()*TAU,uniform(-.4,.4)]);
  }
  for(let i=0;i<24;i++) { const x=uniform(-7.3,7.3),z=uniform(-5.7,-2.7);tree(x,z,uniform(3.5,6.4)); }
  tree(-6.6,.7,5.6); tree(6.5,.3,6.2);
  // Low, decayed railway platform and twin rails.
  box(0,.09,.05,7.8,.27,3.35,['#5c5b48','#74705a','#45463b'],.18);
  for(let i=0;i<29;i++) box(-7+i*.5,.11,2.8,.24,.15,1.83,bark,.17);
  for(const z of [2.14,3.46]){
    box(0,.25,z,15,.14,.13,rust,.15);
    box(0,.34,z,15,.045,.17,['#a6a598','#6d726c','#c0bfb0'],.16);
  }
  // Weathered equipment shed, siding, windows and old terminal.
  box(-1.2,1.42,-1.8,5.8,2.55,.24,metal,.15);
  box(-4,1.42,-.95,.24,2.55,1.95,metal,.15);
  box(-1.2,2.76,-.98,6.4,.20,2.2,rust,.17);
  for(let i=0;i<11;i++) box(-3.9+i*.52,1.40,-1.64,.065,2.48,.065,['#363c35','#7c7c60'],.15);
  for(const x of [-2.7,-.1]){
    box(x,1.81,-1.62,1.12,.75,.10,['#302f2c','#303d39'],.11);
    for(const dx of [-.57,.57])box(x+dx,1.81,-1.52,.09,.83,.11,rust,.10);
    for(const dy of [-.40,.40])box(x,1.81+dy,-1.52,1.25,.09,.11,rust,.11);
  }
  box(0,.79,.08,.93,1.22,.79,metal,.095);
  box(0,1.47,.04,1.03,.62,.73,['#86907d','#a6a88c','#5b675c'],.08);
  box(0,1.46,.425,.76,.45,.04,['#132b39','#193c52','#205577'],.055);
  for(let j=0;j<4;j++) for(let i=0;i<12;i++) if(r()>.21) add(-.31+i*.055,1.35+j*.07,.461,.022,.012,.009,pick(['#8ee9ff','#4aa5eb','#b2e7ff']),.95);
  box(0,1.11,.49,.75,.09,.29,['#59645b','#8d9986'],.07);
  anchors.push({kind:'terminal',x:0,z:.08});
  for(const [x,z] of [[-2.1,.15],[2.05,-.05],[2.8,-.7]]){
    box(x,.63,z,.6,.95,.58,rust,.11); box(x,1.18,z,.65,.16,.65,metal,.10);
    for(let j=0;j<5;j++)box(x,.40+j*.13,z+.31,.44,.045,.035,['#292e2a','#474b41'],.07);
  }
  // Signal mast and suspended wires.
  box(2.8,1.65,-1.1,.14,3.0,.14,rust,.13);
  box(2.8,2.85,-.95,.42,.67,.28,metal,.09);
  for(let i=0;i<n(60);i++){ const a=r()*TAU,rad=Math.sqrt(r())*.13; add(2.8+Math.cos(a)*rad,2.92+Math.sin(a)*rad,-.785,.026,.026,.018,pick(['#e9a64c','#ffc880','#b77a37']),.85); }
  for(let i=0;i<4;i++)strand([-3.3,2.7,-1.35],[.1,1.05,.1+i*.09], '#514d3c',.027,55,.6+i*.09);
  strand([2.8,3,-1.1],[-4,3,-1.8],'#4b4836',.032,95,.5);
  // Tangled vines down the shed's front, plus illuminated dust.
  for(let j=0;j<13;j++){
    const x=uniform(-3.7,1.4);
    for(let i=0;i<n(85*o.foliage);i++){
      const t=r();add(x+.2*Math.sin(t*9+j)+uniform(-.12,.12),2.73-t*uniform(.8,2.3),-1.45+uniform(-.1,.22),.08,.10,.04,pick(leaves),.86,[0,0,r()*TAU]);
    }
  }
  for(let i=0;i<n(400);i++){
    const x=uniform(-2.7,3.4),y=uniform(.2,3.4),z=uniform(-1.2,1.8);
    add(x,y,z,.018,.018,.018,pick(['#eacb86','#eee0ad','#b3b58a']),uniform(.15,.48)*Math.min(1,o.warmth));
  }
  return {splats,anchors,options:o};
}
