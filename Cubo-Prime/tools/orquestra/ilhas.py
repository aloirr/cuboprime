"""Partituras de exploração. Cada linha representa um compasso em colcheias."""
from estudio import Session, pitch

# Baixo, nota de apoio e quatro vozes. As inversões mantêm o desenho da linha grave.
VOICES = {
 'D':'d2 a2 d3 f#3 a3 e4', 'D6':'d2 a2 d3 f#3 a3 b3', 'D7':'d2 a2 c3 f#3 a3 d4',
 'D/F':'f#2 a2 d3 f#3 a3 e4', 'D/A':'a1 f#2 d3 f#3 a3 d4', 'Dm':'d2 a2 d3 f3 a3 e4',
 'Dm/C':'c2 a2 d3 f3 a3 d4', 'D/B':'b1 a2 d3 f#3 a3 d4',
 'A':'a1 e2 c#3 e3 a3 b3', 'A7':'a1 e2 g2 c#3 e3 a3', 'A/C':'c#2 e2 a2 e3 a3 c#4',
 'As':'a1 e2 a2 d3 e3 b3', 'Am':'a1 e2 c3 e3 a3 b3', 'Am7':'a1 e2 c3 g3 a3 e4',
 'G':'g2 d3 g3 a3 b3 d4', 'G6':'g2 d3 g3 b3 d4 e4', 'Gm':'g2 d3 g3 bb3 d4 a4',
 'Gm6':'g2 d3 g3 bb3 d4 e4', 'G/B':'b1 d2 g2 d3 g3 b3', 'G/A':'a1 e2 b2 d3 g3 b3',
 'G/F':'f2 d3 g3 b3 d4 g4', 'A/G':'g2 e3 a3 c#4 e4 a4',
 'Bm':'b1 f#2 b2 d3 f#3 d4', 'Bm7':'b1 f#2 a2 d3 f#3 b3', 'Bm/A':'a1 f#2 b2 d3 f#3 b3',
 'Bb':'bb1 f2 bb2 d3 f3 a3', 'B7':'b1 f#2 b2 d#3 f#3 a3',
 'F#':'f#2 c#3 f#3 a#3 c#4 e4', 'F#m':'f#2 c#3 f#3 a3 c#4 e4', 'F#s':'f#2 c#3 f#3 b3 c#4 e4',
 'F':'f2 c3 f3 a3 c4 e4', 'F/A':'a1 c3 f3 a3 c4 e4', 'Fm':'f2 c3 f3 ab3 c4 eb4',
 'Em':'e2 b2 e3 g3 b3 d4', 'Em9':'e2 b2 d3 g3 b3 f#4', 'E7':'e2 b2 d3 g#3 b3 e4',
 'E/G':'g#2 b2 e3 g#3 b3 d4', 'E':'e2 b2 e3 g#3 b3 f#4',
 'C':'c2 g2 c3 e3 g3 d4','C6':'c2 g2 c3 e3 a3 d4','C7':'c2 g2 bb2 e3 g3 c4',
 'C/E':'e2 g2 c3 e3 g3 c4','Cm':'c2 g2 c3 eb3 g3 d4','C/G':'g1 e2 c3 e3 g3 d4',
 'Eb':'eb2 bb2 eb3 g3 bb3 d4','Ab':'ab1 eb2 c3 eb3 g3 c4','Db':'db2 ab2 db3 f3 ab3 c4',
 'G7':'g2 d3 f3 b3 d4 g4','Gs':'g2 d3 f3 a3 c4 d4','Bdim':'b1 f2 b2 d3 f3 ab3'
}
VOICES = {chord:tuple(map(pitch,parts.split())) for chord,parts in VOICES.items()}

def lines(grid):
    return [s.strip() for s in grid.strip().split('|')]

def write_line(s, tune, part, weight, **kw):
    assert len(tune)==s.bars
    s.phrase(part,tune[s.i],weight,**kw)

