import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {registry,loadEpisode} from './episodes.mjs';
export function syncEpisodes(){
 const episodes=registry().filter(e=>e.status==='ready').map(e=>loadEpisode(e.id));
 const target='src/episodes.generated.json',json=JSON.stringify(episodes,null,2)+'\n';
 if(!existsSync(target)||readFileSync(target,'utf8')!==json)writeFileSync(target,json);
 return episodes;
}
if(process.argv[1]?.endsWith('sync-episodes.mjs'))syncEpisodes();
