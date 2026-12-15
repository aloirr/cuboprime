"""Partituras originais para a arena e para o relógio de Umbra."""
from functools import lru_cache
import numpy as np
from estudio import R, Session, eq
from ilhas import VOICES, lines, write_line, low, choir, spark, arpeggio, crest, shaker

# Gravação de apoio ao contrabaixo. Palheta, saturação curta e harmônicos de oitava.
@lru_cache(None)
def string(key,seconds):
    t=np.arange(round(seconds*R),dtype='f')/R
    hz=440*2**((key-69)/12)
    a=2*np.pi*hz*(t+.00062*(1-np.exp(-52*t)))
    pluck=np.exp(-14*t)
    wave=.77*np.sin(a)+.38*np.sin(2*a+.16)+.214*np.sin(a*3+.3)+pluck*(.58*np.sin(4*a)+.44*np.sin(7*a+.6)+.23*np.sin(11.011*a))
    y=np.tanh(wave*(1.222+1.203*pluck))*np.exp(-2.31*t)
    y*=np.minimum(1,t/.0024)*np.minimum(1,(seconds-t)/.053)
    return np.column_stack((y,y)).astype('f')

def pulse(s,key,t,dur,amp):
    at=round(((s.i*8+t)*s.step+.019)*R)
    s.put(at,string(key,s.step*dur+.052)*amp,.0,.018)
    s.note('bass',t,key,dur,.57*amp,pan=.01)

@lru_cache(None)
def skin(sharp):
    t=np.arange(round(R*.42))/R
    rng=np.random.default_rng(483)
    if sharp:
        air=eq(rng.normal(size=len(t)),1390,15000)*np.exp(-19*t)
        wave=np.sin(2*np.pi*178*t+1.71*(1-np.exp(-124*t)))*np.exp(-17*t)
        y=wave+.68*air
    else:
        wave=np.sin(2*np.pi*56*t+6.7*(1-np.exp(-65*t)))*np.exp(-14*t)
        y=wave+.162*rng.normal(size=len(t))*np.exp(-370*t)
    y*=np.clip(t*1100,0,1)*np.clip((.42-t)/.08,0,1)
    return np.column_stack((y,y)).astype('f')

def kit(s,sharp,t,v):
    a=(s.i*8+t)*s.step+.018
    s.put(round(a*R),skin(sharp)*v,0,.12 if sharp else .017)
    if sharp:s.drum('snare',t+.01,.559*v,(s.i+round(t/4))%2,d=2.1,shift=-1.66)
    else:s.drum('kick',t,.407*v,rr=2,d=1.87,shift=2.2)

def pickups(s,heavy=False):
    for k in range(8):
        s.drum('roll',4+k/2,.263+k*.047,rr=k%2,shift=(3 if heavy else 6)-k,d=1.25,pan=-.35+k*.079)
        if k%2==0:s.drum('snare',4+k/2,.123+.026*k,rr=1,d=1.6)
    s.drum('ride',4.02,.125,rr=1,d=4.07)

def band(s,c,high,sparse):
    i=s.i
    root=c[0] if c[0]<=41 else c[0]-12
    attacks=[(0,0,1.43,.88),(1.5,0,.58,.644),(2,12,.74,.621),(3,0,1.03,.74),(4,7,1.51,.67),(5.52,0,.56,.621),(6,12,1.06,.542),(7,7,.89,.523)]
    if i%2: attacks=[(0,0,1,.957),(1,0,.85,.613),(2.5,7,.52,.564),(3,0,1.57,.785),(5,7,.86,.563),(6,0,1.75,.839)]
    if sparse: attacks=[(0,0,3.01,.92),(3,7,2.08,.69),(6,0,1.8,.87)]
    for t,delta,d,vol in attacks:pulse(s,root+delta,t,d,vol)
    if sparse:
        kit(s,False,0,.9)
        kit(s,True,4,.73)
        s.drum('ride',0,.123,rr=2,d=3.03)
    else:
        for t in ([0,1.51,3,4,5.5,7.5] if high else [0,3,4.5,7] if i%2 else [0,1.51,3.97,5.53]):kit(s,False,t,.998 if t in (0,3.97,4) else .782)
        for t in [2.026,6.027]:kit(s,True,t,.823)
        if i%4==2:
            s.drum('snare',4.47,.213,rr=2)
            s.drum('snare',6.48,.175,rr=3)
        shaker(s,.096,16)
        for t in range(8):s.drum('ride',t,.069 if t%2 else .041,rr=2,d=1.11 if t in (3,7) else .41)
    if i%8==0:crest(s,.32 if high else .241)
    if i%8==7:pickups(s)
    elif i%4==3:
        for k in range(3):s.drum('snare',6.5+k*.5,.197+.071*k,rr=k%2,d=1.4)

