import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import type {EpisodeProps} from '../types';
const clamp = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const lerp=(t:number,a:number,b:number,x:number,y:number)=>interpolate(t,[a,b],[x,y],clamp);

const Figure: React.FC<{t:number; pose:number; scale?:number; x?:number;y?:number;asset:string}> = ({t,pose,scale=1,x=0,y=0,asset}) => {
  const phase=t%4.8;
  const blink=pose===0 && phase>3.2 && phase<3.35;
  const index=blink?1:pose;
  const breath=Math.sin(t*2.1)*3;
  return <div style={{position:'absolute',left:x,top:y,width:760,height:760,overflow:'hidden',transformOrigin:'50% 90%',transform:`translateY(${breath}px) scale(${scale}) rotate(${Math.sin(t*.8)*.35}deg)`,filter:'drop-shadow(7px 13px 15px rgba(0,0,0,.32)) brightness(.79)'}}>
    <Img src={staticFile(asset)} style={{position:'absolute',height:760,width:2280,maxWidth:'none',left:-index*760,top:0}}/>
  </div>;
};

const Door:React.FC<{t:number;effects:Record<string,number>}> = ({t,effects}) => {
  const reveal=lerp(t,effects.shadowStart,effects.shadowEnd,0,.6);
  const movement=Math.sin(Math.max(0,t-effects.doorStart)*8)*lerp(t,effects.doorStart,effects.doorEnd,0,9);
  return <div style={{position:'absolute',inset:0,pointerEvents:'none'}}>
    <svg viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs><filter id="shadow-blur"><feGaussianBlur stdDeviation="15"/></filter></defs>
      <g opacity={reveal} filter="url(#shadow-blur)" transform={`translate(${Math.sin(t)*4} 0)`} fill="#27251e">
        <ellipse cx="874" cy="654" rx="48" ry="62"/>
        <path d="M836 702 Q865 685 909 713 L957 970 L801 984Z"/>
      </g>
      <g transform={`translate(${lerp(t,effects.doorStart,effects.doorEnd,-230,0)} 0)`}>
        <path d="M-30 520L270 540L270 1760L-30 1810Z" fill="#183037" stroke="#101e25" strokeWidth="13"/>
        <path d="M8 590L222 605L222 1670L8 1695Z" fill="#1c383d" stroke="#10272e" strokeWidth="7"/>
        <g transform={`rotate(${movement} 225 1090)`}>
          <ellipse cx="225" cy="1090" rx="12" ry="32" fill="#a38b5d"/>
          <rect x="152" y="1080" width="82" height="16" rx="7" fill="#c3aa77" stroke="#423a28" strokeWidth="3"/>
        </g>
      </g>
    </svg>
  </div>;
};

