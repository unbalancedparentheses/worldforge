// Run against a running Vite server. Captures repeatable candidates and optionally
// asks a vision-capable, OpenAI-compatible endpoint for qualitative feedback.
import { chromium } from 'playwright';
import { mkdir,writeFile,readFile } from 'node:fs/promises';
const base=process.env.WORLDFORGE_URL||'http://127.0.0.1:5173';
const renderer=process.env.WORLDFORGE_RENDERER||'spark';
const seeds=(process.env.SEEDS||'421,422,423').split(',').map(Number);const foliage=[.7,1,1.4];
await mkdir('artifacts',{recursive:true});const browser=await chromium.launch({headless:true});const report=[];
try{for(let i=0;i<seeds.length;i++){
 const seed=seeds[i],f=foliage[i%foliage.length],page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{await page.goto(base+'/?seed='+seed+'&foliage='+f+'&renderer='+renderer);await page.waitForFunction(()=>window.__worldforgeReady,{},{timeout:45000});const metrics=await page.evaluate(()=>window.__worldforgeMetrics);await page.waitForTimeout(1000);const file='artifacts/world-'+i+'-'+seed+'.png';await page.screenshot({path:file});const entry={seed,foliage:f,file,metrics,errors,passed:metrics.renderer===(renderer==='spark'?'spark':'canvas-preview')&&errors.length===0};
 if(process.env.VISION_API_KEY&&process.env.VISION_MODEL){try{const image=(await readFile(file)).toString('base64');const response=await fetch((process.env.VISION_BASE_URL||'https://api.openai.com/v1').replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.VISION_API_KEY},body:JSON.stringify({model:process.env.VISION_MODEL,messages:[{role:'user',content:[{type:'text',text:'Critique this procedural abandoned railway world for composition, atmospheric lighting, geometry readability and detail. Score each out of 10 and suggest three specific generator parameter or code changes. Do not invent visual features.'},{type:'image_url',image_url:{url:'data:image/png;base64,'+image}}]}]})});if(!response.ok)throw new Error('Vision API returned '+response.status);entry.critique=(await response.json()).choices?.[0]?.message?.content;}catch(e){entry.critiqueError=String(e);}}
 report.push(entry);}catch(e){report.push({seed,foliage:f,passed:false,errors:[...errors,String(e)]});}finally{await page.close();}
}}finally{await browser.close();await writeFile('artifacts/report.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));if(report.some(r=>!r.passed))process.exitCode=1;