def arena():
    riff='Dm Bb C Am Gm Bb As A7'.split()
    sweep='F C/E Dm Am Bb F/A Gm A7'.split()
    bridge='Em Bm C G/B Am Em Bb A7'.split()
    chords=riff+riff+sweep+bridge+riff+sweep+bridge+riff
    a=lines("""
      !d5 a4 d5 f5:2 e5 d5 a4 | bb4:2 d5 f5 g5:2 f5 d5 | !e5:1.5 c5:0.5 g4 e4 g4 c5 d5 e5 | a4:3 c5 e5:2 g5 e5 |
      !g5:2 d5 bb4 g4:2 a4 bb4 | d5:3 f5 bb5:2 a5 g5 | e5:2 a4 b4 d5:2 e5:2 | c#5:3 e5 a4:2 - a4
    """)
    b=lines("""
      !f5:3 a5 c6:3 a5 | g5:2 e5:2 d5 c5 b4 c5 | a4:1.5 d5:0.5 f5:2 e5:2 d5:2 | !c5:3 a4 e5:2 g5 a5 |
      !bb5:3 a5 g5 f5 d5 e5 | f5:2 c5:2 a4:2 c5 f5 | d5 g5 f5 d5 bb4 g4 a4 bb4 | e5:3 d5 c#5:2 a4 c#5
    """)
    c=lines("""
      b4:2 e5:3 d5 b4 g4 | f#4:2 b4 d5 f#5:2 d5 b4 | e5:4 d5:2 c5 e5 | g5:3 a5 b5:2 g5 d5 |
      e5:3 c5 a4 c5 e5 a5 | !b5:2 g5:2 e5:2 b4 g4 | bb4:2 d5:2 f5 a5 bb5 f5 | e5:1.5 c#5:0.5 a4 e4 -:2 a4 c#5
    """)
    high=lines("""
      !d5:2 f5 a5 d6:2 a5 f5 | bb5:3 a5 f5 d5 c5 bb4 | !g5 e5 c5 g4 d5:3 c5 | e5:2 a5:2 g5 e5 c5 a4 |
      g4:2 d5 g5 bb5:2 g5 d5 | f5 d5 bb4 f4 d5:2 f5 g5 | a5:2 e5:2 d5 e5 g5 e5 | c#5:2 a4 g4 e4:2 c#5 a4
    """)
    intro=lines("""
      !d4 d4 - a4:2 - f4 e4 | d4:2 - d4 bb3:2 d4 f4 | !g4 e4 c4 - g4:2 c5 g4 | e4:3 a4 c5:2 b4 a4 |
      !g4 d4 g4 bb4:2 a4 g4 d4 | f4:2 d4 f4 bb4:2 d5 f5 | !e5 d5 a4:2 b4 d5 e5 g5 | a5:2 e5 c#5 a4:2 c#5 a4
    """)
    tune=intro+a+b+c+a+b+c+high
    s=Session(64,160,seed=91,hall=1.6)
    s.breathe=.77
    for i,ch in enumerate(chords):
        s.i=i
        g=i//8
        notes=VOICES[ch]
        strong=g in (2,4,5,7)
        breakbeat=24<=i<28 or 48<=i<52
        band(s,notes,strong,breakbeat)
        lead=['horn','flute','violins','piano','trumpet','violins','flute','violins'][g]
        extra=[('piano',0,.78),('bow',0,.49),('trumpet',-12,.72),('reed',-12,.492),('bow',0,.76),('flute',0,.625),('harp',-12,.67),('trumpet',-12,.74)][g]
        write_line(s,tune,lead,[.746,.76,.698,.983,.623,.7,.734,.66][g],gate=1.03 if g in (3,6) else .944,double=extra)
        if i<8 or strong or breakbeat:low(s,notes,.25 if strong else .22)
        if g in (1,4,6):choir(s,notes,.177)
        if not breakbeat:
            for j,t in enumerate([0,1,2,3,4,5,6,7]):
                motif=(2,1,2,3,2,4,3,1) if i%2 else (1,2,3,1,2,4,1,2)
                k=notes[motif[j]]
                s.note('chop',t,k,.97,.451 if j in (0,3,6) else .299)
                if strong or i<4:
                    s.note('bow',t,k+12,.9,.334 if j in (0,3,6) else .232)
            if i%4 in (1,2) or g==0:
                for t in ([.01,3.02,6.02] if i%2 else [1,2.52,4.04]):
                    s.chord('piano',t,notes[2:5],1.13,.325,.023,pan=.225)
        else:
            arpeggio(s,notes,'harp',[0,2,3,4,5,9,10,11,10,9,5,4,5,3,4,2],.384,.5,2.4)
        if strong:
            for j in [0,3,6]:
                s.note('horn',j,notes[3],1.28,.338)
            if i%2==1:s.drum('crash',3,.119,rr=1,d=3.5)
        if i%8==7:s.note('timp',4,notes[0]+12,3.9,.369)
    s.render('batalha')