def low(s,c,amp=.23):
    s.note('cello',-.09,c[0],s.beats,amp,slow=.4)
    s.note('cello',.1,c[2],s.beats-.18,amp*.62,pan=-.19,slow=.49)

def choir(s,c,amp=.18,octave=False):
    for j,key in enumerate(c[3:]):
        n=key+12 if octave or key<55 else key
        s.note('violins',-.18+.11*j,n,s.beats-.12,amp*(1-.074*j),pan=-.5+.36*j,slow=.5 if s.i%4 else .22)

def spark(s,t,k,amp):
    s.note('chime',t,k,2.1,amp)
    s.note('harp',t+.016,k-12,3.8,amp*1.4)

def arpeggio(s,c,voice,steps,amp,unit=1.,hold=3.12,start=0):
    for j,step in enumerate(steps):
        if step is None: continue
        vol=(1,.68,.81,.68,.9,.74,.8,.69)[j%8]
        s.note(voice,start+j*unit,c[step%6]+(step//6)*12,hold,amp*vol)

def crest(s,loud=.14):
    s.drum('crash',0,loud,rr=1,d=7)
    s.drum('kick',0,loud*2,rr=0,d=3.8)

def shaker(s,amp,times=8,delay=.037):
    for j in range(times):
        s.drum('egg',8*j/times+(delay if j%2 else 0),amp*(1 if j%2 else (.76 if j%4==0 else .42)),rr=(s.i+j)%3,d=.62)

def hand(s,amp=.18):
    for j,t in enumerate([.01,2.52,4,5.54,7]):
        s.drum('conga',t,amp*[.92,.73,1.22,.55,.79][j],rr=[2,1,3,0,1][j],d=.97)
    s.drum('stick',2,amp*.71,rr=0)
    s.drum('stick',6,amp*.75,rr=1)

def wake():
    chords='D A/C Bm G D/F Em G/A A D A/C Bm G D/A E/G G/A A G A/G F#m Bm7 Em A D D7 G D/F Em Bm G Em9 G/A A'.split()
    tune=lines("""
      d5:2 a4 b4 f#5:2 e5:2 | c#5:3 b4 a4:3 e4 | f#4:2 a4 b4 d5:3 c#5 | b4:5 - d5 e5 |
      a4:2 f#4 a4 d5:3 e5 | g5:2 f#5 e5 b4:3 g4 | a4:2 b4:2 d5:2 e5:2 | c#5:5 - b4 c#5 |
      d5:2 a4 b4 f#5:2 e5:2 | c#5:3.5 b4:0.5 a4:2 e4 f#4 | b4:3 c#5 d5:2 f#5 a5 | g5:4 d5:2 b4:2 |
      f#5:3 e5 d5:2 a4:2 | e5:3 d5 b4:2 g#4:2 | b4:2 d5 e5 a5:3 g5 | e5:6 -:2 |
      b4:2 d5 e5 g5:3 f#5 | e5:4 c#5:2 a4 b4 | c#5:2 a4 c#5 f#5:2 e5:2 | d5:4 b4:2 f#4:2 |
      g4:2 b4 d5 e5:2 g5:2 | f#5:2 e5:2 c#5:3 a4 | d5:3 e5 f#5:3 a5 | c6:2 a5 f#5 d5:3 c5 |
      b4:4 - d5 e5 f#5 | a5:3 f#5 e5:2 d5:2 | b4:3 g4 e5:3 d5 | f#4:6 - a4 |
      b4:2 d5:2 g5:2 f#5 e5 | b4:3 a4 g4:4 | a4:2 b4 d5 e5:4 | c#5:4 a4:2 -:2
    """)
    s=Session(32,96,hall=2.45)
    for i,ch in enumerate(chords):
        s.i=i
        c=VOICES[ch]
        verse=i//8
        s.scale=[.91,1,1.045,.945][verse]
        if verse==0:write_line(s,tune,'piano',.84,gate=1.34,pan=-.04)
        elif verse==1:write_line(s,tune,'flute',.59,double=('piano',-12,.5))
        elif verse==2:write_line(s,tune,'violins',.55,gate=1.03,double=('flute',0,.49))
        else:write_line(s,tune,'reed' if i<28 else 'piano',.63 if i<28 else .83,double=('harp',-12,.41))
        if i<8 or i>=24:
            s.note('piano',0,c[0],5,.54)
            arpeggio(s,c,'harp',[1,2,3,5,10,5,4,3] if i%2==0 else [1,3,4,5,9,5,3,None],.29)
        else:
            s.note('piano',0,c[0],4.5,.41)
            s.chord('piano',.06,c[2:5],3.7,.26,.079,-.12)
            arpeggio(s,c,'harp',[2,3,4,5,10,11,10,5],.265)
            if i%2==1:s.chord('piano',4.07,c[3:6],2.7,.23,.055,.2)
        if i>=2:low(s,c,.205 if verse!=2 else .247)
        if 4<=i<29:choir(s,c,.133 if i<8 or i>23 else .173,True)
        if i in [0,8,18,24]:spark(s,0,86 if i!=18 else 85,.117)
        if 8<=i<24:
            s.drum('roll',0,.265,rr=1,d=2.7)
            s.drum('roll',4,.181,rr=1,shift=4,d=2.3)
            s.drum('ride',2,.048,rr=2,d=3.27)
            if verse==2:
                s.note('horn',.04,c[3],6,.216)
                s.note('horn',4,c[4],3.7,.19)
                s.drum('conga',6.98,.126,rr=0,d=1.41)
        if i in (8,16,22):crest(s,.102)
        if i in (7,15,23):
            s.note('timp',5.02,c[0]+12,2.9,.184)
            for j in range(3):s.drum('roll',6.5+j*.5,.125+.055*j,rr=j%2,shift=-j,d=1.97)
        if i==31:s.chord('piano',4.05,[52,57,61],2.72,.32,.079)
    s.render('alvorada')

def fair():
    # Feira de Aurélia. Uma roda em 6/8. O clarinete responde à flauta.
    a='G G D/F Em C G/B As D G B7 Em D C G/B D7 G'.split()
    b='Em Bm C G/B Am Em D G Em Bm C G/B Am D Em D7'.split()
    chords=a+b+a
    part_a=lines("""
      b4:2 d5 g5:2 f#5 | e5 d5 b4 a4:2 g4 | a4:2 f#4 a4 b4 d5 | e5:3 b4:2 - |
      g4 a4 b4 c5:2 e5 | d5:2 b4 g4:3 | a4 b4 d5 e5:2 d5 | f#5:3 - a4 d5 |
      g5:2 f#5 e5 d5 b4 | d#5:2 b4 f#4:2 a4 | g4 b4 e5 g5:2 f#5 | d5:2 a4 f#4 a4 d5 |
      e5:2 d5 c5 b4 a4 | b4 d5 b4 g4:2 d4 | a4:2 c5 f#4:2 a4 | g4:4 -:2
    """)
    part_b=lines("""
      g4:2 b4 e5:2 d5 | f#5:3 d5:2 b4 | c5:2 e5 g5 e5 d5 | b4:4 a4 g4 |
      a4:2 c5 e5 d5 c5 | b4 g4 e4 b4:2 a4 | f#4 a4 d5 f#5:2 e5 | d5:4 - d4 |
      e4:2 g4 b4 g4 b4 | d5:2 f#5 b4:2 a4 | g4 c5 b4 c5:2 e5 | d5:3 b4 d5 b4 |
      a4:2 e5 c5 e5 g5 | f#5 e5 d5 a4:2 b4 | g4 b4 e5 b4:2 g4 | f#4:2 a4 c5:2 d5
    """)
    ending=lines('g5:2 a5 b5 a5 g5 | e5 d5 b4 d5:2 g5 | f#5:2 d5 a4 c5 f#5 | g5:3 - d5 a4')
    song=part_a+part_b+part_a[:12]+ending
    s=Session(48,112,6,seed=508,hall=1.54)
    for i,ch in enumerate(chords):
        s.i=i
        c=VOICES[ch]
        s.scale=1. if i%8!=7 else .94
        lead=['flute','reed','wood','flute','flute','violins'][i//8]
        double=('pizz',-12,.4) if i<8 or i>=32 else ('wood',0,.44) if i<16 else ('flute',0,.46) if i>=40 else None
        write_line(s,song,lead,.59 if lead!='wood' else .87,gate=.89 if lead!='wood' else 1.26,double=double)
        if 12<=i<20 or 31<=i<=46:
            choir(s,c,.133)
        if i>=24 and i%2==0:
            s.note('horn',-.06,c[2],4,.205)
        s.note('bass',0,c[0]+(12 if c[0]<34 else 0),1.72,.81)
        s.note('pluck',3,c[1],1.25,.68)
        if i%2==1:s.note('pluck',5,c[2],.87,.416)
        if i//8 in (0,3,4):
            for j in (1,2,4,5):
                s.note('pizz',j,c[3 if j in (1,4) else 4]+(12 if j==5 else 0),.76,.347 if j%3==1 else .225)
                if j==2:s.note('harp',2.05,c[5]+12,2.06,.2)
        else:
            arpeggio(s,c,'harp',[1,2,4,5,10,5] if i%2 else [2,3,4,5,9,10],.33)
            s.chord('piano',3.92,c[3:6],1.27,.26,.07)
        # Rodas de pandeiro e um contratempo mais leve nas respostas.
        if i not in (15,30,31):
            s.drum('roll',0,.405,rr=1,d=2.01)
            s.drum('stick',3,.254,rr=i%2)
            if i%2:s.drum('bongo',4.934,.216,rr=i%4)
            for j in range(6):
                s.drum('egg',j+.025,.123 if j in (0,3) else .068,rr=j%3)
            if i%4==0:s.drum('ring',0,.078,rr=0,d=4.9)
        if i in (8,24,32,40):crest(s,.13)
        if i%8==7:
            for j in range(3):
                s.drum('bongo',3+j,.242,rr=3-j,d=1.14)
            s.drum('conga',5.5,.137,rr=0)
        if i in (0,10,24,34):spark(s,0,pitch(song[i].split()[0].split(':')[0])+12,.071)
    s.render('aurelia')


def port():
    # Porto Coral. As antecipações do piano deixam espaço para a resposta do oboé.
    a='F Em Am Dm Gs G7 C6 C7 F G/F Em Am7 Dm Gs C C7'.split()
    b='F Fm Em A7 Dm G7 C A7 Dm G7 Em Am7 Dm Gs C6 C7'.split()
    tune=lines("""
      - e5:2 c5 a4:3 g4 | b4:3 g4 e4:2 - b4 | c5:2 b4 a4 e5:3 c5 | a4:3 f4 d4:2 e4 f4 |
      a4:1.5 c5:1.5 d5:2 g5:2 f5 | d5:2 b4:1.5 a4:0.5 g4:4 | e4:2 g4 a4 d5:2 c5:2 | bb4:4 -:2 e4 g4 |
      a4:3 c5 e5:2 d5 c5 | b4:3 d5 g5:3 f5 | e5:2 d5 b4 g4:3 a4 | c5:2 e5:1.5 c5:0.5 b4 a4 g4 e4 |
      f4:2 a4 c5 e5:3 f5 | d5:3 c5 g4:2 e4 g4 | a4:3 g4 e4:4 | c4:3 -:2 e4 g4 bb4 |
      c5:3 a4 e5:3 c5 | ab4:3 g4 f4:2 g4 ab4 | b4:2 e5:3 d5 b4:2 | a4 c#5 e5 g5 e5:2 c#5:2 |
      d5:4 - f5 e5 d5 | b4:1.5 g4:1.5 d5:1.5 b4:0.5 a4:3 | g4:2 e4:2 g4 b4 c5 d5 | e5:2 g5 e5 c#5:2 a4:2 |
      f5:3 e5 d5:2 c5 a4 | b4:3 d5 g4:3 d4 | e4:1.5 g4:1.5 b4 d5 b4:2 e4 | a4:3 c5 g5:2 e5:2 |
      d5:1.5 a4:1.5 f4:2 a4 c5:2 | d5:3 c5 a4:2 g4:2 | e4:2 d4 c4 g4:3 a4 | bb4:4 g4:2 -:2
    """)
    s=Session(32,92,seed=122,hall=2.08)
    for i,ch in enumerate(a+b):
        s.i=i
        c=VOICES[ch]
        v=i//8
        lead=['oboe','piano','reed','flute'][v]
        write_line(s,tune,lead,.56 if v!=1 else .79,pan=-.065,gate=.97 if v!=1 else 1.34,double=('wood',0,.36) if v==3 else None)
        if v==2 or (v!=1 and i%4==0):choir(s,c,.118)
        if v>=2 and i%2==0:
            s.note('cello',-.08,c[2],6,.198,slow=.42)
        # O contrabaixo chega à tônica seguinte por um semitom.
        s.note('bass',0,c[0],2.68,.81)
        s.note('bass',3.12,c[1],.745,.417)
        s.note('bass',4,c[0],2.17,.69)
        approach=VOICES[(a+b)[(i+1)%32]][0]
        s.note('bass',6.97,approach+1,1.06,.465)
        # O padrão 3+3+2 alterna com a síncope do piano.
        for t in ([.05,3,6.04] if i%2==0 else [1.02,4.055,6.98]):
            s.chord('piano',t,c[2:6],1.24,.242 if v!=1 else .194,.035,pan=.29)
        if i%4 in (0,2):
            arpeggio(s,c,'harp',[2,4,5,10],.233,start=4.13,hold=2.15)
        else:
            s.note('wood',1.52,c[4]+12,.84,.217)
            s.note('wood',5.52,c[3]+12,1.137,.225)
        if i%8 in (3,6):spark(s,3.96,c[5]+12,.064)
        if i not in [15,16,17,30,31]:
            hand(s,.184 if v else .146)
            shaker(s,.103)
            s.drum('kick',0,.301,rr=2,d=1.6)
            s.drum('kick',4,.266,rr=2,d=1.67)
        if i in [7,15,23,31]:
            s.drum('ride',4,.126,rr=0,d=4)
            for j in range(4):s.drum('conga',6+j*.5,.093+j*.026,rr=3-j)
        if i in (8,24):crest(s,.096)
    s.render('coral')

def lights():
    # Festa de Celéstia. A dança troca o trio de sopros pelos arcos na última volta.
    chords=('Am7 Am7 G G F Em Dm E7 Am7 C7 F Fm C/G G7 C E7 '
            'C F G C Am Dm G7 C C7 F Fm C/E Dm Am7 Bdim E7 '
            'Am7 Am7 G G F Em Dm E7 Am7 C7 F Fm C/G G7 C E7').split()
    opening=lines("""
     !a4:1.5 e5:0.5 e5 - c5 a4 c5 e5 | g5:2 e5 c5 b4:2 a4 g4 | !b4:1.5 d5:0.5 d5 - b4 g4 b4 d5 | b5:1.5 a5:0.5 g5:2 d5:3 e5 |
     f5:1.5 g5:0.5 a5:2 c5 d5 e5 f5 | g5:3 e5 b4:2 d5 b4 | a4:1.5 f4:0.5 d4 f4 a4:2 c5 d5 | e5:2 b4 g#4 e4:2 - e4 |
     a4:2 c5 e5 a5:2 g5 e5 | g5:1.5 e5:0.5 c5 g4 bb4:2 c5 e5 | f5:2 c5 a4 c5 a4 d5 c5 | ab4:2 c5:2 f5:2 eb5 c5 |
     g4:2 c5 e5 g5 e5 c5 e5 | d5:3 b4 g4:2 a4 b4 | c5:2 e5 g5 c6:3 g5 | b5:2 g#5 e5 b4:2 g#4 b4
    """)
    inter=lines("""
     e5:3 g5 e5:2 c5:2 | a4:2 c5 a4 f4:2 a4 c5 | d5:3 g4 b4:2 d5 f5 | e5:4 - c5 d5 e5 |
     a5:2 e5:2 g5 e5 c5 a4 | f5:2 d5 a4 d5:2 e5 f5 | d5 b4 g4 f4 g4:2 d5 b4 | c5:4 e5:2 - g4 |
     bb4:2 g4 e4 c5:2 e5 g5 | a5:3 g5 f5:2 c5:2 | ab5:3 f5 eb5 c5 ab4 c5 | g4:3 e4 g4 c5 e5 g5 |
     a5:2 f5 d5 a4:2 f4 a4 | e5:3 c5 a4:3 c5 | d5:2 f5:1.5 d5:0.5 b4 f4 d4 f4 | g#4:2 b4 d5 e5:3 -
    """)
    last=lines('e5:1.5 g5:0.5 c6:3 g5 e5 d5 | !b4:2 d5 f5 a5:2 g5 f5 | e5 g5 e5 c5 g4:2 c5 e5 | g#4:3 b4 e5:2 -:2')
    tune=opening+inter+opening[:12]+last
    s=Session(48,136,seed=50,hall=1.43)
    for i,ch in enumerate(chords):
        s.i=i
        c=VOICES[ch]
        group=i//8
        song=['flute','trumpet','reed','wood','violins','flute'][group]
        sparse=16<=i<20 or i in [31,47]
        extra=[('wood',-12,.63),('pizz',0,.41),None,('flute',0,.47),('trumpet',-12,.43),('bow',-12,.62)][group]
        write_line(s,tune,song,.8 if song=='wood' else (.46 if song=='trumpet' else .555),gate=.875,double=extra)
        if i>=32 or i in [12,13,14,15,24,25,26]:choir(s,c,.135)
        if group in (0,2,5):
            for z in (1.02,3.475,6.02):
                s.chord('pizz',z,[c[3]+12,c[4]+12],.85,.327,.035,.24)
                s.note('piano',z-.044,c[2],.78,.295)
        else:
            arpeggio(s,c,'harp',[2,4,5,4,9,10,5,3],.263)
            s.chord('bow',1.04,c[3:5],.99,.251,.02,-.21)
            s.chord('bow',4.95,c[3:5],.86,.241,.03,-.24)
        for pos,key,dyn in [(0,c[0],.72),(3,c[1],.49),(4,c[0],.58),(6.5,c[0]+12,.418)]:
            s.note('bass',pos,key,1.24,dyn)
        if not sparse:
            shaker(s,.107,16,delay=.054)
            for pos in (.03,3.94):
                s.drum('kick',pos,.456,rr=2,d=1.24)
                s.drum('roll',pos,.288,rr=int(pos>1),shift=1,d=1.3)
            for j,t in enumerate([.93,1.52,2.98,4.53,5.99,6.53,7.48]):
                s.drum('conga' if j%3 else 'bongo',t,[.178,.235,.245,.138,.32,.179,.22][j],rr=[0,2,0,3,1,0,2][j],shift=-.5,d=.944)
            for j in (2,6):
                s.drum('snare',j+.026,.207,rr=(i+2)%2+2,d=1.55)
                s.drum('stick',j,.203,rr=i%2,shift=1.2)
        if i%8==7:
            for j in range(6):
                s.drum('roll' if j>3 else 'bongo',5+j*.5,.21+.042*j,rr=int(j%2),shift=-j*.7)
        if i%8==0:crest(s,.157)
        if i%4 in (0,2):s.drum('ring',3,.068,rr=0,d=3)
    s.render('celestia')


def stone():
    # O castelo. O relógio acentua 3+3+2, o violoncelo responde em semínimas.
    progression='Dm Dm/C Bb A7 Dm Dm/C Bb As Gm Dm Eb F/A Gm6 Dm Bb A7 Bm F#m G F# Bm D/A G A Dm F Bb Dm/C Gm6 Eb As A7'.split()
    theme=lines("""
     -:2 d4:3 a3:2 d4 | e4:4 f4:2 e4 d4 | a3:5 bb3 d4 f4 | e4:5 c#4:2 - |
     d4:2 a4:3 f4 e4 d4 | c4:4 d4:3 a3 | bb3:3 d4 e4:2 f4:2 | e4:6 -:2 |
     g4:2 d5:2 bb4:3 f4 | a4:3 e4 d4:2 f4 a4 | bb4:3 g4 eb4:2 f4 g4 | a4:5 c5:2 f4 |
     e4:2 g4 d5:3 c5 bb4 | a4:4 f4:3 e4 | f4:2 a4:2 d5:3 f4 | e4:3 c#4 a3:4 |
     b4:3 f#4 d5:3 c#5 | a4:2 f#4:2 c#5:3 b4 | g4:4 b4:2 d5 g5 | a#4:5 c#5 f#5 e5 |
     d5:2 b4:3 f#4 b4 d5 | f#5:4 e5:3 d5 | b4:2 a4 g4 d4:3 e4 | c#4:4 a4:3 - |
     d5:3 a4 b4:2 f5:2 | e5:3 c5 a4:3 c5 | d5:2 f5 a5 f5:3 e5 | d5:6 -:2 |
     bb4:2 d5:3 e5 g5 f5 | eb5:3 d5 bb4:2 g4:2 | a4:3 e4 d4:2 e4:2 | c#4:5 -:3
    """)
    s=Session(32,96,seed=13,hall=3.12)
    for i,ch in enumerate(progression):
        s.i=i
        c=VOICES[ch]
        part=['cello','oboe','horn','violins'][i//8]
        line=('violins',12,.35) if i<8 else ('harp',0,.48) if i<16 else ('reed',0,.41) if i<24 else ('flute',0,.33)
        write_line(s,theme,part,.49 if part!='cello' else .627,gate=1.,double=line)
        low(s,c,.256 if i>=8 else .18)
        if 2<i<30:choir(s,c,.161 if i>=8 else .107, True)
        if i<8 or i>=24:
            for j,n in enumerate([c[3],c[4],c[5]]):
                s.note('piano',j*3,n+12,2.31,.374 if not j else .275)
                s.note('piano',j*3+.164,n,2.3,.141)
        else:arpeggio(s,c,'harp',[1,3,5,2,4,10,5,4],.268)
        if 7<=i<28:
            s.note('timp',0,c[0]+12,3.1,.29)
            for j,t in enumerate([0,1,3,4,6,7]):
                s.note('chop',t,c[0] if j%2==0 else c[1],.98,.38 if j%2==0 else .212)
            if i>=16:
                for j in (1,3,5,7):s.note('bow',j,c[4]+12,1,.284)
                s.drum('roll',0,.41,rr=0,d=2.7)
                s.drum('roll',4,.311,rr=1,shift=-3,d=2.1)
        for j in (0,2,4,6):
            s.drum('stick',j,.164 if i<8 else .112,rr=j//2%2,shift=-2,d=.5,pan=.44 if j%4 else -.44)
        if i%8 in (0,4):spark(s,0,c[2]+24,.168)
        if i in (8,16,24):crest(s,.146)
        if i in (7,15,23):
            for j in range(7):
                s.note('timp',4.5+j*.5,c[0]+12,.93,.068+j*.031)
    s.render('castelo')
