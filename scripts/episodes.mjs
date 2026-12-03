import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
export const DEFAULT_EPISODE='001-panggilan-dari-dapur';
export const registry=()=>JSON.parse(readFileSync('episodes/index.json','utf8'));
export function loadEpisode(id=DEFAULT_EPISODE){
 const item=registry().find(e=>e.id===id);
 if(!item)throw Error(`Episode tidak dikenal: ${id}. Gunakan npm run episodes.`);
 if(item.status!=='ready')throw Error(`Episode ${id} masih ${item.status}; belum punya adegan siap render.`);
 const ep=JSON.parse(readFileSync(path.join('episodes',id,'episode.json'),'utf8'));
 if(ep.id!==id)throw Error('ID episode tidak cocok dengan registry.');
 if(!['kitchen-call','roof-steps'].includes(ep.template))throw Error('Template episode belum diimplementasikan.');
 if(!Number.isInteger(ep.fps)||ep.fps<=0||!Number.isInteger(ep.durationInFrames)||ep.durationInFrames<=0)throw Error('FPS/durasi harus integer positif.');
 if(ep.width!==1080||ep.height!==1920)throw Error('Template kitchen-call memakai koordinat 1080 × 1920.');
 const seen=new Set();let end=0;
 for(const cue of ep.cues){
  if(seen.has(cue.id)||!/^\d{2}$/.test(cue.id))throw Error('ID cue tidak valid/duplikat.');seen.add(cue.id);
  if(cue.startFrame!==end||!Number.isInteger(cue.startFrame)||!Number.isInteger(cue.endFrame)||cue.endFrame<=cue.startFrame)throw Error(`Timeline bolong/overlap pada cue ${cue.id}.`);
  if(!['wide','close','phone','room','door'].includes(cue.shot))throw Error('Shot tidak didukung.');
  if(!cue.voice||!cue.text)throw Error('Cue perlu narasi dan subtitle.');
  end=cue.endFrame;
 }
 if(end!==ep.durationInFrames)throw Error('Cue terakhir harus berakhir pada frame terakhir episode.');
 for(const asset of Object.values(ep.assets)){
  const full=path.resolve('public',asset);
  if(!full.startsWith(path.resolve('public')+path.sep)||!existsSync(full))throw Error(`Aset hilang/tidak valid: ${asset}`);
 }
 return ep;
}
if(process.argv[1]?.endsWith('episodes.mjs')){
 for(const entry of registry()){if(entry.status==='ready')loadEpisode(entry.id);console.log(`${entry.id} | ${entry.status} | ${entry.title}`);}
}
