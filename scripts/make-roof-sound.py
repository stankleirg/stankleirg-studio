"""Original synthetic room tone, ceiling footsteps, and dry door knocks (no stock music)."""
import array,math,random,wave
from pathlib import Path
random.seed(20261203)
rate=48000;duration=34.5;n=int(rate*duration)
s=[0.0]*n
for i in range(n):
 t=i/rate
 # Very quiet room tone, fades down before the final knocks.
 level=.009 if t<29.5 else .002
 s[i]=level*(.48*math.sin(2*math.pi*55*t)+.2*math.sin(2*math.pi*83*t)+random.uniform(-.12,.12))
def hit(at,kind):
 length=.35 if kind=='step' else .24
 for j in range(int(length*rate)):
  t=j/rate;env=math.exp(-t*(19 if kind=='step' else 27))*min(1,t/.003)
  v=(math.sin(2*math.pi*(94 if kind=='step' else 178)*t)+.3*math.sin(2*math.pi*379*t)+random.uniform(-.24,.24))*env
  k=round(at*rate)+j
  if k<n:s[k]+=v*(.43 if kind=='step' else .68)
for t in [2.05,2.65,6.2,6.7,8.65,9.15,14.55,15.05,24.3]:hit(t,'step')
for t in [30.1,30.8,31.6]:hit(t,'knock')
for i in range(n):s[i]*=min(1,i/(rate*.1),(n-i)/(rate*.4))
p=Path('public/episodes/002-atap-kontrakan/sound-design.wav');p.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(p),'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(array.array('h',(int(max(-.98,min(.98,x))*32767) for x in s)).tobytes())
print(p)