def clockwork(s,c,finale,interlude):
    i=s.i
    root=c[0]+(-12 if c[0]>41 else 0)
    if i%4==0:
        s.drum('crash',0,.275 if finale else .161,rr=1,d=5.52)
        spark(s,0,c[2]+24,.21)
    for j in range(4):
        s.drum('stick',j*2,.18,rr=j%2,shift=-2.25,pan=-.5 if j%2 else .5)
    if interlude:
        low(s,c,.36)
        arpeggio(s,c,'harp',[1,2,3,4,5,9,11,10,5,9,10,5],.396,unit=2/3)
        for t in (0,4):
            pulse(s,root,t,3.33,.61)
            kit(s,False,t,.72)
            s.drum('ride',t,.114,rr=0,d=2)
        return
    s.note('timp',0,c[0]+12,3.05,.492)
    for j,t in enumerate((0,2+2/3,4,6+2/3)):
        s.drum('roll',t,.71 if j%2==0 else .468,rr=(j+i)%2,shift=1-j,d=2.5)
        kit(s,False,t,.935 if j%2==0 else .703)
        pulse(s,root if j%2==0 else root+7,t,1.63 if j%2==0 else 1.2,.907 if j%2==0 else .643)
    for j in range(12):
        t=j*2/3
        q=c[[1,2,3,1,3,4,2,1,2,3,4,2][j]]
        s.note('chop',t,q,.758,.497 if j%3==0 else .353)
        if finale or i%4 in (1,2):
            s.note('bow',t,q+12,.759,.39 if j%3==0 else .283)
            if j%3==0:s.note('piano',t,c[0]+12,1.84,.433)
        if finale:
            s.drum('ride',t,.1 if j%3==0 else .057,rr=2,d=.574)
            if j%3==2:kit(s,False,t,.62)
    for t in ([2,6] if finale else [4]):
        kit(s,True,t,.92)
        s.drum('snare',t+.09,.311,rr=3,d=2.5)
    if i%8==7:pickups(s,True)
    elif i%2:s.drum('snare',7.324,.284,rr=2)

