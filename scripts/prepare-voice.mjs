// Recreate aligned clips from the user-supplied original, preserving spoken speed.
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {loadEpisode} from './episodes.mjs';
const source=process.argv[2];if(!source||!existsSync(source))throw Error('Usage: node scripts/prepare-voice.mjs source.mp3 [episode-id]');
const episode=loadEpisode(process.argv[3]);
const alignment=JSON.parse(readFileSync(`episodes/${episode.id}/voice-alignment.json`,'utf8'));
if(alignment.scriptVersion!==episode.scriptVersion)throw Error('Audio alignment belongs to another script version.');
const compositor=path.resolve('node_modules/@remotion/compositor-darwin-arm64');
const ffmpeg=process.env.FFMPEG_PATH||(process.platform==='darwin'?path.join(compositor,'ffmpeg'):'ffmpeg');
const outputDir=`public/episodes/${episode.id}/audio`;mkdirSync(outputDir,{recursive:true});
for(const cue of episode.cues){
 const range=alignment.sourceRanges.find(r=>r.id===cue.id);if(!range)throw Error(`Missing source range: ${cue.id}`);
 const length=range.to-range.from,slot=(cue.endFrame-cue.startFrame)/episode.fps;
 if(length>slot)throw Error(`VO ${cue.id} exceeds locked slot; rerecord or review timing.`);
 const filters=[`atrim=start=${range.from}:end=${range.to}`,'asetpts=PTS-STARTPTS','volume=1.3'];
 const r=spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-i',source,'-af',filters.join(','),'-ar','48000','-ac','1','-c:a','pcm_s16le',`${outputDir}/vo-${cue.id}.wav`],{env:{...process.env,DYLD_LIBRARY_PATH:compositor},encoding:'utf8'});
 if(r.status!==0)throw Error(r.stderr);console.log(`vo-${cue.id}: ${length.toFixed(2)}s / slot ${slot.toFixed(2)}s`);
}
