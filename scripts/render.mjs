import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import {existsSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const mode=process.argv[2]??'preview';
if(!['preview','final','still'].includes(mode))throw Error('Gunakan preview, final, atau still.');
mkdirSync('outputs',{recursive:true});mkdirSync('work',{recursive:true});
const vo=existsSync('public/vo.wav')?'vo.wav':existsSync('public/vo.mp3')?'vo.mp3':null;
if(mode==='final'&&!vo)throw Error('VO final belum ada. Letakkan rekaman di public/vo.wav atau public/vo.mp3; atau gunakan render:preview.');
const props={showCaptions:true,showDraftLabel:mode!=='final',soundDesign:true,voFile:vo,musicFile:existsSync('public/music.mp3')?'music.mp3':null};
// Dedicated headless renderer; never uses the user's browser profile.
const browserExecutable=process.env.REMOTION_BROWSER_EXECUTABLE||undefined;
const serveUrl=await bundle({entryPoint:path.resolve('src/index.tsx'),outDir:path.resolve('work/bundle')});
const composition=await selectComposition({serveUrl,id:'PanggilanDariDapur',inputProps:props,browserExecutable});
if(mode==='still'){
 for(const frame of [60,270,480,720,960,1155])await renderStill({serveUrl,composition,frame,output:path.resolve(`outputs/frame-${frame}.png`),inputProps:props,browserExecutable});
}else{
 const outputLocation=path.resolve(`outputs/panggilan-dari-dapur-${mode}.mp4`);
 let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',outputLocation,inputProps:props,browserExecutable,scale:mode==='preview'?.6666666667:1,concurrency:2,crf:20,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p!==last){last=p;console.log(`Render ${p}%`);}}});
 console.log(outputLocation);
}