const PhoneInsert:React.FC<{t:number;start:number;background:string}> = ({t,start,background}) => {
 const p=lerp(t,start,start+.6,1.12,1);
 const shake=Math.sin(t*65)*3.5;
 return <AbsoluteFill style={{background:'#0c1c23',alignItems:'center',justifyContent:'center'}}>
   <div style={{position:'absolute',inset:-70,filter:'blur(22px)',opacity:.5,transform:'scale(1.1)'}}><Img src={staticFile(background)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>
   <div style={{width:560,height:1010,borderRadius:65,background:'linear-gradient(145deg,#203e48,#101c27)',border:'17px solid #101419',boxShadow:'0 35px 130px #000a',transform:`translateX(${shake}px) rotate(-8deg) scale(${p})`,position:'relative',display:'flex',flexDirection:'column',alignItems:'center',paddingTop:170,color:'#f8efdf'}}>
    <div style={{position:'absolute',top:20,width:150,height:30,background:'#0a1014',borderRadius:20}}/>
    <div style={{fontSize:28,letterSpacing:5,color:'#b4c4c5'}}>PANGGILAN MASUK</div>
    <div style={{fontSize:108,fontWeight:700,marginTop:35}}>Ibu</div>
    <div style={{marginTop:80,width:180,height:180,borderRadius:'50%',border:'3px solid #657f80',display:'grid',placeItems:'center',background:'#29464c'}}><svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="30" r="20" fill="#bcc9bf"/><path d="M10 94Q12 56 50 56Q88 56 90 94" fill="#bcc9bf"/></svg></div>
    <div style={{marginTop:150,display:'flex',gap:130}}><div style={{width:95,height:95,borderRadius:'50%',background:'#b45d50'}}/><div style={{width:95,height:95,borderRadius:'50%',background:'#78a995',boxShadow:`0 0 0 ${8+Math.sin(t*7)*7}px #78a99533`}}/></div>
   </div>
 </AbsoluteFill>;
};

export const KitchenCall:React.FC<EpisodeProps> = ({episode,showCaptions,showDraftLabel,soundDesign,voFile,musicFile,voiceClips}) => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
 const cues=episode.cues.map(c=>({...c,from:c.startFrame/fps,to:c.endFrame/fps}));
 const cue=cues.find(c=>t>=c.from&&t<c.to);
 const effects=Object.fromEntries(Object.entries(episode.effects).map(([k,v])=>[k,v/fps]));
 const phone=cue?.shot==='phone';
 const roomOnly=cue?.shot==='room';
 const close=cue?.shot==='close';
 const local=cue?t-cue.from:0;
 const camera=1+lerp(local,0,4,0,.045);
 const worried=cue?.expression==='worried';
 const flicker=t>effects.flickerStart&&t<effects.flickerEnd ? (Math.sin(t*61)>0?.7:1) : 1;
 const fade=lerp(t,effects.fadeStart,effects.fadeEnd,1,0);
 return <AbsoluteFill style={{backgroundColor:'#101c22',fontFamily:'Arial, sans-serif',color:'#fff4e3',overflow:'hidden'}}>
   <AbsoluteFill style={{opacity:fade}}>
    {phone?<PhoneInsert t={t} start={cue?.from??0} background={episode.assets.background}/>:<AbsoluteFill style={{transform:`scale(${camera})`,transformOrigin:roomOnly?'75% 44%':'45% 50%',filter:`brightness(${flicker})`}}>
      <Img src={staticFile(episode.assets.background)} style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover',transform:roomOnly?'scale(1.45) translate(-100px,70px)':'none'}}/>
      {!roomOnly&&<Door t={t} effects={effects}/>}
      {!roomOnly&&<Figure asset={episode.assets.character} t={t} pose={worried?2:0} scale={close?1.65:1.28} x={cue?.shot==='door'?350:close?-140:-135} y={close?640:850}/>}
      {!roomOnly&&<div style={{position:'absolute',left:0,right:0,top:1400,bottom:0,background:'#132d32',borderTop:'25px solid #35514e',borderRadius:'50% 50% 0 0 / 18px 18px 0 0'}}/>}
      {roomOnly&&<div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,#07191b66,transparent 70%)'}}/>}
    </AbsoluteFill>}
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%,transparent 30%,rgba(3,12,17,.66) 100%)',pointerEvents:'none'}}/>
    <svg style={{position:'absolute',left:75,top:55,opacity:.7}} width="220" height="165" viewBox="330 80 1050 790" overflow="hidden"><image href={staticFile(episode.assets.logo)} width="1697" height="927"/></svg>
    {showDraftLabel&&<div style={{position:'absolute',right:75,top:91,fontSize:19,color:'#bdccc7'}}>{voFile||voiceClips.length?'PREVIEW':'PREVIEW · TANPA VO'}</div>}
    {t<cues[0].to&&<div style={{position:'absolute',top:280,left:75,right:90,fontSize:80,fontWeight:800,lineHeight:1.07,letterSpacing:-2,textShadow:'0 5px 25px #0009',opacity:lerp(t,0,.4,0,1)}}>{episode.titleLines[0]}<br/><span style={{color:'#e6b575'}}>{episode.titleLines[1]}</span></div>}
    {showCaptions&&cue&&<div style={{position:'absolute',bottom:270,left:82,right:100,textAlign:'center',opacity:Math.min(lerp(local,0,.13,0,1),lerp(t,cue.to-.12,cue.to,1,0)),transform:`translateY(${lerp(local,0,.18,10,0)}px)`}}>
      {cue.speaker!=='NARATOR'&&<div style={{fontSize:22,letterSpacing:3,color:'#e3bc80',marginBottom:20,fontWeight:700}}>{cue.speaker}</div>}
      <div style={{background:'linear-gradient(90deg,transparent,#09181be8 14%,#09181be8 86%,transparent)',padding:'30px 28px',fontSize:t<cues[0].to?49:46,fontWeight:700,lineHeight:1.3,whiteSpace:'pre-line',textShadow:'0 2px 5px #000'}}>{cue.text}</div>
    </div>}
   </AbsoluteFill>
   {soundDesign&&<Audio src={staticFile(episode.assets.sound)} volume={(voFile||voiceClips.length>0)?0.4:0.65}/>}
   {voiceClips.map(clip=><Sequence key={clip.file} from={clip.startFrame} durationInFrames={clip.durationInFrames}><Audio src={staticFile(clip.file)} volume={1}/></Sequence>)}
   {voFile&&<Audio src={staticFile(voFile)} volume={1}/>}
   {musicFile&&<Audio src={staticFile(musicFile)} volume={.12}/>}
 </AbsoluteFill>;
};
