export type Cue = {
 id:string; startFrame:number; endFrame:number; voice:string; text:string;
 speaker:string; shot:string; expression:string; direction:string;
};
export type Episode = {
 id:string; compositionId:string; title:string; titleLines:string[]; template:string;
 scriptVersion:string; lockedOn:string; fps:number; width:number; height:number;
 durationInFrames:number; assets:{background:string;character:string;logo?:string;sound:string};
 effects:Record<string,number>; stillFrames:number[]; cues:Cue[];
};
export type VoiceClip = {file:string; startFrame:number; durationInFrames:number};
export type EpisodeProps = {
 episode:Episode; showCaptions:boolean; showDraftLabel:boolean; soundDesign:boolean;
 voFile:string|null; musicFile:string|null; voiceClips:VoiceClip[];
};
