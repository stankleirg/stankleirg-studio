import React from 'react';
import {Composition, registerRoot} from 'remotion';
import registry from '../episodes/index.json';
import generated from './episodes.generated.json';
import {KitchenCall} from './templates/KitchenCall';
import {RoofSteps} from './templates/RoofSteps';
import type {Episode} from './types';

// Planned entries are not registered until their scene template is implemented.
const episodes=generated as Episode[];
const Root:React.FC=()=> <>{episodes.filter(e=>registry.some(r=>r.id===e.id&&r.status==='ready')).map(episode=><Composition
 key={episode.id} id={episode.compositionId} component={episode.template==='roof-steps'?RoofSteps:KitchenCall}
 durationInFrames={episode.durationInFrames} fps={episode.fps} width={episode.width} height={episode.height}
 defaultProps={{episode,showCaptions:true,showDraftLabel:true,soundDesign:true,voFile:null,musicFile:null,voiceClips:[]}}
/>)}</>;
registerRoot(Root);
