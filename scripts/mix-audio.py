"""Prepare a sample-aligned review mix from continuous VO or per-cue clips."""
import array,json,math,sys,wave
from pathlib import Path
id=sys.argv[1] if len(sys.argv)>1 else '001-panggilan-dari-dapur'
ep=json.loads(Path(f'episodes/{id}/episode.json').read_text())
rate=48000
out=Path('outputs')/id;out.mkdir(parents=True,exist_ok=True)
size=round(ep['durationInFrames']/ep['fps']*rate)
mix=[0.0]*size
report=[]
continuous=Path(f'public/episodes/{id}/audio/vo.wav')
if continuous.exists():
    with wave.open(str(continuous),'rb') as w:
        assert w.getframerate()==rate and w.getnchannels()==1 and w.getsampwidth()==2
        data=array.array('h',w.readframes(w.getnframes()))
    if len(data)>size:raise ValueError('Continuous VO exceeds episode duration')
    for i,v in enumerate(data):mix[i]+=v/32768
    report.append({'file':'vo.wav','startSeconds':0,'speechClipSeconds':len(data)/rate,'fits':True})
else:
    for cue in ep['cues']:
        path=Path(f"public/episodes/{id}/audio/vo-{cue['id']}.wav")
        with wave.open(str(path),'rb') as w:
            assert w.getframerate()==rate and w.getnchannels()==1 and w.getsampwidth()==2
            data=array.array('h',w.readframes(w.getnframes()))
        slot=round((cue['endFrame']-cue['startFrame'])/ep['fps']*rate)
        if len(data)>slot:raise ValueError(f"Clip {cue['id']} too long")
        # Only 8/15 ms on padded clip edges, outside spoken syllables.
        for i in range(min(384,len(data))):data[i]=int(data[i]*i/384)
        for i in range(min(720,len(data))):data[-1-i]=int(data[-1-i]*i/720)
        with wave.open(str(path),'wb') as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(data.tobytes())
        offset=round(cue['startFrame']/ep['fps']*rate)
        for i,v in enumerate(data):mix[offset+i]+=v/32768
        report.append({'cue':cue['id'],'startSeconds':offset/rate,'speechClipSeconds':len(data)/rate,'slotSeconds':slot/rate,'fits':True})
with wave.open(str(Path('public')/ep['assets']['sound']),'rb') as w:
    sr=w.getframerate();sound=array.array('h',w.readframes(w.getnframes()))
    assert w.getnchannels()==1 and w.getsampwidth()==2
for i in range(size):
    p=i*sr/rate;a=int(p);f=p-a
    v=(sound[min(a,len(sound)-1)]*(1-f)+sound[min(a+1,len(sound)-1)]*f)/32768
    mix[i]+=v*.4
peak=max(abs(v) for v in mix);gain=min(1,.95/max(peak,.0001))
final=array.array('h',(int(v*gain*32767) for v in mix))
with wave.open(str(out/'vo-sfx-mix.wav'),'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(final.tobytes())
report={'durationSeconds':size/rate,'peakDbfs':round(20*math.log10(max(peak*gain,1e-9)),2),'masterGain':gain,'clips':report}
(out/'audio-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
