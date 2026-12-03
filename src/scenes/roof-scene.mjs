// Shared deterministic scene: used by Remotion and the local raster renderer.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ramp=(t,a,b,x=0,y=1)=>x+(y-x)*clamp((t-a)/(b-a));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=(s,x,y,size,color='#fff1da',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="700" font-family="Arial,sans-serif">${esc(s)}</text>`;
export function roofScene(t,episode,assets,width=1080,height=1920){
 const cue=t>=29.6?null:episode.cues.find(c=>t>=c.startFrame/episode.fps&&t<c.endFrame/episode.fps);
 const phone=t>=15.1&&t<21.1;
 const ending=t>=29.77;
 const ceiling=t>=2.7&&t<6.2;
 const doorOnly=t>=25;
 let scale=ceiling?1.58:doorOnly?ramp(t,25,33,1.55,1.78):t>=10?1.1:1.02;
 // Camera looks upward for the footsteps, then moves toward the kitchen and door.
 const cameraX=ceiling?-210:doorOnly?-350:t>=10?-50:-10;
 const cameraY=ceiling?-20:doorOnly?-540:t>=10?-80:0;
 const shake=ending?Math.sin(t*38)*Math.max(0,...[30.1,30.8,31.6].map(k=>t>=k&&t<k+.14?5*(1-(t-k)/.14):0)):0;
 const pose=phone?1:t>=21?2:0;
 const breath=Math.sin(t*2)*3;
 const characterX=t<9.6?190:t<10.5?ramp(t,9.6,10.5,190,80):phone?-160:80;
 const characterScale=phone?1.65:1.38;
 const characterY=phone?650:900;
 const bob=t>=9.6&&t<10.5?Math.sin((t-9.6)*22)*9:breath;
 const figure=ceiling||doorOnly?'':`<g transform="translate(${characterX} ${characterY+bob}) scale(${characterScale})"><g clip-path="url(#figure)"><image href="${assets.character}" x="${-pose*800}" y="0" width="2400" height="800"/></g></g>`;
 const vibration=ending?Math.max(0,...[30.1,30.8,31.6].map(k=>t>=k&&t<k+.24?(1-(t-k)/.24)*.075:0)):0;
 const caption=cue?.text.split('\n')??[];
 const local=cue?t-cue.startFrame/episode.fps:0;
 const capAlpha=cue?Math.min(ramp(local,0,.1),ramp(t,cue.endFrame/episode.fps-.12,cue.endFrame/episode.fps,1,0)):0;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1080 1920">
 <defs><clipPath id="figure"><rect width="800" height="800"/></clipPath><radialGradient id="shade"><stop offset=".32" stop-color="#031018" stop-opacity="0"/><stop offset="1" stop-color="#020b13" stop-opacity=".64"/></radialGradient><linearGradient id="captions" x2="0" y2="1"><stop stop-color="#07151d" stop-opacity="0"/><stop offset=".2" stop-color="#07151d" stop-opacity=".88"/><stop offset=".8" stop-color="#07151d" stop-opacity=".88"/><stop offset="1" stop-color="#07151d" stop-opacity="0"/></linearGradient></defs>
 <rect width="1080" height="1920" fill="#03090f"/>
 <g opacity="${ramp(t,32.4,34.2,1,0)}">
 <g transform="translate(${cameraX+shake} ${cameraY}) scale(${scale})"><image href="${assets.background}" width="1080" height="1920"/><rect width="1080" height="1920" fill="#06121d" opacity="${vibration}"/></g>
 ${figure}
 ${phone?`<g><rect x="650" y="390" width="345" height="155" rx="24" fill="#0e242b" stroke="#658078" stroke-width="2"/><circle cx="693" cy="440" r="9" fill="#7aafa0"/>${label('TERSAMBUNG',820,448,22,'#a2c3b6')}${label('Ibu Kontrakan',820,499,30)}${[0,1,2,3,4].map(i=>`<rect x="${705+i*41}" y="${570-Math.abs(Math.sin(t*8+i))*20}" width="14" height="${15+Math.abs(Math.sin(t*8+i))*35}" rx="7" fill="#8dbba9"/>`).join('')}</g>`:''}
 <rect width="1080" height="1920" fill="url(#shade)"/>
 ${t<2.7?`<g opacity="${ramp(t,0,.25)}">${label('LANGKAH DI ATAP',75,250,63,'#fff1da','start')}${label('KONTRAKAN',75,328,76,'#e6b575','start')}</g>`:''}
 ${cue?`<g opacity="${capAlpha}"><rect x="45" y="1400" width="990" height="${caption.length*62+95}" fill="url(#captions)"/>${cue.speaker!=='NARATOR'?label(cue.speaker,540,1398,21,'#d8b483'):''}${caption.map((s,i)=>label(s,540,1475+i*62,44)).join('')}</g>`:''}
 </g></svg>`;
}
