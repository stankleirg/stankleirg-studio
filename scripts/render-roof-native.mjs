// Same SVG scene as Remotion, rendered locally without Chromium.
import sharp from 'sharp';
import path from 'node:path';
import {readFileSync,mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {loadEpisode} from './episodes.mjs';
import {roofScene} from '../src/scenes/roof-scene.mjs';
const episode=loadEpisode(process.argv.slice(2).find(a=>!a.startsWith('--'))??'002-atap-kontrakan');
const out=path.join('outputs',episode.id);mkdirSync(out,{recursive:true});
const data=file=>'data:image/png;base64,'+readFileSync(path.join('public',file)).toString('base64');
const assets={background:data(episode.assets.background),character:data(episode.assets.character)};
const frame=t=>sharp(Buffer.from(roofScene(t,episode,assets))).removeAlpha().png({compressionLevel:1}).toBuffer();
if(process.argv.includes('--stills')){
 for(const f of episode.stillFrames)await sharp(await frame(f/episode.fps)).png().toFile(path.join(out,`frame-${f}.png`));
 console.log('Saved roof-story stills.');
}else{
 const compositor=path.resolve('node_modules/@remotion/compositor-darwin-arm64');
 const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='darwin'?path.join(compositor,'ffmpeg'):'ffmpeg');
 const output=path.join(out,'final-native-1080p.mp4');
 const proc=spawn(ffmpeg,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','png','-framerate',String(episode.fps),'-i','pipe:0','-i',path.join(out,'vo-sfx-mix.wav'),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',output],{env:{...process.env,DYLD_LIBRARY_PATH:compositor},stdio:['pipe','inherit','inherit']});
 const completion=once(proc,'exit');proc.stdin.on('error',()=>{});
 for(let start=0;start<episode.durationInFrames;start+=4){
  const frames=await Promise.all(Array.from({length:Math.min(4,episode.durationInFrames-start)},(_,i)=>frame((start+i)/episode.fps)));
  for(const pixels of frames)if(!proc.stdin.write(pixels))await once(proc.stdin,'drain');
  if(start%120===0)console.log(`Render ${Math.round(start/episode.durationInFrames*100)}%`);
 }
 proc.stdin.end();const [code]=await completion;if(code!==0)throw Error(`FFmpeg exited ${code}`);console.log(path.resolve(output));
}
