import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
export async function renderSpark(container, world) {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#17251e');
  const camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(8,7,15);
  const renderer=new THREE.WebGLRenderer({antialias:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const spark=new SparkRenderer({renderer});scene.add(spark);
  const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.4,-.2);controls.enableDamping=true;controls.minDistance=6;controls.maxDistance=36;controls.maxPolarAngle=Math.PI*.49;controls.update();
  const center=new THREE.Vector3(),scales=new THREE.Vector3(),q=new THREE.Quaternion(),euler=new THREE.Euler(),color=new THREE.Color();
  const mesh=new SplatMesh({constructSplats(packed){for(const s of world.splats){center.fromArray(s.p);scales.fromArray(s.s);q.setFromEuler(euler.set(...s.r));color.set(s.c);packed.pushSplat(center,scales,q,s.a,color);}}});scene.add(mesh);
  try { await mesh.initialized; } catch(e){ controls.dispose();mesh.dispose();renderer.dispose();throw e; }
  container.replaceChildren(renderer.domElement);
  function resize(){const w=container.clientWidth,h=Math.max(1,container.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
  resize();window.addEventListener('resize',resize);
  renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);window.__worldforgeReady=true;window.__worldforgeMetrics={splats:world.splats.length,renderer:'spark',drawCalls:renderer.info.render.calls};});
  return {dispose(){renderer.setAnimationLoop(null);window.removeEventListener('resize',resize);controls.dispose();mesh.dispose();spark.dispose?.();renderer.dispose();renderer.domElement.remove();}};
}
