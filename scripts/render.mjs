import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill,getVideoMetadata} from '@remotion/renderer';
import {existsSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {loadEpisode} from './episodes.mjs';
import {syncEpisodes} from './sync-episodes.mjs';
syncEpisodes();
const mode=process.argv[2]??'preview';
if(!['preview','final','still'].includes(mode))throw Error('Gunakan preview, final, atau still.');
const episode=loadEpisode(process.argv[3]);
const outputDir=path.resolve('outputs',episode.id);
mkdirSync(outputDir,{recursive:true});mkdirSync('work',{recursive:true});
const audioDir=`episodes/${episode.id}/audio`;
const pick=(name)=>['wav','mp3'].map(ext=>`${audioDir}/${name}.${ext}`).find(file=>existsSync(path.join('public',file)))??null;
const voiceClips=episode.cues.map(cue=>({file:pick(`vo-${cue.id}`),startFrame:cue.startFrame,durationInFrames:cue.endFrame-cue.startFrame}));
const clipCount=voiceClips.filter(c=>c.file).length;
if(clipCount>0&&clipCount!==episode.cues.length)throw Error(`VO parsial: ${clipCount}/${episode.cues.length} clip. Lengkapi vo-01 sampai vo-${episode.cues.at(-1).id}.`);
const voFile=clipCount?null:pick('vo');
if(mode==='final'&&!voFile&&!clipCount)throw Error(`VO final belum ada di public/${audioDir}. Generate VO dan kirim ke chat untuk penyelarasan.`);
for(const clip of voiceClips.filter(c=>c.file)){
 const metadata=await getVideoMetadata(path.resolve('public',clip.file));
 if(metadata.durationInSeconds>clip.durationInFrames/episode.fps+.04)throw Error(`VO ${clip.file} melebihi slot; perbaiki sebelum render, jangan dipotong diam-diam.`);
}
if(voFile){
 const metadata=await getVideoMetadata(path.resolve('public',voFile));
 if(metadata.durationInSeconds>episode.durationInFrames/episode.fps+.04)throw Error('VO melebihi durasi episode. Selaraskan cue sebelum render.');
}
const props={episode,showCaptions:true,showDraftLabel:mode!=='final',soundDesign:true,voFile,musicFile:pick('music'),voiceClips:clipCount?voiceClips:[]};
const browserExecutable=process.env.REMOTION_BROWSER_EXECUTABLE||undefined;
const serveUrl=await bundle({entryPoint:path.resolve('src/index.tsx'),outDir:path.resolve('work/bundle')});
const composition=await selectComposition({serveUrl,id:episode.compositionId,inputProps:props,browserExecutable});
if(mode==='still'){
 for(const frame of episode.stillFrames)await renderStill({serveUrl,composition,frame,output:path.join(outputDir,`frame-${frame}.png`),inputProps:props,browserExecutable});
}else{
 const outputLocation=path.join(outputDir,`${mode}.mp4`);let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',outputLocation,inputProps:props,browserExecutable,scale:mode==='preview'?2/3:1,concurrency:2,crf:20,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p!==last){last=p;console.log(`Render ${p}%`);}}});
 console.log(outputLocation);
}
