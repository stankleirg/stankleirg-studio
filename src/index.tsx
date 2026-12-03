import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {KitchenCall} from './KitchenCall';

const Root: React.FC = () => <Composition
  id="PanggilanDariDapur" component={KitchenCall} durationInFrames={1200}
  fps={30} width={1080} height={1920}
  defaultProps={{showCaptions:true, showDraftLabel:true, soundDesign:true, voFile:null, musicFile:null}}
/>;
registerRoot(Root);
