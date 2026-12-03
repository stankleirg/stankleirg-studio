// Equivalent raster cutout preview for environments that cannot launch Chromium.
import sharp from 'sharp';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import {loadEpisode} from './episodes.mjs';

const episode=loadEpisode(process.argv.slice(2).find(arg=>!arg.startsWith('--')));
const outputDir=path.join('outputs',episode.id);
mkdirSync(outputDir,{recursive:true});
const cues=episode.cues.map(c=>({...c,from:c.startFrame/episode.fps,to:c.endFrame/episode.fps}));
const effects=Object.fromEntries(Object.entries(episode.effects).map(([k,v])=>[k,v/episode.fps]));
const [bg,sprite]=await Promise.all([
 sharp(path.join('public',episode.assets.background)).resize(720,1280,{fit:'cover'}).png().toBuffer(),
 sharp(path.join('public',episode.assets.character)).resize(2280,760).png().toBuffer()
]);
const bgUri='data:image/png;base64,'+bg.toString('base64');
const spriteUri='data:image/png;base64,'+sprite.toString('base64');
const logoUri='data:image/png;base64,'+readFileSync(path.join('public',episode.assets.logo)).toString('base64');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const lerp=(t,a,b,x,y)=>x+(y-x)*Math.max(0,Math.min(1,(t-a)/(b-a)));
const text=(s,x,y,size,color='#fff4e3',anchor='middle',weight=700)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
function frame(t){
 const cue=cues.find(c=>t>=c.from&&t<c.to),local=cue?t-cue.from:0;
 const phone=cue?.shot==='phone',room=cue?.shot==='room';
 const close=cue?.shot==='close';
 const final=cue?.shot==='door';
 const worried=cue?.expression==='worried',phase=t%4.8;
 const pose=worried?2:phase>3.2&&phase<3.35?1:0;
 const scale=close?1.65:1.28;
 const figureX=final?350:close?-140:-135,figureY=close?640:850;
 const breath=Math.sin(t*2.1)*3;
 const zoom=1+lerp(local,0,4,0,.045);
 const doorMovement=Math.sin((t-effects.doorStart)*8)*lerp(t,effects.doorStart,effects.doorEnd,0,13);
 const shadow=lerp(t,effects.shadowStart,effects.shadowEnd,0,.58);
 let scene='';
 if(phone){
  const shake=Math.sin(t*65)*3.5;
  scene=`<image href="${bgUri}" width="1080" height="1920" opacity=".4"/>
  <g transform="translate(${shake} 0) rotate(-8 540 960)"><rect x="260" y="420" width="560" height="1010" rx="65" fill="url(#phone)" stroke="#0b1116" stroke-width="18"/>
  <rect x="465" y="440" width="150" height="30" rx="15" fill="#091016"/>
  ${text('PANGGILAN MASUK',540,610,28,'#becac2')}${text('Ibu',540,750,108)}
  <circle cx="540" cy="940" r="90" fill="#29464c" stroke="#6c8785" stroke-width="3"/><circle cx="540" cy="919" r="28" fill="#bcc9bf"/><path d="M490 990 Q490 949 540 949 Q590 949 590 990" fill="#bcc9bf"/>
  <circle cx="410" cy="1240" r="48" fill="#b45d50"/><circle cx="670" cy="1240" r="${55+Math.sin(t*7)*6}" fill="#78a99533"/><circle cx="670" cy="1240" r="48" fill="#78a995"/></g>`;
 }else{
  const roomTransform=room?'translate(-130 -140) scale(1.45)':'';
  const door=`<g><path d="M-30 520L270 540L270 1760L-30 1810Z" fill="#183037" stroke="#101e25" stroke-width="13"/><path d="M8 590L222 605L222 1670L8 1695Z" fill="#1c383d" stroke="#10272e" stroke-width="7"/><g transform="rotate(${doorMovement} 225 1090)"><ellipse cx="225" cy="1090" rx="12" ry="32" fill="#a38b5d"/><rect x="152" y="1080" width="82" height="16" rx="7" fill="#c3aa77" stroke="#423a28" stroke-width="3"/></g></g>`;
  const figure=`<g transform="translate(${figureX} ${figureY+breath}) translate(380 684) scale(${scale}) rotate(${Math.sin(t*.8)*.35}) translate(-380 -684)"><g clip-path="url(#spriteClip)"><image href="${spriteUri}" x="${-pose*760}" y="0" width="2280" height="760"/></g></g>`;
  scene=`<g transform="translate(540 960) scale(${zoom}) translate(-540 -960)"><g transform="${roomTransform}"><image href="${bgUri}" width="1080" height="1920"/>
  <g opacity="${shadow}" fill="#27251e" filter="url(#soft)"><ellipse cx="872" cy="660" rx="49" ry="62"/><path d="M835 707Q870 685 909 714L956 970L800 980Z"/></g></g>
  ${room?'':final?figure+door:figure}
  ${room?'':'<path d="M0 1400Q540 1378 1080 1400L1080 1920L0 1920Z" fill="#132d32"/><path d="M0 1400Q540 1378 1080 1400L1080 1430Q540 1408 0 1430Z" fill="#35514e"/><path d="M0 1570L1080 1560M0 1770L1080 1778" stroke="#244147" stroke-width="3" opacity=".7"/>'}
  ${t>effects.flickerStart&&t<effects.flickerEnd&&Math.sin(t*61)>0?'<rect width="1080" height="1920" fill="#07191b" opacity=".28"/>':''}</g>`;
 }
 const lines=cue?.text.split('\n')??[];
 const capY=lines.length>1?1480:1510;
 const opacity=cue?Math.min(lerp(local,0,.13,0,1),lerp(t,cue.to-.12,cue.to,1,0)):0;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 1080 1920">
 <defs><clipPath id="spriteClip"><rect width="760" height="760"/></clipPath><linearGradient id="phone" x2="1" y2="1"><stop stop-color="#284650"/><stop offset="1" stop-color="#0e1d26"/></linearGradient><radialGradient id="vignette"><stop offset=".3" stop-color="#031019" stop-opacity="0"/><stop offset="1" stop-color="#031019" stop-opacity=".6"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="12"/></filter><linearGradient id="caption"><stop stop-color="#09181b" stop-opacity="0"/><stop offset=".12" stop-color="#09181b" stop-opacity=".92"/><stop offset=".88" stop-color="#09181b" stop-opacity=".92"/><stop offset="1" stop-color="#09181b" stop-opacity="0"/></linearGradient></defs>
 <rect width="1080" height="1920" fill="#102027"/><g opacity="${lerp(t,effects.fadeStart,effects.fadeEnd,1,0)}">${scene}<rect width="1080" height="1920" fill="url(#vignette)"/>
 <svg x="75" y="55" width="220" height="165" viewBox="330 80 1050 790" overflow="hidden" opacity="0.7"><image href="${logoUri}" width="1697" height="927"/></svg>
 ${text('PREVIEW · TANPA VO',1000,110,19,'#bdccc7','end')}
 ${t<cues[0].to?`<g opacity="${lerp(t,0,.4,0,1)}">${text(episode.titleLines[0],75,350,83,'#fff4e3','start')}${text(episode.titleLines[1],75,445,83,'#e6b575','start')}</g>`:''}
 <g opacity="${opacity}"><rect x="65" y="${capY-65}" width="950" height="${lines.length*64+65}" fill="url(#caption)"/>
 ${cue?.speaker&&cue.speaker!=='NARATOR'?text(cue.speaker,530,capY-85,23,'#e3bc80'):''}
 ${lines.map((line,i)=>text(line,530,capY+i*64,t<cues[0].to?49:46)).join('')}</g></g></svg>`;
}

const still=process.argv.includes('--stills');
if(still){
 for(const [i,t] of episode.stillFrames.map(f=>f/episode.fps).entries()){
   await sharp(Buffer.from(frame(t))).png().toFile(path.join(outputDir,`native-frame-${i+1}.png`));
 }
 console.log('Six preview frames saved.');
}else{
 const compositor=path.resolve('node_modules/@remotion/compositor-darwin-arm64');
 const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='darwin'?path.join(compositor,'ffmpeg'):'ffmpeg');
 const output=path.join(outputDir,'preview-native.mp4');
 const proc=spawn(ffmpeg,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','png','-framerate','30','-i','pipe:0','-i',path.join('public',episode.assets.sound),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-af','volume=0.65','-movflags','+faststart','-shortest',output],{env:{...process.env,DYLD_LIBRARY_PATH:compositor},stdio:['pipe','inherit','inherit']});
 const completion=once(proc,'exit');
 proc.stdin.on('error',()=>{});
 for(let start=0;start<episode.durationInFrames;start+=6){
  const frames=await Promise.all(Array.from({length:Math.min(6,episode.durationInFrames-start)},(_,i)=>sharp(Buffer.from(frame((start+i)/episode.fps))).removeAlpha().png({compressionLevel:1}).toBuffer()));
  for(const pixels of frames)if(!proc.stdin.write(pixels))await once(proc.stdin,'drain');
  if(start%120===0)console.log(`Native render ${Math.round(start/episode.durationInFrames*100)}%`);
 }
 proc.stdin.end();
 const [code]=await completion;if(code!==0)throw Error('FFmpeg failed: '+code);
 console.log(path.resolve(output));
}
