// Offline preview: projects and depth-sorts 3D ellipsoid centers onto Canvas2D.
// This deliberately approximates covariance and alpha; Spark is the actual 3DGS renderer.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);};
export function preview(container,world){
 const canvas=document.createElement('canvas'); container.replaceChildren(canvas);const ctx=canvas.getContext('2d',{alpha:false});
 let yaw=.39,pitch=.39,zoom=1,drag=null,frame=0,destroyed=false;const sprites=new Map();
 function sprite(color){if(sprites.has(color))return sprites.get(color);const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const grad=g.createRadialGradient(16,16,0,16,16,16);grad.addColorStop(0,color);grad.addColorStop(.48,color+'c0');grad.addColorStop(1,color+'00');g.fillStyle=grad;g.fillRect(0,0,32,32);sprites.set(color,c);return c;}
 function draw(){
  frame=0;if(destroyed)return;const dpr=Math.min(devicePixelRatio,1.5), w=container.clientWidth,h=container.clientHeight;canvas.width=Math.max(1,w*dpr);canvas.height=Math.max(1,h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#17251e');bg.addColorStop(1,'#101a16');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const forward=norm([-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
  const target=[0,1.5,-.2], scale=Math.min(w/19,h/12)*zoom, items=[];
  for(const s of world.splats){ const p=s.p.map((v,i)=>v-target[i]);const x=w*(w<600?.5:.57)+dot(p,right)*scale,y=h*.49-dot(p,up)*scale;
    const sx=Math.max(.6,Math.hypot(...s.s.map((v,i)=>v*right[i]))*scale*2.8),sy=Math.max(.6,Math.hypot(...s.s.map((v,i)=>v*up[i]))*scale*2.8);
    if(x+sx<0||x-sx>w||y+sy<0||y-sy>h)continue;items.push({s,x,y,sx,sy,z:dot(p,forward)});
  }
  items.sort((a,b)=>b.z-a.z); for(const {s,x,y,sx,sy,z} of items){ctx.globalAlpha=s.a*Math.max(.42,Math.min(1,.92-z*.018));ctx.drawImage(sprite(s.c),x-sx/2,y-sy/2,sx,sy);}
  ctx.globalAlpha=1;const light=ctx.createRadialGradient(w*.57,h*.55,0,w*.57,h*.55,h*.62);light.addColorStop(0,'#eec1790e');light.addColorStop(1,'#07120d55');ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  window.__worldforgeReady=true;window.__worldforgeMetrics={splats:world.splats.length,renderer:'canvas-preview',visible:items.length};
 }
 const queue=()=>{if(!frame&&!destroyed)frame=requestAnimationFrame(draw)};
 canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;pitch=Math.max(.12,Math.min(1.15,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];queue()});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(2.5,zoom*Math.exp(-e.deltaY*.001)));queue()},{passive:false});window.addEventListener('resize',queue);draw();
 return {dispose(){destroyed=true;if(frame)cancelAnimationFrame(frame);window.removeEventListener('resize',queue);canvas.remove();}};
}