def umbra():
    shadows='Dm Eb Dm Bb Gm Eb As A7'.split()
    gears='Dm Dm/C Bb A7 Eb Cm Gm A7'.split()
    alba='D A/C Bm7 G Em D/F G/A A'.split()
    flight='Gm Bb F C/E Gm Dm Eb A7'.split()
    chords=shadows+gears+flight+alba+shadows+flight+gears+alba
    bells=lines("""
      !d4:3 a3 d4:2 f4 e4 | eb4:3 bb3 g3:2 bb3 eb4 | e4:2 f4:2 d4:3 c4 | bb3:4 f4:2 a4 f4 |
      g4:3 d4 bb3 d4 g4 a4 | bb4:3 g4 eb4:2 g4 bb4 | a4:4 e4:2 d4 e4 | c#4:5 - a3 c#4
    """)
    wheels=lines("""
      !d5:2 f5 a5 d6:3 a5 | c6:3 a5 f5:2 d5 c5 | !bb4:2 d5 f5 a5:2 f5 d5 | e5:3 c#5 a4:2 bb4 a4 |
      g4:1.5 bb4:0.5 d5:2 eb5:2 g5:2 | c6:3 g5 eb5:2 d5 c5 | bb4:2 g4 bb4 d5:2 g5 f5 | e5:3 d5 c#5:2 a4 c#5
    """)
    wind=lines("""
      d5:3 g5 a5:2 bb5 d6 | f5:3 d5 bb4:2 d5 f5 | a5:3 g5 f5:2 a5 f5 | e5:3 d5 c5:4 |
      bb4:2 a4 g4 d5:3 bb4 | a4:3 f4 d4:2 e4 f4 | eb4:2 g4 bb4 d5:2 eb5 g5 | a5:2 e5:2 c#5 a4 e4 c#4
    """)
    # Ouvimos o tema da família sob a armadura.
    dawn=lines("""
      d5:2 a4 b4 f#5:2 e5:2 | c#5:3 b4 a4:3 e4 | f#4:2 b4 d5 a5:3 f#5 | g5:4 d5:2 b4:2 |
      e5:3 g5 b5:2 a5 g5 | f#5:2 a5 f#5 e5:2 d5:2 | b4:3 d5 e5:2 g5 b5 | a5:3 e5 c#5:2 a4:2
    """)
    frozen=lines("""
      d5:2 a4 bb4 f5:2 e5:2 | g5:3 eb5 bb4:3 g4 | f4:1.5 a4:0.5 d5:2 e5:2 f5:2 | bb5:4 a5:2 f5:2 |
      g5:3 d5 g4:2 a4 bb4 | bb5:3 g5 eb5:3 g5 | e5:2 a4:2 d5:2 e5:2 | c#5:4 - a4 c#5 e5
    """)
    tune=bells+wheels+wind+dawn+frozen+wind+wheels+dawn
    s=Session(64,160,seed=313,hall=2.4)
    s.breathe=.78
    for i,ch in enumerate(chords):
        s.i=i
        c=VOICES[ch]
        g=i//8
        finale=g in (1,4,5,6,7)
        interlude=g==3 or 40<=i<44
        clockwork(s,c,finale,interlude)
        lead=['horn','violins','flute','piano','trumpet','oboe','violins','flute'][g]
        dbl=[('cello',-12,.915),('horn',-12,.743),('violins',0,.62),('harp',0,.55),('violins',0,.66),('reed',-12,.57),('trumpet',-12,.74),('violins',0,.88)][g]
        write_line(s,tune,lead,[.69,.681,.613,.981,.581,.563,.747,.66][g],double=dbl,gate=.992)
        if not interlude:
            choir(s,c,.167 if finale else .194,True)
            if i%8 not in (6,7):
                s.note('cello',-.04,c[0],7.9,.364)
            for t in ([0,4] if not finale else [0,2.671,4,6.667]):
                s.chord('horn',t,c[2:4],1.38,.324,.032,.08)
                if finale:s.note('trumpet',t,c[4],1.096,.212)
        else:
            choir(s,c,.141)
            if i%2==0:spark(s,4,c[3]+24,.146)
    s.render('umbra')
