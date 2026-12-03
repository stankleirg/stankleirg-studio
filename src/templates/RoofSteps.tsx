import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender} from 'remotion';
import type {EpisodeProps} from '../types';
import {roofScene} from '../scenes/roof-scene.mjs';
export const RoofSteps:React.FC<EpisodeProps>=({episode,showCaptions,soundDesign,voiceClips,voFile,musicFile})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const [handle]=useState(()=>delayRender('Load roof-story artwork'));
 const [assets,setAssets]=useState<{background:string;character:string}|null>(null);
 useEffect(()=>{
  const data=async(file:string)=>{
   const response=await fetch(staticFile(file));if(!response.ok)throw Error(`Cannot load ${file}`);
   const blob=await response.blob();return new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
  };
  Promise.all([data(episode.assets.background),data(episode.assets.character)]).then(([background,character])=>{setAssets({background,character});continueRender(handle);}).catch(cancelRender);
 },[episode.assets.background,episode.assets.character,handle]);
 return <AbsoluteFill style={{background:'#03090f'}}>
  {assets&&<div style={{width:'100%',height:'100%'}} dangerouslySetInnerHTML={{__html:roofScene(f/fps,showCaptions?episode:{...episode,cues:episode.cues.map(c=>({...c,text:''}))},assets)}}/>}
  {soundDesign&&<Audio src={staticFile(episode.assets.sound)} volume={.4}/>}
  {voFile&&<Audio src={staticFile(voFile)}/>}
  {voiceClips.map(c=><Sequence key={c.file} from={c.startFrame} durationInFrames={c.durationInFrames}><Audio src={staticFile(c.file)}/></Sequence>)}
  {musicFile&&<Audio src={staticFile(musicFile)} volume={.12}/>}
 </AbsoluteFill>;
};
