import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const require=createRequire(import.meta.url);
export function audioDuration(file){
 const suffix=process.platform==='linux'?'-gnu':'';
 const dir=require(`@remotion/compositor-${process.platform}-${process.arch}${suffix}`).dir;
 const result=spawnSync(path.join(dir,process.platform==='win32'?'ffprobe.exe':'ffprobe'),['-v','error','-show_entries','format=duration:stream=codec_type','-of','json',file],{encoding:'utf8',env:{...process.env,DYLD_LIBRARY_PATH:dir}});
 if(result.status!==0)throw Error(`Cannot inspect audio ${file}: ${result.stderr}`);
 const metadata=JSON.parse(result.stdout),duration=Number(metadata.format?.duration);
 if(!metadata.streams?.some(stream=>stream.codec_type==='audio')||!Number.isFinite(duration)||duration<=0)throw Error(`Invalid audio: ${file}`);
 return duration;
}
