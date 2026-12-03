"""Recorded CC0 Foley mix. Sources and cut ranges: episodes/002-atap-kontrakan/sound-sources.json."""
import array,json,math,random,wave
from pathlib import Path
rate=48000;duration=34.5;size=round(rate*duration)
root=Path('public/episodes/002-atap-kontrakan')
def load(p):
    with wave.open(str(p),'rb') as w:
        assert w.getframerate()==rate and w.getnchannels()==1 and w.getsampwidth()==2
        return [v/32768 for v in array.array('h',w.readframes(w.getnframes()))]
def save(p,data):
    with wave.open(str(p),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate)
        w.writeframes(array.array('h',(round(max(-.98,min(.98,x))*32767) for x in data)).tobytes())
def lowpass(data,hz):
    alpha=1-math.exp(-2*math.pi*hz/rate);prev=0;out=[]
    for x in data:
        prev+=alpha*(x-prev);out.append(prev)
    return out
def prepare(data,kind):
    mean=sum(data)/len(data);data=[x-mean for x in data]
    if kind=='step':
        # A real shoe/wood contact, filtered through a ceiling. No oscillators.
        data=lowpass(lowpass(data,1400),1400)
    else:data=lowpass(data,6500)
    peak=max(abs(x) for x in data);target=.70 if kind=='step' else .92
    data=[x*target/max(peak,1e-6) for x in data]
    # Keep transient; fade padded boundaries to avoid edit clicks.
    for i in range(min(144,len(data))):data[i]*=i/144
    for i in range(min(2400,len(data))):data[-1-i]*=i/2400
    return data
# No tonal synthesized impacts or drone. Only recorded Foley.
mix=[0.0]*size
steps=[prepare(load(root/f'foley/step-{i:02}.wav'),'step') for i in range(1,4)]
knocks=[prepare(load(root/f'foley/knock-{i:02}.wav'),'knock') for i in range(1,4)]
def place(data,at,gain):
    start=round(at*rate)
    for i,x in enumerate(data):
        if start+i<size:mix[start+i]+=x*gain
# Padded recordings: strongest contact is about 70–120ms into each clip.
for i,(at,gain) in enumerate([(1.97,.83),(2.57,.72),(6.12,.72),(6.62,.63),(8.57,.77),(9.07,.66),(14.47,.84),(14.97,.70),(24.22,.58)]):
    place(steps[i%3],at,gain)
for i,(at,gain) in enumerate([(30.05,1),(30.75,.83),(31.55,.94)]):place(knocks[i],at,gain)
assert max(abs(x) for x in mix)<.98
save(root/'sound-design.wav',mix)
# A short audition containing actual in-video effect levels, separated by silence.
audition=[0.0]*round(rate*6)
for data,at,gain in [(steps[0],.15,.83*.4),(steps[1],.85,.72*.4),(steps[2],1.55,.77*.4),(knocks[0],3.1,.4),(knocks[1],3.8,.83*.4),(knocks[2],4.6,.94*.4)]:
    k=round(at*rate)
    for i,x in enumerate(data):
        if k+i<len(audition):audition[k+i]+=x*gain
out=Path('outputs/002-atap-kontrakan');out.mkdir(parents=True,exist_ok=True)
save(out/'foley-v2-audition.wav',audition)
print('Recorded Foley v2 built; no tonal synthesized impacts.')
